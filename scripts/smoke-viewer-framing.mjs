/**
 * Smoke: the default camera fits the visible model, and the phone toolbar is
 * one row with no label underneath it.
 *
 *   node scripts/smoke-viewer-framing.mjs
 *
 * Serves docs/ and opens the viewer at phone portrait (390x844), phone
 * landscape (844x390) and desktop (1440x900). For the default Iso view and the
 * Front / Side / Top presets it checks that the projected bounding box of the
 * visible model stays in the area not covered by controls and fills at least
 * MIN_SHARE of that area in its limiting dimension. Every named scene is
 * checked for labels overlapping the toolbar.
 *
 * Optional environment: VIEWER_BASE_URL (check a deployed preview),
 * VIEWER_OUT (screenshot directory), VIEWER_VIEWPORTS (e.g. phone,desktop),
 * VIEWER_CAPTURE_ONLY=1 (screenshots and measurements without assertions).
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join, resolve } from "node:path";

const repoRoot = process.cwd();
const require = createRequire(join(repoRoot, "src/blueprints/viewer/package.json"));
const { chromium } = require("playwright");

const MIN_SHARE = 0.75;
const root = join(repoRoot, "docs");
const outDir = process.env.VIEWER_OUT || join(repoRoot, ".cache/smoke-viewer-framing");
const captureOnly = process.env.VIEWER_CAPTURE_ONLY === "1";
mkdirSync(outDir, { recursive: true });

const mime = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".glb": "model/gltf-binary", ".css": "text/css", ".png": "image/png",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".yaml": "text/yaml",
  ".wasm": "application/wasm",
};
const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
  if (path.endsWith("/")) path += "index.html";
  try {
    const file = resolve(root, "." + path);
    if (!file.startsWith(root) || !statSync(file).isFile()) throw new Error("missing");
    res.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404);
    res.end("missing");
  }
});
let base = process.env.VIEWER_BASE_URL?.replace(/\/+$/, "");
if (!base) {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
}

const ALL_VIEWPORTS = [
  { name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: "landscape", viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
  { name: "desktop", viewport: { width: 1440, height: 900 } },
];
const wanted = process.env.VIEWER_VIEWPORTS?.split(",");
const VIEWPORTS = ALL_VIEWPORTS.filter((v) => !wanted || wanted.includes(v.name));

const models = JSON.parse(readFileSync(join(root, "models/manifest.json"), "utf8"))
  .map((m) => m.id)
  .filter((id) => {
    if (process.env.VIEWER_BASE_URL) return true;
    const path = join(root, "models", id + ".glb");
    const ok = existsSync(path) && statSync(path).size > 1000;
    if (!ok) console.log(`skip ${id}: GLB is an LFS pointer`);
    return ok;
  });

const failures = [];
const measurements = [];
let checks = 0;
function check(ok, msg) {
  checks += 1;
  if (!ok) failures.push(msg);
  if (!ok || process.env.VIEWER_VERBOSE) console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
}
function fmt(b) {
  return [b.x, b.y, b.x + b.w, b.y + b.h].map((v) => Math.round(v)).join(",");
}

async function settle(page) {
  await page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    let last = "";
    let stable = 0;
    for (let i = 0; i < 60 && stable < 4; i += 1) {
      await frame();
      await new Promise((r) => setTimeout(r, 60));
      const V = window.BlueprintsViewer;
      const c = V.camera;
      const sig = [
        ...c.position.toArray(), ...c.quaternion.toArray(), ...c.projectionMatrix.elements,
        document.getElementById("top-chrome")?.getBoundingClientRect().height,
      ].map((v) => (typeof v === "number" ? v.toFixed(4) : "")).join(",");
      stable = sig === last && i >= 5 ? stable + 1 : 0;
      last = sig;
    }
    await frame();
    await frame();
  });
}

async function waitReady(page) {
  await page.waitForFunction(() => {
    const V = window.BlueprintsViewer;
    return V && V.rendererInfo && V.frameStats?.frames > 0 &&
      V.scene?.children.some((c) => c.name === "VerticalExaggeration" && c.children.length > 0);
  }, null, { timeout: 120000 });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await settle(page);
}

/** Measure the rendered geometry itself, in CSS pixels. */
async function measure(page) {
  return page.evaluate(() => {
    const V = window.BlueprintsViewer;
    const cam = V.camera;
    cam.updateMatrixWorld(true);
    const canvas = document.getElementById("c");
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const v = cam.position.clone();
    const empty = () => ({ minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
    const add = (b, x, y, z, matrix) => {
      v.set(x, y, z).applyMatrix4(matrix).project(cam);
      const sx = ((v.x + 1) / 2) * W;
      const sy = ((1 - v.y) / 2) * H;
      b.minX = Math.min(b.minX, sx); b.maxX = Math.max(b.maxX, sx);
      b.minY = Math.min(b.minY, sy); b.maxY = Math.max(b.maxY, sy);
    };
    const rect = (b) => ({ x: b.minX, y: b.minY, w: b.maxX - b.minX, h: b.maxY - b.minY });

    // Union of visible meshes as one world box, then project its corners.
    const roots = V.scene.children.filter((c) => c.name === "VerticalExaggeration");
    const lo = [Infinity, Infinity, Infinity];
    const hi = [-Infinity, -Infinity, -Infinity];
    let meshes = 0;
    const visit = (obj) => {
      if (!obj.visible || obj.userData?.bpWalkFigure) return;
      if (obj.isMesh && obj.geometry && !obj.userData?.isEdgeOverlay) {
        const g = obj.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const bb = g.boundingBox;
        if (bb && !bb.isEmpty()) {
          meshes += 1;
          for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
            v.set(x, y, z).applyMatrix4(obj.matrixWorld).toArray().forEach((n, i) => {
              lo[i] = Math.min(lo[i], n);
              hi[i] = Math.max(hi[i], n);
            });
          }
        }
      }
      for (const c of obj.children) visit(c);
    };
    for (const r of roots) {
      r.updateWorldMatrix(true, true);
      visit(r);
    }
    const mb = empty();
    const identity = cam.matrixWorld.clone().identity();
    if (meshes) {
      for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) add(mb, x, y, z, identity);
    }

    const visible = (el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 0 && r.height > 0;
    };
    // Do not filter by [hidden]: a hidden button that is still displayed is a bug.
    const buttons = [...document.querySelectorAll("#top-chrome a, #top-chrome button")].filter(visible).map((b) => {
      const r = b.getBoundingClientRect();
      return {
        id: b.id,
        text: (b.textContent || "").trim(),
        aria: b.getAttribute("aria-label") || "",
        hidden: b.hidden,
        x: r.x, y: r.y, w: r.width, h: r.height,
      };
    });
    const rows = [];
    for (const b of buttons) if (!rows.some((y) => Math.abs(y - b.y) < 8)) rows.push(b.y);

    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;padding:var(--safe-t,0px) var(--safe-r,0px) var(--safe-b,0px) var(--safe-l,0px)";
    document.body.append(probe);
    const ps = getComputedStyle(probe);
    const safe = {
      top: parseFloat(ps.paddingTop) || 0,
      right: parseFloat(ps.paddingRight) || 0,
      bottom: parseFloat(ps.paddingBottom) || 0,
      left: parseFloat(ps.paddingLeft) || 0,
    };
    probe.remove();

    const labels = [];
    const group = V.scene.getObjectByName("Annotations");
    if (group && group.visible) {
      group.updateWorldMatrix(true, true);
      group.traverse((o) => {
        if (!o.isMesh || !o.visible || !o.userData?.cssWidth) return;
        const g = o.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        const bb = g.boundingBox;
        const b = empty();
        for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) add(b, x, y, 0, o.matrixWorld);
        labels.push({ kind: o.userData.anchor || "label", ...rect(b) });
      });
    }

    const sheet = document.getElementById("sheet");
    const sr = sheet?.getBoundingClientRect();
    const area = {
      left: safe.left,
      top: Math.max(safe.top, ...buttons.map((b) => b.y + b.h)),
      right: W - safe.right,
      bottom: H - safe.bottom,
    };
    if (sr && sr.width > 0) {
      if (W >= 768) {
        if (sheet.dataset.detent === "open") area.right = Math.min(area.right, sr.left);
      } else if (sheet.dataset.detent !== "full") {
        area.bottom = Math.min(area.bottom, sr.top);
      }
    }
    const menu = document.getElementById("chrome-menu");
    return {
      W, H, model: rect(mb), meshes, buttons, rows: rows.length, labels, area, safe,
      menu: [...(menu?.children || [])].map((e) => e.id),
      projection: cam.isOrthographicCamera ? "ortho" : "perspective",
    };
  });
}

