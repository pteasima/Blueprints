/**
 * Panel schematic layer leaf wiring (no WebGL).
 *
 *   node panelSchematics.test.mjs
 */
import assert from "node:assert/strict";
import {
  PANEL_SCHEMATIC_LEAF,
  withCableLeaf,
  CABLE_LEAF,
  houseFrameOf,
} from "./viewerBoot.js";

assert.equal(PANEL_SCHEMATIC_LEAF, "panel-schematics");

const groups = [
  {
    id: "electrical",
    children: [{ id: "switch" }, { id: "sensor" }],
  },
  { id: "furniture", children: [] },
];

const withLeaves = withCableLeaf(groups);
const electrical = withLeaves.find((g) => g.id === "electrical");
assert.ok(electrical);
assert.ok(electrical.children.includes(CABLE_LEAF));
assert.ok(electrical.children.includes(PANEL_SCHEMATIC_LEAF));
assert.equal(electrical.children.filter((c) => c === CABLE_LEAF).length, 1);
assert.equal(electrical.children.filter((c) => c === PANEL_SCHEMATIC_LEAF).length, 1);

// Idempotent when already present.
const again = withCableLeaf(withLeaves);
const electrical2 = again.find((g) => g.id === "electrical");
assert.equal(electrical2.children.filter((c) => c === PANEL_SCHEMATIC_LEAF).length, 1);

// houseFrameOf prefers the pinned bpHouseFrame even when lazy siblings exist.
{
  const pinned = { isObject3D: true, name: "pinned" };
  const root = {
    userData: { bpHouseFrame: pinned },
    children: [{ name: "a" }, { name: "lazy" }],
  };
  assert.equal(houseFrameOf(root), pinned);
  assert.equal(houseFrameOf(null), null);
  const single = { children: [{ name: "only" }], userData: {} };
  assert.equal(houseFrameOf(single), single.children[0]);
}

console.log("panelSchematics.test.mjs: ok");
