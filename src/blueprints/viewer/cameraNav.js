/**
 * Cameras, FOV, ortho/perspective, presets, remembered camera, and fly-to.
 * Structural split from main.js; behavior is unchanged.
 */
import * as THREE from "three";
import { createCooperativeRange } from "./coopRange.js";
import { t as tr } from "./i18n.js";
import {
  HEIGHT_DETENTS_CM,
  HEIGHT_MAX_CM,
  HEIGHT_MIN_CM,
  eyeHeightM,
  snapHeightCm,
  yawPitchOf,
} from "./walkBasics.js";
import { CAMERA_VERSION, loadCamera, saveCamera } from "./cameraState.js";
import {
  boxCorners,
  cameraBasis,
  centreOffset,
  fitToRect,
  projectPoints,
  projectedBounds,
  safeRectNdc,
} from "./cameraFit.js";
import { isEdgeOverlay } from "./edges.js";
import { readViewerInsets } from "./chrome.js";

/**
 * @param {object} ctx viewer session bag shared with main.js and the other attach* modules
 */
export function attachCameraNav(ctx) {
  function canvasAspect() {
    const w = Math.max(1, ctx.canvas.clientWidth);
    const h = Math.max(1, ctx.canvas.clientHeight);
    return w / h;
  }

  /**
   * Horizontal FOV (deg) → vertical FOV (rad) for Three.js PerspectiveCamera.
   * @param {number} hDeg
   * @param {number} aspect
   */
  function hFovDegToVFovRad(hDeg, aspect) {
    const hRad = (hDeg * Math.PI) / 180;
    return 2 * Math.atan(Math.tan(hRad / 2) / Math.max(aspect, 1e-6));
  }

  /** Apply stored horizontal FOV onto the perspective camera. */
  function applyPerspFovFromState() {
    const aspect = canvasAspect();
    ctx.perspCamera.aspect = aspect;
    ctx.perspCamera.fov = (hFovDegToVFovRad(ctx.hFovDeg, aspect) * 180) / Math.PI;
    ctx.perspCamera.updateProjectionMatrix();
  }

  /**
   * Size ortho frustum so visible height at `dist` matches perspective FOV.
   * @param {number} dist
   * @param {number} vFovRad
   */
  function sizeOrthoFrustum(dist, vFovRad) {
    const aspect = canvasAspect();
    const halfH = Math.max(dist, 1e-6) * Math.tan(vFovRad / 2);
    const halfW = halfH * aspect;
    ctx.orthoCamera.left = -halfW;
    ctx.orthoCamera.right = halfW;
    ctx.orthoCamera.top = halfH;
    ctx.orthoCamera.bottom = -halfH;
    ctx.orthoCamera.updateProjectionMatrix();
  }

  /** Keep ortho width/height ratio after resize (preserve half-height). */
  function refreshOrthoAspect() {
    const aspect = canvasAspect();
    const halfH = Math.max(ctx.orthoCamera.top, 1e-6);
    const halfW = halfH * aspect;
    ctx.orthoCamera.left = -halfW;
    ctx.orthoCamera.right = halfW;
    ctx.orthoCamera.updateProjectionMatrix();
  }

  /**
   * Size ortho frustum to cover content half-extents (metres) with letterboxing.
   * @param {number} contentHalfW
   * @param {number} contentHalfH
   */
  function sizeOrthoToContent(contentHalfW, contentHalfH) {
    const aspect = canvasAspect();
    const wantW = Math.max(contentHalfW, 1e-6);
    const wantH = Math.max(contentHalfH, 1e-6);
    let halfH = wantH;
    let halfW = halfH * aspect;
    if (halfW < wantW) {
      halfW = wantW;
      halfH = halfW / Math.max(aspect, 1e-6);
    }
    ctx.viewZoom = 1;
    ctx.orthoCamera.left = -halfW;
    ctx.orthoCamera.right = halfW;
    ctx.orthoCamera.top = halfH;
    ctx.orthoCamera.bottom = -halfH;
    ctx.orthoCamera.updateProjectionMatrix();
    applyCombinedZoom();
  }

  /**
   * Move camera along the look vector so distance to target becomes `dist`.
   * @param {number} dist
   */
  function setCameraDistance(dist) {
    const d = Math.max(dist, 1e-4);
    const dir = ctx._look.copy(ctx.camera.position).sub(ctx.controls.target);
    if (dir.lengthSq() < 1e-12) dir.set(0, 0, 1);
    else dir.normalize();
    ctx.camera.position.copy(ctx.controls.target).addScaledVector(dir, d);
  }

  /**
   * @param {THREE.PerspectiveCamera | THREE.OrthographicCamera} next
   */
  function setActiveCamera(next) {
    if (next === ctx.camera) return;
    next.position.copy(ctx.camera.position);
    next.quaternion.copy(ctx.camera.quaternion);
    next.up.copy(ctx.camera.up);
    next.near = ctx.camera.near;
    next.far = ctx.camera.far;
    ctx.camera = next;
    ctx.controls.object = ctx.camera;
    ctx.controls.update();
  }

  function combinedZoom() {
    const fz =
      Math.abs(ctx.frameOffX) > 0.05 ||
      Math.abs(ctx.frameOffY) > 0.05 ||
      Math.abs(ctx.frameZoom - 1) > 0.001
        ? ctx.frameZoom
        : 1;
    return ctx.viewZoom * fz;
  }

  function applyCombinedZoom() {
    ctx.camera.zoom = combinedZoom();
    ctx.camera.updateProjectionMatrix();
  }

  function syncViewZoomFromCamera() {
    if (ctx.suppressViewZoomSync || ctx.suppressCameraChange) return;
    if (!ctx.camera.isOrthographicCamera) return;
    const fz =
      Math.abs(ctx.frameOffX) > 0.05 ||
      Math.abs(ctx.frameOffY) > 0.05 ||
      Math.abs(ctx.frameZoom - 1) > 0.001
        ? ctx.frameZoom
        : 1;
    ctx.viewZoom = Math.max(ctx.camera.zoom / Math.max(fz, 1e-6), 1e-6);
  }

  function enterOrtho() {
    // Known issue (see viewer README “Known ISO issues”):
    // FOV → ISO can show a phantom near-plane clip that looks like a section
    // cut with no cut active. Orbiting alone in ISO usually does not.
    // Likely near/far or frustum handoff below — not fixed yet.
    // Coplanar face fights are handled by applyLayerDepthBias, not polygonOffset.
    if (ctx.projection === "ortho") return;
    ctx.lastHFovDeg = ctx.hFovDeg;
    const dist = ctx.camera.position.distanceTo(ctx.controls.target);
    const vFovRad = hFovDegToVFovRad(ctx.hFovDeg, canvasAspect());
    sizeOrthoFrustum(dist, vFovRad);
    ctx.viewZoom = 1;
    withSuppressedCameraChange(() => {
      ctx.suppressViewZoomSync = true;
      setActiveCamera(ctx.orthoCamera);
      ctx.projection = "ortho";
      applyCombinedZoom();
      ctx.suppressViewZoomSync = false;
    });
    syncFovUi();
  }

  /**
   * @param {number} [restoreHFov]
   */
  function leaveOrtho(restoreHFov) {
    if (ctx.projection !== "ortho") return;
    const targetFov = clampFov(
      restoreHFov != null ? restoreHFov : ctx.lastHFovDeg,
    );
    const halfH = Math.max(ctx.orthoCamera.top, 1e-6) / Math.max(ctx.viewZoom, 1e-6);
    const vFovRad = hFovDegToVFovRad(targetFov, canvasAspect());
    const dist = halfH / Math.max(Math.tan(vFovRad / 2), 1e-8);
    ctx.hFovDeg = targetFov;
    ctx.lastHFovDeg = targetFov;
    ctx.viewZoom = 1;
    withSuppressedCameraChange(() => {
      ctx.suppressViewZoomSync = true;
      setActiveCamera(ctx.perspCamera);
      ctx.projection = "perspective";
      applyPerspFovFromState();
      setCameraDistance(dist);
      applyCombinedZoom();
      updateCameraClipPlanes();
      ctx.controls.update();
      ctx.suppressViewZoomSync = false;
    });
    syncFovUi();
  }

  /**
   * @param {number} deg
   * @param {{ reframe?: boolean }} [opts]
   */
  function setHFov(deg, opts = {}) {
    const next = clampFov(deg);
    if (ctx.projection === "ortho") {
      leaveOrtho(next);
      return;
    }
    const aspect = canvasAspect();
    const oldV = hFovDegToVFovRad(ctx.hFovDeg, aspect);
    const newV = hFovDegToVFovRad(next, aspect);
    const dist = ctx.camera.position.distanceTo(ctx.controls.target);
    ctx.hFovDeg = next;
    ctx.lastHFovDeg = next;
    withSuppressedCameraChange(() => {
      applyPerspFovFromState();
      if (opts.reframe !== false) {
        const scale = Math.tan(oldV / 2) / Math.max(Math.tan(newV / 2), 1e-8);
        setCameraDistance(dist * scale);
        updateCameraClipPlanes();
        ctx.controls.update();
      }
      applyCombinedZoom();
    });
    syncFovUi();
  }

  function toggleFovIso() {
    if (ctx.projection === "ortho") leaveOrtho(ctx.lastHFovDeg);
    else enterOrtho();
  }

  /**
   * @param {number} v
   */
  function clampFov(v) {
    return Math.min(ctx.FOV_MAX, Math.max(ctx.FOV_MIN, v));
  }

  function sliderValueFromState() {
    return ctx.projection === "ortho" ? ctx.ISO_SLIDER : ctx.hFovDeg;
  }

  function formatFovSlider(v) {
    if (v > ctx.FOV_MAX) return "ISO";
    return `${Math.round(v)}°`;
  }

  function syncFovUi() {
    if (ctx.fovRange) ctx.fovRange.value = sliderValueFromState();
    if (ctx.fovValueEl) {
      ctx.fovValueEl.textContent =
        ctx.projection === "ortho" ? "ISO" : `${Math.round(ctx.hFovDeg)}°`;
    }
    ctx.fovRange?.refresh();
  }

  /**
   * @param {number} v
   */
  function applyFovSliderValue(v) {
    if (v > ctx.FOV_MAX) {
      if (ctx.projection !== "ortho") enterOrtho();
      else syncFovUi();
      return;
    }
    const fov = clampFov(v);
    if (ctx.projection === "ortho") leaveOrtho(fov);
    else setHFov(fov, { reframe: true });
  }

  function buildFovControl() {
    const host = document.getElementById("fov");
    if (!host) return;
    host.replaceChildren();

    const row = document.createElement("div");
    row.className = "fov-row";

    const label = document.createElement("span");
    label.className = "fov-label";
    label.textContent = tr("ui.fov");

    ctx.fovValueEl = document.createElement("span");
    ctx.fovValueEl.className = "fov-value";
    ctx.fovValueEl.textContent = `${Math.round(ctx.hFovDeg)}°`;

    ctx.fovRange = createCooperativeRange({
      min: ctx.FOV_MIN,
      max: ctx.ISO_SLIDER,
      step: 1,
      value: sliderValueFromState(),
      ariaLabel: "Field of view",
      formatAriaValue: formatFovSlider,
      onInput: (v) => applyFovSliderValue(v),
      onChange: (v) => applyFovSliderValue(v),
      onTap: () => toggleFovIso(),
    });
    ctx.fovRange.el.classList.add("fov-range");

    // Visual detent mark at the FOV→ISO boundary.
    const detent = document.createElement("div");
    detent.className = "fov-detent";
    detent.setAttribute("aria-hidden", "true");
    const t = (ctx.FOV_MAX - ctx.FOV_MIN) / (ctx.ISO_SLIDER - ctx.FOV_MIN);
    detent.style.left = `${t * 100}%`;
    const track = ctx.fovRange.el.querySelector(".coop-range-track");
    track?.append(detent);

    row.append(label, ctx.fovRange.el, ctx.fovValueEl);
    host.append(row);
    syncFovUi();
  }

  /**
   * Person height for walk mode (View section, under FOV). Snaps to the
   * 174 and 186 cm detents (walkPhysics.js).
   */
  function buildWalkHeightControl() {
    const host = document.getElementById("walk-height");
    if (!host) return;
    host.replaceChildren();
    const row = document.createElement("div");
    row.className = "fov-row";
    const label = document.createElement("span");
    label.className = "fov-label";
    label.textContent = tr("ui.personHeight");
    const value = document.createElement("span");
    value.className = "fov-value";
    const cm = ctx.walk ? ctx.walk.heightCm : snapHeightCm(Number.NaN);
    value.textContent = `${cm} cm`;
    const apply = (v) => {
      const snapped = ctx.walk ? ctx.walk.setHeight(v) : snapHeightCm(v);
      if (ctx.walkHeightRange && ctx.walkHeightRange.value !== snapped) ctx.walkHeightRange.value = snapped;
      value.textContent = `${snapped} cm`;
    };
    ctx.walkHeightRange = createCooperativeRange({
      min: HEIGHT_MIN_CM,
      max: HEIGHT_MAX_CM,
      step: 1,
      value: cm,
      ariaLabel: tr("ui.personHeight"),
      formatAriaValue: (v) => `${Math.round(v)} cm`,
      onInput: apply,
      onChange: apply,
    });
    ctx.walkHeightRange.el.classList.add("fov-range");
    const track = ctx.walkHeightRange.el.querySelector(".coop-range-track");
    for (const d of HEIGHT_DETENTS_CM) {
      const mark = document.createElement("div");
      mark.className = "fov-detent";
      mark.setAttribute("aria-hidden", "true");
      mark.style.left = `${((d - HEIGHT_MIN_CM) / (HEIGHT_MAX_CM - HEIGHT_MIN_CM)) * 100}%`;
      track?.append(mark);
    }
    row.append(label, ctx.walkHeightRange.el, value);
    host.append(row);
  }

  /** Keep near/far tight around the model so depth precision stays usable. */
  function updateCameraClipPlanes() {
    const span = Math.max(ctx.size.x, ctx.size.y, ctx.size.z, 0.01);
    const dist = ctx.camera.position.distanceTo(ctx.controls.target);
    // Pull near plane in when close; keep far just past the far side of the model.
    // Quantize so sub-millimetre orbit noise does not dirty the projection
    // every frame and defeat the idle redraw skip.
    const near =
      Math.round(
        Math.min(Math.max(dist / 200, span / 5000, 0.001), dist / 10) * 1e4,
      ) / 1e4;
    const far =
      Math.round(Math.max(dist + span * 4, span * 8, 10) * 1e4) / 1e4;
    if (ctx.camera.near === near && ctx.camera.far === far) return;
    ctx.camera.near = near;
    ctx.camera.far = far;
    ctx.camera.updateProjectionMatrix();
  }

  function withSuppressedCameraChange(fn) {
    ctx.suppressCameraChange = true;
    try {
      fn();
    } finally {
      requestAnimationFrame(() => {
        ctx.suppressCameraChange = false;
      });
    }
  }


  /**
   * World box of what is actually drawn: visible meshes under ctx.root and
   * its lazy-layer siblings, skipping hidden parts, edge overlays and the
   * walk figure. Falls back to ctx.box.
   */
  function visibleModelBox() {
    const out = new THREE.Box3();
    const parent = ctx.root?.parent;
    const roots = parent ? parent.children : ctx.root ? [ctx.root] : [];
    const tmp = new THREE.Box3();
    const visit = (obj) => {
      if (!obj.visible) return;
      if (obj.userData?.bpWalkFigure) return;
      if ((obj.isMesh || obj.isLine || obj.isPoints) && obj.geometry && !isEdgeOverlay(obj)) {
        const g = obj.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        if (g.boundingBox && !g.boundingBox.isEmpty()) {
          tmp.copy(g.boundingBox).applyMatrix4(obj.matrixWorld);
          out.union(tmp);
        }
      }
      for (const c of obj.children) visit(c);
    };
    for (const r of roots) {
      r.updateWorldMatrix(true, true);
      visit(r);
    }
    if (out.isEmpty()) {
      ctx.updateBox();
      out.copy(ctx.box);
    }
    return out;
  }

  function framingInsets() {
    const insets = { ...readViewerInsets() };
    if (ctx.editMode?.active) {
      const e = ctx.editMode.getSafeInsets();
      insets.bottom = Math.max(insets.bottom, e.bottom || 0);
      insets.right = Math.max(insets.right, e.right || 0);
    }
    // Scenes pin a title below the toolbar and a scale bar above the bottom.
    const scene = ctx.activeSceneSpec;
    if (ctx.fitSceneRect && scene && ctx.labelsOn) {
      const title = annotationsTitleLines();
      insets.top += title * 18 + (title ? 12 : 0);
      insets.bottom += 40;
    }
    return insets;
  }

  function annotationsTitleLines() {
    const scene = ctx.activeSceneSpec;
    if (!scene) return 0;
    let n = 0;
    const title = scene.title;
    if (typeof title === "string") n = title ? title.split("\n").length : 0;
    else if (title && typeof title === "object") {
      n = Math.max(0, ...Object.values(title).map((v) => String(v || "").split("\n").length));
    }
    if (scene.project) n += 1;
    return n;
  }

  function fitInsetsKey() {
    const i = framingInsets();
    return [i.top, i.right, i.bottom, i.left].map((v) => Math.round(v)).join(",");
  }

  /**
   * Frame the visible model (or an orthographic scene's authored rectangle)
   * from the current view direction: choose the distance (perspective) or
   * ortho zoom so its projection fills the area not covered by controls, and
   * centre it there with a lens offset.
   * @param {THREE.Box3} [box]
   */
  function fitFraming(box) {
    const w = Math.max(1, ctx.canvas.clientWidth);
    const h = Math.max(1, ctx.canvas.clientHeight);
    const aspect = w / h;
    const target = ctx.controls.target;
    const cam = ctx.camera;
    const dirV = cam.position.clone().sub(target);
    if (dirV.lengthSq() < 1e-10) dirV.set(0.75, 0.55, 0.75);
    const dist0 = Math.max(dirV.length(), 1e-3);
    dirV.normalize();
    const ortho = Boolean(cam.isOrthographicCamera);
    /** @type {number[][]} */
    let points;
    if (ctx.fitSceneRect) {
      const [hw, hh] = ctx.fitSceneRect;
      const basis = cameraBasis(dirV.toArray(), cam.up.toArray());
      points = [];
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          points.push([0, 1, 2].map((k) => target.getComponent(k) + basis.x[k] * hw * sx + basis.y[k] * hh * sy));
        }
      }
    } else {
      const b = box || visibleModelBox();
      if (b.isEmpty()) return;
      // Lazy layers or hidden parts can move the bounds; keep orbiting the
      // centre of what is drawn.
      const c = b.getCenter(new THREE.Vector3());
      target.copy(c);
      cam.position.copy(c).addScaledVector(dirV, dist0);
      points = boxCorners(b);
    }
    const insets = framingInsets();
    const rect = safeRectNdc({ width: w, height: h }, insets, 0.03);
    const proj = ortho
      ? { kind: "ortho", halfW: Math.max(ctx.orthoCamera.right, 1e-6), halfH: Math.max(ctx.orthoCamera.top, 1e-6) }
      : { kind: "perspective", tanHalfV: Math.tan(((cam.fov || 45) * Math.PI) / 360), aspect };
    const view = { zoom: ctx.viewZoom || 1, offX: 0, offY: 0, width: w, height: h };
    const p = {
      points,
      target: target.toArray(),
      dir: dirV.toArray(),
      up: cam.up.toArray(),
      dist: dist0,
      proj,
      view,
    };
    let fit = fitToRect(p, rect);
    let alignRight = false;
    // On a short landscape phone the title and scale bar take a large share of
    // the height. Use the full free height there; the title and scale are
    // pinned on the left, so move the drawing toward the right.
    if (ortho && ctx.fitSceneRect && h <= 500) {
      const base = { ...readViewerInsets() };
      if (ctx.editMode?.active) {
        const e = ctx.editMode.getSafeInsets();
        base.bottom = Math.max(base.bottom, e.bottom || 0);
        base.right = Math.max(base.right, e.right || 0);
      }
      const b = projectedBounds(projectPoints(p));
      const fullW = (2 * Math.max(1, w - base.left - base.right)) / w;
      const fullH = (2 * Math.max(1, h - base.top - base.bottom)) / h;
      const share = Math.max(
        ((b.maxX - b.minX) * fit.zoomScale) / fullW,
        ((b.maxY - b.minY) * fit.zoomScale) / fullH,
      );
      if (share < 0.8) {
        const fullRect = safeRectNdc({ width: w, height: h }, base, 0.03);
        const fullFit = fitToRect(p, fullRect);
        if (fullFit.zoomScale > fit.zoomScale) {
          Object.assign(rect, fullRect);
          fit = fullFit;
          alignRight = true;
        }
      }
    }
    if (ortho) {
      ctx.viewZoom = Math.max((ctx.viewZoom || 1) * fit.zoomScale, 1e-6);
      view.zoom = ctx.viewZoom;
    } else {
      setCameraDistance(fit.dist);
      p.dist = fit.dist;
    }
    cam.lookAt(target);
    const fitted = projectedBounds(projectPoints(p));
    const off = centreOffset(fitted, rect, { width: w, height: h });
    if (alignRight) {
      off.offX -= ((rect.x1 - rect.x0 - (fitted.maxX - fitted.minX)) * w) / 4;
    }
    // Fractions of the viewport, so a user-adjusted view keeps its offset
    // proportionally when the window changes.
    ctx.fitOffX = off.offX / w;
    ctx.fitOffY = off.offY / h;
    ctx.fitActive = true;
    ctx.fitAuto = true;
    ctx.fitLastInsets = fitInsetsKey();
    watchCameraInteraction();
    ctx.applySafeViewOffset?.(false);
    ctx.viewDirty = true;
  }

  /** Fit an orthographic scene's authored content rectangle (half width, half height). */
  function fitSceneFraming(halfW, halfH) {
    if (ctx.drawBusy) return;
    ctx.fitSceneRect = [Math.max(halfW, 0.01), Math.max(halfH, 0.01)];
    fitFraming();
    scheduleFramingSync();
  }

  /** Re-fit after resize or layout change, keeping the view direction. */
  function refitFraming() {
    if (!ctx.fitActive || !ctx.fitAuto || !ctx.root || ctx.drawBusy) return;
    if (ctx.walk?.active || ctx.camFly) return;
    withSuppressedCameraChange(() => {
      fitFraming();
      updateCameraClipPlanes();
      ctx.controls.update();
    });
  }

  let framingSyncPending = 0;
  /** Toolbar buttons appear or change after the first frame; re-fit once they settle. */
  function scheduleFramingSync() {
    if (framingSyncPending) return;
    framingSyncPending = requestAnimationFrame(() => {
      framingSyncPending = 0;
      if (!ctx.fitActive || !ctx.fitAuto || ctx.drawBusy) return;
      if (fitInsetsKey() !== ctx.fitLastInsets) refitFraming();
    });
  }

  function clearFitOffset() {
    ctx.fitAuto = false;
    ctx.fitSceneRect = null;
    if (!ctx.fitActive) return;
    ctx.fitActive = false;
    ctx.fitOffX = 0;
    ctx.fitOffY = 0;
    ctx.applySafeViewOffset?.(false);
  }

  function frameIso() {
    if (!ctx.root) return;
    // Cancel an in-flight fly (e.g. switch-focus leave) so stepCamFly cannot
    // overwrite this pose on the next tick.
    ctx.camFly = null;
    withSuppressedCameraChange(() => {
      ctx.updateBox();
      const fitBox = visibleModelBox();
      const fitCenter = fitBox.getCenter(new THREE.Vector3());
      ctx.controls.target.copy(fitCenter);
      const span = Math.max(ctx.size.x, ctx.size.y, ctx.size.z, 1);
      const dist = span * 1.85;
      ctx.camera.position.set(
        fitCenter.x + dist * 0.75,
        fitCenter.y + dist * 0.55,
        fitCenter.z + dist * 0.75,
      );
      ctx.camera.lookAt(fitCenter);
      ctx.fitSceneRect = null;
      fitFraming(fitBox);
      scheduleFramingSync();
      updateCameraClipPlanes();
      ctx.controls.update();
    });
    ctx.maybeSpawnDraftFromCamera();
    scheduleCameraSave();
  }

  function setCameraPreset(name) {
    if (!ctx.root) return;
    if (ctx.walk?.active) ctx.walk.exit({ keepCamera: true });
    ctx.activeSceneSpec = null;
    ctx.annotations.clear();
    ctx.setVerticalExaggeration(1);
    ctx.resetDefaultOpacities();
    ctx.syncDrawingButton();
    ctx.syncLabelButton();
    // Builtin presets assume default world-up (Three Y).
    ctx.perspCamera.up.set(0, 1, 0);
    ctx.orthoCamera.up.set(0, 1, 0);
    ctx.camera.up.set(0, 1, 0);
    if (name === "iso") {
      frameIso();
      return;
    }
    withSuppressedCameraChange(() => {
      ctx.updateBox();
      const span = Math.max(ctx.size.x, ctx.size.y, ctx.size.z, 1);
      const dist = span * 1.85;
      const fitBox = visibleModelBox();
      const c = fitBox.getCenter(new THREE.Vector3());
      // Front/side: eye-level (same Y as target) so look is horizontal —
      // true elevation in ISO; no foreshortened floor. Top keeps a tiny
      // Z nudge so OrbitControls up does not align with the look axis.
      // Side from −X (window wall), not +X.
      if (name === "front") {
        ctx.camera.position.set(c.x, c.y, c.z + dist);
      } else if (name === "top") {
        ctx.camera.position.set(c.x, c.y + dist, c.z + span * 0.01);
      } else if (name === "side") {
        ctx.camera.position.set(c.x - dist, c.y, c.z);
      }
      ctx.controls.target.copy(c);
      ctx.camera.lookAt(c);
      ctx.fitSceneRect = null;
      fitFraming(fitBox);
      scheduleFramingSync();
      updateCameraClipPlanes();
      ctx.controls.update();
    });
    ctx.maybeSpawnDraftFromCamera();
    scheduleCameraSave();
  }

  function cameraBounds() {
    ctx.updateBox();
    return {
      min: [ctx.box.min.x, ctx.box.min.y, ctx.box.min.z],
      max: [ctx.box.max.x, ctx.box.max.y, ctx.box.max.z],
    };
  }

  function collectCameraState() {
    return {
      v: CAMERA_VERSION,
      mode: ctx.walk?.active ? "walk" : "orbit",
      position: [ctx.camera.position.x, ctx.camera.position.y, ctx.camera.position.z],
      target: [ctx.controls.target.x, ctx.controls.target.y, ctx.controls.target.z],
      heightCm: ctx.walk?.heightCm,
      fit: ctx.fitActive && !ctx.walk?.active
        ? {
            x: ctx.fitOffX || 0,
            y: ctx.fitOffY || 0,
            auto: Boolean(ctx.fitAuto),
            ...(ctx.fitSceneRect ? { rect: [...ctx.fitSceneRect] } : {}),
          }
        : undefined,
    };
  }

  function flushCameraSave() {
    if (ctx.camSaveTimer) clearTimeout(ctx.camSaveTimer);
    ctx.camSaveTimer = 0;
    if (!ctx.visModelId || ctx.camRestoring || !ctx.cameraReady || !ctx.root) return;
    saveCamera(ctx.visStorage, ctx.visModelId, collectCameraState());
  }

  function scheduleCameraSave() {
    if (!ctx.visModelId || ctx.camRestoring || !ctx.cameraReady) return;
    if (ctx.camSaveTimer) clearTimeout(ctx.camSaveTimer);
    ctx.camSaveTimer = setTimeout(flushCameraSave, 300);
  }

  /** Which pre-fit preset produced this saved camera, if any. */
  function legacyPreset(saved) {
    if (saved.mode !== "orbit") return null;
    ctx.updateBox();
    const c = ctx.center;
    const span = Math.max(ctx.size.x, ctx.size.y, ctx.size.z, 1);
    const d = span * 1.85;
    const tol = Math.max(0.01, span * 0.002);
    const near = (a, b) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;
    if (!near(saved.target, c.toArray())) return null;
    const offsets = {
      iso: [d * 0.75, d * 0.55, d * 0.75],
      front: [0, 0, d],
      top: [0, d, span * 0.01],
      side: [-d, 0, 0],
    };
    for (const [name, o] of Object.entries(offsets)) {
      if (near(saved.position, [c.x + o[0], c.y + o[1], c.z + o[2]])) return name;
    }
    return null;
  }

  let watchingInteraction = false;
  /** Once the user orbits, pans or zooms, resizing must not reset their view. */
  function watchCameraInteraction() {
    if (watchingInteraction || !ctx.controls) return;
    watchingInteraction = true;
    ctx.controls.addEventListener("start", () => {
      ctx.fitAuto = false;
    });
  }

  function restoreSavedCamera() {
    if (!ctx.visModelId || !ctx.root) return;
    const saved = loadCamera(ctx.visStorage, ctx.visModelId, cameraBounds());
    if (!saved) return;
    clearFitOffset();
    // Earlier versions saved the old fixed-distance presets automatically.
    // Show those with the new fit; keep cameras the user moved themselves.
    const legacy = saved.fit ? null : legacyPreset(saved);
    if (legacy) {
      setCameraPreset(legacy);
      return;
    }
    ctx.camRestoring = true;
    try {
      withSuppressedCameraChange(() => {
        ctx.camera.position.set(saved.position[0], saved.position[1], saved.position[2]);
        ctx.controls.target.set(saved.target[0], saved.target[1], saved.target[2]);
        ctx.camera.lookAt(ctx.controls.target);
        updateCameraClipPlanes();
        ctx.controls.update();
      });
      if (saved.fit && saved.mode === "orbit") {
        ctx.fitActive = true;
        ctx.fitAuto = saved.fit.auto;
        ctx.fitOffX = saved.fit.x;
        ctx.fitOffY = saved.fit.y;
        ctx.fitSceneRect = saved.fit.rect ? [...saved.fit.rect] : null;
        watchCameraInteraction();
        if (ctx.fitAuto) refitFraming();
        else ctx.applySafeViewOffset?.(false);
      }
      if (saved.mode === "walk" && !ctx.walk) {
        // Walk mode is a lazy chunk; it re-enters once it loads.
        ctx.pendingWalkRestore = saved;
      } else if (saved.mode === "walk" && ctx.walk) {
        if (saved.heightCm != null) ctx.walk.setHeight(saved.heightCm);
        const eye = eyeHeightM(ctx.walk.heightCm);
        const feet = [
          saved.position[0],
          saved.position[1] - eye,
          saved.position[2],
        ];
        const look = yawPitchOf(ctx.camera);
        ctx.walk.enter({ pose: { feet, yaw: look.yaw, pitch: look.pitch }, lock: false });
      }
    } finally {
      ctx.camRestoring = false;
    }
  }

  function easeInOutCubic(t) {
    const x = Math.min(1, Math.max(0, t));
    return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
  }

  /**
   * End pose for framing `box3`, keeping the current view direction.
   * @param {THREE.Box3} box3
   */
  function framePose(box3) {
    const fit = box3.getSize(ctx._corner);
    const span = Math.max(fit.x, fit.y, fit.z, 0.2);
    const center = box3.getCenter(new THREE.Vector3());
    const dir = ctx.camera.position.clone().sub(ctx.controls.target);
    if (dir.lengthSq() < 1e-8) dir.set(0.75, 0.55, 0.75);
    else dir.normalize();
    let dist;
    if (ctx.camera.isOrthographicCamera) {
      dist = Math.max(ctx.camera.position.distanceTo(ctx.controls.target), span * 1.4);
    } else {
      const vFov = ((ctx.camera.fov || 45) * Math.PI) / 180;
      dist = Math.max((span * 0.62) / Math.max(Math.tan(vFov / 2), 1e-3), span * 1.25);
    }
    return { center, position: center.clone().addScaledVector(dir, dist), span };
  }

  /**
   * @param {ReturnType<typeof framePose>} pose
   */
  function flyCamera(pose) {
    // Keeps the current fitOffX/fitOffY lens offset so the subject stays centered beside the side sheet.
    ctx.fitAuto = false;
    ctx.camFly = {
      t0: performance.now(),
      fromPos: ctx.camera.position.clone(),
      toPos: pose.position,
      fromTarget: ctx.controls.target.clone(),
      toTarget: pose.center,
      span: pose.span,
    };
    ctx.viewDirty = true;
  }

  function stepCamFly(now) {
    if (!ctx.camFly) return;
    const t = Math.min(1, (now - ctx.camFly.t0) / ctx.CAM_FLY_MS);
    const e = easeInOutCubic(t);
    ctx.camera.position.lerpVectors(ctx.camFly.fromPos, ctx.camFly.toPos, e);
    ctx.controls.target.lerpVectors(ctx.camFly.fromTarget, ctx.camFly.toTarget, e);
    if (ctx.camera.isOrthographicCamera) sizeOrthoToContent(ctx.camFly.span * 0.62, ctx.camFly.span * 0.62);
    ctx.suppressCameraChange = true;
    ctx.controls.update();
    ctx.updateBox();
    updateCameraClipPlanes();
    ctx.viewDirty = true;
    if (t >= 1) {
      // Snap to the exact end pose so a busy main thread (lazy-layer parse)
      // cannot leave a half-lerp that then ULP-jitters under OrbitControls.
      ctx.camera.position.copy(ctx.camFly.toPos);
      ctx.controls.target.copy(ctx.camFly.toTarget);
      ctx.controls.update();
      ctx.camFly = null;
      requestAnimationFrame(() => {
        ctx.suppressCameraChange = false;
      });
      scheduleCameraSave();
    }
  }

  ctx.canvasAspect = canvasAspect;
  ctx.hFovDegToVFovRad = hFovDegToVFovRad;
  ctx.applyPerspFovFromState = applyPerspFovFromState;
  ctx.sizeOrthoFrustum = sizeOrthoFrustum;
  ctx.refreshOrthoAspect = refreshOrthoAspect;
  ctx.sizeOrthoToContent = sizeOrthoToContent;
  ctx.setCameraDistance = setCameraDistance;
  ctx.setActiveCamera = setActiveCamera;
  ctx.combinedZoom = combinedZoom;
  ctx.applyCombinedZoom = applyCombinedZoom;
  ctx.syncViewZoomFromCamera = syncViewZoomFromCamera;
  ctx.enterOrtho = enterOrtho;
  ctx.leaveOrtho = leaveOrtho;
  ctx.setHFov = setHFov;
  ctx.toggleFovIso = toggleFovIso;
  ctx.clampFov = clampFov;
  ctx.sliderValueFromState = sliderValueFromState;
  ctx.formatFovSlider = formatFovSlider;
  ctx.syncFovUi = syncFovUi;
  ctx.applyFovSliderValue = applyFovSliderValue;
  ctx.buildFovControl = buildFovControl;
  ctx.buildWalkHeightControl = buildWalkHeightControl;
  ctx.updateCameraClipPlanes = updateCameraClipPlanes;
  ctx.withSuppressedCameraChange = withSuppressedCameraChange;
  ctx.frameIso = frameIso;
  ctx.fitFraming = fitFraming;
  ctx.visibleModelBox = visibleModelBox;
  ctx.clearFitOffset = clearFitOffset;
  ctx.refitFraming = refitFraming;
  ctx.fitSceneFraming = fitSceneFraming;
  ctx.fitInsetsKey = fitInsetsKey;
  ctx.scheduleFramingSync = scheduleFramingSync;
  ctx.setCameraPreset = setCameraPreset;
  ctx.cameraBounds = cameraBounds;
  ctx.collectCameraState = collectCameraState;
  ctx.flushCameraSave = flushCameraSave;
  ctx.scheduleCameraSave = scheduleCameraSave;
  ctx.restoreSavedCamera = restoreSavedCamera;
  ctx.easeInOutCubic = easeInOutCubic;
  ctx.framePose = framePose;
  ctx.flyCamera = flyCamera;
  ctx.stepCamFly = stepCamFly;
}
