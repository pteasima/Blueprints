/**
 * Close camera pose when the inspector reveals an IfcSwitchingDevice (PR D).
 * Flies along the wall normal so the plate fills ~40 % of the visible height
 * above the sheet; Back / closing info restores the previous pose.
 */
import * as THREE from "three";

const FILL = 0.4;

/**
 * World centre and outward wall normal for a switch element.
 * @param {object} ctx
 * @param {object} element
 * @returns {{ center: THREE.Vector3, normal: THREE.Vector3, height: number } | null}
 */
export function switchFacing(ctx, element) {
  if (!element) return null;
  const pose = ctx.fixtureModels?.poseOf?.(element.id || element.blueprintsId);
  const meshes = ctx.meshesForElement?.(element) || [];
  const box = meshes.length ? ctx.worldBoxOf(meshes) : null;
  if ((!box || box.isEmpty()) && !pose) return null;

  const center = new THREE.Vector3();
  const normal = new THREE.Vector3();
  let height = 0.08;

  if (box && !box.isEmpty()) {
    box.getCenter(center);
    const size = box.getSize(new THREE.Vector3());
    height = Math.max(size.y, 0.05);
  }
  if (pose) {
    center.fromArray(pose.position);
    normal.fromArray(pose.normal);
  } else {
    // Fallback: face the camera-facing side of the box (horizontal).
    const cam = ctx.camera.position.clone().sub(center);
    cam.y = 0;
    if (cam.lengthSq() < 1e-8) cam.set(0, 0, 1);
    normal.copy(cam.normalize());
  }
  if (normal.lengthSq() < 1e-8) normal.set(0, 0, 1);
  else normal.normalize();
  return { center, normal, height };
}

/**
 * End pose: camera sits along the wall normal looking at the plate.
 * @param {object} ctx
 * @param {object} element
 */
export function switchFocusPose(ctx, element) {
  const facing = switchFacing(ctx, element);
  if (!facing) return null;
  const { center, normal, height } = facing;

  const canvasH = Math.max(1, ctx.canvas?.clientHeight || window.innerHeight || 1);
  const bottom = ctx.chromeApi?.getSafeInsets?.().bottom || 0;
  const visibleFrac = Math.max(0.35, (canvasH - bottom) / canvasH);

  let dist;
  if (ctx.camera.isOrthographicCamera) {
    dist = Math.max(ctx.camera.position.distanceTo(ctx.controls.target), height / FILL);
  } else {
    const vFov = ((ctx.camera.fov || 45) * Math.PI) / 180;
    const frac = FILL * visibleFrac;
    dist = height / 2 / Math.max(Math.tan(vFov / 2) * frac, 1e-4);
    dist = Math.max(dist, height * 1.2);
  }

  return {
    center: center.clone(),
    position: center.clone().addScaledVector(normal, dist),
    span: height / FILL,
  };
}

/**
 * @param {object} ctx
 */
export function createSwitchFocus(ctx) {
  /** @type {{ position: THREE.Vector3, target: THREE.Vector3, span: number } | null} */
  let saved = null;
  /** @type {string | null} */
  let focusedId = null;

  function enter(element) {
    if (!element || element.type !== "IfcSwitchingDevice") {
      leave();
      return;
    }
    const pose = switchFocusPose(ctx, element);
    if (!pose) {
      // Failed focus must not leave suppressLongPress / camera bound to a
      // previous switch (review: clear or update focusedId on null pose).
      leave();
      return;
    }
    if (focusedId !== element.globalId) {
      if (!saved) {
        const span = ctx.camera.position.distanceTo(ctx.controls.target);
        saved = {
          position: ctx.camera.position.clone(),
          target: ctx.controls.target.clone(),
          span,
        };
      }
      focusedId = element.globalId;
      ctx.flyCamera(pose);
      ctx.viewDirty = true;
    }
  }

  function leave() {
    if (!focusedId && !saved) return;
    focusedId = null;
    if (saved) {
      ctx.flyCamera({
        center: saved.target,
        position: saved.position,
        span: saved.span,
      });
      saved = null;
      ctx.viewDirty = true;
    }
  }

  return {
    enter,
    leave,
    get focusedId() {
      return focusedId;
    },
    isFocused: (globalId) => focusedId != null && focusedId === globalId,
  };
}
