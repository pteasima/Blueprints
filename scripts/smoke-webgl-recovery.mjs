/**
 * Phone-profile regression (390×844, 3× display, 4× CPU throttle), production bundle:
 * - forced WebGL context loss and restore keep camera, visibility and the rendered picture
 * - three Realistic ↔ Solid cycles return renderer.info textures and geometries to baseline
 *
 * Run from repo root after npm run build in src/blueprints/viewer and
 * python3 scripts/build-preview-hub.py:
 *   node scripts/smoke-webgl-recovery.mjs
 * SMOKE_OUT=<dir> saves screenshots and memory measurements.
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");
const root = join(repoRoot, "docs");
const outDir = process.env.SMOKE_OUT || join(repoRoot, ".cache/smoke-webgl");
mkdirSync(outDir, { recursive: true });
const C10_GID = "0rrGAra69KtRb32JPs4SoS";

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".css": "text/css",
  ".yaml": "text/yaml",
  ".yml": "text/yaml",
  ".png": "image/png",
};

if (!existsSync(join(root, "viewer/viewer.js"))) {
  throw new Error(
    "docs/viewer/viewer.js missing; run npm run build in src/blueprints/viewer and python3 scripts/build-preview-hub.py",
  );
}
if (!existsSync(join(root, "models/ground_floor.glb")) || statSync(join(root, "models/ground_floor.glb")).size < 1000) {
  throw new Error("docs/models/ground_floor.glb missing or still an LFS pointer; git lfs pull");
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
const url = (m) => `${base}/viewer/?m=${m}&home=off&lang=en`;

/** Estimate GPU allocations from WebGL2 calls. Includes buffers, textures and renderbuffers. */
function trackGpu() {
  const proto = window.WebGL2RenderingContext.prototype;
  const objects = new Map(); // object -> Map(level key -> bytes)
  const stats = { current: 0, peak: 0 };
  const bytesPerPixel = (f) => {
    switch (f) {
      case 0x8814: case 0x1406: // RGBA32F, FLOAT
      case 0x8d66: case 0x8d68: case 0x8c42: case 0x8d8e:
        return 16;
      case 0x8815: return 12; // RGB32F
      case 0x881a: case 0x881b: case 0x140b: // RGBA16F, RGB16F, HALF_FLOAT
      case 0x822f: case 0x8230: case 0x8d99:
        return 8;
      case 0x1909: case 0x1903: case 0x8229: return 1;
      case 0x8227: case 0x822b: case 0x81a5: case 0x8d62: return 2;
      default: return 4;
    }
  };
  const set = (obj, key, bytes) => {
    if (!obj) return;
    let levels = objects.get(obj);
    if (!levels) { levels = new Map(); objects.set(obj, levels); }
    stats.current += bytes - (levels.get(key) || 0);
    levels.set(key, bytes);
    stats.peak = Math.max(stats.peak, stats.current);
  };
  const clear = () => { objects.clear(); stats.current = 0; };
  const wrap = (name, after) => {
    const orig = proto[name];
    proto[name] = function (...args) {
      const result = orig.apply(this, args);
      try { after.call(this, args); } catch { /* measurement must not break rendering */ }
      return result;
    };
  };
  // Track bindings locally: getParameter on every allocation stalls the GPU.
  const bindings = new WeakMap();
  const state = (gl) => {
    let st = bindings.get(gl);
    if (!st) {
      st = { buffers: new Map(), textures: new Map(), unit: 0, renderbuffer: null };
      bindings.set(gl, st);
    }
    return st;
  };
  wrap("bindBuffer", function ([target, buffer]) { state(this).buffers.set(target, buffer); });
  wrap("activeTexture", function ([unit]) { state(this).unit = unit; });
  wrap("bindTexture", function ([target, tex]) {
    const st = state(this);
    st.textures.set(st.unit + ":" + target, tex);
  });
  wrap("bindRenderbuffer", function ([target, rb]) { state(this).renderbuffer = rb; });
  const boundTexture = (gl, target) => {
    if (target >= gl.TEXTURE_CUBE_MAP_POSITIVE_X && target <= gl.TEXTURE_CUBE_MAP_NEGATIVE_Z) target = gl.TEXTURE_CUBE_MAP;
    const st = state(gl);
    return st.textures.get(st.unit + ":" + target) || null;
  };
  wrap("bufferData", function ([target, data]) {
    set(state(this).buffers.get(target), "buffer", typeof data === "number" ? data : data?.byteLength || 0);
  });
  wrap("texImage2D", function (args) {
    const [target, level, internal] = args;
    const sized = args.length >= 8;
    const src = sized ? null : args[args.length - 1];
    const w = sized ? args[3] : src?.width || src?.videoWidth || 0;
    const h = sized ? args[4] : src?.height || src?.videoHeight || 0;
    let bpp = bytesPerPixel(internal);
    if (!sized) {
      const type = args[4];
      if (internal === this.RGBA || internal === this.RGB) bpp = bytesPerPixel(type === this.FLOAT || type === this.HALF_FLOAT ? type : internal);
    } else if (internal === this.RGBA || internal === this.RGB) {
      const type = args[7];
      if (type === this.FLOAT || type === this.HALF_FLOAT) bpp = bytesPerPixel(type);
    }
    set(boundTexture(this, target), target + ":" + level, w * h * bpp);
  });
  wrap("texImage3D", function ([target, level, internal, w, h, d]) {
    set(boundTexture(this, target), target + ":" + level, w * h * d * bytesPerPixel(internal));
  });
  wrap("compressedTexImage2D", function ([target, level, , , , , data]) {
    set(boundTexture(this, target), target + ":" + level, data?.byteLength || 0);
  });
  for (const name of ["texStorage2D", "texStorage3D"]) {
    wrap(name, function ([target, levels, internal, w, h, d]) {
      const tex = boundTexture(this, target);
      const multiplier = name === "texStorage3D" ? d : target === this.TEXTURE_CUBE_MAP ? 6 : 1;
      for (let l = 0; l < levels; l++) {
        set(tex, "storage:" + l, Math.max(1, w >> l) * Math.max(1, h >> l) * multiplier * bytesPerPixel(internal));
      }
    });
  }
  wrap("generateMipmap", function ([target]) {
    const tex = boundTexture(this, target);
    const levels = objects.get(tex);
    if (!levels) return;
    for (const [key, size] of [...levels]) {
      if (key.endsWith(":0")) set(tex, key + ":mips", Math.round(size / 3));
    }
  });
  wrap("renderbufferStorage", function ([target, internal, w, h]) {
    set(state(this).renderbuffer, "rb", w * h * bytesPerPixel(internal));
  });
  wrap("renderbufferStorageMultisample", function ([target, samples, internal, w, h]) {
    const max = this.getParameter(this.MAX_SAMPLES);
    set(state(this).renderbuffer, "rb", w * h * bytesPerPixel(internal) * Math.max(1, Math.min(samples, max)));
  });
  for (const name of ["deleteBuffer", "deleteTexture", "deleteRenderbuffer"]) {
    wrap(name, function ([obj]) {
      const levels = objects.get(obj);
      if (!levels) return;
      for (const size of levels.values()) stats.current -= size;
      objects.delete(obj);
    });
  }
  document.addEventListener("webglcontextlost", clear, true);
  const memory = { stats, peakHeap: 0 };
  setInterval(() => {
    const heap = performance.memory?.usedJSHeapSize || 0;
    memory.peakHeap = Math.max(memory.peakHeap, heap);
  }, 200);
  window.__smokeMemory = memory;
}