/** Project the authored content rectangle of an orthographic scene. */
async function sceneRect(page, id) {
  return page.evaluate((sceneId) => {
    const V = window.BlueprintsViewer;
    const spec = V.scenes.find((s) => s.id === sceneId);
    const cam = V.camera;
    if (!spec?.camera?.orthoFit) return null;
    cam.updateMatrixWorld(true);
    const canvas = document.getElementById("c");
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    const t = cam.position.clone().fromArray(spec.camera.target);
    const k = Number(spec.verticalExaggeration) || 1;
    t.y *= k;
    const right = cam.position.clone().set(1, 0, 0).applyQuaternion(cam.quaternion);
    const up = cam.position.clone().set(0, 1, 0).applyQuaternion(cam.quaternion);
    const xs = [];
    const ys = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const p = t.clone()
        .addScaledVector(right, sx * spec.camera.orthoFit[0])
        .addScaledVector(up, sy * spec.camera.orthoFit[1] * k)
        .project(cam);
      xs.push(((p.x + 1) / 2) * W);
      ys.push(((1 - p.y) / 2) * H);
    }
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }, id);
}

function overlap(a, b) {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return x > 1 && y > 1;
}

async function inspect(page, vp, model, view, kind, opts = {}) {
  const m = await measure(page);
  const tag = `${vp.name} ${model} ${view}`;
  let box = kind === "preset" ? m.model : null;
  if (kind === "scene" && m.projection === "ortho") box = await sceneRect(page, view);
  const a = m.area;
  const areaW = a.right - a.left;
  const areaH = a.bottom - a.top;
  const share = box ? Math.max(box.w / areaW, box.h / areaH) : null;
  measurements.push({ tag, viewport: vp.name, model, view, box, area: a, share, rows: m.rows, widthShare: box ? box.w / m.W : null });
  console.log(`${tag}: ${box ? `${Math.round(box.w)}x${Math.round(box.h)} px, ${(share * 100).toFixed(0)}% of free area` : "authored perspective view"}; toolbar rows ${m.rows}; labels ${m.labels.length}`);
  if (opts.shot) await page.screenshot({ path: join(outDir, `${vp.name}-${model}-${view}.png`), timeout: 120000 });

  if (box) {
    const tol = 2;
    const inside = m.meshes > 0 && box.x >= a.left - tol && box.x + box.w <= a.right + tol &&
      box.y >= a.top - tol && box.y + box.h <= a.bottom + tol;
    check(inside, `${tag}: inside free area (box ${fmt(box)}, free ${[a.left, a.top, a.right, a.bottom].map(Math.round).join(",")})`);
    check(share >= MIN_SHARE, `${tag}: fills ${(share * 100).toFixed(0)}% of free area (>= ${MIN_SHARE * 100}%)`);
  }
  if (vp.name !== "desktop") {
    check(m.rows === 1, `${tag}: toolbar is one row (got ${m.rows})`);
    const small = m.buttons.filter((b) => b.h < 43.5 || b.w < 43.5);
    check(small.length === 0, `${tag}: toolbar buttons >= 44px (${small.map((b) => `${b.id} ${Math.round(b.w)}x${Math.round(b.h)}`).join(", ")})`);
  }
  if (vp.name !== "desktop") {
    const overlapping = [];
    for (let i = 0; i < m.buttons.length; i += 1) {
      for (let j = i + 1; j < m.buttons.length; j += 1) {
        if (overlap(m.buttons[i], m.buttons[j])) overlapping.push(m.buttons[i].id + "/" + m.buttons[j].id);
      }
      const b = m.buttons[i];
      if (b.id !== "sheet-toggle" && b.x + b.w > a.right + 1) overlapping.push(b.id + " over side sheet");
    }
    check(overlapping.length === 0, tag + ": toolbar buttons do not overlap each other or the side sheet (" + overlapping.join(", ") + ")");
  }
  const empty = m.buttons.filter((b) => !b.text && !b.aria);
  check(empty.length === 0, `${tag}: no empty toolbar buttons (${empty.map((b) => b.id).join(",")})`);
  const shownHidden = m.buttons.filter((b) => b.hidden);
  check(shownHidden.length === 0, `${tag}: hidden toolbar buttons are not displayed (${shownHidden.map((b) => b.id).join(",")})`);
  const outside = m.buttons.filter((b) => b.x < m.safe.left - 1 || b.x + b.w > m.W - m.safe.right + 1 || b.y < m.safe.top - 1);
  check(outside.length === 0, `${tag}: toolbar stays inside the screen and safe areas (${outside.map((b) => b.id).join(",")})`);

  const hits = [];
  for (const l of m.labels) {
    if (l.y < a.top - 1) hits.push(`${l.kind} top ${Math.round(l.y)} < ${Math.round(a.top)}`);
    else if (m.buttons.some((b) => overlap(l, b))) hits.push(`${l.kind} overlaps toolbar`);
    if (l.x < m.safe.left - 1 || l.x + l.w > m.W - m.safe.right + 1 || l.y + l.h > m.H - m.safe.bottom + 1) {
      hits.push(`${l.kind} outside safe area ${fmt(l)}`);
    }
  }
  check(hits.length === 0, `${tag}: labels clear of toolbar and inside safe areas (${hits.join("; ")})`);
  if (kind === "scene") {
    const titles = m.labels.filter((l) => l.kind === "topleft");
    const hasTitle = await page.evaluate((id) => Boolean(window.BlueprintsViewer.scenes.find((s) => s.id === id)?.title), view);
    if (hasTitle) {
      check(titles.length === 1, `${tag}: one scene title (got ${titles.length})`);
      for (const t of titles) check(t.h < 110, `${tag}: scene title is not oversized (${Math.round(t.h)} px)`);
    }
  }
  return m;
}

