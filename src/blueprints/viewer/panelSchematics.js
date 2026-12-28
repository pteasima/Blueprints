/**
 * To-scale 2D DIN-rail panel schematics as textured planes on the wall faces
 * of RS-1 / RS-2 (docs/panels/, docs/design/panels.md). Lazy layer leaf
 * `panel-schematics` under Electrical — default off, zero GLB triangle cost.
 */
import * as THREE from "three";
import { PANEL_SCHEMATIC_LEAF } from "./viewerBoot.js";

export { PANEL_SCHEMATIC_LEAF };

/**
 * @param {{
 *   panels: object[],
 *   getRoot: () => THREE.Object3D | null,
 *   svgBaseUrl?: string,
 * }} ctx
 */
export function createPanelSchematicLayer(ctx) {
  const scene = new THREE.Scene();
  scene.name = "PanelSchematicOverlay";
  scene.visible = false;
  const house = new THREE.Group();
  house.name = "PanelSchematicHouse";
  house.matrixAutoUpdate = false;
  scene.add(house);

  const meshes = [];
  let visible = false;
  const base = (ctx.svgBaseUrl || "../").replace(/\/?$/, "/");

  for (const panel of ctx.panels || []) {
    const place = panel.placement;
    if (!place || !place.origin || place.open) continue;
    const [ox, oy] = place.origin;
    const [rx, ry] = place.refDirection || [1, 0];
    const w = Number(place.widthM) || panel.enclosureMm?.width / 1000 || 0.55;
    const h = Number(place.heightM) || panel.enclosureMm?.height / 1000 || 0.9;
    const d = Number(place.depthM) || 0.12;
    const z0 = Number(place.elevation) || 1.2;
    // Face normal into the room (same rule as cables.js boards).
    const fx = -ry;
    const fy = rx;

    const geom = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      depthTest: true,
    });
    const mesh = new THREE.Mesh(geom, mat);
    // Centre of the front face of the board box.
    mesh.position.set(
      ox + (rx * w) / 2 + fx * (d + 0.004),
      oy + (ry * w) / 2 + fy * (d + 0.004),
      z0 + h / 2,
    );
    // PlaneGeometry faces +Z; house is Z-up. Align width along RefDirection
    // and height along +Z, facing along (fx, fy).
    const xAxis = new THREE.Vector3(rx, ry, 0).normalize();
    const yAxis = new THREE.Vector3(0, 0, 1);
    const zAxis = new THREE.Vector3(fx, fy, 0).normalize();
    const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
    mesh.quaternion.setFromRotationMatrix(basis);
    mesh.name = `panel-schematic:${panel.id}`;
    mesh.userData.panel = panel;
    house.add(mesh);
    meshes.push(mesh);

    const url = `${base}${panel.svg}`;
    rasterizeSvgToTexture(url)
      .then((tex) => {
        if (!tex) return;
        mat.map = tex;
        mat.needsUpdate = true;
      })
      .catch((err) => console.warn(`panel schematic ${panel.id}:`, err));
  }

  function syncFrame() {
    const root = ctx.getRoot();
    if (!root) return false;
    const frame = root.children.length === 1 ? root.children[0] : root;
    frame.updateWorldMatrix(true, false);
    house.matrix.copy(frame.matrixWorld);
    house.matrixWorldNeedsUpdate = true;
    house.updateMatrixWorld(true);
    return true;
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  return {
    scene,
    meshes,
    setVisible(on) {
      visible = !!on;
      scene.visible = visible;
      if (visible) syncFrame();
    },
    isVisible: () => visible,
    syncFrame,
    /**
     * @param {THREE.Camera} camera
     * @param {{ x: number, y: number }} at  CSS px relative to canvas
     * @param {number} w
     * @param {number} h
     * @returns {object | null}
     */
    pick(camera, at, w, h) {
      if (!visible || !meshes.length) return null;
      syncFrame();
      ndc.set((at.x / w) * 2 - 1, -(at.y / h) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      return hits[0]?.object?.userData?.panel || null;
    },
    /**
     * @param {THREE.WebGLRenderer} renderer
     * @param {THREE.Camera} camera
     */
    render(renderer, camera) {
      if (!visible) return;
      syncFrame();
      const autoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.setRenderTarget(null);
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = autoClear;
    },
    dispose() {
      for (const m of meshes) {
        m.geometry.dispose();
        if (m.material.map) m.material.map.dispose();
        m.material.dispose();
      }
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
  const svgText = await res.text();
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
