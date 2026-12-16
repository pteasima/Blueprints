/**
 * Solid, Shaded and Realistic material modes for the WebGL viewer.
 * Solid and Shaded live here; Realistic (catalogue PBR) is realistic.js.
 * SOLID_COLORS must stay in sync with SECTION_LAYERS fill RGB in export_utils.py.
 * Screen edge overlays use black fat lines (see edges.js), not section line colours.
 */
import * as THREE from "three";
import { patchMaterialForDepthPeel } from "./depthPeel.js";

export const MATERIAL_MODE_KEY = "blueprints.materialMode";
export const MODE_SOLID = "solid";
/**
 * The diagrammatic palette lit, with procedural maps. Called "realistic"
 * until the catalogue-driven mode took that name (Petr, 2026-11-12). The
 * stored value "realistic" now means the new mode, which is what the button
 * the user picked was called.
 */
export const MODE_SHADED = "shaded";
/** Catalogue PBR materials, textures, sun and shadows (realistic.js). */
export const MODE_REALISTIC = "realistic";
export const MATERIAL_MODES = [MODE_SOLID, MODE_SHADED, MODE_REALISTIC];

/** @type {Record<string, [number, number, number]>} 0–255 RGB — near-max chroma */
export const SOLID_COLORS = {
  floor: [230, 115, 20],
  eps: [70, 230, 25],
  masonry: [225, 70, 40],
  column: [225, 70, 40],
  venec: [200, 55, 35],
  plaster: [255, 225, 120],
  furniture: [255, 150, 0],
  cabinet: [214, 148, 40],
  gridfinity: [150, 154, 160],
  worktop: [236, 233, 226],
  hob: [24, 24, 27],
  appliance: [176, 190, 205],
  sink: [40, 185, 195],
  rug: [150, 70, 175],
  light: [255, 210, 40],
  door: [210, 140, 70],
  wall_plate: [200, 85, 10],
  pocket_frame: [235, 185, 80],
  wall_gkf: [230, 230, 235],
  rafters: [200, 85, 10],
  plenum_wool: [0, 210, 155],
  racking_strap: [70, 70, 80],
  tie_rod: [35, 38, 44],
  slope_light: [28, 28, 30],
  roofing: [235, 15, 15],
  glazing: [140, 210, 255],
  slope_naturheld_140: [15, 85, 245],
  slope_gkf: [230, 230, 235],
  slope_cd: [120, 120, 130],
  slope_zaves_krokvovy: [150, 150, 160],
  slope_nastavec: [140, 145, 160],
  slope_trmen: [160, 160, 170],
  slope_nonius: [90, 90, 100],
  slope_batten: [225, 170, 90],
  false_rafter: [215, 120, 40],
  subframe_plate: [190, 160, 110],
  top_joint_plate: [200, 170, 120],
  seat_bearer: [170, 100, 40],
  side_board: [230, 150, 60],
  soffit_naturheld_140: [15, 85, 245],
  soffit_mineral_wool: [0, 210, 155],
  soffit_ud: [120, 120, 130],
  soffit_gkf: [230, 230, 235],
  soffit_osb: [196, 154, 108],
  soffit_gkb: [230, 230, 235],
  kitchen_prewall_pouzdra: [220, 210, 190],
  kitchen_prewall_bass: [230, 230, 235],
  soffit_cd: [120, 120, 130],
  soffit_rail: [176, 122, 64],
  soffit_rib: [186, 132, 74],
  soffit_sill: [166, 112, 58],
  soffit_nonius: [90, 90, 100],
  soffit_duct: [168, 176, 188],
  bass_mineral_wool: [0, 210, 155],
  bass_gkb: [230, 230, 235],
  bass_cd: [120, 120, 130],
  bass_wall_hanger: [90, 90, 100],
  tile: [222, 205, 176],
  grout: [48, 46, 44],
  drain: [176, 184, 190],
  fixture: [236, 236, 232],
  prewall: [196, 184, 168],
  screen: [170, 210, 220],
  profile: [190, 196, 200],
  vanity: [186, 140, 90],
  // Exterior Z90 blinds (docs/design/blinds.md); same anthracite as frames.
  blind: [56, 62, 66],
  actuator: [140, 80, 180],
  // Hood shelf. Box and casing share one white matt metal.
  hood_shelf_box: [244, 244, 240],
  hood_shelf_casing: [244, 244, 240],
  hood_shelf_post: [64, 68, 74],
  hood_shelf_rail: [64, 68, 74],
  hood_shelf_hood: [120, 126, 132],
  hood_shelf_led: [255, 236, 200],
  hood_shelf_planter: [196, 186, 168],
};

/**
 * Stable depth bias for stacked layers (outside → inside / below → above).
 * Higher wins when faces are nearly coplanar. `polygonOffset` is kept for
 * pipelines that do not write `gl_FragDepth`; under logarithmic depth the
 * shader patch in {@link applyLayerDepthBias} is what actually separates faces.
 * @type {Record<string, number>}
 */
