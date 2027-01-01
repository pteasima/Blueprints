/**
 * Headless smoke for docs/panels.html (zoomable DIN-rail schematics).
 *
 *   node scripts/smoke-panels.mjs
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
  : join(repoRoot, ".cache/smoke-panels");
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".md": "text/markdown",
};

for (const f of [
  "panels.html",
  "panels-app.js",
  "panels-transform.mjs",
  "panels.css",
  "panels/manifest.json",
]) {
  if (!existsSync(join(root, f))) throw new Error(`missing docs/${f}`);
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
const url = `${base}/panels.html`;

const browser = await chromium.launch();
const results = [];

try {
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__panelsApp?.activeId);

  const panels = await page.evaluate(() => window.__panelsApp.panels());
  if (panels.length !== 4) throw new Error(`expected 4 panels, got ${panels.length}`);

  for (const p of panels) {
    await page.evaluate((id) => window.__panelsApp.load(id), p.id);
    await page.waitForFunction((id) => window.__panelsApp.activeId() === id, p.id);
    const hasSvg = await page.evaluate(() => !!document.querySelector("#canvas svg"));
    if (!hasSvg) throw new Error(`no SVG for ${p.id}`);
  }

  await page.evaluate(() => window.__panelsApp.load("panel-1"));
  await page.evaluate(() => window.__panelsApp.jump("electronics"));
  const hits = await page.evaluate(() => window.__panelsApp.search("C180"));
  if (!(hits > 0)) throw new Error(`search C180 expected hits, got ${hits}`);

  // Live pinch helper must keep the pinned world point under a moving midpoint.
  const pinchOk = await page.evaluate(() => {
    const T = window.__panelsTransform;
    if (!T) return "missing __panelsTransform";
    const transform0 = { tx: 50, ty: 80, scale: 1.25 };
    const a0 = { x: 180, y: 140 };
    const b0 = { x: 320, y: 220 };
    const pinch = T.beginPinch(a0, b0, transform0);
    const a1 = { x: 140, y: 100 };
    const b1 = { x: 420, y: 300 };
    const next = T.applyPinch(pinch, a1, b1, { minScale: 0.05, maxScale: 8 });
    const mid = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 };
    const under = T.screenToWorld(mid, next);
    const dx = Math.abs(under.x - pinch.startWorld.x);
    const dy = Math.abs(under.y - pinch.startWorld.y);
    if (dx >= 0.01 || dy >= 0.01) return `drift dx=${dx} dy=${dy}`;
    const remaining = a1;
    const anchor = T.reanchorPan(remaining, next);
    const still = T.applyPan(remaining, anchor);
    if (Math.abs(still.tx - next.tx) >= 0.01 || Math.abs(still.ty - next.ty) >= 0.01) {
      return `lift jump tx=${still.tx - next.tx} ty=${still.ty - next.ty}`;
    }
    return "ok";
  });
  if (pinchOk !== "ok") throw new Error(`pinch focal check: ${pinchOk}`);


  // Phone usability: scroll cue, 44px targets, cabinet framing, tap zoom, search zoom.
  // iPhone 13 descriptor is 390x664; the phone check uses 390x844.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    window.__panelsApp.search("");
    return window.__panelsApp.load("panel-1");
  });
  const phone = await page.evaluate(() => {
    const tabs = document.getElementById("tabs");
    const wrap = document.getElementById("tabs-wrap");
    const small = [...document.querySelectorAll("button, a, input")]
      .filter((el) => !el.hidden && el.getClientRects().length)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { text: (el.textContent || el.getAttribute("placeholder") || el.tagName).trim().slice(0, 32), w: r.width, h: r.height };
      })
      .filter((t) => t.w < 43.5 || t.h < 43.5);
    const enc = document.querySelector("#canvas svg #enclosure").getBoundingClientRect();
    return {
      overflow: tabs.scrollWidth > tabs.clientWidth + 2,
      cue: wrap.classList.contains("can-scroll-right"),
      small,
      readable: window.__panelsApp.cabinetReadable(),
      encW: enc.width,
      encBottom: enc.bottom,
      scale: window.__panelsApp.scale(),
    };
  });
  if (!phone.overflow) throw new Error("panel tabs should overflow at phone width");
  if (!phone.cue) throw new Error("panel tabs should show a scroll cue when they overflow");
  if (phone.small.length) throw new Error("tap targets under 44px: " + JSON.stringify(phone.small));
  if (!phone.readable) throw new Error("phone should open on a readable cabinet view");
  if (phone.encW < 220) throw new Error("cabinet too small on phone: " + phone.encW);
  if (phone.encBottom > 844 + 1) throw new Error("cabinet extends below the phone screen: " + phone.encBottom);

  await page.evaluate(() => window.__panelsApp.jump("fit"));
  const fitScale = await page.evaluate(() => window.__panelsApp.scale());
  const vpBox = await page.locator("#viewport").boundingBox();
  await page.touchscreen.tap(vpBox.x + vpBox.width * 0.5, vpBox.y + 36);
  await page.waitForTimeout(150);
  const tapped = await page.evaluate(() => ({
    scale: window.__panelsApp.scale(),
    readable: window.__panelsApp.cabinetReadable(),
  }));
  if (!(tapped.scale > fitScale * 1.4) || !tapped.readable) {
    throw new Error("tap should zoom to the cabinet, fit=" + fitScale + " tap=" + JSON.stringify(tapped));
  }

  await page.evaluate(() => window.__panelsApp.jump("cabinet"));
  const beforeSearch = await page.evaluate(() => window.__panelsApp.scale());
  const searchHits = await page.evaluate(() => window.__panelsApp.search("C180"));
  const afterSearch = await page.evaluate(() => {
    const svg = document.querySelector("#canvas svg");
    const vp = document.getElementById("viewport").getBoundingClientRect();
    const dev = svg.querySelector("#P1-D4184-45") || svg.querySelector(".searchable.is-hit");
    const r = dev ? dev.getBoundingClientRect() : null;
    const visible = !!r && r.bottom > vp.top && r.top < vp.bottom && r.right > vp.left && r.left < vp.right;
    return { scale: window.__panelsApp.scale(), visible, id: dev ? dev.id : "" };
  });
  if (!(searchHits > 0)) throw new Error("search C180 lost its hits");
  if (!(afterSearch.scale > beforeSearch * 1.3) || !afterSearch.visible) {
    throw new Error("search should zoom to the matching device: " + JSON.stringify({ beforeSearch, afterSearch }));
  }

  const shot = join(outDir, "panels-smoke.png");
  await page.screenshot({ path: shot, fullPage: true });
  results.push(shot);
  writeFileSync(
    join(outDir, "panels-smoke.log"),
    `ok panels=${panels.length} C180_hits=${hits} pinch=${pinchOk}\n`,
  );
  console.log(`smoke-panels: ok (${panels.length} panels, C180 hits=${hits}, pinch=${pinchOk})`);
  console.log(shot);
} finally {
  await browser.close();
  server.close();
}
