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
  peerKeysByRocker,
  profileOf,
  targetsOf,
  targetsSignature,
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
const C32 = "1idg7xoMbG6ejEWIf1oOJn";
const C1 = "3quOjCxO1Oi8ChTQ0IXSaB";
const C4 = "35qYqkTivTKQxSOKsdmWG4";
/** Hall multi-way (not bedroom 1.11) — proves whole-house bindings wire up. */
const C90 = Object.entries(bindings).find(([, row]) => row.blueprintsId === "C90-V")?.[0];
const C91 = Object.entries(bindings).find(([, row]) => row.blueprintsId === "C91-V")?.[0];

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
assert.ok(Object.keys(bindings).length >= 40, "whole-house SwitchBindings pin");
assert.ok(C90 && C91, "hall multi-way switches present in bindings");
assert.equal(
  targetsSignature(targetsOf(C10, "rocker", bindings)),
  targetsSignature(targetsOf(C32, "rocker", bindings)),
);
const peers = peerKeysByRocker(bindings);
assert.ok(peers.get(nodeKey(C10, "rocker"))?.includes(nodeKey(C32, "rocker")));
assert.ok(peers.get(nodeKey(C90, "rocker"))?.includes(nodeKey(C91, "rocker")));

const applied = [];
const blindLog = [];
let now = 0;
const runtime = await createSwitchRuntime({
  wasmBytes,
  now: () => now,
  bindings,
  applyLights: (ids, on, output) => {
    applied.push({
      ids: ids.slice(),
      on,
      light_on: output?.light_on,
      level_pct: output?.level_pct,
    });
  },
  applyBlinds: (ids, pct, motion) => {
    blindLog.push({ ids: ids.slice(), pct, motion });
  },
});

// Unbound rocker still runs and exposes a diagram snapshot.
const unbound = runtime.snapshot("no-such-switch", "rocker");
assert.equal(unbound.state, "LIGHT_OFF");
assert.equal(unbound.profile, "full");
assert.ok(unbound.graph.states.length >= 3);

// C10-V: short up tap turns lights on.
now = 10;
let result = runtime.press(C10, "rocker", "up", now);
assert.equal(result.state, "LIGHT_AMBIENT");
// Playground fade-up (150 ms): the level rises on animation ticks.
now = 20;
result = runtime.release(C10, "rocker", "up", now);
assert.equal(result.state, "LIGHT_AMBIENT");
now = 200;
runtime.tickDue(now);
assert.ok(applied.some((a) => a.on === true), "fade ticks refresh light looks");
assert.ok(
  runtime.snapshot(C10, "rocker").outbox.length > 1,
  "outbox must list all pending entries after a press/release",
);

// Down then quick Up enters blinds mode (playground combo, 450 ms window).
now = 2000;
runtime.press(C10, "rocker", "down", now);
now = 2080;
runtime.release(C10, "rocker", "down", now);
now = 2200;
runtime.press(C10, "rocker", "up", now);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLINDS_IDLE");
assert.ok(runtime.snapshot(C10, "rocker").recent.some((a) => a.name === "BLIND_MODE_ENTER"));
now = 2280;
runtime.release(C10, "rocker", "up", now);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLINDS_IDLE");

// Short Up in blinds mode auto-runs open; applyBlinds gets motion=1 at 50 %.
now = 2400;
runtime.press(C10, "rocker", "up", now);
now = 2480;
runtime.release(C10, "rocker", "up", now);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLIND_AUTO_UP");
assert.ok(blindLog.some((row) => row.motion === 1 && row.pct === 50));
assert.ok(blindLog.at(-1).ids.includes("25PHXKIb1TK9y4DRLd7PFd"));
// Travel ticks move the blind (Matter: 0 = open), and a 60 s run is not cut by
// the 10 s inactivity exit.
now = 5400;
runtime.tickDue(now);
assert.ok(runtime.snapshot(C10, "rocker").output.blind_pos_pct < 50);
assert.equal(runtime.snapshot(C10, "rocker").state, "BLIND_AUTO_UP");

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

// Fresh runtime for multi-way sync, whole-house hall, and A7 dimming.
const syncApplied = [];
now = 0;
const syncRt = await createSwitchRuntime({
  wasmBytes,
  now: () => now,
  bindings,
  applyLights: (ids, on, output) => {
    syncApplied.push({
      ids: ids.slice(),
      on,
      level_pct: output?.level_pct,
    });
  },
});

