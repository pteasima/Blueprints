/**
 * Headless smoke for the Switch Playground page (docs/switch-lab.html).
 *
 *   node scripts/smoke-switch-lab.mjs
 *
 * viewer-js CI runs this after hub publish (no GLB / wasm required).
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium, devices } = require("playwright");

const root = join(repoRoot, "docs");
const outDir = existsSync("/opt/cursor/artifacts")
  ? "/opt/cursor/artifacts"
  : join(repoRoot, ".cache/smoke-switch-lab");
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".md": "text/markdown",
};

for (const f of ["switch-lab.html", "switch-lab-machine.js", "switch-lab-app.js", "switch-lab.css"]) {
  if (!existsSync(join(root, f))) {
    throw new Error(`missing docs/${f}`);
  }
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
const url = `${base}/switch-lab.html`;

const browser = await chromium.launch();
const results = [];

async function shot(page, name) {
  const path = join(outDir, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  results.push(path);
}

try {
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__switchLab?.snapshot);

  let snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (snap.scene !== "off") throw new Error(`expected off, got ${snap.scene}`);

  // Pressdown Up → ambient
  await page.evaluate(() => window.__switchLab.press("up"));
  snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (snap.scene !== "ambient") throw new Error(`expected ambient, got ${snap.scene}`);
  await page.evaluate(() => window.__switchLab.release("up"));

  await page.evaluate(() => window.__switchLab.press("up"));
  snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (snap.scene !== "task") throw new Error(`expected task, got ${snap.scene}`);
  await page.evaluate(() => window.__switchLab.release("up"));

  // Pointer on the real rocker half
  const box = await page.locator("#half-up").boundingBox();
  if (!box) throw new Error("no #half-up box");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  // tap = down+up; from task short up → ambient
  await page.waitForTimeout(80);
  snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (snap.scene !== "ambient") {
    throw new Error(`rocker tap from task expected ambient, got ${snap.scene}`);
  }

  await shot(page, "switch-lab-iphone");

  // Down→Up into blinds
  await page.evaluate(() => {
    window.__switchLab.press("down");
    window.__switchLab.release("down");
    window.__switchLab.press("up");
    window.__switchLab.release("up");
  });
  snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (snap.mode !== "blinds") throw new Error(`expected blinds mode, got ${snap.mode}`);
  await shot(page, "switch-lab-blinds");

  await context.close();
  console.log("smoke-switch-lab.mjs ok");
  console.log(results.join("\n"));
  writeFileSync(join(outDir, "smoke-switch-lab.json"), JSON.stringify({ ok: true, results }, null, 2));
} finally {
  await browser.close();
  server.close();
}