const launch = {};
if (!existsSync(chromium.executablePath()) && existsSync("/usr/bin/google-chrome")) {
  launch.executablePath = "/usr/bin/google-chrome";
  launch.args = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"];
}
const browser = await chromium.launch(launch);
try {
  if (!models.length) throw new Error("no model GLB available");
  for (const vp of VIEWPORTS) {
    for (const model of models) {
      // Fresh context per model: remembered cameras and visibility never leak.
      const context = await browser.newContext({ viewport: vp.viewport, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
      await context.addInitScript(() => {
        try {
          if (!localStorage.getItem("blueprints.locale")) localStorage.setItem("blueprints.locale", "en");
        } catch { /* storage unavailable */ }
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => failures.push(`${vp.name} ${model}: pageerror ${e.message}`));
      await page.goto(`${base}/viewer/?m=${model}&home=off`, { waitUntil: "load" });
      await waitReady(page);

      const full = vp.name === "phone" || model === models[0] || vp.name === "desktop";
      const presets = full ? ["iso", "front", "side", "top"] : ["iso"];
      for (const preset of presets) {
        if (preset !== "iso") {
          await page.evaluate((p) => window.BlueprintsViewer.setCameraPreset(p), preset);
          await settle(page);
        }
        await inspect(page, vp, model, preset, "preset", { shot: preset === "iso" });
      }

      const sceneIds = await page.evaluate(() => window.BlueprintsViewer.scenes.map((s) => s.id));
      const shotScenes = new Set(["bedroom-1.11", "bathroom-plan", "sikmina-lattice"]);
      for (const id of sceneIds) {
        await page.evaluate((sceneId) => {
          const b = [...document.querySelectorAll("#scenes button")].find((el) => el.dataset.preset === `scene:${sceneId}`);
          if (b) b.click();
          else window.BlueprintsViewer.applyScene(window.BlueprintsViewer.scenes.find((s) => s.id === sceneId));
        }, id);
        await settle(page);
        await inspect(page, vp, model, id, "scene", { shot: shotScenes.has(id) });
      }

      if (vp.name === "phone" && !captureOnly) {
        const more = page.locator("#chrome-more");
        if (await more.isVisible()) {
          // Run the keyboard checks once per phone run to keep the smoke test short.
          if (model === models[0]) {
            const state = () => page.evaluate(() => ({
              focus: document.activeElement?.id || "",
              open: !document.getElementById("chrome-menu").hidden,
              expanded: document.getElementById("chrome-more").getAttribute("aria-expanded"),
            }));
            const expectMenu = async (action, open, focus) => {
              const got = await state();
              check(
                got.open === open && got.expanded === String(open) && (focus === undefined || got.focus === focus),
                `phone ${model}: More keyboard ${action} (expected open=${open}, focus=${focus ?? "any"}; got ${JSON.stringify(got)})`,
              );
            };
            const press = (key) => page.keyboard.press(key);
            await more.focus();
            await press("Enter");
            const nav = await page.locator("#chrome-menu > *").evaluateAll((els) => els
              .filter((e) => e.matches("button, a[href]") && !e.disabled && !e.hidden && getComputedStyle(e).display !== "none")
              .map((e) => e.id));
            check(nav.length > 0, `phone ${model}: More menu has keyboard-focusable items`);
            await expectMenu("Enter opens and focuses the first item", true, nav[0]);
            if (nav.length > 0) {
              await press("ArrowDown");
              await expectMenu("ArrowDown moves to the next item", true, nav[1 % nav.length]);
              await press("ArrowUp");
              await expectMenu("ArrowUp moves to the previous item", true, nav[0]);
              await press("ArrowUp");
              await expectMenu("ArrowUp wraps to the last item", true, nav[nav.length - 1]);
              await press("ArrowDown");
              await expectMenu("ArrowDown wraps to the first item", true, nav[0]);
              await press("End");
              await expectMenu("End focuses the last item", true, nav[nav.length - 1]);
              // Toolbar mutations re-run layout, which moves the controls.
              await page.evaluate(async () => {
                const home = document.getElementById("home");
                home.setAttribute("aria-label", home.getAttribute("aria-label"));
                await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
              });
              await expectMenu("toolbar relayout keeps focus", true, nav[nav.length - 1]);
              await press("Home");
              await expectMenu("Home focuses the first item", true, nav[0]);

              await press("Tab");
              await expectMenu("Tab closes and returns to More", false, "chrome-more");
              await press("Space");
              await expectMenu("Space opens and focuses the first item", true, nav[0]);
              await press("Shift+Tab");
              await expectMenu("Shift+Tab closes and returns to More", false, "chrome-more");
              await press("ArrowDown");
              await expectMenu("ArrowDown on More opens at the first item", true, nav[0]);
              await press("Escape");
              await expectMenu("Escape closes and returns to More", false, "chrome-more");
              await press("ArrowUp");
              await expectMenu("ArrowUp on More opens at the last item", true, nav[nav.length - 1]);

              // Widening the viewport returns ordinary toolbar controls.
              await page.setViewportSize({ width: 1440, height: 900 });
              await page.waitForFunction(() => document.getElementById("chrome-menu").hidden && document.getElementById("chrome-more").hidden);
              const stale = await page.locator(".top-chrome-start [role='menuitem']").evaluateAll((els) => els.map((e) => e.id));
              check(stale.length === 0, `phone ${model}: wide toolbar has no menuitem roles (${stale.join(", ")})`);
              check(await more.getAttribute("aria-expanded") === "false", `phone ${model}: widening closes More and sets aria-expanded false`);
              await page.setViewportSize(vp.viewport);
              await more.waitFor({ state: "visible" });
              await settle(page);
            } else {
              await press("Escape");
            }
          }
          await more.click();
          await settle(page);
          const open = await page.locator("#chrome-menu").isVisible();
          check(open, `phone ${model}: More menu opens and stays open`);
          if (open) {
            await page.screenshot({ path: join(outDir, `phone-${model}-menu.png`), timeout: 120000 });
            const items = await page.locator("#chrome-menu > *").evaluateAll((els) => els
              .filter((e) => getComputedStyle(e).display !== "none")
              .map((e) => ({ id: e.id, text: (e.textContent || "").trim(), h: e.getBoundingClientRect().height })));
            check(items.length > 0 && items.every((i) => i.text && i.h >= 43.5), `phone ${model}: More menu items are labelled and >= 44px`);
            check(await more.getAttribute("aria-expanded") === "true", `phone ${model}: pointer opens More with aria-expanded true`);
            check(!(await page.evaluate(() => document.getElementById("chrome-menu").contains(document.activeElement))), `phone ${model}: pointer opening does not focus a menu item`);
            await page.keyboard.press("Escape");
            check(await more.getAttribute("aria-expanded") === "false", `phone ${model}: Escape sets aria-expanded false`);
            check(!(await page.locator("#chrome-menu").isVisible()), `phone ${model}: Escape closes the More menu`);
          }
        } else {
          check(false, `phone ${model}: More menu is available`);
        }

        // Simulated notch and home indicator.
        await page.evaluate(() => {
          const s = document.documentElement.style;
          s.setProperty("--safe-t", "47px");
          s.setProperty("--safe-b", "34px");
          s.setProperty("--safe-l", "20px");
          s.setProperty("--safe-r", "20px");
        });
        await page.evaluate(() => window.BlueprintsViewer.setCameraPreset("iso"));
        const first = sceneIds.find((id) => id === "bedroom-1.11") || sceneIds.find((id) => id === "sikmina-lattice") || sceneIds[0];
        await inspect(page, vp, model, "iso", "preset");
        if (first) {
          await page.evaluate((id) => window.BlueprintsViewer.applyScene(window.BlueprintsViewer.scenes.find((s) => s.id === id)), first);
          await settle(page);
          await inspect(page, vp, model, first, "scene", { shot: false });
        }
      }

      if (!captureOnly && vp.name !== "desktop") {
        // Rotation keeps a fitted default view fitted.
        await page.evaluate(() => {
          const s = document.documentElement.style;
          for (const n of ["--safe-t", "--safe-b", "--safe-l", "--safe-r"]) s.removeProperty(n);
          // Use the real button so the URL no longer names the previous scene.
          document.querySelector('#cams button[data-preset="iso"]').click();
        });
        const other = vp.name === "phone" ? ALL_VIEWPORTS[1] : ALL_VIEWPORTS[0];
        await page.setViewportSize(other.viewport);
        await settle(page);
        await inspect(page, other, model, "iso", "preset");

        // Reloading restores the remembered camera with the same framing.
        await page.setViewportSize(vp.viewport);
        await settle(page);
        await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
        await page.reload({ waitUntil: "load" });
        await waitReady(page);
        const reloaded = await inspect(page, vp, model, "iso", "preset");
        check(reloaded.labels.length === 0, vp.name + " " + model + ": reloaded default view has no scene labels (got " + reloaded.labels.length + ")");
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  if (server.listening) server.close();
  writeFileSync(join(outDir, "measurements.json"), JSON.stringify({ measurements, failures }, null, 1));
}

if (captureOnly) {
  console.log(`captured ${measurements.length} views in ${outDir}`);
} else if (failures.length) {
  console.error(`\n${failures.length} failure(s) out of ${checks} checks`);
  process.exit(1);
} else {
  console.log(`\nsmoke-viewer-framing: all ${checks} checks passed`);
}
