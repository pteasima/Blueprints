#!/usr/bin/env node
/**
 * Lightweight headless smoke for the Pages hub and static lab pages.
 *
 * Loads docs/index.html (must be generated first via
 * scripts/build-preview-hub.py), panels.html, switch-lab.html, and the
 * viewer shell. Checks that key elements render and the page console stays
 * clean of errors. Does not wait for GLB parse (viewer boot is covered by
 * smoke-switch-inspector.mjs).
 *
 *   python3 scripts/build-preview-hub.py
 *   node scripts/smoke-pages-hub.mjs
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const root = join(repoRoot, "docs");
const outDir = existsSync("/opt/cursor/artifacts")
  ? "/opt/cursor/artifacts"
  : join(repoRoot, ".cache/smoke-pages-hub");
mkdirSync(outDir, { recursive: true });

const required = [
  "index.html",
  "panels.html",
  "switch-lab.html",
  "models/manifest.json",
  "viewer/index.html",
];
for (const f of required) {
  if (!existsSync(join(root, f))) {
    throw new Error(
      `missing docs/${f} — run: python3 scripts/build-preview-hub.py`,
    );
  }
}

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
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
const pageErrors = [];
const results = [];

try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") pageErrors.push(`console.error: ${msg.text()}`);
  });

  // --- Hub ---
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  const hubLinks = await page.locator("a.web").count();
  if (hubLinks < 2) throw new Error(`hub expected ≥2 model links, got ${hubLinks}`);
  const hubText = await page.locator("body").innerText();
  if (!/Obyvak|ground_floor|1\.NP|Šíma/i.test(hubText)) {
    throw new Error("hub body missing expected model labels");
  }
  const hubShot = join(outDir, "pages-hub.png");
  await page.screenshot({ path: hubShot, fullPage: true });
  results.push(hubShot);

  // --- Panels page (SVG stage) ---
  pageErrors.length = 0;
  await page.goto(`${base}/panels.html`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__panelsApp?.activeId, null, { timeout: 15000 });
  const panelCount = await page.evaluate(() => window.__panelsApp.panels().length);
  if (panelCount !== 4) throw new Error(`panels expected 4, got ${panelCount}`);
  const hasSvg = await page.evaluate(() => !!document.querySelector("#canvas svg"));
  if (!hasSvg) throw new Error("panels page has no SVG");
  if (pageErrors.length) throw new Error(`panels console errors:\n${pageErrors.join("\n")}`);

  // --- Switch lab ---
  pageErrors.length = 0;
  await page.goto(`${base}/switch-lab.html`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__switchLab?.snapshot, null, { timeout: 15000 });
  const snap = await page.evaluate(() => window.__switchLab.snapshot());
  if (!snap || typeof snap.scene !== "string") {
    throw new Error("switch-lab snapshot missing scene");
  }
  if (pageErrors.length) throw new Error(`switch-lab console errors:\n${pageErrors.join("\n")}`);

  // --- Viewer shell (no GLB wait; home off) ---
  pageErrors.length = 0;
  await page.goto(`${base}/viewer/?m=obyvak&home=off`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#sheet", { timeout: 15000 });
  const sheet = await page.locator("#sheet").count();
  if (!sheet) throw new Error("viewer sheet missing");
  // Allow WebGL / asset noise briefly; fail only on pageerror-class exceptions.
  const hard = pageErrors.filter((e) => !/Failed to load|net::|404/.test(e));
  if (hard.length) throw new Error(`viewer page errors:\n${hard.join("\n")}`);
  // Close the desktop viewer tab before opening the phone viewer so two
  // SwiftShader WebGL pages do not contend for the same browser process.
  await page.close();

  // --- Phone tap targets (390x844, touch) ---
  // Every visible link/button/summary on the hub (expandable lists open) and
  // the back-to-hub link on each subpage must be at least 44px tall.
  {
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const MIN = 44;
    const measure = (selector) =>
      phone.$$eval(selector, (els) =>
        els
          .map((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const visible =
              r.width > 0 && r.height > 0 && cs.visibility !== "hidden" &&
              cs.display !== "none" && !el.closest("[hidden]");
            const label = (el.textContent || el.getAttribute("aria-label") || "")
              .trim().replace(/\s+/g, " ").slice(0, 40);
            return { visible, h: r.height, w: r.width, label, tag: el.tagName.toLowerCase() };
          })
          .filter((m) => m.visible),
      );
    const problems = [];
    const summary = [];
    await phone.goto(`${base}/`, { waitUntil: "networkidle" });
    await phone.$$eval("details", (ds) => ds.forEach((d) => (d.open = true)));
    const hub = await measure("a[href], button, summary");
    if (hub.length < 10) problems.push(`hub: only ${hub.length} interactive elements found`);
    for (const m of hub) {
      if (m.h < MIN - 0.01) problems.push(`hub <${m.tag}> "${m.label}" is ${m.h.toFixed(1)}px tall`);
    }
    summary.push(`hub=${hub.length} min=${Math.min(...hub.map((m) => m.h)).toFixed(1)}`);
    await phone.screenshot({ path: join(outDir, "pages-hub-phone-open.png"), fullPage: true });

    const backs = [
      ["skladba.html", "p.back a"],
      ["electrical/1.11.html", "p.back a"],
      ["panels.html", ".top .links a[href='./']"],
      ["switch-lab.html", ".top .links a[href='./']"],
      ["viewer/?m=ground_floor&home=off", "#home"],
    ];
    for (const [path, selector] of backs) {
      await phone.goto(`${base}/${path}`, { waitUntil: "domcontentloaded" });
      if (path.startsWith("viewer")) {
        // #home is in static HTML; its 44px .chrome-btn CSS is injected once
        // viewer.js mounts. Wait deterministically for that stylesheet instead
        // of a fixed sleep.
        await phone.locator("style#bp-viewer-chrome").waitFor({ state: "attached", timeout: 30000 });
      }
      await phone.locator(selector).waitFor({ state: "visible", timeout: 30000 });
      const found = await measure(selector);
      if (!found.length) {
        problems.push(`${path}: back link ${selector} not visible`);
        continue;
      }
      for (const m of found) {
        if (m.h < MIN - 0.01 || m.w < MIN - 0.01) {
          problems.push(`${path} back link is ${m.w.toFixed(1)}x${m.h.toFixed(1)}px`);
        }
      }
      summary.push(`${path}=${found[0].w.toFixed(1)}x${found[0].h.toFixed(1)}`);
    }
    await phone.close();
    if (problems.length) {
      throw new Error(`tap targets under ${MIN}px at 390x844:\n${problems.join("\n")}`);
    }
    results.push(`tap targets ok: ${summary.join(" ")}`);
    console.log(`tap targets ok: ${summary.join(" ")}`);
  }

  writeFileSync(
    join(outDir, "pages-hub-smoke.log"),
    `ok hub_links=${hubLinks} panels=${panelCount} switch_lab=${snap.scene}\n`,
    "utf8",
  );
  console.log(`smoke-pages-hub ok → ${outDir}`);
} finally {
  await browser.close();
  server.close();
}
