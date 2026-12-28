/**
 * Diagnose why panel schematics are invisible in the 3D viewer.
 *   node scripts/diagnose-panel-schematics.mjs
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
  : join(repoRoot, ".cache/diagnose-panels");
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
const url = `${base}/viewer/?m=ground_floor&panel-schematics=1&blind=0&gridfinity=0`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const consoleLogs = [];
page.on("console", (msg) => consoleLogs.push(`[${msg.type()}] ${msg.text()}`));
page.on("pageerror", (e) => consoleLogs.push(`[pageerror] ${e}`));

try {
  await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForFunction(() => window.BlueprintsViewer?.camera, null, { timeout: 120000 });
  await page.waitForTimeout(3000);

  const diag = await page.evaluate(() => {
    const api = window.BlueprintsViewer;
    const layer = api?.panelSchematics;
    // Reach into internal state via canvas's __viewer if available; otherwise probe API.
    const out = {
      hasApi: !!api,
      panelApi: layer
        ? { visible: layer.visible?.(), panels: layer.panels?.()?.map((p) => p.id) }
        : null,
      opacityKeys: null,
      // Try to find the live ctx via a hack: walk for panelSchematicLayer on window
    };

    // Probe via undocumented: BlueprintsViewer may expose more after mount.
    // Look for mesh info by querying THREE scene isn't available; use fly + pick.
    return out;
  });

  // Deeper probe: inject into the module's layer via canvas event and evaluate
  // through a temporary hook on the render path.
  const deep = await page.evaluate(async () => {
    const api = window.BlueprintsViewer;
    // Find ctx by looking at BlueprintsViewer internals — mountViewer returns api
    // which has panelSchematics. Let's also check part opacity via localStorage / DOM.
    const partsEl = document.getElementById("parts");
    const panelLeaf = partsEl
      ? [...partsEl.querySelectorAll("[data-part], button, label, .part-row")].map((el) => el.textContent?.trim()).filter(Boolean)
      : [];

    // Position camera in front of RS-1 (CAD: origin 16.077, 11.475, elev 1.2, h=0.804, d=0.12)
    // World: glTF Y-up, z = -CAD y. Face normal +Y CAD → world +Z? CAD (x,y,z) → glTF (x,z,-y) with Rx(-90).
    // Rx(-90): (x,y,z)_cad → (x, z, -y)_world roughly for Y-up.
    // RS-1 front centre CAD ≈ (16.077+0.511, 11.475+0.124, 1.2+0.402) = (16.588, 11.599, 1.602)
    // World ≈ (16.588, 1.602, -11.599)
    // Stand south of panel looking north: cam at world (16.588, 1.602, -11.599 - 2.0) looking at panel.
    const cam = api.camera;
    const controls = api.controls;
    const target = { x: 16.588, y: 1.602, z: -11.599 };
    const pos = { x: 16.588, y: 1.7, z: -11.599 - 2.5 };
    cam.position.set(pos.x, pos.y, pos.z);
    if (controls?.target) {
      controls.target.set(target.x, target.y, target.z);
      controls.update();
    }

    // Wait a frame for render
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    // Sample canvas pixels near centre
    const canvas = document.getElementById("c");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    let centrePixel = null;
    if (gl) {
      const w = canvas.width;
      const h = canvas.height;
      const pix = new Uint8Array(4);
      gl.readPixels(Math.floor(w / 2), Math.floor(h / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix);
      centrePixel = [...pix];
    }

    // Check SVG fetch
    const svgRes = await fetch("../panels/panel-1.svg");
    const svgOk = svgRes.ok;
    const svgLen = svgOk ? (await svgRes.text()).length : 0;

    const manRes = await fetch("../panels/manifest.json");
    const man = manRes.ok ? await manRes.json() : null;

    return {
      panelVisible: api.panelSchematics?.visible?.() ?? null,
      panelIds: api.panelSchematics?.panels?.()?.map((p) => ({
        id: p.id,
        origin: p.placement?.origin,
        open: p.placement?.open,
        widthM: p.placement?.widthM,
        depthM: p.placement?.depthM,
        heightM: p.placement?.heightM,
      })),
      partLabelsSample: panelLeaf.slice(0, 40),
      hasPanelSchematicsText: panelLeaf.some((t) => /panel|schematic|schéma/i.test(t || "")),
      centrePixel,
      svgOk,
      svgLen,
      manifestPanelCount: man?.panels?.length,
      camPos: { x: cam.position.x, y: cam.position.y, z: cam.position.z },
      target: controls?.target
        ? { x: controls.target.x, y: controls.target.y, z: controls.target.z }
        : null,
    };
  });

  await page.screenshot({ path: join(outDir, "diag-rs1-front.png") });

  // Also try RS-2
  await page.evaluate(async () => {
    const api = window.BlueprintsViewer;
    // RS-2: origin [6.702, 10.025], ref [-1,0], w=0.914, d=0.12, h=0.804, elev=1.2
    // fx=0, fy=-1; centre = (6.702 - 0.457, 10.025 - 0.124, 1.602) = (6.245, 9.901, 1.602)
    // World: (6.245, 1.602, -9.901); stand north of panel (looking south): z = -9.901 + 2.5
    const cam = api.camera;
    const controls = api.controls;
    const target = { x: 6.245, y: 1.602, z: -9.901 };
    cam.position.set(6.245, 1.7, -9.901 + 2.5);
    if (controls?.target) {
      controls.target.set(target.x, target.y, target.z);
      controls.update();
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  await page.screenshot({ path: join(outDir, "diag-rs2-front.png") });

  // Hook into THREE by temporarily exposing layer meshes via a custom eval of
  // the canvas's associated renderer — try walking window for __bp
  const meshProbe = await page.evaluate(() => {
    // The panelSchematicLayer isn't on the public API beyond visible/panels.
    // Instrument: force a pick at canvas centre.
    const canvas = document.getElementById("c");
    const rect = canvas.getBoundingClientRect();
    const ev = new PointerEvent("pointerup", {
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
      button: 0,
      bubbles: true,
    });
    canvas.dispatchEvent(ev);
    const card = document.getElementById("panel-schematic-card");
    return {
      cardVisible: card ? card.style.display !== "none" : false,
      cardText: card?.innerText || null,
    };
  });

  // Try to dump layer internals by monkeypatching through a dynamic import of
  // the same module path — not available. Instead look at WebGL draw counts?
  // Log console warnings about panel schematic.
  const panelWarns = consoleLogs.filter((l) => /panel schematic/i.test(l));

  const report = { diag, deep, meshProbe, panelWarns, consoleTail: consoleLogs.slice(-40) };
  writeFileSync(join(outDir, "diag-panel-schematics.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  console.log("shots:", join(outDir, "diag-rs1-front.png"), join(outDir, "diag-rs2-front.png"));
} finally {
  await browser.close();
  server.close();
}
