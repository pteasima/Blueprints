/**
 * Exterior blind cloth scale and travel interpolation.
 * The GLB root is Rx(−90°) (CAD Z-up → glTF Y-up); tests use that parent
 * so a wrong local-Y scale fails (world AABB height must change, not width).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import {
  BLIND_TRAVEL_MS,
  Z90_SLAT_PITCH_M,
  createBlindControls,
  scaleForPct,
  travelAtEnd,
} from "./blinds.js";
import { worldSlatPitchM } from "./realistic.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

assert.equal(scaleForPct(100), 1);
assert.ok(scaleForPct(0) > 0 && scaleForPct(0) < 0.05);
assert.equal(scaleForPct(50), 0.5);
assert.equal(travelAtEnd(1, 0), true);
assert.equal(travelAtEnd(1, 1), false);
assert.equal(travelAtEnd(2, 100), true);
assert.equal(travelAtEnd(2, 99), false);

const committedPath = join(root, "docs/models/ground_floor.blinds.json");
let committed;
try {
  committed = JSON.parse(readFileSync(committedPath, "utf8"));
} catch {
  committed = null;
}
if (Array.isArray(committed) && committed.length) {
  assert.equal(committed.length, 8);
  const byAct = Object.fromEntries(committed.map((r) => [r.actuator, r.id]));
  assert.equal(byAct["C18-B"], "BL-OP01");
  assert.equal(byAct["C16-B"], "BL-OP02");
  assert.equal(byAct["C46-B"], "BL-OP05");
  assert.equal(byAct["C61-B"], "BL-OP08");
  assert.equal(byAct["C66-B"], "BL-OP13");
  assert.equal(byAct["C92-B"], "BL-OP16");
  assert.equal(byAct["C95-B"], "BL-OP21");
  assert.equal(byAct["C130-B"], "BL-OP35");
}

/** GLB node names that carry a blind covering id (`blind__BL-OP01__`, …). */
function blindElementIdsFromGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) {
    const head = buf.subarray(0, 60).toString("utf8");
    if (head.startsWith("version https://git-lfs")) return null;
    throw new Error("not a GLB");
  }
  const len = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a) throw new Error("first GLB chunk is not JSON");
  const gltf = JSON.parse(buf.subarray(20, 20 + len).toString("utf8"));
  const ids = new Set();
  for (const node of gltf.nodes || []) {
    const name = String(node.name || "");
    const m = /^blind__(BL-OP\d+(?:-H)?)__/.exec(name);
    if (m) ids.add(m[1]);
  }
  return ids;
}

{
  const mainPath = join(root, "docs/models/ground_floor.glb");
  const layerPath = join(root, "docs/models/ground_floor.blind.glb");
  let mainIds;
  let layerIds;
  try {
    mainIds = blindElementIdsFromGlb(readFileSync(mainPath));
    layerIds = blindElementIdsFromGlb(readFileSync(layerPath));
  } catch {
    mainIds = null;
    layerIds = null;
  }
  if (mainIds && layerIds) {
    assert.equal(mainIds.size, 0, `main GLB must not embed BL-OP* (got ${[...mainIds]})`);
    const cloths = [...layerIds].filter((id) => !id.endsWith("-H"));
    assert.equal(cloths.length, 8, `blind layer cloths: ${cloths.join(",")}`);
    for (const id of [
      "BL-OP01",
      "BL-OP02",
      "BL-OP05",
      "BL-OP08",
      "BL-OP13",
      "BL-OP16",
      "BL-OP21",
      "BL-OP35",
    ]) {
      assert.ok(layerIds.has(id), `blind layer missing cloth ${id}`);
      assert.ok(layerIds.has(`${id}-H`), `blind layer missing head ${id}-H`);
    }
  }
}

