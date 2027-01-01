/**
 * Exterior blinds: lower/raise the cloth from the switch machine (and live
 * Home cover state). Records come from `docs/models/<id>.blinds.json`
 * (docs/design/blinds.md). Position 0 % = fully up, 100 % = fully down.
 *
 * The cloth mesh is re-parented under a group whose origin sits on the head
 * line (`record.top`, glTF **world** metres). The pivot is world-aligned so
 * `scale.y` is always world up (height), even when the GLB root is Rx(−90°)
 * (CAD Z-up → glTF Y-up). Same `worldToLocal` placement pattern as doors.js.
 *
 * Motion while the C machine reports travel is interpolated locally at
 * 100 % / 60 s so the view moves smoothly between wasm TICK deadlines.
 */

import * as THREE from "three";

/** Full travel time used when interpolating between machine ticks (ms). */
export const BLIND_TRAVEL_MS = 60000;

/** Default Z90 slat pitch (m); matches catalogue blind-z90-slats tile V. */
export const Z90_SLAT_PITCH_M = 0.09;

/** Minimum scale so a fully-open cloth does not vanish from the scene graph. */
const MIN_SCALE = 0.02;

/** @typedef {{ id: string, actuator?: string, closed_height_m?: number, top?: number[], head?: string, window?: string, opening?: string }} BlindRecord */

const _worldTop = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();

/**
 * @param {number} pct 0..100
 * @returns {number} scale along world up
 */
export function scaleForPct(pct) {
  const t = Math.min(1, Math.max(0, Number(pct) / 100));
  return Math.max(MIN_SCALE, t);
}

/**
 * True when sampled position has reached the travel end for this motion.
 * @param {number} motion 1 up, 2 down
 * @param {number} pct
 */
export function travelAtEnd(motion, pct) {
  if (motion === 1) return pct <= 0;
  if (motion === 2) return pct >= 100;
  return true;
}

/**
 * @param {BlindRecord[] | null | undefined} records
 * @param {{
 *   findMeshesById: (id: string) => THREE.Object3D[],
 *   now?: () => number,
 *   travelMs?: number,
 *   onFrame?: () => void,
 *   getUvRootInverse?: () => THREE.Matrix4 | null | undefined,
 *   requestFrame?: (cb: FrameRequestCallback) => number,
 *   cancelFrame?: (id: number) => void,
 * }} opts
 */