export const LAYER_DEPTH_BIAS = {
  floor: 0,
  eps: 1,
  masonry: 2,
  column: 2,
  venec: 2,
  plaster: 3,
  pocket_frame: 4,
  wall_gkf: 4,
  bass_gkb: 4,
  slope_gkf: 4,
  soffit_gkf: 4,
  soffit_osb: 11,
  soffit_gkb: 4,
  kitchen_prewall_pouzdra: 5,
  kitchen_prewall_bass: 5,
  furniture: 6,
  hood_shelf_box: 6,
  hood_shelf_casing: 6,
  hood_shelf_post: 6,
  hood_shelf_rail: 6,
  hood_shelf_hood: 7,
  hood_shelf_led: 8,
  hood_shelf_planter: 7,
  cabinet: 6,
  gridfinity: 7,
  worktop: 6,
  hob: 7,
  appliance: 7,
  sink: 7,
  rug: 1,
  light: 8,
  door: 6,
  soffit_ud: 8,
  slope_cd: 8,
  slope_zaves_krokvovy: 8,
  slope_nastavec: 8,
  slope_trmen: 8,
  soffit_cd: 8,
  soffit_rail: 11,
  soffit_rib: 11,
  soffit_sill: 11,
  bass_cd: 8,
  slope_nonius: 9,
  slope_batten: 11,
  false_rafter: 11,
  subframe_plate: 11,
  top_joint_plate: 11,
  seat_bearer: 11,
  side_board: 11,
  soffit_nonius: 9,
  soffit_duct: 9,
  bass_wall_hanger: 9,
  racking_strap: 9,
  tie_rod: 9,
  slope_light: 8,
  wall_plate: 9,
  plenum_wool: 10,
  soffit_mineral_wool: 10,
  bass_mineral_wool: 10,
  rafters: 11,
  roofing: 12,
  slope_naturheld_140: 13,
  soffit_naturheld_140: 13,
  glazing: 14,
  // Physically in front of the masonry. A frag-depth pull here was larger
  // than the tile thickness at house scale, so hidden box edges read through.
  tile: 0,
  grout: 0,
  drain: 0,
  fixture: 6,
  prewall: 5,
  screen: 14,
  profile: 7,
  vanity: 6,
};

/**
 * Encoded window-Z pulled toward the camera per {@link LAYER_DEPTH_BIAS} step.
 * At a ~160 m depth range this is ~0.3 mm per step, under the tile thickness,
 * so a masonry face cannot surface through the floor. Edge strokes add one
 * extra step (`edgeFragDepthBias`) plus a 0.35 mm view-space pull.
 */
export const LAYER_FRAG_DEPTH_STEP = 2e-6;

/** Cache-key bump when the face-bias shader changes. */
export const LAYER_DEPTH_SHADER_REV = 3;

/**
 * GLSL condition for "this program writes logarithmic depth". three r180
 * renamed the define from `USE_LOGDEPTHBUF` to `USE_LOGARITHMIC_DEPTH_BUFFER`.
 * Checking only the old name sent every edge stroke down the linear
 * `gl_FragCoord.z` branch, so strokes lost the depth test against any face
 * in front of the far floor and only silhouettes showed (Petr, 2026-11-12).
 * Both names are kept so a pin change in either direction keeps working.
 */
export const LOG_DEPTH_DEFINED =
  "defined( USE_LOGARITHMIC_DEPTH_BUFFER ) || defined( USE_LOGDEPTHBUF )";

/**
 * Pull a face forward in the log-depth buffer. Polygon offset never survives
 * the logarithmic `gl_FragDepth` write (perspective log, or raw `gl_FragCoord.z`
 * in ISO), so coplanar shells flicker unless the bias is applied here.
 * No-op at bias 0. Safe to call once per material.
 * @param {THREE.Material} mat
 * @param {number} [depthBias]
 */
export function applyLayerDepthBias(mat, depthBias = 0) {
  if (mat.userData.layerDepthPatched) return;
  const bias = Math.max(0, Math.round(Number(depthBias) || 0));
  mat.userData.layerDepthBias = bias;
  if (!(bias > 0)) return;
  mat.userData.layerDepthPatched = true;

  const prevCompile = mat.onBeforeCompile?.bind(mat);
  const prevKey = mat.customProgramCacheKey?.bind(mat);
  const step = LAYER_FRAG_DEPTH_STEP.toExponential(8);
  mat.onBeforeCompile = (shader, renderer) => {
    prevCompile?.(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <logdepthbuf_fragment>",
      `#include <logdepthbuf_fragment>
#if ${LOG_DEPTH_DEFINED}
	{
		float bpFaceBias = ${bias}.0 * ${step};
		float bpGraze = min(bpFaceBias, 0.35 * fwidth(gl_FragDepth));
		gl_FragDepth -= bpFaceBias + bpGraze;
	}
#endif`,
    );
  };
  mat.customProgramCacheKey = () =>
    `${prevKey ? prevKey() : mat.type}|bpLayerDepth-r${LAYER_DEPTH_SHADER_REV}-${bias}`;
  mat.needsUpdate = true;
}

