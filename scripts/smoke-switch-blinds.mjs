/**
 * Headless proof against the production viewer build that the Switch Playground
 * grammar (Home core, 2027-01-01; Petr's 2026-12-28 spec) drives the 3D model:
 * - short Up on C10-V (bedroom 1.11) turns the bedroom lights on (mesh glow)
 * - Down then quick Up enters blinds mode; short Up auto-runs the blinds open,
 *   and the rendered blind cloth moves
 * - a newly bound room switch, C33-V (1.12), drives blind C61-B (BL-OP08)
 *
 * Run (from repo root, after build + hub shell):
 *   node scripts/smoke-switch-blinds.mjs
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
  : join(repoRoot, ".cache/smoke-switch");
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".png": "image/png",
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
const viewerUrl = `${base}/viewer/?m=ground_floor&home=off&lang=en`;

const browser = await chromium.launch();
const results = [];

/**
 * Short press on an inspector action, delivered as pointer events on the
 * button itself. Screen coordinates are unreliable here: the sheet scrolls
 * each button to the centre, so Up and Down end up at the same spot, and the
 * Down-then-Up combo must land inside the 450 ms window.
 */
/**
 * Down press+release, a realistic human gap, then Up press+release (combo
 * window 450 ms). The gap is a page timer, so it also measures main-thread
 * latency: before the tick-storm fix a 60 ms timer slipped to 530-630 ms while
 * blinds animated. Returns the measured gap between Down release and Up press.
 */
const COMBO_GAP_MS = 100;
/** CI runners are slower than a laptop; 250 ms still catches the old 530-630 ms slips. */
const COMBO_GAP_MAX_MS = 250;
async function comboDownUp(page, gapMs = COMBO_GAP_MS) {
  return page.evaluate(async (gapMs) => {
    const press = async (text) => {
      const b = [...document.querySelectorAll(".ifc-action")].find((x) => x.textContent === text);
      if (!b) throw new Error("missing action " + text);
      const r = b.getBoundingClientRect();
      b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0, buttons: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0 }));
    };
    await press("Down");
    const t0 = performance.now();
    await new Promise((r) => setTimeout(r, gapMs));
    const gap = performance.now() - t0;
    await press("Up");
    return Math.round(gap);
  }, gapMs);
}

/** Largest slip of repeated 60 ms timers over `ms`, measured inside the page. */
async function timerSlip(page, ms = 1500) {
  return page.evaluate(async (ms) => {
    const samples = [];
    const end = performance.now() + ms;
    while (performance.now() < end) {
      const t = performance.now();
      await new Promise((r) => setTimeout(r, 60));
      samples.push(Math.round(performance.now() - t));
    }
    samples.sort((a, b) => a - b);
    return { max: samples[samples.length - 1], median: samples[Math.floor(samples.length / 2)], n: samples.length };
  }, ms);
}
/** 60 ms timers may run late on loaded CI; the old storm pushed them to 86-142 ms locally and combos to 530+ ms. */
const TIMER_SLIP_MEDIAN_MAX_MS = 150;
const TIMER_SLIP_MAX_MS = 400;

async function holdAction(page, label, holdMs) {
  const down = await page.evaluate((text) => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => x.textContent === text);
    if (!b) return false;
    const r = b.getBoundingClientRect();
    b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0, buttons: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
    return true;
  }, label);
  if (!down) throw new Error("missing action " + label);
  await page.waitForTimeout(holdMs);
  await page.evaluate(() => {
    window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0 }));
  });
}

/**
 * Rendered glow of the given lights: emissive intensity of their model meshes
 * (bpElementKey) plus their placed fixture diffusers (found by world position).
 */
async function glow(page, keys, positions) {
  return page.evaluate(({ keys, positions }) => {
    const api = window.BlueprintsViewer;
    let sum = 0;
    let hits = 0;
    api.scene.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      let match = keys.includes(o.userData?.bpElementKey);
      if (!match) {
        const wp = o.getWorldPosition(new o.position.constructor());
        match = positions.some((p) => Math.hypot(wp.x - p[0], wp.y - p[1], wp.z - p[2]) < 0.35);
      }
      if (!match) return;
      for (const m of mats) if (m && m.color) { sum += m.color.r + m.color.g + m.color.b + (m.emissive ? m.emissiveIntensity || 0 : 0); hits++; }
    });
    return { sum: Math.round(sum * 1000) / 1000, hits };
  }, { keys, positions });
}

