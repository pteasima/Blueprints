/**
 * Headless proof for switch inspector fixes (Petr / Cody, 2026-12-04):
 * - switchMachine mounts (no ctx ReferenceError)
 * - inspector shows C10-V + English "Wall button"
 * - Frame moves the camera
 * - Hide this keeps Unhide this / Frame
 * - switch state diagram is on the info screen (offline)
 *
 * Run: node scripts/smoke-switch-inspector.mjs
 * Needs Playwright + docs/viewer build (npm run build && python3 scripts/build-preview-hub.py).
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium, devices } from "playwright";

const repoRoot = process.cwd();
const root = join(repoRoot, "docs");
const outDir = "/opt/cursor/artifacts";
mkdirSync(outDir, { recursive: true });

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
const viewerUrl = `${base}/viewer/?m=ground_floor&home=off&lang=en`;

const browser = await chromium.launch();
const results = [];

async function run(label, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const logs = [];
  page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
  page.on("pageerror", (e) => logs.push(`[pageerror] ${e}`));

  await page.goto(viewerUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.BlueprintsViewer?.ifc?.inspect, null, {
    timeout: 180000,
  });
  await page.waitForFunction(() => window.blueprintsSwitch, null, { timeout: 30000 });

  const before = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());

  // inspect() keys off globalId and loads the live index row.
  await page.evaluate((gid) => {
    window.BlueprintsViewer.ifc.inspect({ globalId: gid });
  }, C10_GID);
  await page.waitForFunction(
    () => document.querySelector(".bp-switch-panel") && document.querySelector(".ifc-name"),
    null,
    { timeout: 10000 },
  );
  const info = await page.evaluate(() => ({
    title: document.querySelector(".ifc-name")?.textContent || "",
    nameLine: [...document.querySelectorAll(".ifc-line")].map((n) => n.innerText),
    actions: [...document.querySelectorAll(".ifc-action")].map((b) => b.textContent),
    switchPanel: Boolean(document.querySelector(".bp-switch-panel")),
    switchHostText: document.querySelector(".bp-switch-host")?.innerText?.slice(0, 240) || "",
  }));

  await page.waitForTimeout(700);
  await page.screenshot({
    path: join(outDir, `switch-info-${label}.png`),
    fullPage: true,
  });

  // Frame
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => /Frame|Přejít/i.test(x.textContent || ""));
    b?.click();
  });
  await page.waitForTimeout(700);
  const afterFrame = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());
  const frameMoved =
    JSON.stringify(before?.position) !== JSON.stringify(afterFrame?.position) ||
    JSON.stringify(before?.target) !== JSON.stringify(afterFrame?.target);

  await page.screenshot({
    path: join(outDir, `switch-after-frame-${label}.png`),
    fullPage: true,
  });

  // Hide this
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => /Hide this|Skrýt toto/i.test(x.textContent || ""));
    b?.click();
  });
  await page.waitForTimeout(300);
  const afterHide = await page.evaluate(() => ({
    actions: [...document.querySelectorAll(".ifc-action")].map((b) => b.textContent),
    title: document.querySelector(".ifc-name")?.textContent || "",
    switchPanel: Boolean(document.querySelector(".bp-switch-panel")),
  }));
  await page.screenshot({
    path: join(outDir, `switch-after-hide-${label}.png`),
    fullPage: true,
  });

  const switchErrors = logs.filter((l) => /switchMachine|ctx is not|TypeError|pageerror/i.test(l));
  const row = {
    label,
    title: info.title,
    hasC10: /C10-V/.test(info.title) || info.nameLine.some((l) => /C10-V/.test(l)),
    hasEnglishWallButton: /Wall button/i.test(info.title) || info.nameLine.some((l) => /Wall button/i.test(l)),
    noCzechVypinacInTitle: !/Vypínač|Vypinac/i.test(info.title),
    switchPanel: info.switchPanel,
    actionsBefore: info.actions,
    frameMoved,
    actionsAfterHide: afterHide.actions,
    hasUnhide: afterHide.actions.some((a) => /Unhide this|Zobrazit toto/i.test(a)),
    switchErrors,
  };
  results.push(row);

  const fail = [];
  if (!row.hasC10) fail.push("missing C10-V");
  if (!row.hasEnglishWallButton) fail.push("missing English Wall button");
  if (!row.noCzechVypinacInTitle) fail.push("Czech Vypínač still in title");
  if (!row.switchPanel) fail.push("no switch panel");
  if (!row.frameMoved) fail.push("Frame did not move camera");
  if (!row.hasUnhide) fail.push("Hide removed Unhide/actions");
  if (row.switchErrors.length) fail.push(`errors: ${row.switchErrors.join("; ")}`);
  if (fail.length) {
    console.error(label, "FAIL", fail, row);
    throw new Error(`${label}: ${fail.join(", ")}`);
  }
  console.log(label, "ok", {
    title: row.title,
    frameMoved: row.frameMoved,
    actionsAfterHide: row.actionsAfterHide,
  });
  await context.close();
}

await run("desktop", { viewport: { width: 1280, height: 800 }, locale: "en-US" });
await run("iphone", { ...devices["iPhone 13"], locale: "en-US" });

writeFileSync(join(outDir, "smoke-switch-inspector.json"), JSON.stringify(results, null, 2));
await browser.close();
server.close();
console.log("smoke-switch-inspector.mjs: ok");