/**
 * Nested Parts outline. A child is a leaf CAD label (string) or a group
 * `{ id, children }` (optional `label` is ignored — viewer i18n supplies display).
 * Keep leaf ids in sync with SOLID_COLORS / SECTION_LAYERS.
 * Model-specific trees come from `*.parts.json`; this is the fallback when a model has none.
 *
 * @typedef {{ id: string, label?: string, children: PartTreeNode[] }} PartTreeGroup
 * @typedef {string | PartTreeGroup} PartTreeNode
 * @typedef {{ type: "leaf", id: string, label: string }} OutlineLeaf
 * @typedef {{ type: "group", id: string, label: string, children: OutlineNode[] }} OutlineGroup
 * @typedef {OutlineLeaf | OutlineGroup} OutlineNode
 */

/** @type {PartTreeGroup[]} */
export const PART_GROUPS = [];

/**
 * Filter groups to labels present in the loaded GLB; stash leftovers in Other.
 * @param {Iterable<string>} availableLabels
 * @param {PartTreeGroup[]} [groups]
 * @param {(id: string) => string} [labelFn] display-name resolver (defaults to id)
 * @returns {OutlineNode[]}
 */
export function resolvePartOutline(availableLabels, groups, labelFn) {
  const remaining = new Set(availableLabels);
  const treeSpec = Array.isArray(groups) && groups.length ? groups : PART_GROUPS;
  const t = typeof labelFn === "function" ? labelFn : (id) => id;

  /**
   * @param {PartTreeNode[]} nodes
   * @returns {OutlineNode[]}
   */
  function walk(nodes) {
    /** @type {OutlineNode[]} */
    const out = [];
    for (const node of nodes) {
      if (typeof node === "string") {
        if (!remaining.has(node)) continue;
        remaining.delete(node);
        out.push({ type: "leaf", id: node, label: t(node) });
        continue;
      }
      const kids = walk(node.children || []);
      if (!kids.length) continue;
      out.push({
        type: "group",
        id: node.id,
        label: t(node.id),
        children: kids,
        // Locked by default (visibilityState.js defaultLocks).
        ...(node.locked ? { locked: true } : {}),
      });
    }
    return out;
  }

  const tree = walk(treeSpec);
  if (remaining.size) {
    const otherLeaves = [...remaining]
      .sort((a, b) => a.localeCompare(b))
      .map((id) => /** @type {OutlineLeaf} */ ({ type: "leaf", id, label: t(id) }));
    tree.push({
      type: "group",
      id: "other",
      label: t("other"),
      children: otherLeaves,
    });
  }
  return tree;
}

/**
 * Expand opacity recipe keys that name outline groups into leaf ids.
 * @param {Record<string, number>} opacity
 * @param {OutlineNode[]} outline
 * @returns {Record<string, number>}
 */
export function expandOpacityGroups(opacity, outline) {
  if (!opacity || typeof opacity !== "object") return {};
  /** @type {Map<string, string[]>} */
  const groupLeaves = new Map();
  for (const node of outline) {
    if (node.type === "group") {
      groupLeaves.set(node.id, collectLeafIds(node));
    }
  }
  /** @type {Record<string, number>} */
  const out = {};
  for (const [key, value] of Object.entries(opacity)) {
    const leaves = groupLeaves.get(key);
    if (leaves && leaves.length) {
      for (const id of leaves) out[id] = value;
    } else {
      out[key] = value;
    }
  }
  return out;
}

/**
 * @param {OutlineNode} node
 * @returns {string[]}
 */
export function collectLeafIds(node) {
  if (node.type === "leaf") return [node.id];
  /** @type {string[]} */
  const ids = [];
  for (const child of node.children) {
    ids.push(...collectLeafIds(child));
  }
  return ids;
}

/**
 * Match CAD edge overlay alpha to the parent mesh fade (hard edges + cuts).
 * @param {THREE.Object3D} mesh
 * @param {number} opacity 0–1 face opacity
 * @param {"none" | "transparent" | "opaque"} [edgeMode]
 */
function applyOpacityToEdgeOverlays(mesh, opacity, edgeMode = "transparent") {
  if (edgeMode === "none") return;
  const o =
    edgeMode === "opaque"
      ? 1
      : Math.max(0, Math.min(1, Number(opacity) || 0));
  for (const child of mesh.children || []) {
    if (!child?.userData?.isEdgeOverlay || !child.material) continue;
    const mats = Array.isArray(child.material)
      ? child.material
      : [child.material];
    for (const mat of mats) {
      if (!mat) continue;
      if (o < 1) {
        mat.transparent = true;
        mat.opacity = o;
        mat.depthWrite = false;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
      }
      mat.needsUpdate = true;
    }
  }
}

/**
 * Apply opacity to meshes. opacity 0 → hidden (visible=false) for perf / AR omit.
 * Translucent: standard alpha flags + depth peels when USE_DEPTH_PEEL is on.
 * Do **not** reuse opaque LAYER_DEPTH_BIAS as renderOrder while faded — higher
 * bias paints later in Three’s transparent queue (e.g. NaturHeld 140 over krytina).
 * Edge overlays follow `edgeMode`: match face alpha, stay opaque, or skip.
 * @param {THREE.Object3D[]} meshes
 * @param {number} opacity 0–1
 * @param {{ edgeMode?: "none" | "transparent" | "opaque" }} [opts]
 */
