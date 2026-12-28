/**
 * Headless proof that the production viewer connects to a local mock Home
 * server (HTTP /health + WebSocket /events), reflects live light/blind state,
 * and drains switch/light commands without calling /simulate/.../press.
 *
 * Run (from repo root, after build + hub shell):
 *   npm ci --prefix src/blueprints/viewer && npm run build --prefix src/blueprints/viewer
 *   python3 scripts/build-preview-hub.py
 *   node scripts/smoke-home-live.mjs
 *
 * viewer-js CI runs this after the switch-inspector smoke.
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";
import { pathToFileURL } from "node:url";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const { createHomeMockServer } = await import(
  pathToFileURL(join(repoRoot, "src/blueprints/viewer/homeMockServer.mjs")).href
);

const root = join(repoRoot, "docs");
const outDir = existsSync("/opt/cursor/artifacts")
  ? "/opt/cursor/artifacts"
  : join(repoRoot, ".cache/smoke-home-live");
mkdirSync(outDir, { recursive: true });

const LIGHT_GID = "14ZuYBBinKg8wsRph5kS9K";
const COVER_GID = "25PHXKIb1TK9y4DRLd7PFd";
const C10_GID = "0rrGAra69KtRb32JPs4SoS";

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".yaml": "text/yaml",
  ".yml": "text/yaml",
  ".png": "image/png",
};

if (!existsSync(join(root, "viewer/viewer.js"))) {
  throw new Error(
    "docs/viewer/viewer.js missing; run npm run build in src/blueprints/viewer and python3 scripts/build-preview-hub.py",
  );
}
if (!existsSync(join(root, "models/ground_floor.glb")) || statSync(join(root, "models/ground_floor.glb")).size < 1000) {
  throw new Error("docs/models/ground_floor.glb missing or still an LFS pointer; git lfs pull");
}

const mock = createHomeMockServer();
const { baseUrl: homeUrl } = await mock.listen();

const staticServer = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(root, path);
  try {
    if (!statSync(file).isFile()) throw new Error("missing");
    res.writeHead(200, {
      "content-type": mime[extname(file)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end("missing");
  }
});

await new Promise((r) => staticServer.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${staticServer.address().port}`;
const viewerUrl = `${base}/viewer/?m=ground_floor&home=live&homeUrl=${encodeURIComponent(homeUrl)}&lang=en`;

const browser = await chromium.launch();
const results = [];

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const logs = [];
  page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
  page.on("pageerror", (e) => logs.push(`[pageerror] ${e}`));

  await page.goto(viewerUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.BlueprintsViewer?.ifc?.projectScreen, null, {
    timeout: 180000,
  });

  await page.waitForFunction(
    () => Boolean(window.blueprintsSwitch) && Boolean(window.blueprintsHome?.isLive?.()),
    null,
    { timeout: 60000 },
  );

  const status = await page.evaluate(() => ({
    homeStatus: window.blueprintsHome.status(),
    live: window.blueprintsHome.isLive(),
    lightOn: window.blueprintsHome.device("14ZuYBBinKg8wsRph5kS9K")?.state?.onOff?.onOff,
  }));
  if (!status.live || status.homeStatus !== "live") {
    throw new Error(`viewer did not go live: ${JSON.stringify(status)}`);
  }
  results.push({ step: "connect", ok: true, status });

  // Push live light + cover updates; viewer must reflect them. Keep the
  // bedroom circuit off so a later C10 up-press still enqueues on/channels
  // (UP while already-on only emits GS events, which are ack-only).
  const lit = structuredClone(mock.device(LIGHT_GID));
  lit.state.onOff.onOff = true;
  lit.state.levelControl.currentLevel = 128;
  mock.pushState(lit);
  const closed = structuredClone(mock.device(COVER_GID));
  closed.state.windowCovering.currentPositionLiftPercent100ths = 8000;
  closed.state.windowCovering.targetPositionLiftPercent100ths = 8000;
  mock.pushState(closed);

  await page.waitForFunction(
    (gid) => window.blueprintsHome.device(gid)?.state?.onOff?.onOff === true,
    LIGHT_GID,
    { timeout: 10000 },
  );
  await page.waitForFunction(
    (gid) =>
      window.blueprintsHome.device(gid)?.state?.windowCovering
        ?.currentPositionLiftPercent100ths === 8000,
    COVER_GID,
    { timeout: 10000 },
  );
  // applyLiveDevice → blinds.setActuator; cloth pct is readable on the API.
  await page.waitForFunction(
    () => window.BlueprintsViewer?.blinds?.pctOf?.("BL-OP02") === 80,
    null,
    { timeout: 10000 },
  );
  results.push({
    step: "state-push",
    ok: true,
    blindPct: await page.evaluate(() => window.BlueprintsViewer.blinds.pctOf("BL-OP02")),
  });

  // Turn the synced light back off via a down press so the next up enqueues
  // on/channels for the whole multi-way set, then drain must POST /commands.
  const beforeCmds = mock.requests.filter((r) => r.url.includes("/commands")).length;
  const beforePress = mock.requests.filter((r) => r.url.includes("/simulate/")).length;
  await page.evaluate((gid) => {
    const rt = window.blueprintsSwitch;
    const t0 = performance.now();
    rt.press(gid, "rocker", "down", t0);
    rt.release(gid, "rocker", "down", t0 + 50);
  }, C10_GID);

  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const cmds = mock.requests.filter((r) => r.url.includes("/commands"));
    if (cmds.length > beforeCmds) break;
    await new Promise((r) => setTimeout(r, 50));
  }
  const afterCmds = mock.requests.filter((r) => r.url.includes("/commands"));
  const afterPress = mock.requests.filter((r) => r.url.includes("/simulate/"));
  if (afterCmds.length <= beforeCmds) {
    throw new Error(
      `expected /commands after switch tap; requests=${JSON.stringify(mock.requests.slice(-8))}`,
    );
  }
  if (afterPress.length !== beforePress) {
    throw new Error("FSM taps must not POST /simulate/.../press");
  }
  results.push({
    step: "command-drain",
    ok: true,
    commands: afterCmds.length - beforeCmds,
    sample: afterCmds.slice(beforeCmds, beforeCmds + 3).map((r) => ({ url: r.url, body: r.body })),
  });

  // Sheet Home status should read live.
  const sheetStatus = await page.evaluate(() => {
    const el = document.querySelector(".home-status");
    return { text: el?.textContent || "", dataset: el?.dataset?.status || "" };
  });
  if (sheetStatus.dataset !== "live") {
    throw new Error(`home sheet not live: ${JSON.stringify(sheetStatus)}`);
  }
  results.push({ step: "sheet-status", ok: true, sheetStatus });

  writeFileSync(join(outDir, "smoke-home-live.json"), JSON.stringify({ viewerUrl, homeUrl, results, logs: logs.slice(-40) }, null, 2));
  console.log("smoke-home-live.mjs: ok");
  console.log(JSON.stringify({ viewerUrl, homeUrl, results }, null, 2));
} catch (err) {
  writeFileSync(
    join(outDir, "smoke-home-live-fail.json"),
    JSON.stringify({ viewerUrl, homeUrl, results, error: String(err), requests: mock.requests }, null, 2),
  );
  throw err;
} finally {
  await browser.close();
  await new Promise((r) => staticServer.close(r));
  await mock.close();
}
