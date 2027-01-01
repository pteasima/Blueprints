/**
 * Headless proof against the *production* viewer build (build.mjs plugins):
 * - lazy chunks mount (switch, edit, walk) — no swallowed ReferenceError
 * - canvas long-press on C10-V opens info with C10-V + English "Wall button"
 * - Reveal / switch-focus zoom moves the camera
 * - Up/Down hold + Down then Up enters blinds mode
 * - Frame moves the camera; Hide then Unhide restores Hide
 *
 * Run (from repo root, after build + hub shell):
 *   npm ci --prefix src/blueprints/viewer && npm run build --prefix src/blueprints/viewer
 *   python3 scripts/build-preview-hub.py
 *   node scripts/smoke-switch-inspector.mjs
 *
 * viewer-js CI runs this after the real bundle build.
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

const C10_GID = "0rrGAra69KtRb32JPs4SoS";
const BLIND_HOLD_MS = 700;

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
const viewerUrl = `${base}/viewer/?m=ground_floor&home=off&lang=en`;

const browser = await chromium.launch();
const results = [];

/**
 * Hold the canvas until `predicate` is true (real ready signal), then release.
 * A fixed sleep races the page's long-press timer under a busy main thread
 * (hideOthers + peel rebuild): Node can pointerup before setTimeout fires.
 * @param {import('playwright').Page} page
 * @param {number} x
 * @param {number} y
 * @param {() => boolean | Promise<boolean>} predicate
 * @param {number} timeoutMs
 */
async function canvasLongPressUntil(page, x, y, predicate, timeoutMs = 10000) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  try {
    await page.waitForFunction(predicate, null, { timeout: timeoutMs });
  } finally {
    await page.mouse.up();
  }
}

/**
 * @param {import('playwright').Page} page
 * @param {string} label
 * @param {number} holdMs
 */
async function holdAction(page, label, holdMs) {
  const handle = await page.evaluateHandle((text) => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => x.textContent === text);
    if (!b) throw new Error(`missing action ${text}`);
    return b;
  }, label);
  const box = await handle.asElement().boundingBox();
  if (!box) throw new Error(`no box for ${label}`);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(holdMs);
  await page.mouse.up();
}