export function applyOpacityToMeshes(meshes, opacity, opts = {}) {
  const o = Math.max(0, Math.min(1, Number(opacity) || 0));
  const edgeMode = opts.edgeMode ?? "transparent";
  for (const mesh of meshes) {
    if (!mesh) continue;
    if (o <= 0 || mesh.userData?.bpIfcHidden) {
      mesh.visible = false;
      continue;
    }
    mesh.visible = true;
    if (!mesh.isMesh) continue;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of list) {
      if (!mat) continue;
      // A material's own opacity (catalogue glass without transmission)
      // scales the slider value, so a slider at 100% keeps it see-through.
      const preset = mat.userData?.presetOpacity;
      const om = typeof preset === "number" ? o * Math.max(0, Math.min(1, preset)) : o;
      if (om < 1) {
        mat.transparent = true;
        mat.opacity = om;
        // Depth writes off for sorted-alpha fallback; DoubleSide so thin CAD
        // shells (NaturHeld, Flex) do not punch holes when faded.
        mat.depthWrite = false;
        mat.depthTest = true;
        mat.side = THREE.DoubleSide;
        // DoubleSide + transparency needs a single pass so peel / alpha do
        // not draw front and back faces as two unordered layers.
        mat.forceSinglePass = true;
        mat.userData.needsDepthPeel = true;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
        mat.depthTest = true;
        mat.side = THREE.DoubleSide;
        mat.forceSinglePass = false;
        mat.blending = THREE.NormalBlending;
        mat.userData.needsDepthPeel = false;
      }
      mat.needsUpdate = true;
    }
    // Opaque: keep polygonOffset companion order. Faded: neutralize so mesh
    // sort does not put inner shells on top of outer ones.
    if (typeof mesh.userData.opaqueRenderOrder !== "number") {
      mesh.userData.opaqueRenderOrder = mesh.renderOrder || 0;
    }
    mesh.renderOrder = o < 1 ? 0 : mesh.userData.opaqueRenderOrder;
    applyOpacityToEdgeOverlays(mesh, o, edgeMode);
    for (const child of mesh.children || []) {
      if (!child?.userData?.isSectionCap || !child.material) continue;
      child.visible = true;
      child.renderOrder = mesh.renderOrder;
      const caps = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of caps) {
        if (!mat) continue;
        mat.opacity = o;
        mat.transparent = o < 1;
        mat.depthWrite = o >= 1;
        mat.depthTest = true;
        mat.forceSinglePass = o < 1;
        mat.side = THREE.DoubleSide;
        mat.needsUpdate = true;
      }
    }
  }
}

/**
 * @typedef {{
 *   color: [number, number, number],
 *   roughness: number,
 *   metalness: number,
 *   clearcoat?: number,
 *   clearcoatRoughness?: number,
 *   map?: 'wood' | 'foam' | 'plaster' | 'wool' | 'metal' | 'masonry' | 'none',
 *   opacity?: number,
 * }} ShadedPreset
 */