// resync() after meshes appear (lazy layer load): pivot attaches and scale applies.
{
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.04, 2.45),
    new THREE.MeshBasicMaterial(),
  );
  mesh.position.set(0, 1.225, 0);
  const cadRoot = new THREE.Group();
  cadRoot.rotation.x = -Math.PI / 2;
  cadRoot.add(mesh);
  const scene = new THREE.Scene();
  scene.add(cadRoot);

  /** @type {THREE.Object3D[]} */
  let registry = [];
  const blinds = createBlindControls(
    [{ id: "BL-OP01", actuator: "C18-B", top: [0, 2.45, 0], closed_height_m: 2.45 }],
    {
      findMeshesById: (id) => (id === "BL-OP01" ? registry : []),
      now: () => 0,
      requestFrame: () => 1,
      cancelFrame: () => {},
    },
  );

  // Machine / start-up setCloth before the lazy GLB has registered meshes.
  blinds.setCloth("BL-OP01", 50, 0);
  scene.updateMatrixWorld(true);
  assert.equal(mesh.parent, cadRoot, "no pivot until meshes exist");

  registry = [mesh];
  blinds.resync();
  scene.updateMatrixWorld(true);
  assert.ok(mesh.parent && mesh.parent !== cadRoot, "resync parents cloth under a pivot");
  assert.ok(Math.abs(mesh.parent.scale.y - 0.5) < 1e-6, `resync applies 50% scale, got ${mesh.parent.scale.y}`);

  blinds.destroy();
}

/**
 * CAD cloth: 1×2.45×0.04 along X/Z/Y in CAD; under Rx(−90°) that becomes
 * 1×0.04×2.45 in glTF (width × thickness × depth), with height on world Y
 * coming from the CAD Z axis after the root rotation.
 */
{
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.04, 2.45),
    new THREE.MeshBasicMaterial(),
  );
  // CAD centre at cloth mid-height: after Rx(−90°), world Y = CAD Z.
  mesh.position.set(0, 1.225, 0);
  const cadRoot = new THREE.Group();
  cadRoot.rotation.x = -Math.PI / 2;
  cadRoot.add(mesh);
  const scene = new THREE.Scene();
  scene.add(cadRoot);
  scene.updateMatrixWorld(true);

  const worldTop = new THREE.Vector3(0, 2.45, 0); // glTF world metres at head
  let now = 0;
  let frames = 0;
  const blinds = createBlindControls(
    [{ id: "BL-OP01", actuator: "C18-B", top: [worldTop.x, worldTop.y, worldTop.z], closed_height_m: 2.45 }],
    {
      findMeshesById: (id) => (id === "BL-OP01" ? [mesh] : []),
      now: () => now,
      travelMs: BLIND_TRAVEL_MS,
      requestFrame: (cb) => {
        frames += 1;
        return 1;
      },
      cancelFrame: () => {},
    },
  );

  function worldSize() {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(mesh);
    return {
      x: box.max.x - box.min.x,
      y: box.max.y - box.min.y,
      z: box.max.z - box.min.z,
    };
  }

  blinds.setActuator("C18-B", 100, 0);
  const full = worldSize();
  assert.ok(full.y > 2.0, `full height should be ~2.45, got ${full.y}`);
  assert.ok(full.x > 0.9 && full.x < 1.1, `width should stay ~1, got ${full.x}`);

  blinds.setActuator("C18-B", 50, 0);
  const half = worldSize();
  assert.ok(Math.abs(half.y - full.y * 0.5) < 0.05, `half height ${half.y} vs ${full.y / 2}`);
  assert.ok(Math.abs(half.x - full.x) < 0.05, `width must not shrink: ${half.x} vs ${full.x}`);
  assert.ok(Math.abs(half.z - full.z) < 0.05, `thickness must not shrink: ${half.z} vs ${full.z}`);

  blinds.setActuator("C18-B", 0, 0);
  const open = worldSize();
  assert.ok(open.y < 0.15, `open height near zero, got ${open.y}`);
  assert.ok(Math.abs(open.x - full.x) < 0.05, `open width still ~1: ${open.x}`);

  // Travel interpolation + RAF stops once clamped at the end.
  frames = 0;
  blinds.setActuator("C18-B", 50, 2);
  now = 15000;
  assert.equal(Math.round(blinds.pctOf("BL-OP01")), 75);
  // Force a tick via ensureAnim path: set motion that is already at end.
  blinds.setActuator("C18-B", 100, 2);
  assert.equal(travelAtEnd(2, blinds.pctOf("BL-OP01")), true);

  blinds.destroy();
}

