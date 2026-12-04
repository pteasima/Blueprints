/**
 * Drives the Home C switch wrapper with the vendored wasm (PR D).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bindingOf,
  createSwitchRuntime,
  inputName,
  nodeKey,
  profileOf,
  targetsOf,
} from "./switchMachine.js";
import { laneStates, layoutGraph } from "./switchDiagram.js";
import { switchFocusPose } from "./switchFocus.js";
import * as THREE from "three";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const wasmBytes = readFileSync(join(root, "vendor/home-core/HomeCore.wasm"));
const bindings = JSON.parse(
  readFileSync(join(root, "vendor/home-core/SwitchBindings.json"), "utf8"),
);

const C10 = "0rrGAra69KtRb32JPs4SoS";
const C1 = "3quOjCxO1Oi8ChTQ0IXSaB";
const C4 = "35qYqkTivTKQxSOKsdmWG4";

assert.equal(profileOf(C10, "rocker", bindings), "full");
assert.equal(profileOf(C1, "rocker-1", bindings), "lamp");
assert.equal(profileOf(C1, "rocker-2", bindings), "full");
assert.equal(profileOf(C4, "rocker-1", bindings), "full");
assert.equal(profileOf(C4, "rocker-2", bindings), "lamp");
assert.ok(targetsOf(C10, "rocker", bindings).lights.length >= 1);
assert.equal(bindingOf("missing", bindings), null);
assert.equal(inputName("up", "press"), "UP_PRESS");
assert.equal(inputName("down", "release"), "DOWN_RELEASE");
assert.equal(nodeKey("a", "rocker"), "a\0rocker");

const applied = [];
const blindLog = [];
let now = 0;
const runtime = await createSwitchRuntime({
  wasmBytes,
  now: () => now,
  bindings,
  applyLights: (ids, on, output) => {
    applied.push({ ids: ids.slice(), on, light_on: output?.light_on });
  },
  applyBlinds: (ids, pct, motion) => {
    blindLog.push({ ids: ids.slice(), pct, motion });
  },
});

// Unbound rocker still runs and exposes a diagram snapshot.
const unbound = runtime.snapshot("no-such-switch", "rocker");
assert.equal(unbound.state, "LIGHT_IDLE");
assert.equal(unbound.profile, "full");
assert.ok(unbound.graph.states.length >= 3);

// C10-V: short up tap turns lights on.
now = 10;
let result = runtime.press(C10, "rocker", "up", now);
assert.equal(result.state, "LIGHT_UP_HELD");
assert.ok(result.actions.some((a) => a.name === "LIGHTS_ON"));
assert.ok(applied.some((a) => a.on === true));
now = 20;
result = runtime.release(C10, "rocker", "up", now);
assert.equal(result.state, "LIGHT_IDLE");
assert.ok(
  runtime.snapshot(C10, "rocker").outbox.length > 1,
  "outbox must list all pending entries after a press/release",
);

// Long-press down enters blind mode via tickDue (same path as the deadline timer).
now = 1000;
runtime.press(C10, "rocker", "down", now);
assert.equal(runtime.snapshot(C10, "rocker").state, "LIGHT_DOWN_HELD");
now = runtime.ensure(C10, "rocker").node.nextDeadline();
assert.equal(now, 1500);
runtime.tickDue(now);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLIND_ENTER_HELD");
assert.ok(runtime.snapshot(C10, "rocker").recent.some((a) => a.name === "BLIND_MODE_ENTER"));
now = 1600;
runtime.release(C10, "rocker", "down", now);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLIND_IDLE");

// Up press in blind mode starts travel; applyBlinds gets motion=1 at 50 %.
now = 1700;
runtime.press(C10, "rocker", "up", now);
assert.ok(blindLog.some((row) => row.motion === 1 && row.pct === 50));
assert.ok(blindLog.at(-1).ids.includes("25PHXKIb1TK9y4DRLd7PFd"));
now = 1800;
runtime.release(C10, "rocker", "up", now);

const graph = runtime.graph("full");
const lanes = laneStates(graph);
assert.ok(lanes.light.length >= 3);
assert.ok(lanes.blind.length >= 3);
const layout = layoutGraph(graph);
assert.ok(layout.width > 100);
assert.equal(layout.pos.size, graph.states.length);
assert.equal(laneStates(runtime.graph("lamp")).blind.length, 0);

// Focus pose: along wall normal, accounts for half-height sheet.
const pose = switchFocusPose(
  {
    camera: { isOrthographicCamera: false, fov: 50, position: new THREE.Vector3(0, 0, 2) },
    controls: { target: new THREE.Vector3() },
    canvas: { clientHeight: 800 },
    chromeApi: { getSafeInsets: () => ({ bottom: 400, right: 0, top: 0, left: 0 }) },
    fixtureModels: {
      poseOf: () => ({ position: [1, 1.2, 3], normal: [0, 0, 1], visible: true }),
    },
    meshesForElement: () => [1],
    worldBoxOf: () =>
      new THREE.Box3(new THREE.Vector3(0.95, 1.15, 2.98), new THREE.Vector3(1.05, 1.25, 3.02)),
  },
  { type: "IfcSwitchingDevice", id: "C10-V", globalId: C10 },
);
assert.ok(pose);
assert.ok(pose.position.z > pose.center.z);

runtime.destroy();
console.log("switchMachine.test.mjs: ok");
