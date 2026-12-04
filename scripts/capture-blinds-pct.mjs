/**
 * Headless screenshots of exterior Z90 blinds at 0 / 50 / 100 %.
 * Outside the west facade (OP01+OP02) and the south facade (OP05).
 * Run from repo root after export + viewer build + ensure_viewer_shell:
 *   node scripts/capture-blinds-pct.mjs
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const root = join(process.cwd(), "docs");
const outDir = process.env.BLINDS_SHOT_DIR || "/opt/cursor/artifacts";
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".usdz": "model/vnd.usdz+zip",
};

const server = createServer((req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(root, path);
  try {
    if (!statSync(file).isFile()) throw new Error("missing");
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end("missing");
  }
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", (e) => console.error("pageerror", e));

await page.goto(`${base}/viewer/?m=ground_floor`, {
  waitUntil: "networkidle",
  timeout: 120000,
});
await page.waitForFunction(
  () => window.BlueprintsViewer?.blinds && window.BlueprintsViewer.camera,
  null,
  { timeout: 120000 },
);
await page.waitForTimeout(2000);

// Realistic mode shows catalogue anthracite + Z90 slat maps.
const realistic = page.locator('#mats button[data-mode="realistic"]');
if (await realistic.count()) {
  await realistic.click();
  await page.waitForTimeout(4000);
}

const clothIds = ["BL-OP01", "BL-OP02", "BL-OP05"];

/** Look at the west bedroom facade (OP01 wide + OP02 narrow). */
async function lookWest() {
  await page.evaluate(() => {
    const api = window.BlueprintsViewer;
    const cam = api.camera;
    const controls = api.controls;
    // CAD west face x≈0; glTF x stays, y up, z = −CAD y. Bedroom west ~ z −4.4…−9.3.
    cam.position.set(-4.2, 1.6, -6.5);
    if (controls?.target) {
      controls.target.set(0.0, 1.3, -6.5);
      controls.update();
    } else {
      cam.lookAt(0.0, 1.3, -6.5);
    }
  });
  await page.waitForTimeout(400);
}

/** Look at the south bedroom facade (OP05). */
async function lookSouth() {
  await page.evaluate(() => {
    const api = window.BlueprintsViewer;
    const cam = api.camera;
    const controls = api.controls;
    cam.position.set(2.6, 1.6, 1.2);
    if (controls?.target) {
      controls.target.set(2.6, 1.3, -2.9);
      controls.update();
    } else {
      cam.lookAt(2.6, 1.3, -2.9);
    }
  });
  await page.waitForTimeout(400);
}

const results = [];

for (const pct of [0, 50, 100]) {
  await page.evaluate(
    ({ clothIds: ids, pct: p }) => {
      const api = window.BlueprintsViewer;
      for (const id of ids) api.blinds.setCloth(id, p, 0);
    },
    { clothIds, pct },
  );
  await page.waitForTimeout(600);

  await lookWest();
  const westPath = join(outDir, `blinds-z90-west-${pct}pct.png`);
  await page.screenshot({ path: westPath, type: "png" });

  await lookSouth();
  const southPath = join(outDir, `blinds-z90-south-${pct}pct.png`);
  await page.screenshot({ path: southPath, type: "png" });

  const sampled = await page.evaluate(
    ({ clothIds: ids }) =>
      Object.fromEntries(ids.map((id) => [id, window.BlueprintsViewer.blinds.pctOf(id)])),
    { clothIds },
  );
  results.push({ pct, westPath, southPath, sampled });
  console.log(`pct=${pct}`, sampled, westPath, southPath);
}

writeFileSync(join(outDir, "blinds-z90-shots.json"), JSON.stringify(results, null, 2));
await browser.close();
server.close();
console.log("done");
