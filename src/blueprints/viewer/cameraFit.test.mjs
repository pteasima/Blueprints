/** Unit tests for cameraFit.js: portrait, landscape and desktop framing. */
import assert from "node:assert/strict";
import * as THREE from "three";
import {
  boxCorners,
  centreOffset,
  fitToRect,
  projectPoints,
  projectedBounds,
  safeRectNdc,
} from "./cameraFit.js";

const house = { min: { x: 0, y: 0, z: -16 }, max: { x: 34, y: 3.2, z: 0 } };
const centre = [17, 1.6, -8];

function perspCamera(dir, dist, hFovDeg, aspect) {
  const cam = new THREE.PerspectiveCamera();
  const hRad = (hFovDeg * Math.PI) / 180;
  cam.fov = (2 * Math.atan(Math.tan(hRad / 2) / aspect) * 180) / Math.PI;
  cam.aspect = aspect;
  cam.position.set(centre[0] + dir[0] * dist, centre[1] + dir[1] * dist, centre[2] + dir[2] * dist);
  cam.lookAt(centre[0], centre[1], centre[2]);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
}

// projectPoints agrees with three.js for perspective and ortho, with zoom and offset.
for (const [w, h] of [[390, 844], [844, 390], [1440, 900]]) {
  const aspect = w / h;
  const dir = new THREE.Vector3(0.75, 0.55, 0.75).normalize().toArray();
  const cam = perspCamera(dir, 40, 75, aspect);
  cam.zoom = 0.9;
  cam.setViewOffset(w, h, 12, -20, w, h);
  cam.updateProjectionMatrix();
  const tanHalfV = Math.tan((cam.fov * Math.PI) / 360);
  const mine = projectPoints({
    points: boxCorners(house),
    target: centre,
    dir,
    up: [0, 1, 0],
    dist: 40,
    proj: { kind: "perspective", tanHalfV, aspect },
    view: { zoom: 0.9, offX: 12, offY: -20, width: w, height: h },
  });
  boxCorners(house).forEach((c, i) => {
    const v = new THREE.Vector3(...c).project(cam);
    assert.ok(Math.abs(v.x - mine[i].x) < 1e-6, `persp x ${w}x${h}: ${v.x} vs ${mine[i].x}`);
    assert.ok(Math.abs(v.y - mine[i].y) < 1e-6, `persp y ${w}x${h}: ${v.y} vs ${mine[i].y}`);
  });

  const ortho = new THREE.OrthographicCamera(-3 * aspect, 3 * aspect, 3, -3, 0.1, 200);
  ortho.position.set(centre[0], centre[1] + 40, centre[2] + 0.3);
  ortho.lookAt(centre[0], centre[1], centre[2]);
  ortho.zoom = 1.3;
  ortho.setViewOffset(w, h, -8, 15, w, h);
  ortho.updateMatrixWorld(true);
  ortho.updateProjectionMatrix();
  const mo = projectPoints({
    points: boxCorners(house),
    target: centre,
    dir: new THREE.Vector3().subVectors(ortho.position, new THREE.Vector3(...centre)).normalize().toArray(),
    up: [0, 1, 0],
    dist: 40,
    proj: { kind: "ortho", halfW: 3 * aspect, halfH: 3 },
    view: { zoom: 1.3, offX: -8, offY: 15, width: w, height: h },
  });
  boxCorners(house).forEach((c, i) => {
    const v = new THREE.Vector3(...c).project(ortho);
    assert.ok(Math.abs(v.x - mo[i].x) < 1e-6, `ortho x ${w}x${h}: ${v.x} vs ${mo[i].x}`);
    assert.ok(Math.abs(v.y - mo[i].y) < 1e-6, `ortho y ${w}x${h}: ${v.y} vs ${mo[i].y}`);
  });
}

// Fit: the projected box fills >= 75 % of the safe rect in its limiting
// dimension, stays inside it once centred, for every preset and viewport.
const presets = {
  iso: new THREE.Vector3(0.75, 0.55, 0.75).normalize().toArray(),
  front: [0, 0, 1],
  side: [-1, 0, 0],
  top: new THREE.Vector3(0, 1, 0.01).normalize().toArray(),
};
const views = [
  { name: "phone portrait", width: 390, height: 844, insets: { top: 64, bottom: 30 } },
  { name: "phone landscape", width: 844, height: 390, insets: { top: 60, bottom: 24 } },
  { name: "desktop", width: 1440, height: 900, insets: { top: 64, right: 320 } },
];
for (const v of views) {
  const aspect = v.width / v.height;
  const rect = safeRectNdc(v, v.insets);
  for (const [name, dir] of Object.entries(presets)) {
    for (const kind of ["perspective", "ortho"]) {
      const tanHalfV = Math.tan(Math.atan(Math.tan((75 * Math.PI) / 360) / aspect));
      const proj = kind === "perspective"
        ? { kind, tanHalfV, aspect }
        : { kind, halfW: 30 * aspect, halfH: 30 };
      const view = { zoom: 1, offX: 0, offY: 0, width: v.width, height: v.height };
      const p = { points: boxCorners(house), target: centre, dir, up: [0, 1, 0], dist: 60, proj, view };
      const fit = fitToRect(p, rect);
      if (kind === "ortho") view.zoom = fit.zoomScale;
      const q = { ...p, dist: fit.dist };
      let b = projectedBounds(projectPoints(q));
      const off = centreOffset(b, rect, v);
      view.offX = off.offX;
      view.offY = off.offY;
      b = projectedBounds(projectPoints(q));
      const share = Math.max(
        (b.maxX - b.minX) / (rect.x1 - rect.x0),
        (b.maxY - b.minY) / (rect.y1 - rect.y0),
      );
      const label = `${v.name} ${name} ${kind}`;
      assert.ok(share >= 0.9, `${label}: limiting share ${share.toFixed(3)}`);
      assert.ok(b.minX >= rect.x0 - 1e-4 && b.maxX <= rect.x1 + 1e-4, `${label}: x inside`);
      assert.ok(b.minY >= rect.y0 - 1e-4 && b.maxY <= rect.y1 + 1e-4, `${label}: y inside`);
      assert.ok(b.minDepth > 0, `${label}: in front of camera`);
    }
  }
}

console.log("cameraFit.test.mjs ok");
