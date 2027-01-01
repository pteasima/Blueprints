/**
 * Animation tick, dirty signatures, and depth-peel quality.
 * Structural split from main.js; behavior is unchanged.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { getLocale } from "./i18n.js";

/**
 * @param {object} ctx viewer session bag shared with main.js and the other attach* modules
 */
export function attachRenderLoop(ctx) {
  const notePeelPointerUp = () => {
    ctx.peelPointerDown = false;
  };

  /**
   * Camera, projection, and drawing-buffer size. Idle frames compare this
   * so a still view does not resubmit the scene.
   * @returns {number[]}
   */
  function readCameraSig() {
    const v = ctx.camera.view;
    return [
      ctx.camera.position.x,
      ctx.camera.position.y,
      ctx.camera.position.z,
      ctx.camera.quaternion.x,
      ctx.camera.quaternion.y,
      ctx.camera.quaternion.z,
      ctx.camera.quaternion.w,
      ctx.camera.zoom,
      ctx.camera.near,
      ctx.camera.far,
      ctx.camera.fov || 0,
      ctx.camera.left,
      ctx.camera.right,
      ctx.camera.top,
      ctx.camera.bottom,
      ctx.controls.target.x,
      ctx.controls.target.y,
      ctx.controls.target.z,
      ctx.canvas.width,
      ctx.canvas.height,
      v && v.enabled ? 1 : 0,
      v ? v.offsetX : 0,
      v ? v.offsetY : 0,
      v ? v.fullWidth : 0,
      v ? v.fullHeight : 0,
      ctx.projection === "ortho" ? 1 : 0,
    ];
  }

  function cameraSigChanged() {
    const next = readCameraSig();
    const prev = ctx.camSig;
    let changed = !prev || prev.length !== next.length;
    if (!changed && prev) {
      for (let i = 0; i < next.length; i++) {
        if (next[i] !== prev[i]) {
          changed = true;
          break;
        }
      }
    }
    if (changed) ctx.camSig = next;
    return changed;
  }

  /**
   * Cuts, opacities, material/edge mode, labels, locale, background.
   * @returns {string}
   */
  function readContentSig() {
    const bits = [
      ctx.materialMode,
      ctx.edgeMode,
      getLocale(),
      ctx.labelsOn ? "1" : "0",
      String(ctx.sceneBg),
      // Moved fixtures change the merged peel batches and the walk collider.
      `edit${ctx.editMode ? ctx.editMode.revision() : 0}`,
      // Meshes that arrive with an on-demand layer.
      `lazy${ctx.lazyRevision}`,
    ];
    const bg = ctx.scene?.background;
    if (bg && bg.isColor) bits.push(bg.getHexString());
    for (const [k, v] of ctx.partOpacity) bits.push(k, Number(v).toFixed(3));
    for (const c of ctx.cuts) {
      bits.push(String(c.id), c.locked ? "1" : "0", Number(c.t).toFixed(4));
    }
    // The settled frame is a merged peel. Its cache key has to change when
    // a session hide flips mesh visibility, or the old triangles stay drawn.
    const hidden = ctx.ifcVisibility.hiddenIds();
    bits.push(hidden.length ? hidden.slice().sort().join(",") : "-");
    // Locks flip mesh visibility the same way.
    bits.push(`x${ctx.visibilitySigRevision}`);
    return bits.join("|");
  }


  /**
   * WebGL context loss (iOS Safari drops the context under memory pressure).
   * three.js rebuilds its GL state on restore, but the room environment is a
   * PMREM render target with no CPU pixels, so it comes back empty and
   * Realistic turns dark. The idle loop also has to be told to redraw, and
   * the shadow map to render again. While the context is lost the canvas is
   * blank, so a short message says the view is being restored.
   */
  let contextLossHooked = false;
  /** @type {HTMLElement | null} */
  let contextLossNote = null;

  function showContextLossNote(show) {
    if (!show) {
      if (contextLossNote) contextLossNote.hidden = true;
      return;
    }
    if (!contextLossNote) {
      const note = document.createElement("div");
      note.id = "bp-context-loss";
      note.setAttribute("role", "status");
      note.style.cssText =
        "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:50;" +
        "padding:10px 14px;border-radius:10px;background:rgba(28,28,30,0.82);color:#fff;" +
        "font:14px -apple-system,system-ui,sans-serif;pointer-events:none;text-align:center";
      document.body.appendChild(note);
      contextLossNote = note;
    }
    contextLossNote.textContent =
      getLocale() === "cs" ? "Obnovuji 3D zobrazení…" : "Restoring the 3D view…";
    contextLossNote.hidden = false;
  }

  function rebuildEnvironment() {
    if (!ctx.scene || !ctx.renderer) return;
    const old = ctx.scene.environment;
    const pmrem = new THREE.PMREMGenerator(ctx.renderer);
    ctx.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    old?.dispose?.();
  }

  function hookContextLoss() {
    const canvas = ctx.renderer?.domElement;
    if (contextLossHooked || !canvas) return;
    contextLossHooked = true;
    canvas.addEventListener("webglcontextlost", () => {
      showContextLossNote(true);
    });
    canvas.addEventListener("webglcontextrestored", () => {
      try {
        rebuildEnvironment();
      } catch (err) {
        console.warn("Blueprints: environment rebuild after context restore failed", err);
      }
      if (ctx.renderer.shadowMap.enabled) ctx.renderer.shadowMap.needsUpdate = true;
      ctx.realisticCtl?.stage.markDirty();
      ctx.viewDirty = true;
      ctx.holdFastForPrime = true;
      showContextLossNote(false);
    });

    // Each model is its own page. Release this page's GPU memory before the
    // next model loads, including when Safari keeps the old page in its
    // back/forward cache. Going back to a cached page restores the context
    // through the same recovery path as any other context loss.
    /** @type {WEBGL_lose_context | null} */
    let pageHideLoss = null;
    window.addEventListener("pagehide", () => {
      try {
        const gl = ctx.renderer.getContext();
        if (gl.isContextLost()) return;
        const ext = gl.getExtension("WEBGL_lose_context");
        if (!ext) return;
        pageHideLoss = ext;
        ext.loseContext();
        schedulePageHideRestore();
      } catch (err) {
        console.warn("Blueprints: releasing WebGL on page exit failed", err);
      }
    });
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted || !pageHideLoss) return;
      restorePageHideLoss();
    });

    // A page can come back without a persisted pageshow: iOS may fire
    // pagehide when the app is backgrounded or the tab is suspended, and the
    // return then only shows up as visibilitychange (or the next touch).
    // A context lost through WEBGL_lose_context stays lost until
    // restoreContext() is called, so without this the view would stay blank.
    // Give a persisted pageshow 2 s to restore first, then restore ourselves.
    function restorePageHideLoss() {
      if (!pageHideLoss) return;
      const ext = pageHideLoss;
      pageHideLoss = null;
      if (ctx.renderer.getContext().isContextLost()) ext.restoreContext();
    }
    /** @type {ReturnType<typeof setTimeout> | 0} */
    let pageHideRestoreTimer = 0;
    function schedulePageHideRestore() {
      if (!pageHideLoss || pageHideRestoreTimer || document.visibilityState === "hidden") return;
      pageHideRestoreTimer = setTimeout(() => {
        pageHideRestoreTimer = 0;
        if (document.visibilityState !== "hidden") restorePageHideLoss();
      }, 2000);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") schedulePageHideRestore();
    });
    window.addEventListener("focus", schedulePageHideRestore);
    window.addEventListener("pointerdown", schedulePageHideRestore, true);
    window.addEventListener("touchstart", schedulePageHideRestore, true);
  }

  function tick() {
    hookContextLoss();
    if (ctx.pauseTick) return;
    const now = performance.now();
    if (ctx.doorCtrl.step(now)) {
      ctx.viewDirty = true;
      ctx.realisticCtl?.stage.markDirty();
    }
    if (ctx.windowSlides.step(now)) {
      ctx.viewDirty = true;
      ctx.realisticCtl?.stage.markDirty();
    }
    ctx.stepPulse(now);
    const fixtureMoved = ctx.fixtureModels.step(now);
    if (fixtureMoved) {
      ctx.viewDirty = true;
      ctx.realisticCtl?.stage.markDirty();
    }
    ctx.stepCamFly(now);
    ctx.stepFrameAnim(now);
    if (ctx.walk?.active) {
      const w0 = performance.now();
      if (ctx.walk.update(now)) ctx.viewDirty = true;
      ctx.walkFrameMs = performance.now() - w0;
    }
    ctx.controls.update();
    // Keep near/far tight as orbit distance changes.
    if (ctx.root) ctx.updateCameraClipPlanes();

    if (!ctx.peelCamInited) {
      ctx.peelCamPos.copy(ctx.camera.position);
      ctx.peelCamTarget.copy(ctx.controls.target);
      ctx.peelCamInited = true;
    }
    const camMoved =
      ctx.camera.position.distanceToSquared(ctx.peelCamPos) > 1e-8 ||
      ctx.controls.target.distanceToSquared(ctx.peelCamTarget) > 1e-8;
    ctx.peelCamPos.copy(ctx.camera.position);
    ctx.peelCamTarget.copy(ctx.controls.target);

    const contentNow = readContentSig();
    const contentChanged = contentNow !== ctx.contentSig;
    if (contentChanged) ctx.walk?.markColliderStale();
    // Cuts and hides change what casts a shadow.
    if (contentChanged) ctx.realisticCtl?.stage.markDirty();
    const camChanged = cameraSigChanged();
    // Still frame, after the first picture: correct transparency. Anything
    // in motion stays on one sorted-alpha draw.
    if (contentChanged) ctx.holdFastForPrime = true;
    const blindAnimating = ctx.blinds?.isAnimating?.() === true;
    const switchAnimating = ctx.switchRuntime?.isAnimating?.() === true;
    const wantHigh =
      !ctx.peelPointerDown &&
      !camMoved &&
      !contentChanged &&
      !ctx.cutSliderActive &&
      !ctx.frameAnim &&
      !ctx.holdFastForPrime &&
      !fixtureMoved &&
      !blindAnimating &&
      !switchAnimating;
    ctx.lastPeelQuality = wantHigh ? "high" : "fast";
    const qualityUpgrade = ctx.lastPeelQuality !== ctx.renderedPeelQuality;
    if (!ctx.viewDirty && !contentChanged && !camChanged && !qualityUpgrade && !ctx.holdFastForPrime) {
      requestAnimationFrame(tick);
      return;
    }
    ctx.viewDirty = false;
    ctx.contentSig = contentNow;
    ctx.renderedPeelQuality = ctx.lastPeelQuality;
    if (!contentChanged) ctx.holdFastForPrime = false;

    ctx.measureTool?.update();
    ctx.annotations.update();

    const r0 = performance.now();
    const usedPeel = ctx.depthPeel.render(ctx.scene, ctx.camera, ctx.root, ctx.anyPartFaded, {
      quality: ctx.lastPeelQuality,
      batchKey: contentNow,
      // The frame that shows a new scene or slider value should paint before
      // the geometry merge. The following still frame peels.
      // While the thumb is down the clip plane moves and the filled cut face
      // stays put until release. A snapshot from that pause is the leftover
      // face once the view settles.
      deferPrime: contentChanged || ctx.cutSliderActive,
    });
    // Re-apply slider opacities when leaving peel mode so materials cannot
    // stay stuck translucent / depthWrite-off after a 100% scrub. The abort
    // path already presented sorted alpha, so a forced redraw just runs the
    // failing peel a second time.
    if (ctx.prevUsedPeel && !usedPeel) {
      ctx.healOpacitiesFromState();
    }
    ctx.prevUsedPeel = usedPeel;
    // Selection outline and move arrows, drawn over the finished frame.
    ctx.editMode?.renderOverlay(ctx.renderer, ctx.camera);
    // To-scale panel schematic planes (Electrical › panel-schematics).
    if (ctx.panelSchematicLayer) {
      const on = (ctx.partOpacity.get("panel-schematics") ?? 0) > 1e-3;
      ctx.panelSchematicLayer.setVisible(on);
      ctx.panelSchematicLayer.render(ctx.renderer, ctx.camera);
    }
    const r1 = performance.now();
    ctx.frameStats.frames += 1;
    ctx.frameStats.lastRenderMs = r1 - r0;
    ctx.frameStats.renderMs += r1 - r0;
    ctx.frameStats.walkMs += ctx.walk?.active ? ctx.walkFrameMs : 0;
    ctx.frameStats.totalMs += r1 - now;
    requestAnimationFrame(tick);
  }

  ctx.notePeelPointerUp = notePeelPointerUp;
  ctx.readCameraSig = readCameraSig;
  ctx.cameraSigChanged = cameraSigChanged;
  ctx.readContentSig = readContentSig;
  ctx.tick = tick;
}
