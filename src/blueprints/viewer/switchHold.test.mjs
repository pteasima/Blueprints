/**
 * Gesture-level tests for switch hold/release/cancel (PR D review fixes).
 */
import assert from "node:assert/strict";
import * as THREE from "three";
import { createDoorController } from "./doors.js";
import { createSwitchFocus } from "./switchFocus.js";
import {
  bindingOf,
  createSwitchRuntime,
  profileOf,
} from "./switchMachine.js";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const wasmBytes = readFileSync(join(root, "vendor/home-core/HomeCore.wasm"));
const bindings = JSON.parse(
  readFileSync(join(root, "vendor/home-core/SwitchBindings.json"), "utf8"),
);
const C10 = "0rrGAra69KtRb32JPs4SoS";

function fakeCanvas() {
  /** @type {Map<string, Function[]>} */
  const listeners = new Map();
  /** @type {Set<number>} */
  const captured = new Set();
  return {
    clientWidth: 200,
    clientHeight: 200,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }),
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    setPointerCapture(id) {
      captured.add(id);
    },
    releasePointerCapture(id) {
      captured.delete(id);
    },
    hasCapture: (id) => captured.has(id),
    fire(type, ev) {
      for (const fn of listeners.get(type) || []) fn(ev);
    },
  };
}

function pointer(x, y, extra = {}) {
  return {
    button: 0,
    pointerId: 1,
    clientX: x,
    clientY: y,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    ...extra,
  };
}

function holdController() {
  const canvas = fakeCanvas();
  const ends = [];
  const starts = [];
  createDoorController({
    canvas,
    getCamera: () => new THREE.PerspectiveCamera(),
    records: [],
    onHoldStart: (pt) => {
      starts.push(pt);
      return { suppressLongPress: true };
    },
    onHoldEnd: (pt) => {
      ends.push(pt);
    },
  });
  return { canvas, ends, starts };
}

// Hold then release → one start, one end (not cancelled).
{
  const { canvas, ends, starts } = holdController();
  const ev = pointer(10, 10);
  canvas.fire("pointerdown", ev);
  assert.equal(starts.length, 1);
  assert.ok(canvas.hasCapture(1));
  canvas.fire("pointerup", { ...ev });
  assert.equal(ends.length, 1);
  assert.equal(ends[0].cancelled, false);
  assert.ok(!canvas.hasCapture(1));
}

// Hold then cancel → end with cancelled.
{
  const { canvas, ends } = holdController();
  const ev = pointer(10, 10);
  canvas.fire("pointerdown", ev);
  canvas.fire("pointercancel", ev);
  assert.equal(ends.length, 1);
  assert.equal(ends[0].cancelled, true);
}

// Second pointer drops the hold with onHoldEnd (MUST-FIX 1).
{
  const { canvas, ends, starts } = holdController();
  canvas.fire("pointerdown", pointer(10, 10, { pointerId: 1 }));
  assert.equal(starts.length, 1);
  canvas.fire("pointerdown", pointer(20, 20, { pointerId: 2 }));
  assert.equal(ends.length, 1);
  assert.equal(ends[0].cancelled, true);
  // Later release of the first pointer must not double-end.
  canvas.fire("pointerup", pointer(10, 10, { pointerId: 1 }));
  assert.equal(ends.length, 1);
}

// lostpointercapture ends the hold.
{
  const { canvas, ends } = holdController();
  canvas.fire("pointerdown", pointer(10, 10));
  canvas.fire("lostpointercapture", pointer(10, 10));
  assert.equal(ends.length, 1);
  assert.equal(ends[0].cancelled, true);
}

// Outbox lists every pending entry (NICE 2).
{
  const applied = [];
  let now = 0;
  const rt = await createSwitchRuntime({
    wasmBytes,
    now: () => now,
    bindings,
    applyLights: (ids, on) => applied.push({ ids, on }),
  });
  now = 0;
  rt.press(C10, "rocker", "up", now);
  now = 10;
  rt.release(C10, "rocker", "up", now);
  const snap = rt.snapshot(C10, "rocker");
  assert.ok(snap.outbox.length > 1, `expected multiple outbox entries, got ${snap.outbox.length}`);
  assert.equal(profileOf(C10, "rocker", bindings), "full");
  assert.ok(bindingOf(C10, bindings));
  rt.destroy();
}

