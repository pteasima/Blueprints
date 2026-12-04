/**
 * Production-build screenshots: C10-V inspector → blind mode → drive C18-B
 * (OP01), capture west facade at 0 / 50 / 100 % plus an OP01 close-up.
 *
 *   npm run build --prefix src/blueprints/viewer
 *   python -c "from blueprints.preview_hub import ensure_viewer_shell, sync_materials_site; sync_materials_site(); ensure_viewer_shell()"
 *   node scripts/capture-blinds-switch.mjs
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const root = join(repoRoot, "docs");
const outDir = existsSync("/opt/cursor/artifacts")
  ? "/opt/cursor/artifacts"
  : join(repoRoot, ".cache/blinds-switch");
mkdirSync(outDir, { recursive: true });

const C10_GID = "0rrGAra69KtRb32JPs4SoS";
const LONG_PRESS_MS = 550;
const BLIND_HOLD_MS = 700;

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".yaml": "text/yaml",
  ".yml": "text/yaml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
};

if (!existsSync(join(root, "viewer/viewer.js"))) {
  throw new Error("docs/viewer/viewer.js missing; build + ensure_viewer_shell first");
}

const server = createServer((req, res) => {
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

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const logs = [];
page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => logs.push(`[pageerror] ${e}`));

await page.goto(`${base}/viewer/?m=ground_floor&home=off&lang=en`, {
  waitUntil: "domcontentloaded",
});
await page.waitForFunction(() => window.BlueprintsViewer?.blinds && window.blueprintsSwitch, null, {
  timeout: 180000,
});
await page.evaluate(() => window.BlueprintsViewer.featuresReady);
const featureFails = logs.filter((l) => /switchMachine|ctx is not defined|did not load/i.test(l));
if (featureFails.length) throw new Error(`feature load: ${featureFails.join("; ")}`);

// Realistic so Z90 maps show.
await page.locator('#mats button[data-mode="realistic"]').click();
await page.waitForTimeout(4000);

// C10-V → blind mode via inspector (same path as smoke-switch-inspector).
await page.evaluate((gid) => window.BlueprintsViewer.ifc.inspect({ globalId: gid }), C10_GID);
await page.waitForSelector(".bp-switch-panel", { timeout: 10000 });
await page.waitForTimeout(400);
// Long-press Down via the runtime (same C-machine path as the inspector button).
const before = await page.evaluate(() => window.BlueprintsViewer.blinds.pctOf("BL-OP01"));
await page.evaluate(
  async ({ gid, holdMs }) => {
    const sw = window.blueprintsSwitch;
    sw.press(gid, "rocker", "down");
    await new Promise((r) => setTimeout(r, holdMs));
    sw.release(gid, "rocker", "down");
  },
  { gid: C10_GID, holdMs: BLIND_HOLD_MS },
);
await page.waitForTimeout(400);
const blindState = await page.evaluate((gid) => {
  const snap = window.blueprintsSwitch.snapshot(gid, "rocker");
  return { state: snap?.state || "", recent: (snap?.recent || []).map((a) => a.name) };
}, C10_GID);
const entered =
  /^BLIND_/.test(blindState.state) || blindState.recent.includes("BLIND_MODE_ENTER");
if (!entered) throw new Error(`did not enter blind mode: ${JSON.stringify(blindState)}`);

// Second Down hold while in blind mode should move C18-B / OP01.
await page.evaluate(
  async ({ gid, holdMs }) => {
    const sw = window.blueprintsSwitch;
    sw.press(gid, "rocker", "down");
    await new Promise((r) => setTimeout(r, holdMs));
    sw.release(gid, "rocker", "down");
  },
  { gid: C10_GID, holdMs: 900 },
);
await page.waitForTimeout(400);
const afterDown = await page.evaluate(() => window.BlueprintsViewer.blinds.pctOf("BL-OP01"));
console.log("C18-B/OP01 via switch Down", { before, afterDown, blindState });
if (!(afterDown > before)) {
  throw new Error(`switch Down did not lower OP01 (${before} → ${afterDown})`);
}

async function lookWest(close = false) {
  await page.evaluate((closeUp) => {
    const api = window.BlueprintsViewer;
    if (closeUp) {
      api.camera.position.set(-1.6, 1.5, -5.6);
      api.controls.target.set(0.0, 1.3, -5.6);
    } else {
      api.camera.position.set(-4.2, 1.6, -6.5);
      api.controls.target.set(0.0, 1.3, -6.5);
    }
    api.controls.update();
  }, close);
  await page.waitForTimeout(400);
}

async function setAll(pct) {
  await page.evaluate((p) => {
    for (const id of ["BL-OP01", "BL-OP02", "BL-OP05"]) {
      window.BlueprintsViewer.blinds.setCloth(id, p, 0);
    }
  }, pct);
  await page.waitForTimeout(700);
}

const shots = [];
for (const pct of [0, 50, 100]) {
  await setAll(pct);
  const pitch = await page.evaluate(() => ({
    op01: window.BlueprintsViewer.blinds.pctOf("BL-OP01"),
    op02: window.BlueprintsViewer.blinds.pctOf("BL-OP02"),
    op05: window.BlueprintsViewer.blinds.pctOf("BL-OP05"),
  }));
  await lookWest(false);
  const path = join(outDir, `blinds-switch-west-${pct}pct.png`);
  await page.screenshot({ path, type: "png" });
  shots.push({ pct, path, pitch });
  console.log("west", pct, pitch, path);
}

await setAll(100);
await lookWest(true);
const closePath = join(outDir, "blinds-switch-op01-close-100pct.png");
await page.screenshot({ path: closePath, type: "png" });
shots.push({ pct: 100, path: closePath, close: true });
console.log("close", closePath);

writeFileSync(
  join(outDir, "blinds-switch-shots.json"),
  JSON.stringify({ before, afterDown, blindState, shots, logs: logs.slice(-20) }, null, 2),
);
await browser.close();
server.close();
console.log("done");