async function run(label, contextOptions) {
  const context = await browser.newContext(contextOptions);
  const page = await context.newPage();
  const logs = [];
  page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
  page.on("pageerror", (e) => logs.push(`[pageerror] ${e}`));

  await page.goto(viewerUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.BlueprintsViewer?.ifc?.projectScreen, null, {
    timeout: 180000,
  });

  const featureFailRe =
    /Viewer feature ".*" did not load|ReferenceError: ctx is not defined/i;
  const featureLoadErrors = () => logs.filter((l) => featureFailRe.test(l));

  // Production-bundle mount smoke (Cody MUST-FIX): every start-up lazy chunk
  // must publish its global, and the console must not show a swallowed load
  // error. Prefer failing on the logged loadFeature error over a bare timeout.
  try {
    await Promise.race([
      page.waitForFunction(
        () =>
          Boolean(window.blueprintsSwitch) &&
          Boolean(window.BlueprintsViewer?.edit) &&
          Boolean(window.BlueprintsViewer?.walk),
        null,
        { timeout: 45000 },
      ),
      (async () => {
        for (;;) {
          const errs = featureLoadErrors();
          if (errs.length) {
            throw new Error(`${label}: lazy feature failed: ${errs.join("; ")}`);
          }
          await page.waitForTimeout(200);
        }
      })(),
    ]);
  } catch (err) {
    const errs = featureLoadErrors();
    if (errs.length) {
      throw new Error(`${label}: lazy feature failed: ${errs.join("; ")}`);
    }
    throw new Error(
      `${label}: start-up lazy chunks did not mount (need blueprintsSwitch, BlueprintsViewer.edit, BlueprintsViewer.walk): ${err}`,
    );
  }

  try {
    await Promise.race([
      page.evaluate(() => window.BlueprintsViewer.featuresReady),
      page.waitForTimeout(15000).then(() => {
        throw new Error("featuresReady timed out");
      }),
    ]);
  } catch (err) {
    const errs = featureLoadErrors();
    if (errs.length) {
      throw new Error(`${label}: featuresReady rejected / lazy feature failed: ${errs.join("; ")}`);
    }
    throw err;
  }

  if (featureLoadErrors().length) {
    throw new Error(`${label}: lazy feature failed: ${featureLoadErrors().join("; ")}`);
  }

  // Reveal / switch-focus zoom (inspect flies along the wall normal).
  const camBeforeReveal = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());
  await page.evaluate((gid) => {
    window.BlueprintsViewer.ifc.inspect({ globalId: gid });
  }, C10_GID);
  await page.waitForSelector(".bp-switch-panel", { timeout: 10000 });
  await page.waitForTimeout(800);
  const camAfterReveal = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());
  const revealZoomed =
    JSON.stringify(camBeforeReveal?.position) !== JSON.stringify(camAfterReveal?.position) ||
    JSON.stringify(camBeforeReveal?.target) !== JSON.stringify(camAfterReveal?.target);

  // Leave info (restores orbit), isolate the switch, frame iso, canvas long-press.
  await page.click(".ifc-back");
  await page.waitForFunction(() => !document.querySelector(".bp-switch-panel"), null, {
    timeout: 5000,
  });
  // Wait until the leave fly finishes, then for a settled orbit pose.
  // Do not JSON.stringify camera vectors: OrbitControls can ULP-jitter the
  // target (~1e-15) after a fly, so exact equality never reaches N frames
  // (worse under main-thread load from default-on lazy layers).
  await page.waitForFunction(
    () => {
      const api = window.BlueprintsViewer;
      if (!api?.cameraState?.state) return false;
      if (api.cameraState.flying?.()) {
        window.__smokeCamStableFrames = 0;
        window.__smokeCamPrev = null;
        return false;
      }
      const st = api.cameraState.state();
      const prev = window.__smokeCamPrev;
      const eps = 1e-6;
      const near = (a, b) =>
        Array.isArray(a) &&
        Array.isArray(b) &&
        a.length === b.length &&
        a.every((v, i) => Math.abs(Number(v) - Number(b[i])) <= eps);
      if (
        !prev ||
        !near(prev.position, st.position) ||
        !near(prev.target, st.target)
      ) {
        window.__smokeCamPrev = {
          position: st.position.slice(),
          target: st.target.slice(),
        };
        window.__smokeCamStableFrames = 0;
        return false;
      }
      window.__smokeCamStableFrames = (window.__smokeCamStableFrames || 0) + 1;
      return window.__smokeCamStableFrames >= 4;
    },
    null,
    { timeout: 15000 },
  );
  await page.evaluate((gid) => {
    window.BlueprintsViewer.visibility.hideOthers(gid);
    window.BlueprintsViewer.frameIso?.();
  }, C10_GID);
  // Two frames so hideOthers visibility + frameIso apply before projectScreen.
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  // The fitted Iso camera is closer, and from there the locked wall W-031
  // hides C10-V. The viewer does not inspect through walls, so look at the
  // switch from directly in front of it (the switch faces +X).
  await page.evaluate(() => {
    const V = window.BlueprintsViewer;
    let center = null;
    V.scene.traverse((o) => {
      if (center || !o.isMesh) return;
      let belongs = false;
      for (let n = o; n; n = n.parent) {
        if ((n.name || "").startsWith("switch__C10-V__")) belongs = true;
      }
      if (!belongs || !o.geometry) return;
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      o.updateWorldMatrix(true, false);
      center = g.boundingBox.getCenter(V.camera.position.clone()).applyMatrix4(o.matrixWorld);
    });
    if (!center) throw new Error("switch C10-V mesh not found");
    const position = center.clone();
    position.x += 1;
    window.blueprintSetView({ projection: "perspective", target: center.toArray(), position: position.toArray() });
  });
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
  const pt = await page.evaluate((gid) => window.BlueprintsViewer.ifc.projectScreen(gid), C10_GID);
  if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) {
    throw new Error(`${label}: projectScreen failed for C10-V (${JSON.stringify(pt)})`);
  }
  // Keep the pointer down until the inspector is actually open (ready signal).
  // Do not sleep a fixed hold ms — that races the page long-press timer when
  // the main thread is busy after hideOthers/peel.
  await page.evaluate(() => {
    window.__smokeEvents = [];
    for (const type of ["pointerdown", "pointerup", "pointercancel"]) {
      window.addEventListener(type, (e) => {
        const t = e.target;
        window.__smokeEvents.push({
          type,
          x: e.clientX,
          y: e.clientY,
          target: t?.id || t?.className || t?.tagName,
          time: Math.round(performance.now()),
        });
      }, true);
    }
  });
  try {
    await canvasLongPressUntil(
      page,
      pt.x,
      pt.y,
      () => document.querySelector(".bp-switch-panel") && document.querySelector(".ifc-name"),
      10000,
    );
  } catch (err) {
    // Report what was under the pointer, so a CI-only failure can be diagnosed.
    const diag = await page.evaluate(({ pt, gid }) => {
      const V = window.BlueprintsViewer;
      const c = V.camera;
      const canvas = document.querySelector("canvas");
      const rect = canvas.getBoundingClientRect();
      const nx = ((pt.x - rect.left) / rect.width) * 2 - 1;
      const ny = -((pt.y - rect.top) / rect.height) * 2 + 1;
      const near = c.position.clone().set(nx, ny, -1).unproject(c);
      const far = c.position.clone().set(nx, ny, 1).unproject(c);
      const origin = c.isOrthographicCamera ? near : c.position.clone();
      const dir = c.isOrthographicCamera
        ? far.clone().sub(near).normalize()
        : far.clone().sub(origin).normalize();
      const meshes = [];
      const hits = [];
      let count = 0;
      V.scene.updateMatrixWorld(true);
      V.scene.traverseVisible((o) => {
        if (!(o.isMesh || o.isLine) || !o.geometry) return;
        count += 1;
        const g = o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const bb = g.boundingBox;
        if (meshes.length < 40) {
          meshes.push({
            name: o.name,
            parent: o.parent?.name,
            type: o.type,
            min: bb ? c.position.clone().copy(bb.min).applyMatrix4(o.matrixWorld).toArray().map((v) => +v.toFixed(3)) : null,
            max: bb ? c.position.clone().copy(bb.max).applyMatrix4(o.matrixWorld).toArray().map((v) => +v.toFixed(3)) : null,
            data: Object.keys(o.userData || {}).filter((k) => /^(bp|is)/.test(k)),
          });
        }
        if (!o.isMesh || o.isInstancedMesh || !g.attributes?.position) return;
        const pos = g.attributes.position;
        const idx = g.index;
        const n = idx ? idx.count : pos.count;
        if (n > 30000) return;
        const vertex = (i) =>
          c.position.clone().fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld);
        let best = Infinity;
        for (let i = 0; i + 2 < n; i += 3) {
          const a = vertex(i);
          const e1 = vertex(i + 1).sub(a);
          const e2 = vertex(i + 2).sub(a);
          const h = dir.clone().cross(e2);
          const det = e1.dot(h);
          if (Math.abs(det) < 1e-12) continue;
          const sv = origin.clone().sub(a);
          const u = sv.dot(h) / det;
          if (u < 0 || u > 1) continue;
          const q = sv.cross(e1);
          const v = dir.dot(q) / det;
          if (v < 0 || u + v > 1) continue;
          const t = e2.dot(q) / det;
          if (t > 0 && t < best) best = t;
        }
        if (Number.isFinite(best)) hits.push({ name: o.name, parent: o.parent?.name, distance: +best.toFixed(4) });
      });
      hits.sort((a, b) => a.distance - b.distance);
      return {
        pt,
        now: V.ifc.projectScreen(gid),
        elements: document.elementsFromPoint(pt.x, pt.y).map((e) => e.id || e.className || e.tagName),
        state: V.cameraState.state(),
        camera: { type: c.type, near: c.near, far: c.far, fov: c.fov, zoom: c.zoom, view: c.view, up: c.up.toArray() },
        events: window.__smokeEvents,
        info: document.querySelector(".ifc-name")?.textContent || null,
        count,
        hits: hits.slice(0, 20),
        meshes,
      };
    }, { pt, gid: C10_GID }).catch((e) => ({ diagnosticError: String(e) }));
    console.error(label, "long-press did not open the inspector", JSON.stringify(diag));
    console.error(logs.slice(-30).join("\n"));
    throw err;
  }

  const info = await page.evaluate(() => ({
    title: document.querySelector(".ifc-name")?.textContent || "",
    nameLine: [...document.querySelectorAll(".ifc-line")].map((n) => n.innerText),
    actions: [...document.querySelectorAll(".ifc-action")].map((b) => b.textContent),
    switchPanel: Boolean(document.querySelector(".bp-switch-panel")),
    switchHostText: document.querySelector(".bp-switch-host")?.innerText || "",
  }));

  await page.screenshot({ path: join(outDir, `switch-info-${label}.png`), fullPage: true });

  // Up/Down are holdable inspector actions (pointerdown/up). A short Up then a
  // long Down must drive the C-machine (single rocker id is "rocker").
  if (!info.actions.includes("Up") || !info.actions.includes("Down")) {
    throw new Error(`${label}: missing Up/Down actions (${info.actions.join(",")})`);
  }
  await holdAction(page, "Up", 80);
  await page.waitForTimeout(150);
  // Switch Playground grammar (Home core, 2027-01-01): Down then quick Up enters
  // blinds mode (long Down now resets the room). Pointer events go to the
  // button itself; the sheet scrolls buttons so screen positions are unreliable.
  await page.evaluate(async () => {
    const press = (text) => {
      const b = [...document.querySelectorAll(".ifc-action")].find((x) => x.textContent === text);
      const r = b.getBoundingClientRect();
      b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0, buttons: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, pointerId: 7, pointerType: "mouse", button: 0 }));
    };
    press("Down");
    press("Up");
  });
  await page.waitForTimeout(200);
  const afterBlind = await page.evaluate((gid) => {
    const snap = window.blueprintsSwitch.snapshot(gid, "rocker");
    const panel = document.querySelector(".bp-switch-host")?.innerText || "";
    return { state: snap?.state || "", panel, recent: (snap?.recent || []).map((a) => a.name) };
  }, C10_GID);
  const enteredBlind =
    afterBlind.state === "BLINDS_IDLE" ||
    /^BLIND_/.test(afterBlind.state) ||
    afterBlind.recent.includes("BLIND_MODE_ENTER") ||
    /BLIND_|Blind mode|BLIND_MODE_ENTER/i.test(afterBlind.panel);

  const beforeFrame = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => /Frame|Přejít/i.test(x.textContent || ""));
    b?.click();
  });
  await page.waitForTimeout(700);
  const afterFrame = await page.evaluate(() => window.BlueprintsViewer.cameraState.state());
  const frameMoved =
    JSON.stringify(beforeFrame?.position) !== JSON.stringify(afterFrame?.position) ||
    JSON.stringify(beforeFrame?.target) !== JSON.stringify(afterFrame?.target);

  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => /Hide this|Skrýt toto/i.test(x.textContent || ""));
    b?.click();
  });
  await page.waitForTimeout(300);
  const afterHide = await page.evaluate(() =>
    [...document.querySelectorAll(".ifc-action")].map((b) => b.textContent),
  );

  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".ifc-action")].find((x) => /Unhide this|Zobrazit toto/i.test(x.textContent || ""));
    b?.click();
  });
  await page.waitForTimeout(300);
  const afterUnhide = await page.evaluate(() =>
    [...document.querySelectorAll(".ifc-action")].map((b) => b.textContent),
  );

  const switchErrors = logs.filter((l) => /switchMachine|ctx is not|TypeError|pageerror/i.test(l));
  const row = {
    label,
    title: info.title,
    hasC10: /C10-V/.test(info.title) || info.nameLine.some((l) => /C10-V/.test(l)),
    hasEnglishWallButton: /Wall button/i.test(info.title) || info.nameLine.some((l) => /Wall button/i.test(l)),
    noCzechVypinacInTitle: !/Vypínač|Vypinac/i.test(info.title),
    switchPanel: info.switchPanel,
    revealZoomed,
    enteredBlind,
    afterBlindState: afterBlind.state,
    afterBlindRecent: afterBlind.recent,
    frameMoved,
    actionsAfterHide: afterHide,
    hasUnhide: afterHide.some((a) => /Unhide this|Zobrazit toto/i.test(a)),
    hasHideAgain: afterUnhide.some((a) => /Hide this|Skrýt toto/i.test(a)),
    switchErrors,
  };
  results.push(row);

  const fail = [];
  if (!row.hasC10) fail.push("missing C10-V");
  if (!row.hasEnglishWallButton) fail.push("missing English Wall button");
  if (!row.noCzechVypinacInTitle) fail.push("Czech Vypínač still in title");
  if (!row.switchPanel) fail.push("no switch panel");
  if (!row.revealZoomed) fail.push("Reveal/switch-focus did not move camera");
  if (!row.enteredBlind) fail.push("Down then Up did not enter blinds mode");
  if (!row.frameMoved) fail.push("Frame did not move camera");
  if (!row.hasUnhide) fail.push("Hide removed Unhide/actions");
  if (!row.hasHideAgain) fail.push("Unhide did not restore Hide this");
  if (row.switchErrors.length) fail.push(`errors: ${row.switchErrors.join("; ")}`);
  if (fail.length) {
    console.error(label, "FAIL", fail, row);
    throw new Error(`${label}: ${fail.join(", ")}`);
  }
  console.log(label, "ok", {
    title: row.title,
    revealZoomed: row.revealZoomed,
    enteredBlind: row.enteredBlind,
    frameMoved: row.frameMoved,
  });
  await context.close();
}

await run("desktop", { viewport: { width: 1280, height: 800 }, locale: "en-US" });
await run("iphone", { ...devices["iPhone 13"], locale: "en-US" });

writeFileSync(join(outDir, "smoke-switch-inspector.json"), JSON.stringify(results, null, 2));
await browser.close();
server.close();
console.log("smoke-switch-inspector.mjs: ok");
