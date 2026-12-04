/**
 * Exterior blind cloth scale and travel interpolation.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { BLIND_TRAVEL_MS, createBlindControls, scaleForPct } from "./blinds.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

// scaleForPct: 0 % → near-zero, 100 % → 1, mid linear.
assert.equal(scaleForPct(100), 1);
assert.ok(scaleForPct(0) > 0 && scaleForPct(0) < 0.05);
assert.equal(scaleForPct(50), 0.5);

// Committed blinds.json (after export) maps the three bedroom actuators.
const committedPath = join(root, "docs/models/ground_floor.blinds.json");
let committed;
try {
  committed = JSON.parse(readFileSync(committedPath, "utf8"));
} catch {
  committed = null;
}
if (Array.isArray(committed) && committed.length) {
  assert.equal(committed.length, 3);
  const byAct = Object.fromEntries(committed.map((r) => [r.actuator, r.id]));
  assert.equal(byAct["C18-B"], "BL-OP01");
  assert.equal(byAct["C16-B"], "BL-OP02");
  assert.equal(byAct["C46-B"], "BL-OP05");
}

// Controls: setActuator scales the cloth; motion interpolates toward the end.
{
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.05), new THREE.MeshBasicMaterial());
  mesh.position.set(0, 1, 0);
  const scene = new THREE.Scene();
  scene.add(mesh);
  let now = 0;
  const blinds = createBlindControls(
    [{ id: "BL-OP01", actuator: "C18-B", top: [0, 2, 0], closed_height_m: 2.45 }],
    {
      findMeshesById: (id) => (id === "BL-OP01" ? [mesh] : []),
      now: () => now,
      travelMs: BLIND_TRAVEL_MS,
    },
  );
  blinds.setActuator("C18-B", 50, 0);
  assert.equal(blinds.pctOf("BL-OP01"), 50);
  // Going down from 50 %: after 15 s → 75 % (no rAF needed; pctOf samples).
  blinds.setActuator("C18-B", 50, 2);
  now = 15000;
  assert.equal(Math.round(blinds.pctOf("BL-OP01")), 75);
  blinds.setActuator("C18-B", 75, 0);
  assert.equal(blinds.pctOf("BL-OP01"), 75);
  // Pivot exists and scale matches the last applied stop.
  assert.ok(mesh.parent && mesh.parent.name.startsWith("blind-pivot:"));
  assert.equal(mesh.parent.scale.y, scaleForPct(75));
  blinds.destroy();
}

console.log("blinds.test.mjs: ok");