export function createBlindControls(records, opts) {
  const list = Array.isArray(records) ? records.filter((r) => r && r.id) : [];
  const nowFn = opts.now || (() => performance.now());
  const travelMs = opts.travelMs ?? BLIND_TRAVEL_MS;
  const requestFrame =
    opts.requestFrame ||
    (typeof requestAnimationFrame === "function" ? requestAnimationFrame.bind(globalThis) : null);
  const cancelFrame =
    opts.cancelFrame ||
    (typeof cancelAnimationFrame === "function" ? cancelAnimationFrame.bind(globalThis) : null);
  /** @type {Map<string, {
   *   record: BlindRecord,
   *   pivot: THREE.Group | null,
   *   pct: number,
   *   motion: number,
   *   t0: number,
   *   pct0: number,
   * }>} */
  const byCloth = new Map();
  /** actuator yaml id or GlobalId → cloth id */
  const clothByActuator = new Map();
  /** @type {number | null} */
  let raf = null;
  /** @type {ReturnType<typeof setTimeout> | null} */
  let paceTimer = null;
  let rafRequestedAt = 0;
  let rafWasPaced = false;
  let pacedCount = 0;
  let slowFrameMs = 0;
  const wallNow = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

  for (const record of list) {
    byCloth.set(String(record.id), {
      record,
      pivot: null,
      pct: 50,
      motion: 0,
      t0: 0,
      pct0: 50,
    });
    if (record.actuator) clothByActuator.set(String(record.actuator), String(record.id));
  }

  /**
   * Pivot at the cloth head, world-aligned so scale.y is world up.
   * `record.top` is glTF world metres (same as doors.json hinges).
   */
  function ensurePivot(entry) {
    if (entry.pivot) return entry.pivot;
    const meshes = opts.findMeshesById(entry.record.id) || [];
    if (!meshes.length) return null;
    const parent = meshes[0].parent;
    if (!parent) return null;
    parent.updateWorldMatrix(true, false);

    const top = Array.isArray(entry.record.top) ? entry.record.top.map(Number) : null;
    if (top && top.length >= 3) {
      _worldTop.set(top[0], top[1], top[2]);
    } else {
      const box = new THREE.Box3();
      for (const m of meshes) box.expandByObject(m);
      _worldTop.set((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
    }

    const pivot = new THREE.Group();
    pivot.name = `blind-pivot:${entry.record.id}`;
    parent.add(pivot);
    // Parent-local position of the world head point (doors.js hinge pattern).
    pivot.position.copy(parent.worldToLocal(_worldTop.clone()));
    // Cancel the parent's world rotation so local Y stays world up (height).
    parent.getWorldQuaternion(_parentQuat);
    pivot.quaternion.copy(_parentQuat).invert();
    pivot.updateWorldMatrix(true, false);

    for (const mesh of meshes) {
      pivot.attach(mesh);
    }
    entry.pivot = pivot;
    return pivot;
  }

  /**
   * Cloth UV: U = horizontal metres, V = world-up metres (slat pitch on V).
   * Recomputed after every scale.y so catalogue tile V = 0.09 m stays constant
   * (a one-shot Realistic bake would stretch with the pivot scale).
   */
  const _uvTmp = new THREE.Vector3();
  function applyBlindClothUv(mesh) {
    const geo = mesh.geometry;
    const pos = geo?.getAttribute("position");
    if (!pos) return;
    mesh.updateWorldMatrix(true, false);
    const prev = geo.userData.bpBlindClothUv ? geo.userData.bpWorldUv : null;
    const reuse = prev && prev.count === pos.count && prev.array instanceof Float32Array;
    const uv = reuse ? prev.array : new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      _uvTmp.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      // Horizontal along the larger of X/Z; V is always world up (slats).
      uv[i * 2] = Math.abs(_uvTmp.x) >= Math.abs(_uvTmp.z) ? _uvTmp.z : _uvTmp.x;
      uv[i * 2 + 1] = _uvTmp.y;
    }
    if (reuse) {
      prev.needsUpdate = true;
      if (geo.getAttribute("uv") !== prev) geo.setAttribute("uv", prev);
      return;
    }
    const attr = new THREE.BufferAttribute(uv, 2);
    if (!("bpModelUv" in geo.userData)) geo.userData.bpModelUv = geo.getAttribute("uv") || null;
    geo.userData.bpWorldUv = attr;
    geo.userData.bpWorldUvAlign = false;
    geo.userData.bpBlindClothUv = true;
    geo.setAttribute("uv", attr);
  }

  function syncClothWorldUvs(pivot) {
    if (!pivot) return;
    pivot.updateWorldMatrix(true, true);
    pivot.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      // Only rewrite when Realistic (or a prior sync) already installed world UVs.
      if (!("bpWorldUv" in obj.geometry.userData) && !obj.geometry.userData.bpBlindClothUv) return;
      applyBlindClothUv(obj);
    });
  }

  function applyVisual(entry, pct) {
    const pivot = ensurePivot(entry);
    if (!pivot) return;
    pivot.scale.y = scaleForPct(pct);
    entry.pct = pct;
    syncClothWorldUvs(pivot);
    opts.onFrame?.();
  }

  function samplePct(entry, at = nowFn()) {
    if (!entry.motion) return entry.pct;
    const rate = 100 / travelMs;
    const delta = (at - entry.t0) * rate * (entry.motion === 2 ? 1 : -1);
    return Math.min(100, Math.max(0, entry.pct0 + delta));
  }

  function requestNextRaf(paced = false) {
    if (!requestFrame) return;
    rafRequestedAt = wallNow();
    rafWasPaced = paced;
    raf = requestFrame(tick);
  }

  function scheduleNext() {
    if (raf != null || paceTimer != null || !requestFrame) return;
    const renderMs = Math.max(Number(opts.getLastRenderMs?.()) || 0, slowFrameMs);
    if (renderMs > 45 && pacedCount < 10) {
      // Slow GPU / software WebGL (SwiftShader): yield between blind frames so
      // pointer events and timers run promptly instead of starving behind
      // back-to-back software renders. Fast GPUs stay on full 60 fps RAF.
      // Every 10 paced frames, probe one unpaced rAF so a real GPU recovers
      // after a one-off hiccup while SwiftShader stays paced.
      pacedCount += 1;
      const delay = Math.min(500, Math.max(150, Math.round(renderMs * 2)));
      paceTimer = setTimeout(() => {
        paceTimer = null;
        requestNextRaf(true);
      }, delay);
    } else {
      pacedCount = 0;
      requestNextRaf(false);
    }
  }

  function tick() {
    raf = null;
    if (rafRequestedAt > 0) {
      const dt = wallNow() - rafRequestedAt;
      const paced = rafWasPaced;
      rafRequestedAt = 0;
      rafWasPaced = false;
      // A paced frame ran after paceTimer let the GPU drain, so its rAF wait
      // (~16 ms) does not mean the GPU became fast; decaying slowFrameMs here
      // caused SwiftShader to bounce back to 60 fps and stall every few frames.
      if (dt > 45) slowFrameMs = Math.max(slowFrameMs, dt);
      else if (!paced) slowFrameMs *= 0.5;
    }
    let needsFrame = false;
    const at = nowFn();
    for (const entry of byCloth.values()) {
      if (!entry.motion) continue;
      const pct = samplePct(entry, at);
      applyVisual(entry, pct);
      // Keep interpolating only while short of the travel end; wasm may still
      // report motion until TRAVEL_DONE (NICE: stop RAF once clamped).
      if (!travelAtEnd(entry.motion, pct)) needsFrame = true;
    }
    if (needsFrame) {
      scheduleNext();
    }
  }

  function ensureAnim() {
    if (raf != null || paceTimer != null || !requestFrame) return;
    let needsFrame = false;
    for (const entry of byCloth.values()) {
      if (entry.motion && !travelAtEnd(entry.motion, samplePct(entry))) {
        needsFrame = true;
        break;
      }
    }
    if (needsFrame) scheduleNext();
  }

  /**
   * Set absolute position (0..100) and optional motion (0 stop, 1 up, 2 down).
   * @param {string} clothId
   * @param {number} pct
   * @param {number} [motion]
   */
  function setCloth(clothId, pct, motion = 0) {
    const entry = byCloth.get(String(clothId));
    if (!entry) return;
    const next = Math.min(100, Math.max(0, Number(pct)));
    const nextMotion = motion === 1 || motion === 2 ? motion : 0;
    const continuing = nextMotion !== 0 && entry.motion === nextMotion && (raf != null || paceTimer != null);
    entry.pct0 = next;
    entry.t0 = nowFn();
    entry.motion = nextMotion;
    if (!continuing) applyVisual(entry, next);
    ensureAnim();
  }

  /**
   * Drive by actuator yaml id or GlobalId (resolved via `resolveActuator`).
   * @param {string} actuatorKey
   * @param {number} pct
   * @param {number} [motion]
   */
  function setActuator(actuatorKey, pct, motion = 0) {
    const clothId = clothByActuator.get(String(actuatorKey));
    if (clothId) setCloth(clothId, pct, motion);
  }

  /**
   * Apply the same position/motion to every actuator GlobalId in `globalIds`.
   * `resolveId` maps a GlobalId to a yaml actuator id when the record keys
   * by yaml id (the usual export).
   * @param {string[]} globalIds
   * @param {number} pct
   * @param {number} [motion]
   * @param {(gid: string) => string | null | undefined} [resolveId]
   */
  function setActuators(globalIds, pct, motion = 0, resolveId) {
    for (const gid of globalIds || []) {
      const key = resolveId?.(gid) || gid;
      setActuator(key, pct, motion);
      if (key !== gid) setActuator(gid, pct, motion);
    }
  }

  /** Bind actuator GlobalIds from the IFC index (yaml id → GlobalId). */
  function bindActuatorGlobalIds(elements) {
    if (!elements) return;
    for (const el of Object.values(elements)) {
      if (!el?.id || !el?.globalId) continue;
      const clothId = clothByActuator.get(String(el.id));
      if (clothId) clothByActuator.set(String(el.globalId), clothId);
    }
  }

  /** Re-apply stored positions once meshes exist (after the GLB registers). */
  function resync() {
    for (const entry of byCloth.values()) {
      applyVisual(entry, samplePct(entry));
    }
    ensureAnim();
  }

  function destroy() {
    if (raf != null) {
      cancelFrame?.(raf);
      raf = null;
    }
    if (paceTimer != null) {
      clearTimeout(paceTimer);
      paceTimer = null;
    }
  }

  function isAnimating() {
    if (raf != null || paceTimer != null) return true;
    for (const entry of byCloth.values()) {
      if (entry.motion && !travelAtEnd(entry.motion, samplePct(entry))) return true;
    }
    return false;
  }

  return {
    records: list,
    isAnimating,
    setCloth,
    setActuator,
    setActuators,
    bindActuatorGlobalIds,
    scaleForPct,
    resync,
    /** @param {string} clothId */
    pctOf(clothId) {
      const entry = byCloth.get(String(clothId));
      return entry ? samplePct(entry) : null;
    },
    destroy,
  };
}
