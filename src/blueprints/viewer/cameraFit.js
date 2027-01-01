/**
 * Fit a camera to a bounding box so the box's projection fills a safe
 * rectangle of the viewport (the part not covered by the toolbar or sheet).
 *
 * Pure math, no DOM: cameraNav.js collects the inputs. Used by the default
 * Iso framing and the Front / Side / Top presets.
 *
 * three.js camera space: the camera looks down its local −Z, +X is right and
 * +Y is up on screen. A perspective camera is specified by its vertical FOV
 * and aspect; an orthographic one by its frustum (left/right/top/bottom at
 * zoom 1).
 *
 * Screen mapping follows hud.js: clip NDC → camera.zoom → setViewOffset.
 * With setViewOffset(w, h, offX, offY, w, h) a clip-space x moves by
 * −2·offX/w and y by +2·offY/h on screen.
 */

/**
 * The 8 corners of an axis-aligned box.
 * @param {{ min: {x:number,y:number,z:number}, max: {x:number,y:number,z:number} }} box
 * @returns {number[][]}
 */
export function boxCorners(box) {
  const out = [];
  for (const x of [box.min.x, box.max.x]) {
    for (const y of [box.min.y, box.max.y]) {
      for (const z of [box.min.z, box.max.z]) out.push([x, y, z]);
    }
  }
  return out;
}

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * Camera basis for a camera looking from target + dir·dist at target.
 * Matches Object3D.lookAt: z = dir, x = up × z, y = z × x.
 * @param {number[]} dir unit vector from target toward the camera
 * @param {number[]} up
 */
export function cameraBasis(dir, up) {
  const z = norm(dir);
  let x = cross(up, z);
  if (Math.hypot(x[0], x[1], x[2]) < 1e-8) {
    x = cross(Math.abs(z[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], z);
  }
  x = norm(x);
  return { x, y: cross(z, x), z };
}

/**
 * Safe rectangle in screen NDC (x right, y up, −1..1) for pixel insets,
 * keeping `margin` of the safe size free on each side.
 * Insets that would leave less than 20 % of a dimension are ignored.
 * @param {{ width: number, height: number }} view
 * @param {{ top?: number, right?: number, bottom?: number, left?: number }} insets px
 * @param {number} [margin]
 */
export function safeRectNdc(view, insets, margin = 0.03) {
  const w = Math.max(1, view.width);
  const h = Math.max(1, view.height);
  let left = Math.max(0, insets.left || 0);
  let right = w - Math.max(0, insets.right || 0);
  let top = Math.max(0, insets.top || 0);
  let bottom = h - Math.max(0, insets.bottom || 0);
  if (right - left < w * 0.2) [left, right] = [0, w];
  if (bottom - top < h * 0.2) [top, bottom] = [0, h];
  const mx = (right - left) * margin;
  const my = (bottom - top) * margin;
  left += mx;
  right -= mx;
  top += my;
  bottom -= my;
  return {
    x0: (left / w) * 2 - 1,
    x1: (right / w) * 2 - 1,
    y1: 1 - (top / h) * 2,
    y0: 1 - (bottom / h) * 2,
  };
}

/**
 * Screen NDC of points for a camera at target + dir·dist looking at target.
 *
 * @param {object} p
 * @param {number[][]} p.points
 * @param {number[]} p.target
 * @param {number[]} p.dir unit vector from target toward the camera
 * @param {number[]} p.up
 * @param {number} p.dist
 * @param {{ kind: "perspective", tanHalfV: number, aspect: number } | { kind: "ortho", halfW: number, halfH: number }} p.proj
 *   ortho halfW/halfH are the frustum half sizes at zoom 1
 * @param {{ zoom?: number, offX?: number, offY?: number, width: number, height: number }} p.view
 * @returns {{ x: number, y: number, depth: number }[]}
 */
export function projectPoints(p) {
  const basis = cameraBasis(p.dir, p.up);
  const view = p.view;
  const zoom = view.zoom && view.zoom > 0 ? view.zoom : 1;
  const w = Math.max(1, view.width);
  const h = Math.max(1, view.height);
  const sx = (2 * (view.offX || 0)) / w;
  const sy = (2 * (view.offY || 0)) / h;
  return p.points.map((pt) => {
    const r = [pt[0] - p.target[0], pt[1] - p.target[1], pt[2] - p.target[2]];
    const cx = dot(r, basis.x);
    const cy = dot(r, basis.y);
    const along = dot(r, basis.z);
    const depth = p.dist - along;
    let nx;
    let ny;
    if (p.proj.kind === "ortho") {
      nx = cx / p.proj.halfW;
      ny = cy / p.proj.halfH;
    } else {
      const d = Math.max(depth, 1e-6);
      nx = cx / (d * p.proj.tanHalfV * p.proj.aspect);
      ny = cy / (d * p.proj.tanHalfV);
    }
    return { x: nx * zoom - sx, y: ny * zoom + sy, depth };
  });
}

/** Axis-aligned bounds of projected points. */
export function projectedBounds(projected) {
  const b = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minDepth: Infinity };
  for (const q of projected) {
    b.minX = Math.min(b.minX, q.x);
    b.maxX = Math.max(b.maxX, q.x);
    b.minY = Math.min(b.minY, q.y);
    b.maxY = Math.max(b.maxY, q.y);
    b.minDepth = Math.min(b.minDepth, q.depth);
  }
  return b;
}