async function snap(page, gid) {
  return page.evaluate((g) => {
    const s = window.blueprintsSwitch.snapshot(g, "rocker");
    return { state: s.state, out: s.output, recent: s.recent.map((a) => a.name) };
  }, gid);
}

async function openSwitch(page, gid) {
  await page.evaluate((g) => window.BlueprintsViewer.ifc.inspect({ globalId: g }), gid);
  await page.waitForSelector(".bp-switch-panel", { timeout: 10000 });
  await page.waitForTimeout(900);
}

async function logSnap(page, what) {
  const r = await page.evaluate(() => { const s = window.blueprintsSwitch.snapshot("0rrGAra69KtRb32JPs4SoS", "rocker"); return [s.state, s.held, s.recent.slice(0,3).map(a=>a.name)]; });
  console.log("after", what, JSON.stringify(r));
}

async function run(label, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const logs = [];
  page.on("pageerror", (e) => logs.push(String(e)));
  await page.goto(viewerUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.BlueprintsViewer?.ifc?.projectScreen, null, { timeout: 180000 });
  await page.waitForFunction(() => Boolean(window.blueprintsSwitch), null, { timeout: 60000 });

  const ids = await page.evaluate(() => {
    const els = window.BlueprintsViewer.ifc; // index lookup below
    return null;
  });
  void ids;
  const bindings = await page.evaluate(async () => (await fetch("../vendor/home-core/SwitchBindings.json").catch(() => null)) && null);
  void bindings;
  const byId = JSON.parse(readFileSync(join(repoRoot, "vendor/home-core/SwitchBindings.json"), "utf8"));
  const gidOf = (bp) => Object.keys(byId).find((g) => byId[g].blueprintsId === bp);
  const C10 = gidOf("C10-V");
  const C33 = gidOf("C33-V");
  const lightsOf = (g) => byId[g].rockers.rocker.lights;
  const idx = JSON.parse(readFileSync(join(root, "models/ground_floor.ifc.json"), "utf8")).elements;
  const lightKeys = (g) => lightsOf(g).map((x) => idx[x]?.id ?? x);
  const lightPos = (g) => lightsOf(g).map((x) => { const e = idx[x] || {}; const p = e.placement?.origin || e.origin || e.position; return Array.isArray(p) ? [p[0] / 1000, p[2] / 1000, -p[1] / 1000] : [1e9, 1e9, 1e9]; });
  const blindsOf = (g) => byId[g].rockers.rocker.blinds;
  const fail = [];

  // --- Bedroom 1.11: C10-V ---
  await openSwitch(page, C10);
  const glow0 = await glow(page, lightKeys(C10), lightPos(C10));
  await holdAction(page, "Up", 80);
  await page.waitForTimeout(500);
  const glow1 = await glow(page, lightKeys(C10), lightPos(C10));
  const s1 = await snap(page, C10);
  if (!(s1.out.light_on && s1.out.level_pct > 0)) fail.push(`C10-V Up did not turn lights on (${JSON.stringify(s1.out)})`);
  if (!(Math.abs(glow1.sum - glow0.sum) > 0.5)) fail.push("C10-V Up did not change the rendered light glow " + JSON.stringify(glow0) + " -> " + JSON.stringify(glow1));

  // Down then quick Up -> blinds mode.
  const gap1 = await comboDownUp(page);
  await page.waitForTimeout(300);
  const s2 = await snap(page, C10);
  if (!/^BLINDS_IDLE$/.test(s2.state)) fail.push(`Down-Up did not enter blinds mode (state ${s2.state})`);

  const cloths = ["BL-OP02", "BL-OP01", "BL-OP05"];
  const pct = (c) => page.evaluate((id) => window.BlueprintsViewer.blinds.pctOf(id), c);
  const blind0 = await Promise.all(cloths.map(pct));
  // Short Up in blinds mode: auto-run open.
  await holdAction(page, "Up", 70);
  await page.waitForTimeout(4000);
  const s3 = await snap(page, C10);
  const blind1 = await Promise.all(cloths.map(pct));
  if (!(s3.out.blind_pos_pct < s2.out.blind_pos_pct)) fail.push(`blind did not move in the machine (${s2.out.blind_pos_pct} -> ${s3.out.blind_pos_pct})`);
  const moved = blind1.some((v, i) => v != null && blind0[i] != null && Math.abs(v - blind0[i]) > 1);
  if (!moved) fail.push(`rendered bedroom blind cloth did not move (${blind0} -> ${blind1})`);
  await page.screenshot({ path: join(outDir, `switch-blinds-bedroom-${label}.png`), fullPage: true });

  // --- Room 1.12: C33-V drives C61-B (BL-OP08), newly bound 2027-01-01 ---
  if (!blindsOf(C33).length) fail.push("C33-V has no blind binding");
  await page.evaluate(() => document.querySelector(".ifc-back")?.click());
  await page.waitForTimeout(1200);
  await openSwitch(page, C33);
  const slip = await timerSlip(page);
  if (slip.median > TIMER_SLIP_MEDIAN_MAX_MS) fail.push(`60 ms timer median slipped to ${slip.median} ms while blinds animate (limit ${TIMER_SLIP_MEDIAN_MAX_MS} ms)`);
  if (slip.max > TIMER_SLIP_MAX_MS) fail.push(`60 ms timer max slipped to ${slip.max} ms while blinds animate (limit ${TIMER_SLIP_MAX_MS} ms)`);
  const gap2 = await comboDownUp(page);
  if (gap2 > COMBO_GAP_MAX_MS) fail.push(`C33-V Down-Up gap of ${COMBO_GAP_MS} ms stretched to ${gap2} ms (limit ${COMBO_GAP_MAX_MS} ms)`);
  await page.waitForTimeout(300);
  const r2 = await snap(page, C33);
  if (r2.state !== "BLINDS_IDLE") fail.push(`C33-V Down-Up did not enter blinds mode (state ${r2.state})`);
  const c0 = await pct("BL-OP08");
  await holdAction(page, "Down", 70); // short Down: auto-run closed
  await page.waitForTimeout(4000);
  const r3 = await snap(page, C33);
  const c1 = await pct("BL-OP08");
  if (!(r3.out.blind_pos_pct > r2.out.blind_pos_pct)) fail.push(`C61-B did not move in the machine (${r2.out.blind_pos_pct} -> ${r3.out.blind_pos_pct})`);
  if (!(c0 != null && c1 != null && Math.abs(c1 - c0) > 1)) fail.push(`rendered C61-B cloth BL-OP08 did not move (${c0} -> ${c1})`);
  await page.screenshot({ path: join(outDir, `switch-blinds-room112-${label}.png`), fullPage: true });

  if (logs.length) fail.push(`page errors: ${logs.join("; ")}`);
  const row = { label, glow0, glow1, bedroom: { s1: s1.state, s2: s2.state, s3: s3.state, blind0, blind1, pos: [s2.out.blind_pos_pct, s3.out.blind_pos_pct] }, latency: { gap1, gap2, slip }, room112: { r2: r2.state, r3: r3.state, c0, c1, pos: [r2.out.blind_pos_pct, r3.out.blind_pos_pct] }, fail };
  results.push(row);
  console.log(label, fail.length ? "FAIL" : "ok", JSON.stringify(row));
  await context.close();
  if (fail.length) throw new Error(`${label}: ${fail.join(", ")}`);
}

await run("desktop", { viewport: { width: 1280, height: 800 }, locale: "en-US" });
await run("iphone", { ...devices["iPhone 13"], locale: "en-US" });
writeFileSync(join(outDir, "smoke-switch-blinds.json"), JSON.stringify(results, null, 2));
await browser.close();
server.close();
console.log("smoke-switch-blinds.mjs: ok");