const launchArgs = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-precise-memory-info"];
let browser;
try {
  browser = await chromium.launch({ args: launchArgs });
} catch (err) {
  if (!existsSync("/usr/bin/google-chrome")) throw err;
  browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: launchArgs });
}

const report = [];
let failed = false;
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: "en-US",
  });
  await context.addInitScript(trackGpu);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  async function ready() {
    await page.waitForFunction(() => window.BlueprintsViewer?.parts?.size > 0, null, { timeout: 120000 });
  }

  /** Wait until resource counts stop changing, with a bounded wait. */
  async function settle(label) {
    let last = "";
    let stable = 0;
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(700);
      const now = await page.evaluate(() => {
        const V = window.BlueprintsViewer;
        let objects = 0;
        V.scene.traverse(() => { objects++; });
        return JSON.stringify([V.rendererInfo.memory, objects, V.getPeelQuality()]);
      });
      stable = now === last ? stable + 1 : 0;
      last = now;
      if (stable >= 2) break;
    }
    return sample(label);
  }

  async function sample(label) {
    await cdp.send("HeapProfiler.collectGarbage");
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    const data = await page.evaluate(() => {
      const V = window.BlueprintsViewer;
      const c = document.querySelector("canvas");
      const m = window.__smokeMemory;
      const info = V.rendererInfo;
      const drawingBuffer = c.width * c.height * (4 + 4) * (4 + 1);
      return {
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        pixelRatio: info.pixelRatio,
        camera: {
          position: V.camera.position.toArray(),
          quaternion: V.camera.quaternion.toArray(),
          target: V.controls.target.toArray(),
          zoom: V.camera.zoom,
        },
        hidden: V.visibility.hiddenMeshCount(),
        visibility: V.visibility.state(),
        frames: V.frameStats.frames,
        gpuBytes: m.stats.current + drawingBuffer,
        peakGpuBytes: m.stats.peak + drawingBuffer,
        peakHeapBytes: Math.max(m.peakHeap, performance.memory?.usedJSHeapSize || 0),
      };
    });
    const row = { label, ...data, heapBytes: usedSize };
    report.push(row);
    console.log(label, JSON.stringify({
      geometries: row.geometries, textures: row.textures,
      heapMB: +(row.heapBytes / 1048576).toFixed(1),
      peakHeapMB: +(row.peakHeapBytes / 1048576).toFixed(1),
      gpuMB: +(row.gpuBytes / 1048576).toFixed(1),
      peakGpuMB: +(row.peakGpuBytes / 1048576).toFixed(1),
      hidden: row.hidden,
    }));
    return row;
  }

  /** Downsampled canvas pixels. The renderer preserves its drawing buffer. */
  const pixels = () => page.evaluate(() => {
    const c = document.querySelector("canvas");
    const t = document.createElement("canvas");
    t.width = 195; t.height = 422;
    const g = t.getContext("2d");
    g.drawImage(c, 0, 0, t.width, t.height);
    return Array.from(g.getImageData(0, 0, t.width, t.height).data);
  });
  function diff(a, b) {
    let changed = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3])) > 12) changed++;
    }
    return changed / (a.length / 4);
  }
  // Screenshots are for local review; CI only needs the pixel and resource checks.
  const shot = async (name) => {
    if (process.env.SMOKE_OUT) await page.screenshot({ path: join(outDir, name + ".png"), timeout: 120000 });
  };
  const counts = (s) => ({ geometries: s.geometries, textures: s.textures });

  async function setMode(mode, label) {
    await page.evaluate((m) => document.querySelector(`#mats button[data-mode="${m}"]`).click(), mode);
    await page.waitForFunction((m) => {
      const floor = window.BlueprintsViewer.scene.getObjectByName("RealisticStageFloor");
      return m === "realistic" ? Boolean(floor?.visible) : !floor?.visible;
    }, mode, { timeout: 120000 });
    if (mode === "realistic") {
      await page.waitForFunction(() => window.BlueprintsViewer.rendererInfo.memory.textures > 10, null, { timeout: 60000 });
    }
    return settle(label);
  }

  /** Orbit controls can change the last floating-point bits on each frame. */
  function assertCamera(actual, expected, message) {
    const flat = (c) => [...c.position, ...c.quaternion, ...c.target, c.zoom];
    const a = flat(actual), b = flat(expected);
    assert.ok(a.every((v, i) => Math.abs(v - b[i]) < 1e-6),
      message + ": " + JSON.stringify({ actual, expected }));
  }

  async function loseAndRestore(name) {
    const before = await settle(name + " before loss");
    const beforePixels = await pixels();
    await shot(name + "-before");
    await page.evaluate(() => {
      const c = document.querySelector("canvas");
      const gl = c.getContext("webgl2");
      window.__lose = gl.getExtension("WEBGL_lose_context");
      if (!window.__lose) throw new Error("WEBGL_lose_context unavailable");
      window.__events = [];
      c.addEventListener("webglcontextlost", (e) => window.__events.push("lost"), { once: true });
      c.addEventListener("webglcontextrestored", () => window.__events.push("restored"), { once: true });
      window.__lose.loseContext();
    });
    await page.waitForFunction(() => window.__events.includes("lost"), null, { timeout: 30000 });
    await page.waitForTimeout(300);
    const note = await page.evaluate(() => {
      const n = document.getElementById("bp-context-loss");
      return n && !n.hidden ? n.textContent : null;
    });
    await shot(name + "-lost");
    await page.evaluate(() => window.__lose.restoreContext());
    await page.waitForFunction(() => window.__events.includes("restored"), null, { timeout: 30000 });
    const after = await settle(name + " after restore");
    const afterPixels = await pixels();
    await shot(name + "-restored");
    const d = diff(beforePixels, afterPixels);
    console.log(name, "picture difference", d.toFixed(4), "note", note);
    assert.ok(after.frames > before.frames, name + ": renderer redrew after restore");
    assertCamera(after.camera, before.camera, name + ": camera restored");
    assert.equal(after.hidden, before.hidden, name + ": hidden mesh count restored");
    assert.deepEqual(after.visibility, before.visibility, name + ": visibility restored");
    assert.ok(after.geometries > 0, name + ": renderer uploaded geometry again");
    assert.ok(d < 0.005, name + ": restored picture differs by " + (d * 100).toFixed(2) + "%");
    assert.ok(note, name + ": message shown while context is lost");
    assert.equal(await page.evaluate(() => {
      const n = document.getElementById("bp-context-loss");
      return Boolean(n && !n.hidden);
    }), false, name + ": message removed after restore");
    return after;
  }

  async function run(name, fn) {
    try { await fn(); } catch (e) {
      failed = true;
      console.error("FAIL " + name + ":", e?.message || e);
    }
  }

  await page.goto(url("ground_floor"), { waitUntil: "domcontentloaded" });
  await ready();
  // Keep the same idle/settled view for every Solid sample.
  const baseline = await settle("baseline solid");
  await run("pixel ratio", async () => assert.equal(baseline.pixelRatio, 1.5));

  await run("material cycles", async () => {
    for (let i = 1; i <= 3; i++) {
      await setMode("realistic", "realistic " + i);
      if (i === 3) break;
      await setMode("solid", "solid " + i);
    }
  });

  await run("realistic context loss", async () => {
    await loseAndRestore("realistic");
    const end = await setMode("solid", "solid 3");
    assert.deepEqual(counts(end), counts(baseline), "renderer.info after three Realistic cycles");
  });

  await run("solid context loss with hidden parts", async () => {
    await page.evaluate((gid) => {
      const V = window.BlueprintsViewer;
      V.controls.target.x += 1;
      V.camera.position.x += 2;
      V.controls.update();
      V.visibility.hideOthers(gid);
      V.frameIso?.();
    }, C10_GID);
    const isolated = await settle("isolated");
    assert.ok(isolated.hidden > 0, "some parts are hidden");
    await loseAndRestore("solid-isolated");
  });

  await run("leave and return to cached page", async () => {
    const before = await settle("page exit before");
    const beforePixels = await pixels();
    const allocated = await page.evaluate(() => window.__smokeMemory.stats.current);
    await page.evaluate(() => {
      window.__pageRestored = false;
      document.querySelector("canvas").addEventListener("webglcontextrestored", () => { window.__pageRestored = true; }, { once: true });
      window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    });
    await page.waitForFunction(() => document.querySelector("canvas").getContext("webgl2").isContextLost(), null, { timeout: 30000 });
    await page.waitForTimeout(300);
    const remaining = await page.evaluate(() => window.__smokeMemory.stats.current);
    console.log("page exit GPU allocations", allocated, "->", remaining);
    assert.equal(remaining, 0, "leaving the page releases GPU allocations");
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
    await page.waitForFunction(() => window.__pageRestored, null, { timeout: 30000 });
    const after = await settle("page return");
    assertCamera(after.camera, before.camera, "cached page camera restored");
    assert.equal(after.hidden, before.hidden);
    assert.ok(after.geometries > 0, "cached page redraws after return");
    assert.ok(diff(beforePixels, await pixels()) < 0.005, "cached page picture restored");
  });

  await run("pagehide without persisted pageshow", async () => {
    // iOS can fire pagehide when the app is backgrounded or the tab is
    // suspended and return without a persisted pageshow. The page is still
    // visible here, so the fallback must restore the context by itself.
    const beforePixels = await pixels();
    await page.evaluate(() => {
      window.__fallbackRestored = false;
      document.querySelector("canvas").addEventListener("webglcontextrestored", () => { window.__fallbackRestored = true; }, { once: true });
      window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    });
    await page.waitForFunction(() => document.querySelector("canvas").getContext("webgl2").isContextLost(), null, { timeout: 30000 });
    await page.waitForTimeout(1000);
    assert.equal(await page.evaluate(() => window.__fallbackRestored), false, "fallback waits about 2 s for a persisted pageshow");
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await page.waitForFunction(() => window.__fallbackRestored, null, { timeout: 10000 });
    const after = await settle("pagehide fallback");
    assert.ok(after.geometries > 0, "fallback redraws");
    assert.ok(diff(beforePixels, await pixels()) < 0.005, "picture restored without persisted pageshow");
    const note = await page.evaluate(() => { const n = document.getElementById("bp-context-loss"); return Boolean(n && !n.hidden); });
    assert.equal(note, false, "restoring note hidden after fallback");
  });

  if (process.env.SMOKE_MODEL_SWITCH || process.argv.includes("--models")) {
    await run("model switch", async () => {
      await setMode("realistic", "switch: ground floor realistic");
      await page.goto(url("obyvak"), { waitUntil: "domcontentloaded" });
      await ready();
      await settle("switch: obyvak");
      await setMode("realistic", "switch: obyvak realistic");
      await page.goto(url("ground_floor"), { waitUntil: "domcontentloaded" });
      await ready();
      await settle("switch: ground floor again");
      await setMode("solid", "switch: ground floor solid");
    });
  }

  await run("page errors", async () => assert.deepEqual(errors, []));
  await context.close();
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  writeFileSync(join(outDir, "memory.json"), JSON.stringify(report, null, 2));
  await browser.close();
  server.close();
}
if (failed) process.exit(1);
console.log("smoke-webgl-recovery.mjs: ok");
