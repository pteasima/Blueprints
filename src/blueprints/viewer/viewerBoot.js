/**
 * Small viewer helpers shared by main.js: scene URL, lazy-feature loader,
 * and cable / on-demand layer constants.
 */
/** Query param for a named custom scene (`?m=<id>&scene=<sceneId>`). */
const SCENE_QUERY = "scene";

/**
 * @returns {string}
 */
function readSceneQuery() {
  try {
    return (new URLSearchParams(location.search).get(SCENE_QUERY) || "").trim();
  } catch {
    return "";
  }
}

/**
 * Keep the address bar in sync so a selected scene is copy-paste shareable.
 * Builtin presets / orbit clear the param (same lifetime as the View highlight).
 * @param {string | null | undefined} sceneId
 */
function writeSceneQuery(sceneId) {
  try {
    const url = new URL(location.href);
    const id = sceneId != null ? String(sceneId).trim() : "";
    if (id) url.searchParams.set(SCENE_QUERY, id);
    else url.searchParams.delete(SCENE_QUERY);
    const next = `${url.pathname}${url.search}${url.hash}`;
    const cur = `${location.pathname}${location.search}${location.hash}`;
    if (next !== cur) history.replaceState(null, "", next);
  } catch {
    /* file:// or opaque origins may reject history writes */
  }
}

/** Layer leaf id of the cable routes (under the "electrical" group). */
const CABLE_LEAF = "cables";

/** Layer leaf id of to-scale DIN-rail panel schematic planes. */
const PANEL_SCHEMATIC_LEAF = "panel-schematics";

/** Extra Electrical layer leaves (cables, panel schematics). */
const ELECTRICAL_LAYER_LEAVES = [CABLE_LEAF, PANEL_SCHEMATIC_LEAF];

/** The part groups with cable + panel-schematic leaves under "electrical". */
function withCableLeaf(groups) {
  const src = Array.isArray(groups) ? groups : [];
  let placed = false;
  const walk = (nodes) =>
    nodes.map((node) => {
      if (!node || typeof node !== "object") return node;
      const children = walk(node.children || []);
      if (node.id === "electrical" && !placed) {
        placed = true;
        const extra = ELECTRICAL_LAYER_LEAVES.filter((id) => !children.includes(id));
        return { ...node, children: [...children, ...extra] };
      }
      return { ...node, children };
    });
  return walk(src);
}

/**
 * On-demand layers start on (Petr, 2026-11-20: "put back gridfinity
 * baseplates"; cheap since mergePrimitives.js, docs/viewer/Performance.md).
 */
const LAZY_LAYER_DEFAULT_ON = true;

/**
 * Load a lazy feature chunk (build.mjs) and hand its module to `init`.
 * Failures are logged and the promise rejects so `featuresReady` is not a
 * silent success (PR #197).
 * @template T
 * @param {string} name
 * @param {() => Promise<T>} load
 * @param {(mod: T) => void} init
 */
function loadFeature(name, load, init) {
  return load()
    .then(init)
    .catch((err) => {
      console.error(`Viewer feature "${name}" did not load:`, err);
      throw err;
    });
}

/**
 * Stable CAD house frame for metre coordinates. Prefer the node pinned on
 * the glTF root at load (`userData.bpHouseFrame`) so lazy-layer siblings
 * cannot flip the old `children.length === 1` heuristic.
 * @param {import("three").Object3D | null | undefined} root
 */
function houseFrameOf(root) {
  if (!root) return null;
  if (root.userData?.bpHouseFrame?.isObject3D) return root.userData.bpHouseFrame;
  return root.children.length === 1 ? root.children[0] : root;
}

export {
  SCENE_QUERY,
  readSceneQuery,
  writeSceneQuery,
  CABLE_LEAF,
  PANEL_SCHEMATIC_LEAF,
  ELECTRICAL_LAYER_LEAVES,
  withCableLeaf,
  LAZY_LAYER_DEFAULT_ON,
  loadFeature,
  houseFrameOf,
};
