/**
 * Phone smoke: default camera fits the visible model, and the phone toolbar
 * is one row with nothing drawn underneath it.
 *
 *   node scripts/smoke-viewer-framing.mjs
 *
 * Serves docs/ and opens the viewer at phone portrait (390x844), phone
 * landscape (844x390) and desktop (1440x900). For the default Iso view and
 * the Front / Side / Top presets of both models it checks that the model's
 * projected bounding box (visible mesh corners, edge overlays excluded) stays
 * inside the area not covered by the toolbar or sheet, and fills at least
 * MIN_SHARE of that area in its limiting dimension. For every scene it checks
 * that no annotation label (scene title, callouts, dimensions, scale) overlaps
 * a toolbar button or the More menu, and that the phone toolbar is one row
 * with >= 44 px buttons and no empty buttons.
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const MIN_SHARE = 0.75;
const root = join(repoRoot, "docs");
const outDir = join(repoRoot, ".cache/smoke-viewer-framing");
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".yaml": "text/yaml",
  ".wasm": "application/wasm",
};

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
  if (path.endsWith("/")) path += "index.html";
  try {
    const file = join(root, path);
    if (!statSync(file).isFile()) throw new Error("missing");
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end("missing");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const VIEWPORTS = [
  { name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "landscape", viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { name: "desktop", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
];

const MODELS = {
  ground_floor: ["living-kitchen", "bedroom-1.11", "bathroom-plan", "bath107-plan"],
  obyvak: ["soffit", "gable", "sikmina-lattice", "bass-kitchen", "ties-front", "ties-plan"],
};

const failures = [];
function check(ok, msg) {
  if (!ok) failures.push(msg);
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
}

async function modelBox(page) {
  return page.evaluate(() => {
    const V = window.BlueprintsViewer;
    const cam = V.camera;
    cam.updateMatrixWorld(true);
    const canvas = document.getElementById("c");
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const roots = V.scene ? V.scene.children.filter((c) => c.name === "VerticalExaggeration") : [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const v = cam.position.clone();
    const visit = (obj, parentVisible) => {
      const vis = parentVisible && obj.visible;
      if (!vis) return;
      if (obj.userData && obj.userData.bpWalkFigure) return;
      if (obj.isMesh && obj.geometry && !(obj.userData && obj.userData.isEdgeOverlay)) {
        const g = obj.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const bb = g.boundingBox;
        if (bb) {
          for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
            v.set(x, y, z).applyMatrix4(obj.matrixWorld).project(cam);
            const sx = ((v.x + 1) / 2) * W;
            const sy = ((1 - v.y) / 2) * H;
            minX = Math.min(minX, sx); maxX = Math.max(maxX, sx);
            minY = Math.min(minY, sy); maxY = Math.max(maxY, sy);
          }
        }
      }
      for (const c of obj.children) visit(c, vis);
    };
    for (const r of roots) {
      r.updateWorldMatrix(true, true);
      visit(r, true);
    }
    return { W, H, minX, minY, maxX, maxY, roots: roots.length };
  });
}

async function chromeInfo(page) {
  return page.evaluate(() => {
    const V = window.BlueprintsViewer;
    const vis = (el) => {
      if (!el || el.hidden) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const btns = [...document.querySelectorAll("#top-chrome a, #top-chrome button")]
      .filter(vis)
      .map((b) => {
        const r = b.getBoundingClientRect();
        return { id: b.id, text: (b.textContent || "").trim(), label: b.getAttribute("aria-label") || "", x: r.x, y: r.y, w: r.width, h: r.height };
      });
    const rows = [];
    for (const b of btns) {
      if (!rows.some((y) => Math.abs(y - b.y) < 6)) rows.push(b.y);
    }
    const barBottom = Math.max(0, ...btns.map((b) => b.y + b.h));
    // Annotation label rectangles: sprites in the annotations group.
    const labels = [];
    const group = V.scene && V.scene.getObjectByName("Annotations");
    if (group && group.visible) {
      const cam = V.camera;
      cam.updateMatrixWorld(true);
      const canvas = document.getElementById("c");
      const W = canvas.clientWidth, Hh = canvas.clientHeight;
      const tmp = cam.position.clone();
      group.traverse((o) => {
        if (!o.isMesh || !o.visible || !o.userData || !o.userData.cssWidth) return;
        let p = o;
        while (p) { if (!p.visible) return; p = p.parent; }
        o.getWorldPosition(tmp);
        tmp.project(cam);
        const cx = ((tmp.x + 1) / 2) * W;
        const cy = ((1 - tmp.y) / 2) * Hh;
        labels.push({ kind: o.userData.anchor || "label", x: cx - o.userData.cssWidth / 2, y: cy - o.userData.cssHeight / 2, w: o.userData.cssWidth, h: o.userData.cssHeight });
      });
    }
    const sheet = document.getElementById("sheet");
    const sr = sheet ? sheet.getBoundingClientRect() : null;
    return { btns, rows: rows.length, barBottom, labels, sheet: sr ? { x: sr.x, y: sr.y, w: sr.width, h: sr.height, detent: sheet.dataset.detent } : null };
  });
}

function overlap(a, b) {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return x > 1 && y > 1;
}

async function waitReady(page) {
  await page.waitForFunction("window.BlueprintsViewer && window.BlueprintsViewer.rendererInfo", null, { timeout: 120000 });
  await page.waitForFunction("window.BlueprintsViewer.debugRoots && window.BlueprintsViewer.debugRoots().length > 0", null, { timeout: 60000 });
  await page.waitForTimeout(3500);
}

const browser = await chromium.launch();
try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: vp.viewport, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor });
    for (const [model, scenes] of Object.entries(MODELS)) {
      const page = await context.newPage();
      page.on("pageerror", (e) => failures.push(`${vp.name} ${model}: pageerror ${e.message}`));
      await page.goto(`${base}/viewer/?m=${model}`, { waitUntil: "load" });
      await waitReady(page);

      for (const preset of ["iso", "front", "side", "top"]) {
        if (preset !== "iso") {
          await page.evaluate((p) => window.BlueprintsViewer.setCameraPreset(p), preset);
          await page.waitForTimeout(1200);
        }
        const box = await modelBox(page);
        const ui = await chromeInfo(page);
        const tag = `${vp.name} ${model} ${preset}`;
        await page.screenshot({ path: join(outDir, `${vp.name}-${model}-${preset}.png`) });
        // Safe area: below the toolbar, above the bottom sheet / peek, left of a wide sheet.
        let top = ui.barBottom;
        let bottom = box.H;
        let right = box.W;
        if (ui.sheet) {
          if (vp.name === "desktop" && ui.sheet.detent === "open") right = Math.min(right, ui.sheet.x);
          else if (vp.name !== "desktop" && ui.sheet.y < box.H) bottom = Math.min(bottom, ui.sheet.y);
        }
        const safeW = right;
        const safeH = bottom - top;
        const share = Math.max((box.maxX - box.minX) / safeW, (box.maxY - box.minY) / safeH);
        const inside = box.minX >= -1 && box.maxX <= right + 1 && box.minY >= top - 1 && box.maxY <= bottom + 1;
        check(box.roots > 0 && inside, `${tag}: model inside safe area (box ${fmt(box)}, safe y ${Math.round(top)}..${Math.round(bottom)}, right ${Math.round(right)})`);
        check(share >= MIN_SHARE, `${tag}: model fills ${(share * 100).toFixed(0)}% of safe area (>= ${MIN_SHARE * 100}%)`);
        if (vp.name !== "desktop") {
          check(ui.rows === 1, `${tag}: toolbar is one row (got ${ui.rows})`);
          const small = ui.btns.filter((b) => b.h < 44 || b.w < 44);
          check(small.length === 0, `${tag}: toolbar buttons >= 44px ${small.map((b) => b.id).join(",")}`);
          const empty = ui.btns.filter((b) => !b.text && !b.label && b.id !== "chrome-more");
          check(empty.length === 0, `${tag}: no empty toolbar buttons ${empty.map((b) => b.id).join(",")}`);
        }
      }

      for (const scene of scenes) {
        await page.goto(`${base}/viewer/?m=${model}&scene=${encodeURIComponent(scene)}`, { waitUntil: "load" });
        await waitReady(page);
        const ui = await chromeInfo(page);
        const tag = `${vp.name} ${model} scene ${scene}`;
        await page.screenshot({ path: join(outDir, `${vp.name}-${model}-scene-${scene}.png`) });
        const hits = [];
        for (const l of ui.labels) {
          for (const b of ui.btns) if (overlap(l, b)) hits.push(`${l.kind}@${b.id}`);
        }
        check(hits.length === 0, `${tag}: no label overlaps the toolbar ${hits.join(" ")}`);
        if (vp.name !== "desktop") check(ui.rows === 1, `${tag}: toolbar is one row (got ${ui.rows})`);
      }
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

function fmt(b) {
  return [b.minX, b.minY, b.maxX, b.maxY].map((v) => Math.round(v)).join(",");
}

if (failures.length) {
  console.error(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log("\nsmoke-viewer-framing: all checks passed");
