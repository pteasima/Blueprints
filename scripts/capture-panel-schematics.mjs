/**
 * Headless screenshots of RS-1 / RS-2 panel schematics in the 3D viewer.
 *
 *   node scripts/capture-panel-schematics.mjs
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
  : join(repoRoot, ".cache/capture-panels");
mkdirSync(outDir, { recursive: true });

if (!existsSync(join(root, "viewer/viewer.js"))) {
  throw new Error("docs/viewer/viewer.js missing; build + ensure_viewer_shell first");
}

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".yaml": "text/yaml",
  ".yml": "text/yaml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".md": "text/markdown",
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

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const logs = [];
page.on("console", (m) => {
  const t = m.text();
  if (/panel schematic|error|fail/i.test(t)) logs.push(`[${m.type()}] ${t}`);
});
page.on("pageerror", (e) => logs.push(`[pageerror] ${e}`));

const results = { panels: {}, logs };

async function capture(panelId, filename) {
  const url = `${base}/viewer/?m=ground_floor&panel-schematics=1&blind=0&gridfinity=0&panel=${panelId}#${panelId}`;
  await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForFunction(() => window.BlueprintsViewer?.camera, null, { timeout: 120000 });
  // Wait for SVG textures + initial URL focus.
  await page.waitForTimeout(3500);
  // Re-focus via the same path as panels.html (leave Iso, clear draft cuts).
  const focused = await page.evaluate((id) => {
    return Boolean(window.BlueprintsViewer?.panelSchematics?.focus?.(id));
  }, panelId);
  await page.waitForTimeout(1500);

  const info = await page.evaluate((id) => {
    const api = window.BlueprintsViewer;
    return {
      visible: api.panelSchematics?.visible?.() ?? false,
      projection: api.projection ?? null,
      panel: api.panelSchematics?.panels?.()?.find((p) => p.id === id) || null,
      cam: {
        x: api.camera.position.x,
        y: api.camera.position.y,
        z: api.camera.position.z,
      },
      target: api.controls?.target
        ? { x: api.controls.target.x, y: api.controls.target.y, z: api.controls.target.z }
        : null,
    };
  }, panelId);
  info.focused = focused;

  const shot = join(outDir, filename);
  await page.screenshot({ path: shot });
  results.panels[panelId] = { ...info, shot, url };
  console.log(panelId, "focused=", focused, "visible=", info.visible, "→", shot);
}

try {
  await capture("panel-1", "panel-schematics-rs1.png");
  await capture("panel-2", "panel-schematics-rs2.png");

  // Texture load must not warn.
  const texFails = logs.filter((l) => /image load failed|panel schematic/i.test(l));
  results.textureFailures = texFails;
  if (texFails.length) {
    console.error("TEXTURE FAILURES", texFails);
    process.exitCode = 1;
  }

  writeFileSync(join(outDir, "capture-panel-schematics.json"), JSON.stringify(results, null, 2));
  writeFileSync(
    join(outDir, "capture-panel-schematics.log"),
    `ok rs1=${results.panels["panel-1"]?.visible} rs2=${results.panels["panel-2"]?.visible} texFails=${texFails.length}\n`,
  );
  console.log("capture-panel-schematics: done");
} finally {
  await browser.close();
  server.close();
}