function fitsIn(b, rect, eps = 1e-7) {
  return (
    b.maxX - b.minX <= rect.x1 - rect.x0 + eps &&
    b.maxY - b.minY <= rect.y1 - rect.y0 + eps
  );
}

/**
 * Closest perspective distance (or largest ortho zoom multiplier) at which the
 * projected points' bounding box is no larger than `rect` in both dimensions.
 * The caller then centres it in `rect` (centreOffset).
 *
 * @param {Parameters<typeof projectPoints>[0]} p
 * @param {ReturnType<typeof safeRectNdc>} rect
 * @returns {{ dist: number, zoomScale: number }}
 */
export function fitToRect(p, rect) {
  if (p.proj.kind === "ortho") {
    const b = projectedBounds(projectPoints(p));
    const bw = Math.max(b.maxX - b.minX, 1e-9);
    const bh = Math.max(b.maxY - b.minY, 1e-9);
    return {
      dist: p.dist,
      zoomScale: Math.min((rect.x1 - rect.x0) / bw, (rect.y1 - rect.y0) / bh),
    };
  }
  const ok = (dist) => {
    const pr = projectPoints({ ...p, dist });
    if (pr.some((q) => q.depth <= 1e-4)) return false;
    return fitsIn(projectedBounds(pr), rect);
  };
  let hi = Math.max(p.dist || 1, 1e-3);
  for (let guard = 0; !ok(hi) && guard < 80; guard += 1) hi *= 1.4;
  let lo = 0;
  for (let i = 0; i < 70; i += 1) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return { dist: hi, zoomScale: 1 };
}

/**
 * Change of view offset (px) that moves the projected centre of `bounds` to
 * the centre of `rect`. Add the result to the current offset.
 * @param {ReturnType<typeof projectedBounds>} bounds screen NDC at the current offset
 * @param {ReturnType<typeof safeRectNdc>} rect
 * @param {{ width: number, height: number }} view
 */
export function centreOffset(bounds, rect, view) {
  const bx = (bounds.minX + bounds.maxX) / 2;
  const by = (bounds.minY + bounds.maxY) / 2;
  const rx = (rect.x0 + rect.x1) / 2;
  const ry = (rect.y0 + rect.y1) / 2;
  return {
    offX: ((bx - rx) * view.width) / 2,
    offY: ((ry - by) * view.height) / 2,
  };
}
