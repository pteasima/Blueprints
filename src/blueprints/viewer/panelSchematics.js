/**
 * To-scale 2D DIN-rail panel schematics as textured planes on the wall faces
 * of RS-1 / RS-2 (docs/panels/, docs/design/panels.md). Lazy layer leaf
 * `panel-schematics` under Electrical — default off, zero GLB triangle cost.
 *
 * Meshes live under the house-frame node in the main scene (normal depth
 * testing — no clearDepth x-ray). An opaque enclosure box sits behind each
 * schematic plane so the cabinet's physical depth reads in 3D.
 */
import * as THREE from "three";
import { PANEL_SCHEMATIC_LEAF, houseFrameOf } from "./viewerBoot.js";

export { PANEL_SCHEMATIC_LEAF, houseFrameOf };

const BOX_COLOR = 0x4a5568;
const PLANE_OFFSET = 0.003;

/**
 * @param {{
 *   panels: object[],
 *   getRoot: () => THREE.Object3D | null,
 *   svgBaseUrl?: string,
 *   onContentReady?: () => void,
 * }} ctx
 */
export function createPanelSchematicLayer(ctx) {
  const house = new THREE.Group();
  house.name = "PanelSchematics";
  house.visible = false;

  /** @type {THREE.Mesh[]} */
  const meshes = [];
  /** @type {Map<string, { plane: THREE.Mesh, box: THREE.Mesh, panel: object }>} */
  const byId = new Map();
  let visible = false;
  let attached = false;
  const base = (ctx.svgBaseUrl || "../").replace(/\/?$/, "/");
  const boxGeom = new THREE.BoxGeometry(1, 1, 1);

  for (const panel of ctx.panels || []) {
    const place = panel.placement;
    if (!place || !place.origin || place.open) continue;
    const [ox, oy] = place.origin;
    const [rx, ry] = place.refDirection || [1, 0];
    const w = Number(place.widthM) || panel.enclosureMm?.width / 1000 || 0.55;
    const h = Number(place.heightM) || panel.enclosureMm?.height / 1000 || 0.9;
    const d = Number(place.depthM) || panel.enclosureMm?.depth / 1000 || 0.3;
    const z0 = Number(place.elevation) || 1.2;
    // Face normal into the room (same rule as cables.js boards).
    const fx = -ry;
    const fy = rx;
    const rn = Math.hypot(rx, ry) || 1;
    const rux = rx / rn;
    const ruy = ry / rn;

    const group = new THREE.Group();
    group.name = `panel:${panel.id}`;

    // Enclosure box: origin corner on the wall, grows Width along RefDirection
    // and Depth along the inward normal (yaml-ifc box rule).
    const boxMat = new THREE.MeshStandardMaterial({
      color: BOX_COLOR,
      roughness: 0.75,
      metalness: 0.15,
      transparent: true,
      opacity: 0.92,
    });
    const box = new THREE.Mesh(boxGeom, boxMat);
    box.position.set(
      ox + (rux * w) / 2 + (fx * d) / 2,
      oy + (ruy * w) / 2 + (fy * d) / 2,
      z0 + h / 2,
    );
    box.scale.set(w, d, h);
    box.rotation.z = Math.atan2(ruy, rux);
    box.name = `panel-enclosure:${panel.id}`;
    box.userData.bpPanelSchematic = true;
    box.userData.panel = panel;
    group.add(box);

    const geom = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
      side: THREE.DoubleSide,
      depthTest: true,
      depthWrite: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const plane = new THREE.Mesh(geom, mat);
    plane.renderOrder = 2;
    box.renderOrder = 1;
    // Front face of the enclosure, slightly proud so it wins the depth test.
    plane.position.set(
      ox + (rux * w) / 2 + fx * (d + PLANE_OFFSET),
      oy + (ruy * w) / 2 + fy * (d + PLANE_OFFSET),
      z0 + h / 2,
    );
    // PlaneGeometry faces +Z; house is Z-up. Right-handed basis: a left-handed
    // (width, +Z, normal) triplet flips under the glTF Rx(−90°) parent and the
    // plane ends up horizontal (world +Y) — edge-on / invisible on the wall.
    const zAxis = new THREE.Vector3(fx, fy, 0).normalize();
    let xAxis = new THREE.Vector3(rux, ruy, 0).normalize();
    let yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
    // Keep schematic text upright (+CAD Z / world Y).
    if (yAxis.z < 0) {
      yAxis.negate();
      xAxis.negate();
    }
    const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    plane.quaternion.setFromRotationMatrix(basis);
    plane.name = `panel-schematic:${panel.id}`;
    plane.userData.bpPanelSchematic = true;
    plane.userData.panel = panel;
    group.add(plane);

    house.add(group);
    meshes.push(plane, box);
    byId.set(panel.id, { plane, box, panel, fx, fy, w, h, d, z0, ox, oy, rux, ruy });

    const url = `${base}${panel.svg}`;
    rasterizeSvgToTexture(url)
      .then((tex) => {
        if (!tex) return;
        mat.map = tex;
        mat.needsUpdate = true;
        ctx.onContentReady?.();
      })
      .catch((err) => console.warn(`panel schematic ${panel.id}:`, err));
  }

  function ensureAttached() {
    if (attached) return true;
    const root = ctx.getRoot();
    const frame = houseFrameOf(root);
    if (!frame) return false;
    frame.add(house);
    attached = true;
    return true;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  return {
    house,
    meshes,
    setVisible(on) {
      visible = !!on;
      ensureAttached();
      house.visible = visible;
    },
    isVisible: () => visible,
    ensureAttached,
    /**
     * @param {THREE.Camera} camera
     * @param {{ x: number, y: number }} at  CSS px relative to canvas
     * @param {number} w
     * @param {number} h
     * @returns {object | null}
     */
    pick(camera, at, w, h) {
      if (!visible || !meshes.length) return null;
      ensureAttached();
      ndc.set((at.x / w) * 2 - 1, -(at.y / h) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      return hits[0]?.object?.userData?.panel || null;
    },
    /**
     * Framing pose looking straight at a placed panel from inside the room.
     * @param {string} panelId
     * @returns {{ center: THREE.Vector3, position: THREE.Vector3, span: number } | null}
     */
    focusPose(panelId) {
      const entry = byId.get(panelId);
      if (!entry) return null;
      ensureAttached();
      const root = ctx.getRoot();
      const frame = houseFrameOf(root);
      if (!frame) return null;
      frame.updateWorldMatrix(true, false);

      const { panel, fx, fy, w, h, d, z0, ox, oy, rux, ruy } = entry;
      const cadCentre = new THREE.Vector3(
        ox + (rux * w) / 2 + fx * (d + PLANE_OFFSET),
        oy + (ruy * w) / 2 + fy * (d + PLANE_OFFSET),
        z0 + h / 2,
      );
      const cadNormal = new THREE.Vector3(fx, fy, 0).normalize();
      // 1.04 is only ~1 m deep and RS-2's corridor leftover is ~0.25 m after
      // a 300 mm cabinet — keep the camera inside the room, not in the void.
      const dist = Math.min(0.55, Math.max(0.32, Math.max(w, h) * 0.4));
      const cadCam = cadCentre.clone().addScaledVector(cadNormal, dist);

      const center = cadCentre.clone().applyMatrix4(frame.matrixWorld);
      const position = cadCam.clone().applyMatrix4(frame.matrixWorld);
      // Keep camera upright in world Y.
      const up = new THREE.Vector3(0, 1, 0);
      const look = center.clone().sub(position).normalize();
      if (Math.abs(look.dot(up)) > 0.92) {
        position.y += 0.35;
      }
      return { center, position, span: Math.max(w, h, d) * 1.2, panel };
    },
    /** No separate overlay pass — meshes render with the main scene. */
    render() {
      ensureAttached();
    },
    dispose() {
      if (attached && house.parent) house.parent.remove(house);
      for (const m of meshes) {
        m.geometry.dispose();
        if (m.material.map) m.material.map.dispose();
        m.material.dispose();
      }
      boxGeom.dispose();
    },
  };
}

/**
 * Rasterize an SVG to a canvas texture (capped for mobile GPU memory).
 * @param {string} url
 */
async function rasterizeSvgToTexture(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  let svgText = await res.text();
  // Defence in depth: Chromium rejects `version="1"` as an image source.
  svgText = svgText.replace(/<\?xml\s+version="1"\s+/i, '<?xml version="1.0" ');
  const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
  const objUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImage(objUrl);
    const maxDim = 2048;
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const w = Math.max(1, Math.round((img.width || 1024) * scale));
    const h = Math.max(1, Math.round((img.height || 1024) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d");
    g.fillStyle = "#fffdf8";
    g.fillRect(0, 0, w, h);
    g.drawImage(img, 0, 0, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  } finally {
    URL.revokeObjectURL(objUrl);
  }
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image load failed: ${url}`));
    img.src = url;
  });
}

/**
 * Small inspector card when a panel plane is picked.
 * @param {object} panel
 * @param {(key: string) => string} t
 */
export function panelSchematicInfoHtml(panel, t) {
  const e = panel.enclosureMm || {};
  const s = panel.summary || {};
  const href = `../panels.html#${encodeURIComponent(panel.id)}`;
  return [
    `<div class="panel-schematic-info">`,
    `<strong>${escape(panel.name || panel.id)}</strong>`,
    `<div>${escape(panel.room || "")}</div>`,
    `<div>${e.width || "?"} × ${e.height || "?"} × ${e.depth || "?"} mm</div>`,
    `<div>${s.lights ?? "?"} lights · ${s.pwmChannels ?? "?"} PWM · ${s.espCount ?? "?"} ESP</div>`,
    panel.provisionalSize
      ? `<div class="note">${escape(panel.sizeNote || "Provisional size")}</div>`
      : "",
    `<a href="${href}" target="_blank" rel="noopener">${t("panelSchematic.open2d") || "Open 2D schematic"}</a>`,
    `</div>`,
  ].join("");
}

function escape(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
