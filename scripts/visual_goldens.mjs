#!/usr/bin/env node
/**
 * Visual regression for key Pages views.
 *
 *   node scripts/visual_goldens.mjs
 *   node scripts/visual_goldens.mjs --update
 *
 * Screenshots are compared with Pillow (channel delta and mismatched-pixel
 * ratio). Goldens live in tests/goldens/visual/. Needs the viewer build and
 * `python3 scripts/build-preview-hub.py` first.
 */
import { createServer } from "node:http";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const update = process.argv.includes("--update");
const docs = join(repoRoot, "docs");
const goldenDir = join(repoRoot, "tests/goldens/visual");
const outDir = existsSync("/opt/cursor/artifacts")
  ? join("/opt/cursor/artifacts", "visual-goldens")
  : join(repoRoot, ".cache/visual-goldens");
mkdirSync(outDir, { recursive: true });
mkdirSync(goldenDir, { recursive: true });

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

for (const f of ["index.html", "panels.html", "switch-lab.html", "viewer/index.html"]) {
  if (!existsSync(join(docs, f))) {
    throw new Error(`missing docs/${f} — run python3 scripts/build-preview-hub.py`);
  }
}
const obyvakGlb = join(docs, "models/obyvak.glb");
if (!existsSync(obyvakGlb) || readFileSync(obyvakGlb).subarray(0, 4).toString() !== "glTF") {
  throw new Error(
    "docs/models/obyvak.glb is missing or a Git LFS pointer; run: git lfs pull --include='docs/models/obyvak.glb'",
  );
}

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(docs, path);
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

/** @type {{ id: string, path: string, width: number, height: number, wait?: string }[]} */
const views = [
  { id: "hub-desktop", path: "/", width: 1280, height: 800 },
  { id: "hub-phone", path: "/", width: 390, height: 844 },
  { id: "panels-desktop", path: "/panels.html", width: 1280, height: 800, wait: "panels" },
  { id: "panels-phone", path: "/panels.html", width: 390, height: 844, wait: "panels" },
  { id: "switch-lab-desktop", path: "/switch-lab.html", width: 1280, height: 800, wait: "switch" },
  { id: "viewer-obyvak-desktop", path: "/viewer/?m=obyvak&home=off", width: 1280, height: 800, wait: "viewer" },
];

const browser = await chromium.launch({
  args: ["--disable-lcd-text", "--font-render-hinting=none"],
});
let failed = 0;

try {
  for (const view of views) {
    const page = await browser.newPage({
      viewport: { width: view.width, height: view.height },
      deviceScaleFactor: 1,
      colorScheme: "light",
      reducedMotion: "reduce",
    });
    await page.goto(`${base}${view.path}`, { waitUntil: "networkidle" });
    await page.addStyleTag({
      content: "*{animation:none!important;transition:none!important;caret-color:transparent!important}",
    });
    if (view.wait === "panels") {
      await page.waitForFunction(() => window.__panelsApp?.activeId, null, { timeout: 20000 });
      await page.waitForFunction(() => !!document.querySelector("#canvas svg"), null, { timeout: 20000 });
    } else if (view.wait === "switch") {
      await page.waitForFunction(() => window.__switchLab?.snapshot, null, { timeout: 20000 });
    } else if (view.wait === "viewer") {
      await page.waitForSelector("#sheet", { timeout: 20000 });
      await page.waitForSelector("canvas", { timeout: 20000 });
      // Parts appear only after the GLB parses. An LFS pointer leaves the
      // chrome up and paints a JSON error instead of the model.
      await page.waitForFunction(
        () => (document.querySelector("#parts")?.textContent || "").includes("Shell"),
        null,
        { timeout: 60000 },
      );
      await page.waitForTimeout(1500);
    }
    const shot = join(outDir, `${view.id}.png`);
    await page.screenshot({ path: shot, fullPage: false });
    await page.close();

    const golden = join(goldenDir, `${view.id}.png`);
    if (update) {
      writeFileSync(golden, readFileSync(shot));
      console.log(`wrote ${golden}`);
      continue;
    }
    if (!existsSync(golden)) {
      console.error(`missing golden ${golden}`);
      failed += 1;
      continue;
    }
    const diff = join(outDir, `${view.id}.diff.png`);
    const result = spawnSync(
      "python3",
      [
        join(repoRoot, "scripts/visual_diff.py"),
        golden,
        shot,
        diff,
        view.wait === "viewer" ? "0.02" : "0.004",
      ],
      { encoding: "utf8" },
    );
    process.stdout.write(result.stdout || "");
    process.stderr.write(result.stderr || "");
    if (result.status !== 0) {
      console.error(`diff ${view.id}`);
      failed += 1;
    } else {
      console.log(`ok   ${view.id}`);
    }
  }
} finally {
  await browser.close();
  server.close();
}

if (failed) {
  console.error(
    "\nVisual goldens differ. If intentional:\n  node scripts/visual_goldens.mjs --update",
  );
  process.exit(1);
}
if (!update) console.log("all visual goldens ok");