// Multi-way: C10 up → on on C32; C10 down → off on C32; no sibling outbox.
now = 10;
syncRt.press(C10, "rocker", "up", now);
now = 60;
syncRt.release(C10, "rocker", "up", now);
now = 90;
syncRt.tickDue(now); // fade-up done
assert.equal(syncRt.snapshot(C10, "rocker").output.light_on, true);
assert.equal(syncRt.snapshot(C32, "rocker").output.light_on, true, "sibling adopts on via sync");
now = 100;
syncRt.press(C10, "rocker", "down", now);
now = 150;
syncRt.release(C10, "rocker", "down", now);
now = 190;
syncRt.tickDue(now);
assert.equal(syncRt.snapshot(C10, "rocker").output.light_on, true, "still fading down");
now = 1700;
syncRt.tickDue(now); // slow fade-down (1400 ms) done
assert.equal(syncRt.snapshot(C10, "rocker").output.light_on, false);
assert.equal(syncRt.snapshot(C32, "rocker").output.light_on, false, "sibling adopts off via sync");
assert.equal(
  syncRt.snapshot(C32, "rocker").outbox.filter((r) => r.status === "pending").length,
  0,
  "sync must not enqueue sibling outbox posts (no feedback loop)",
);

// Whole-house hall pair (not bedroom 1.11).
now = 200;
syncRt.press(C90, "rocker", "up", now);
now = 250;
syncRt.release(C90, "rocker", "up", now);
now = 280;
syncRt.tickDue(now);
assert.equal(syncRt.snapshot(C90, "rocker").output.light_on, true);
assert.equal(syncRt.snapshot(C91, "rocker").output.light_on, true);
assert.ok(syncApplied.some((a) => a.on === true && a.ids.length >= 1));

// Brightness mode (playground): Double-Down enters; short Up +10 %, hold Down ramps down.
now = 3000;
syncRt.press(C10, "rocker", "up", now);
now = 3050;
syncRt.release(C10, "rocker", "up", now);
now = 3300;
syncRt.tickDue(now);
now = 3400;
syncRt.press(C10, "rocker", "down", now);
now = 3460;
syncRt.release(C10, "rocker", "down", now);
now = 3600;
syncRt.press(C10, "rocker", "down", now);
now = 3660;
syncRt.release(C10, "rocker", "down", now);
now = 4200;
syncRt.tickDue(now);
assert.equal(syncRt.snapshot(C10, "rocker").state, "BRIGHTNESS", "Double-Down enters brightness mode");
syncApplied.length = 0;
now = 4300;
syncRt.press(C10, "rocker", "up", now);
now = 4360;
syncRt.release(C10, "rocker", "up", now);
now = 4700;
syncRt.tickDue(now);
const brighter = syncRt.snapshot(C10, "rocker").output.level_pct;
assert.ok(syncApplied.length > 0, "brightness steps refresh light looks");
now = 4800;
syncRt.press(C10, "rocker", "down", now);
let dimmed = false;
for (let i = 0; i < 60; i++) {
  const next = syncRt.ensure(C10, "rocker").node.nextDeadline();
  if (next == null) break;
  now = next;
  syncRt.tickDue(now);
  const lvl = syncRt.snapshot(C10, "rocker").output.level_pct;
  if (lvl < brighter && syncRt.ensure(C10, "rocker").node.dimActive()) {
    dimmed = true;
    assert.ok(
      syncApplied.some((a) => a.level_pct === lvl),
      "brightness ramp " + lvl + " must refresh light looks",
    );
    assert.equal(
      syncRt.snapshot(C32, "rocker").output.level_pct,
      lvl,
      "sibling tracks brightness level",
    );
    break;
  }
}
assert.ok(dimmed, "hold Down in brightness mode must lower level_pct");
now += 1;
syncRt.release(C10, "rocker", "down", now);

// Blind GlobalIds from bindings drive applyBlinds when present (bedroom three;
// the five PR #210 cloths wire the same path once Home adds their actuators).
const boundBlindIds = new Set();
for (const row of Object.values(bindings)) {
  for (const half of Object.values(row.rockers || {})) {
    for (const id of half.blinds || []) boundBlindIds.add(id);
  }
}
assert.ok(boundBlindIds.has("25PHXKIb1TK9y4DRLd7PFd"));
assert.ok(boundBlindIds.has("2tkbIonljPzfvcJ8qYLMnx"));
assert.ok(boundBlindIds.has("0LUNTD8kPLG9jKqSMA4LXj"));

// Delayed input timestamps: a quick Down-Up whose PointerEvent.timeStamp
// values are 200 ms apart must enter BLINDS_IDLE even when JS processes them
// >500 ms later (e.g. after a slow SwiftShader frame).
{
  let wall = 5000;
  const lagRt = await createSwitchRuntime({ wasmBytes, now: () => wall });
  lagRt.ensure(C10, "rocker", 1000);
  // Wall clock is already 5600 ms (>450 ms combo & >500 ms long-press after 5000),
  // but the hardware event timestamps are 5000, 5080, 5200, 5280.
  wall = 5600;
  lagRt.press(C10, "rocker", "down", 5000);
  lagRt.release(C10, "rocker", "down", 5080);
  lagRt.press(C10, "rocker", "up", 5200);
  lagRt.release(C10, "rocker", "up", 5280);
  assert.equal(
    lagRt.snapshot(C10, "rocker").state,
    "BLINDS_IDLE",
    "Down-Up judged by event timestamps enters BLINDS_IDLE even when processed late",
  );
  lagRt.destroy();
}

syncRt.destroy();
console.log("switchMachine.test.mjs: ok");
