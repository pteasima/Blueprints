#!/usr/bin/env node
/**
 * Pixel-diff two panel SVGs after rasterizing in headless Chromium.
 * Proves an encoding-only change (minify / CSS fills / drop duplicate attrs)
 * still paints the same picture.
 *
 *   node scripts/compare-panel-svg-render.mjs \\
 *     --before /tmp/panel-1.before.svg \\
 *     --after docs/panels/panel-1.svg \\
 *     --out /opt/cursor/artifacts/panel-1-diff.png
 *
 * Exit 0 when every pixel matches (or max |Δ| ≤ --tolerance, default 0).
 */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

function arg(name, fallback = null) {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const beforePath = resolve(arg("before"));
const afterPath = resolve(arg("after"));
const outPath = resolve(
  arg("out", join(existsSync("/opt/cursor/artifacts") ? "/opt/cursor/artifacts" : tmpdir(), "panel-svg-diff.png")),
);
const tolerance = Number(arg("tolerance", "0"));
const width = Number(arg("width", "900"));
const height = Number(arg("height", "1400"));

if (!beforePath || !afterPath) {
  console.error("Usage: compare-panel-svg-render.mjs --before a.svg --after b.svg [--out diff.png]");
  process.exit(2);
}

const beforeSvg = readFileSync(beforePath);
const afterSvg = readFileSync(afterPath);

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: 1,
});

async function raster(svgBytes) {
  // Same-origin data URL so canvas getImageData is not tainted.
  const dataUrl =
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgBytes.toString("utf8"));
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:#fffdf8">
      <img id="i" src="${dataUrl}" style="width:${width}px;height:auto;display:block"/>
     </body></html>`,
    { waitUntil: "load" },
  );
  await page.waitForFunction(() => {
    const img = document.getElementById("i");
    return img && img.complete && img.naturalWidth > 0;
  });
  // Draw into a fixed canvas so both sides share pixel dimensions.
  return page.evaluate(
    ({ w, h }) => {
      const img = document.getElementById("i");
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext("2d");
      g.fillStyle = "#fffdf8";
      g.fillRect(0, 0, w, h);
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      g.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      return {
        data: Array.from(g.getImageData(0, 0, w, h).data),
        w,
        h,
      };
    },
    { w: width, h: height },
  );
}

const a = await raster(beforeSvg);
const b = await raster(afterSvg);
await browser.close();

if (a.w !== b.w || a.h !== b.h || a.data.length !== b.data.length) {
  console.error(`dimension mismatch ${a.w}x${a.h} vs ${b.w}x${b.h}`);
  process.exit(1);
}

let maxDelta = 0;
let differing = 0;
const diff = new Uint8ClampedArray(a.data.length);
for (let i = 0; i < a.data.length; i += 4) {
  const dr = Math.abs(a.data[i] - b.data[i]);
  const dg = Math.abs(a.data[i + 1] - b.data[i + 1]);
  const db = Math.abs(a.data[i + 2] - b.data[i + 2]);
  const da = Math.abs(a.data[i + 3] - b.data[i + 3]);
  const d = Math.max(dr, dg, db, da);
  if (d > tolerance) {
    differing += 1;
    maxDelta = Math.max(maxDelta, d);
    diff[i] = 255;
    diff[i + 1] = 0;
    diff[i + 2] = 0;
    diff[i + 3] = 255;
  } else {
    const v = a.data[i];
    diff[i] = v;
    diff[i + 1] = v;
    diff[i + 2] = v;
    diff[i + 3] = 40;
  }
}

mkdirSync(dirname(outPath), { recursive: true });
// Write a raw PPM-like diagnostic via PNG through Playwright would need another page;
 // keep a simple JSON summary next to a PPM for tools that can open it.
const summary = {
  before: beforePath,
  after: afterPath,
  pixels: a.w * a.h,
  differing,
  maxDelta,
  tolerance,
  rawBefore: beforeSvg.length,
  rawAfter: afterSvg.length,
};
writeFileSync(outPath.replace(/\.png$/i, ".json"), JSON.stringify(summary, null, 2));

// Minimal uncompressed PNG-ish: write RGBA dump for inspection if needed.
writeFileSync(outPath.replace(/\.png$/i, ".rgba"), Buffer.from(diff));

console.log(JSON.stringify(summary));
if (differing > 0) {
  console.error(`FAIL: ${differing} pixels differ (max Δ ${maxDelta})`);
  process.exit(1);
}
console.log("pixel-identical");