/** Shaded-mode looks (this mode was called "Realistic" until 2026-11-12). @type {Record<string, ShadedPreset>} */
export const SHADED_PRESETS = {
  floor: {
    color: [230, 115, 20],
    roughness: 0.68,
    metalness: 0.0,
    map: "wood",
  },
  eps: {
    color: [70, 230, 25],
    roughness: 0.94,
    metalness: 0.0,
    map: "foam",
  },
  masonry: {
    color: [225, 70, 40],
    roughness: 0.9,
    metalness: 0.0,
    map: "masonry",
  },
  column: {
    color: [225, 70, 40],
    roughness: 0.9,
    metalness: 0.0,
    map: "masonry",
  },
  venec: {
    color: [200, 55, 35],
    roughness: 0.9,
    metalness: 0.0,
    map: "masonry",
  },
  plaster: {
    color: [255, 225, 120],
    roughness: 0.92,
    metalness: 0.0,
    map: "plaster",
  },
  furniture: {
    color: [255, 150, 0],
    roughness: 0.38,
    metalness: 0.0,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    map: "wood",
  },
  cabinet: {
    color: [214, 148, 40],
    roughness: 0.4,
    metalness: 0.0,
    clearcoat: 0.3,
    clearcoatRoughness: 0.3,
    map: "wood",
  },
  // Printed Gridfinity baseplates in the kitchen drawers.
  gridfinity: {
    color: [150, 154, 160],
    roughness: 0.6,
    metalness: 0.0,
  },
  worktop: {
    // Silestone Blanco Maple: mottled white quartz, polished.
    color: [236, 233, 226],
    roughness: 0.3,
    metalness: 0.0,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
    map: "plaster",
  },
  hob: {
    // Miele KM 8665 FL: black ceramic glass, polished.
    color: [24, 24, 27],
    roughness: 0.1,
    metalness: 0.0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.05,
    map: "none",
  },
  appliance: {
    color: [176, 190, 205],
    roughness: 0.28,
    metalness: 0.65,
    map: "metal",
  },
  sink: {
    color: [40, 185, 195],
    roughness: 0.22,
    metalness: 0.15,
    map: "none",
  },
  rug: {
    color: [150, 70, 175],
    roughness: 0.92,
    metalness: 0.0,
    map: "none",
  },
  light: {
    color: [255, 210, 40],
    roughness: 0.35,
    metalness: 0.2,
    map: "metal",
  },
  wall_plate: {
    color: [200, 85, 10],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  pocket_frame: {
    color: [235, 185, 80],
    roughness: 0.7,
    metalness: 0.0,
    map: "plaster",
  },
  wall_gkf: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  rafters: {
    color: [200, 85, 10],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  plenum_wool: {
    color: [0, 210, 155],
    roughness: 0.97,
    metalness: 0.0,
    map: "wool",
  },
  racking_strap: {
    color: [70, 70, 80],
    roughness: 0.45,
    metalness: 0.8,
    map: "metal",
  },
  tie_rod: {
    color: [35, 38, 44],
    roughness: 0.35,
    metalness: 0.9,
    map: "metal",
  },
  slope_light: {
    color: [28, 28, 30],
    roughness: 0.4,
    metalness: 0.6,
    map: "metal",
  },
  roofing: {
    color: [235, 15, 15],
    roughness: 0.32,
    metalness: 0.45,
    map: "metal",
  },
  glazing: {
    color: [140, 210, 255],
    roughness: 0.08,
    metalness: 0.05,
    map: "none",
  },
  slope_naturheld_140: {
    color: [15, 85, 245],
    roughness: 0.78,
    metalness: 0.08,
    map: "plaster",
  },
  slope_gkf: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  slope_cd: {
    color: [120, 120, 130],
    roughness: 0.35,
    metalness: 0.7,
    map: "metal",
  },
  slope_zaves_krokvovy: {
    color: [150, 150, 160],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  slope_nastavec: {
    color: [140, 145, 160],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  slope_trmen: {
    color: [160, 160, 170],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  slope_batten: {
    color: [225, 170, 90],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  false_rafter: {
    color: [215, 120, 40],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  subframe_plate: {
    color: [190, 160, 110],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  top_joint_plate: {
    color: [200, 170, 120],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  seat_bearer: {
    color: [170, 100, 40],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  side_board: {
    color: [230, 150, 60],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  slope_nonius: {
    color: [90, 90, 100],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  soffit_mineral_wool: {
    color: [0, 210, 155],
    roughness: 0.97,
    metalness: 0.0,
    map: "wool",
  },
  soffit_naturheld_140: {
    color: [15, 85, 245],
    roughness: 0.78,
    metalness: 0.08,
    map: "plaster",
  },
  soffit_ud: {
    color: [120, 120, 130],
    roughness: 0.35,
    metalness: 0.7,
    map: "metal",
  },
  soffit_gkf: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  soffit_osb: {
    color: [196, 154, 108],
    roughness: 0.62,
    metalness: 0.0,
    map: "wood",
  },
  soffit_gkb: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  kitchen_prewall_pouzdra: {
    color: [220, 210, 190],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  kitchen_prewall_bass: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  soffit_cd: {
    color: [120, 120, 130],
    roughness: 0.35,
    metalness: 0.7,
    map: "metal",
  },
  soffit_rail: {
    color: [176, 122, 64],
    roughness: 0.62,
    metalness: 0.0,
    map: "wood",
  },
  soffit_rib: {
    color: [186, 132, 74],
    roughness: 0.62,
    metalness: 0.0,
    map: "wood",
  },
  soffit_sill: {
    color: [166, 112, 58],
    roughness: 0.62,
    metalness: 0.0,
    map: "wood",
  },
  soffit_nonius: {
    color: [90, 90, 100],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  soffit_duct: {
    color: [168, 176, 188],
    roughness: 0.35,
    metalness: 0.85,
    map: "metal",
  },
  bass_mineral_wool: {
    color: [0, 210, 155],
    roughness: 0.97,
    metalness: 0.0,
    map: "wool",
  },
  bass_gkb: {
    color: [230, 230, 235],
    roughness: 0.88,
    metalness: 0.0,
    map: "plaster",
  },
  bass_cd: {
    color: [120, 120, 130],
    roughness: 0.35,
    metalness: 0.7,
    map: "metal",
  },
  bass_wall_hanger: {
    color: [90, 90, 100],
    roughness: 0.4,
    metalness: 0.75,
    map: "metal",
  },
  tile: {
    color: [222, 205, 176],
    roughness: 0.42,
    metalness: 0.0,
    map: "none",
  },
  grout: {
    color: [48, 46, 44],
    roughness: 0.9,
    metalness: 0.0,
    map: "none",
  },
  drain: {
    color: [176, 184, 190],
    roughness: 0.28,
    metalness: 0.7,
    map: "metal",
  },
  fixture: {
    color: [236, 236, 232],
    roughness: 0.35,
    metalness: 0.0,
    map: "none",
  },
  prewall: {
    color: [196, 184, 168],
    roughness: 0.8,
    metalness: 0.0,
    map: "none",
  },
  screen: {
    color: [170, 210, 220],
    roughness: 0.08,
    metalness: 0.05,
    map: "none",
  },
  profile: {
    color: [190, 196, 200],
    roughness: 0.25,
    metalness: 0.85,
    map: "metal",
  },
  vanity: {
    color: [186, 140, 90],
    roughness: 0.55,
    metalness: 0.0,
    map: "wood",
  },
  // Exterior Z90 (docs/design/blinds.md); anthracite #383e42.
  blind: {
    color: [56, 62, 66],
    roughness: 0.45,
    metalness: 0.0,
    map: "none",
  },
  actuator: {
    color: [140, 80, 180],
    roughness: 0.45,
    metalness: 0.1,
    map: "none",
  },
  hood_shelf_box: {
    color: [244, 244, 240],
    roughness: 0.45,
    metalness: 0.35,
    map: "metal",
  },
  hood_shelf_casing: {
    color: [244, 244, 240],
    roughness: 0.45,
    metalness: 0.35,
    map: "metal",
  },
  hood_shelf_post: {
    color: [64, 68, 74],
    roughness: 0.4,
    metalness: 0.85,
    map: "metal",
  },
  hood_shelf_rail: {
    color: [64, 68, 74],
    roughness: 0.4,
    metalness: 0.85,
    map: "metal",
  },
  hood_shelf_hood: {
    color: [120, 126, 132],
    roughness: 0.35,
    metalness: 0.6,
    map: "metal",
  },
  hood_shelf_led: {
    color: [255, 236, 200],
    roughness: 0.3,
    metalness: 0.05,
    map: "none",
  },
  hood_shelf_planter: {
    color: [196, 186, 168],
    roughness: 0.6,
    metalness: 0.0,
    map: "none",
  },
};

/** @type {Map<string, THREE.CanvasTexture>} */
const textureCache = new Map();

/**
 * @param {string} kind
 * @returns {THREE.CanvasTexture | null}
 */
function getMapTexture(kind) {
  if (!kind || kind === "none") return null;
  const cached = textureCache.get(kind);
  if (cached) return cached;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (kind === "wood") {
    ctx.fillStyle = "#c49858";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i++) {
      const n = Math.sin(i * 0.35) * 8 + Math.sin(i * 0.11) * 4;
      const g = 130 + ((i * 17) % 50);
      ctx.strokeStyle = `rgba(${g - 40}, ${g - 60}, ${g - 100}, 0.55)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, i + n * 0.15);
      ctx.lineTo(size, i - n * 0.1);
      ctx.stroke();
    }
    for (let k = 0; k < 60; k++) {
      const x = (k * 37) % size;
      const y = (k * 53) % size;
      ctx.fillStyle = "rgba(70, 40, 15, 0.22)";
      ctx.fillRect(x, y, 2, 7 + (k % 5));
    }
  } else if (kind === "foam") {
    ctx.fillStyle = "#9ed468";
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 7) {
      for (let x = 0; x < size; x += 7) {
        const ox = ((y / 7) % 2) * 3.5;
        const r = 2.4 + ((x * y) % 5) * 0.2;
        ctx.beginPath();
        ctx.arc(x + ox + 3.5, y + 3.5, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fill();
        ctx.strokeStyle = "rgba(40,90,30,0.35)";
        ctx.stroke();
      }
    }
  } else if (kind === "plaster") {
    const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = 200 + ((i * 13) % 45);
      img.data[i] = n;
      img.data[i + 1] = n - 10;
      img.data[i + 2] = n - 22;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  } else if (kind === "wool") {
    ctx.fillStyle = "#88c860";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1400; i++) {
      const x = (i * 47) % size;
      const y = (i * 91) % size;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.4)" : "rgba(30,70,20,0.28)";
      ctx.fillRect(x, y, 1 + (i % 2), 2 + (i % 3));
    }
  } else if (kind === "metal") {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#a02820");
    grad.addColorStop(0.4, "#f07060");
    grad.addColorStop(0.55, "#701810");
    grad.addColorStop(1, "#d04838");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 9) {
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(0, y, size, 2);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(0, y + 4, size, 2);
    }
  } else if (kind === "masonry") {
    ctx.fillStyle = "#b88868";
    ctx.fillRect(0, 0, size, size);
    const brickH = 16;
    const brickW = 32;
    for (let row = 0; row < size / brickH; row++) {
      const offset = (row % 2) * (brickW / 2);
      for (let col = -1; col < size / brickW + 1; col++) {
        const x = col * brickW + offset;
        const y = row * brickH;
        ctx.fillStyle = `rgba(${170 + ((row + col) % 3) * 18}, ${110 + (row % 4) * 10}, ${70 + (col % 3) * 12}, 0.75)`;
        ctx.fillRect(x + 1, y + 1, brickW - 2, brickH - 2);
        ctx.strokeStyle = "rgba(70,45,30,0.55)";
        ctx.strokeRect(x + 0.5, y + 0.5, brickW - 1, brickH - 1);
      }
    }
  } else {
    return null;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.needsUpdate = true;
  textureCache.set(kind, tex);
  return tex;
}

/**
 * @param {[number, number, number]} rgb
 * @returns {THREE.Color}
 */
function solidColor(rgb) {
  return new THREE.Color(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
}

/**
 * @param {string} label
 * @returns {[number, number, number]}
 */
function colorForLabel(label) {
  return SOLID_COLORS[label] || [160, 160, 160];
}

/**
 * @param {THREE.Material} mat
 * @param {THREE.Plane[] | null | undefined} planes
 * @param {number} depthBias
 */
export function finishMaterial(mat, planes, depthBias = 0) {
  mat.side = THREE.DoubleSide;
  // Bias nested/abutting CAD faces so one layer consistently wins in the
  // depth buffer (cuts make coplanar interfaces much more visible).
  if (depthBias > 0) {
    mat.polygonOffset = true;
    mat.polygonOffsetFactor = -depthBias;
    mat.polygonOffsetUnits = -depthBias * 2;
  } else {
    mat.polygonOffset = false;
    mat.polygonOffsetFactor = 0;
    mat.polygonOffsetUnits = 0;
  }
  if (planes) {
    mat.clippingPlanes = planes;
    mat.clipIntersection = false;
  } else {
    mat.clippingPlanes = [];
  }
  applyLayerDepthBias(mat, depthBias);
  // Install the peel shader (compiled out until a still frame turns it on)
  // so the moving frame does not have to compile a second program later.
  patchMaterialForDepthPeel(mat);
  mat.needsUpdate = true;
}

/**
 * CAD GLBs from build123d/OCCT ship without UVs; project box UVs so maps show.
 * @param {THREE.BufferGeometry} geometry
 * @returns {number} characteristic span (mm) for texture repeat
 */
function ensureBoxUVs(geometry) {
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const size = new THREE.Vector3();
  bb.getSize(size);
  const sx = Math.max(size.x, 1e-6);
  const sy = Math.max(size.y, 1e-6);
  const sz = Math.max(size.z, 1e-6);
  const span = Math.max(sx, sy, sz);

  if (!geometry.getAttribute("normal")) {
    geometry.computeVertexNormals();
  }
  const pos = geometry.getAttribute("position");
  const nrm = geometry.getAttribute("normal");
  if (!pos) return span;

  const existing = geometry.getAttribute("uv");
  if (existing && existing.count === pos.count) return span;

  const uvs = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = Math.abs(nrm.getX(i));
    const ny = Math.abs(nrm.getY(i));
    const nz = Math.abs(nrm.getZ(i));
    let u;
    let vv;
    if (ny >= nx && ny >= nz) {
      u = (v.x - bb.min.x) / sx;
      vv = (v.z - bb.min.z) / sz;
    } else if (nx >= nz) {
      u = (v.z - bb.min.z) / sz;
      vv = (v.y - bb.min.y) / sy;
    } else {
      u = (v.x - bb.min.x) / sx;
      vv = (v.y - bb.min.y) / sy;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = vv;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return span;
}

/**
 * @param {string} kind
 * @param {number} spanMm
 * @returns {THREE.CanvasTexture | null}
 */
function mapForSpan(kind, spanMm) {
  const base = getMapTexture(kind);
  if (!base) return null;
  // Clone so each label can use its own repeat without fighting the cache.
  const tex = base.clone();
  tex.needsUpdate = true;
  // ~1 tile per 400 mm of largest edge (readable wood/foam at room scale).
  const tiles = Math.max(1.2, Math.min(12, spanMm / 400));
  tex.repeat.set(tiles, tiles);
  return tex;
}

/**
 * Dispose materials a mode switch replaced. Procedural Shaded maps from the
 * cache and catalogue textures (`userData.bpShared`) outlive the material;
 * per-label Shaded clones are disposed with it.
 * @param {Iterable<THREE.Material>} materials
 */
export function disposeReplacedMaterials(materials) {
  const cached = new Set(textureCache.values());
  for (const m of materials) {
    if (!m) continue;
    for (const key of ["map", "normalMap", "roughnessMap", "aoMap"]) {
      const tex = /** @type {any} */ (m)[key];
      if (!tex) continue;
      if (!cached.has(tex) && !tex.userData?.bpShared) tex.dispose?.();
      /** @type {any} */ (m)[key] = null;
    }
    m.dispose?.();
  }
}

/**
 * @param {Map<string, THREE.Object3D[]>} partsMap
 * @param {string} mode
 * @param {{
 *   isDark?: boolean,
 *   clippingPlanes?: THREE.Plane[] | null,
 *   opacityByLabel?: Map<string, number> | Record<string, number> | null,
 * }} [opts]
 */
export function applyMaterialMode(partsMap, mode, opts = {}) {
  const planes = opts.clippingPlanes ?? null;
  // Realistic is applied by realistic.js; anything else not Solid is Shaded.
  const shaded = mode === MODE_SHADED;
  const opacityByLabel = opts.opacityByLabel ?? null;
  const edgeMode = opts.edgeMode ?? "transparent";

  for (const [label, meshes] of partsMap) {
    const rgb = colorForLabel(label);
    const depthBias = LAYER_DEPTH_BIAS[label] ?? 0;
    let spanMm = 1000;
    if (shaded) {
      for (const mesh of meshes) {
        if (mesh.isMesh && mesh.geometry) {
          spanMm = Math.max(spanMm, ensureBoxUVs(mesh.geometry));
        }
      }
    }

    let presetOpacity = 1;
    /** @type {THREE.Material} */
    let mat;
    if (shaded) {
      const preset = SHADED_PRESETS[label] || {
        color: rgb,
        roughness: 0.7,
        metalness: 0.0,
        map: "none",
      };
      presetOpacity =
        typeof preset.opacity === "number" ? preset.opacity : 1;
      const color = solidColor(preset.color);
      const map = mapForSpan(preset.map || "none", spanMm);
      if (preset.clearcoat) {
        mat = new THREE.MeshPhysicalMaterial({
          color,
          map,
          roughness: preset.roughness,
          metalness: preset.metalness,
          clearcoat: preset.clearcoat,
          clearcoatRoughness: preset.clearcoatRoughness ?? 0.3,
          envMapIntensity: 0.85,
        });
      } else {
        mat = new THREE.MeshStandardMaterial({
          color,
          map,
          roughness: preset.roughness,
          metalness: preset.metalness,
          envMapIntensity: preset.metalness > 0.05 ? 1.1 : 0.55,
        });
      }
    } else {
      // Unlit: ACES + Standard lighting was washing the diagrammatic palette.
      mat = new THREE.MeshBasicMaterial({
        color: solidColor(rgb),
      });
    }
    finishMaterial(mat, planes, depthBias);
    mat.userData.presetOpacity = presetOpacity;

    /** @type {Set<THREE.Material>} */
    const previous = new Set();
    for (const mesh of meshes) {
      if (!mesh.isMesh) continue;
      const prev = mesh.material;
      if (prev) {
        const list = Array.isArray(prev) ? prev : [prev];
        for (const m of list) previous.add(m);
      }
      mesh.material = mat;
      // Opaque polygonOffset companion; applyOpacityToMeshes may zero this
      // while faded so transparent mesh sort does not invert layer order.
      mesh.userData.opaqueRenderOrder = depthBias;
      mesh.renderOrder = depthBias;
    }
    previous.delete(mat);
    disposeReplacedMaterials(previous);

    let uiOpacity = 1;
    if (opacityByLabel) {
      if (opacityByLabel instanceof Map) {
        uiOpacity = opacityByLabel.has(label)
          ? opacityByLabel.get(label)
          : 1;
      } else if (typeof opacityByLabel[label] === "number") {
        uiOpacity = opacityByLabel[label];
      }
    }
    // presetOpacity is applied per material inside applyOpacityToMeshes.
    applyOpacityToMeshes(meshes, Number(uiOpacity) || 0, { edgeMode });
  }
}

/**
 * Three.js USDZExporter only emits MeshStandardMaterial meshes; Solid mode uses
 * MeshBasicMaterial (unlit) which would otherwise produce an empty USDZ.
 * Clone into a Quick Look–friendly standard material for AR export.
 *
 * @param {THREE.Material | THREE.Material[]} material
 * @param {THREE.BufferGeometry} [geometry] — re-box-UV when keeping a map
 * @returns {THREE.Material | THREE.Material[]}
 */
export function toArExportMaterial(material, geometry) {
  const list = Array.isArray(material) ? material : [material];
  const out = list.map((src) => {
    if (!src) {
      return new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        roughness: 0.65,
        metalness: 0.0,
        side: THREE.FrontSide,
      });
    }

    const color = src.color ? src.color.clone() : new THREE.Color(0xcccccc);
    const roughness = typeof src.roughness === "number" ? src.roughness : 0.65;
    const metalness = typeof src.metalness === "number" ? src.metalness : 0.0;

    /** @type {THREE.Texture | null} */
    let map = null;
    if (src.map && geometry) {
      ensureBoxUVs(geometry);
      // Clone so export dispose does not tear down the live viewer map.
      map = src.map.clone();
      map.needsUpdate = true;
    }

    const mat = new THREE.MeshStandardMaterial({
      color,
      map,
      roughness,
      metalness,
      // USDZ / Quick Look do not support double-sided materials.
      side: THREE.FrontSide,
      transparent: Boolean(src.transparent),
      opacity: typeof src.opacity === "number" ? src.opacity : 1,
    });
    mat.clippingPlanes = null;
    mat.clipIntersection = false;
    return mat;
  });
  return Array.isArray(material) ? out : out[0];
}

/**
 * @returns {string}
 */
export function loadMaterialMode() {
  try {
    const v = localStorage.getItem(MATERIAL_MODE_KEY);
    if (v && MATERIAL_MODES.includes(v)) return v;
  } catch {
    /* ignore */
  }
  return MODE_SOLID;
}

/**
 * @param {string} mode
 */
export function saveMaterialMode(mode) {
  try {
    localStorage.setItem(MATERIAL_MODE_KEY, mode);
  } catch {
    /* ignore */
  }
}