// Z90 pitch: world UVs reproject on scale so tile pitch stays ~0.09 m.
// Plane in XY facing +Z: worldUv puts height on V (= p.y); catalogue V tile = 0.09.
{
  const tile = Z90_SLAT_PITCH_M;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 2.45),
    new THREE.MeshStandardMaterial({ map: new THREE.Texture() }),
  );
  mesh.material.map.repeat.set(1 / 1.0, 1 / tile);
  mesh.position.set(0, 1.225, 0);
  const scene = new THREE.Scene();
  scene.add(mesh);

  const blinds = createBlindControls(
    [
      {
        id: "BL-OP01",
        actuator: "C18-B",
        top: [0, 2.45, 0],
        closed_height_m: 2.45,
        slat_width_m: tile,
      },
    ],
    {
      findMeshesById: (id) => (id === "BL-OP01" ? [mesh] : []),
      getUvRootInverse: () => new THREE.Matrix4(),
      now: () => 0,
      requestFrame: () => 1,
      cancelFrame: () => {},
    },
  );

  // Mark as having world UVs (Realistic would), then sync from scale.
  mesh.geometry.userData.bpWorldUv = true;
  blinds.setActuator("C18-B", 50, 0);
  scene.updateMatrixWorld(true);

  for (const pct of [25, 50, 100]) {
    blinds.setActuator("C18-B", pct, 0);
    scene.updateMatrixWorld(true);
    const pitch = worldSlatPitchM(mesh, { tileSizeM: tile });
    assert.ok(pitch != null, `pitch at ${pct}%`);
    assert.ok(
      Math.abs(pitch - tile) < 0.015,
      `Z90 world pitch at ${pct}% should be ~${tile} m, got ${pitch}`,
    );
  }

  // Without reproject, scale-only stretches: bake at 50%, scale to 100%, keep UV.
  blinds.setActuator("C18-B", 50, 0);
  scene.updateMatrixWorld(true);
  const uvFrozen = mesh.geometry.getAttribute("uv").clone();
  blinds.setActuator("C18-B", 100, 0);
  mesh.geometry.setAttribute("uv", uvFrozen);
  delete mesh.geometry.userData.bpBlindClothUv;
  scene.updateMatrixWorld(true);
  const stretched = worldSlatPitchM(mesh, { tileSizeM: tile });
  assert.ok(
    stretched != null && stretched > tile * 1.5,
    `frozen UV at 100% stretches, got ${stretched}`,
  );

  blinds.destroy();
}

// Slow-GPU pacing must not decay slowFrameMs on paced frames: after a >45 ms
// frame is observed, subsequent paced frames keep yielding via paceTimer
// instead of bouncing back to unpaced 60 fps requestAnimationFrame.
{
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 0.05));
  scene.add(mesh);
  let rafCount = 0;
  let simNow = 0;
  const blinds = createBlindControls(
    [{ id: "BL-PACE", actuator: "C-PACE", top: [0, 2, 0], closed_height_m: 2 }],
    {
      findMeshesById: (id) => (id === "BL-PACE" ? [mesh] : []),
      getLastRenderMs: () => 120,
      now: () => simNow,
      requestFrame: () => {
        rafCount += 1;
        return rafCount;
      },
      cancelFrame: () => {},
    },
  );
  blinds.setActuator("C-PACE", 50, 1);
  // Slow renderMs (120 > 45) must schedule paceTimer, not immediate rAF.
  assert.equal(rafCount, 0, "slow GPU uses paceTimer instead of immediate rAF");
  // Continuing setActuator calls while paceTimer is armed must not repaint.
  let frames = 0;
  const blinds2 = createBlindControls(
    [{ id: "BL-PACE2", actuator: "C-PACE2", top: [0, 2, 0], closed_height_m: 2 }],
    {
      findMeshesById: (id) => (id === "BL-PACE2" ? [mesh] : []),
      getLastRenderMs: () => 120,
      now: () => simNow,
      onFrame: () => {
        frames += 1;
      },
      requestFrame: () => 1,
      cancelFrame: () => {},
    },
  );
  blinds2.setActuator("C-PACE2", 50, 1);
  assert.equal(frames, 1, "initial motion paints once");
  simNow = 60;
  blinds2.setActuator("C-PACE2", 49.9, 1);
  assert.equal(frames, 1, "continuing motion while paceTimer is armed skips redundant repaint");
  blinds.destroy();
  blinds2.destroy();
}

console.log("blinds.test.mjs: ok");