// switchFocus.enter with null pose clears focusedId (NICE 4).
{
  const flies = [];
  const ctx = {
    camera: {
      isOrthographicCamera: false,
      fov: 50,
      position: new THREE.Vector3(0, 0, 2),
      distanceTo(v) {
        return this.position.distanceTo(v);
      },
    },
    controls: { target: new THREE.Vector3() },
    canvas: { clientHeight: 800 },
    chromeApi: { getSafeInsets: () => ({ bottom: 0, right: 0, top: 0, left: 0 }) },
    fixtureModels: {
      poseOf: (id) =>
        id === "ok"
          ? { position: [0, 1, 0], normal: [0, 0, 1], visible: true }
          : null,
    },
    meshesForElement: (el) => (el.id === "ok" ? [1] : []),
    worldBoxOf: () =>
      new THREE.Box3(new THREE.Vector3(-0.05, 0.95, -0.02), new THREE.Vector3(0.05, 1.05, 0.02)),
    flyCamera: (pose) => flies.push(pose),
    viewDirty: false,
  };
  // Make distanceTo available on Vector3-like position
  ctx.camera.position.distanceTo = (v) =>
    Math.hypot(ctx.camera.position.x - v.x, ctx.camera.position.y - v.y, ctx.camera.position.z - v.z);

  const focus = createSwitchFocus(ctx);
  focus.enter({ type: "IfcSwitchingDevice", id: "ok", globalId: "A" });
  assert.equal(focus.focusedId, "A");
  assert.ok(flies.length >= 1);

  // Switch B with no pose must leave focus (not keep A).
  focus.enter({ type: "IfcSwitchingDevice", id: "missing", globalId: "B" });
  assert.equal(focus.focusedId, null);
}

// Leave-focus mid-hold releases node + tilt (MUST-FIX 3).
{
  const { attachSwitchControls } = await import("./switchControls.js");
  let now = 0;
  const rt = await createSwitchRuntime({
    wasmBytes,
    now: () => now,
    bindings,
  });
  const held = [];
  const element = { globalId: C10, type: "IfcSwitchingDevice", objectType: "PushButton", id: "C10-V" };
  const ctx = {
    switchHitOffsets: () => ({ dy: 1, side: -1 }),
    doorCtrl: {
      resolveAt: () => ({
        claim: { onTap: () => {} },
        hit: { object: {}, point: new THREE.Vector3() },
      }),
    },
    doorInputBlocked: () => false,
    elementFromMesh: () => element,
    fixtureModels: {
      setHeld: (_el, target, isHeld) => held.push({ rocker: target.rocker, position: target.position, isHeld }),
      placedFor: () => ({ holder: { visible: true } }),
      press: () => true,
      poseOf: () => ({ position: [0, 1, 0], normal: [0, 0, 1], visible: true }),
    },
    switchFeedback: () => {},
    pressSwitch: () => {},
    liveDevice: () => null,
    home: null,
    viewDirty: false,
    camera: { isOrthographicCamera: false, fov: 50, position: new THREE.Vector3(0, 0, 2) },
    controls: { target: new THREE.Vector3() },
    canvas: { clientHeight: 800 },
    chromeApi: { getSafeInsets: () => ({ bottom: 0 }) },
    meshesForElement: () => [1],
    worldBoxOf: () =>
      new THREE.Box3(new THREE.Vector3(-0.05, 0.95, -0.02), new THREE.Vector3(0.05, 1.05, 0.02)),
    flyCamera: () => {},
    ifcIndex: { elements: { [C10]: element } },
    doorHold: null,
    ifcUi: { refresh: () => {} },
  };
  ctx.camera.position.distanceTo = (v) =>
    Math.hypot(ctx.camera.position.x - v.x, ctx.camera.position.y - v.y, ctx.camera.position.z - v.z);

  const api = attachSwitchControls(ctx, rt);
  now = 0;
  const started = api.onHoldStart({ clientX: 10, clientY: 10, pointerId: 1 });
  assert.ok(started);
  assert.equal(rt.snapshot(C10, "rocker").state, "LIGHT_AMBIENT");
  assert.ok(held.some((h) => h.isHeld === true));

  // Leaving focus mid-hold must release.
  api.releaseActiveHold({ simulate: false });
  assert.equal(rt.snapshot(C10, "rocker").state, "LIGHT_AMBIENT");
  assert.ok(held.some((h) => h.isHeld === false));

  // onLeaveInfo path also releases.
  now = 100;
  api.onHoldStart({ clientX: 10, clientY: 10, pointerId: 1 });
  assert.equal(rt.snapshot(C10, "rocker").held, true);
  ctx.switchInspect.onLeaveInfo();
  assert.equal(rt.snapshot(C10, "rocker").state, "LIGHT_TASK");
  assert.equal(rt.snapshot(C10, "rocker").held, false);

  // Canvas onHoldStart / onHoldEnd forward PointerEvent.timeStamp to runtime.
  const baseTs = performance.now();
  const pressTs = [];
  const origPress = rt.press;
  const origRelease = rt.release;
  rt.press = (gid, rocker, pos, at) => {
    pressTs.push(["press", at]);
    return origPress(gid, rocker, pos, at);
  };
  rt.release = (gid, rocker, pos, at) => {
    pressTs.push(["release", at]);
    return origRelease(gid, rocker, pos, at);
  };
  api.onHoldStart({ clientX: 10, clientY: 10, pointerId: 2, timeStamp: baseTs + 10 });
  api.onHoldEnd({ clientX: 10, clientY: 10, pointerId: 2, timeStamp: baseTs + 80, cancelled: false });
  assert.deepEqual(pressTs, [
    ["press", baseTs + 10],
    ["release", baseTs + 80],
  ]);

  rt.destroy();
}

console.log("switchHold.test.mjs: ok");
