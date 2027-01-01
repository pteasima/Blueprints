/**
 * Pure pan / zoom transform math for the panel schematics viewer.
 * Kept free of DOM so unit tests can pin focal-point behaviour.
 *
 * Coordinate space: viewport-local CSS pixels. The live viewer applies the
 * transform as a native SVG `viewBox` (not CSS `transform: scale()`), so
 * WebKit/Safari re-renders crisp vectors at any zoom. The (tx, ty, scale)
 * model is unchanged:
 *   screen = world * scale + {tx, ty}
 * which is equivalent to:
 *   viewBox = (-tx/scale, -ty/scale, viewportW/scale, viewportH/scale)
 */

/** CSS px per millimetre (96 dpi CSS reference). */
export const MM_TO_CSS_PX = 96 / 25.4;

/**
 * Parse an SVG length attribute (`1502`, `1502px`, `397.35mm`, …) to CSS px.
 * Unitless / bare numbers are treated as CSS px (SVG user units).
 * @param {string | number | null | undefined} raw
 * @returns {number | null}
 */
export function cssPxFromSvgLength(raw) {
  if (raw == null || raw === "") return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const s = String(raw).trim();
  const m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(px|mm|cm|in|pt|pc)?$/i);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = (m[2] || "px").toLowerCase();
  switch (unit) {
    case "px":
      return n;
    case "mm":
      return n * MM_TO_CSS_PX;
    case "cm":
      return n * MM_TO_CSS_PX * 10;
    case "in":
      return n * 96;
    case "pt":
      return n * (96 / 72);
    case "pc":
      return n * (96 / 6);
    default:
      return n;
  }
}

/**
 * Resolve the schematic's CSS-pixel width/height for fit / jump / centering.
 * Prefer explicit width/height (converted to CSS px); fall back to viewBox.
 * @param {{ widthAttr?: string|number|null, heightAttr?: string|number|null, viewBoxWidth: number, viewBoxHeight: number }} opts
 */
export function svgCssSize(opts) {
  const w = cssPxFromSvgLength(opts.widthAttr);
  const h = cssPxFromSvgLength(opts.heightAttr);
  return {
    width: w != null && w > 0 ? w : opts.viewBoxWidth,
    height: h != null && h > 0 ? h : opts.viewBoxHeight,
  };
}

/**
 * Fit the schematic into a viewport with padding.
 * @param {{ viewportW: number, viewportH: number, contentW: number, contentH: number, pad?: number, minScale?: number }} opts
 */
export function fitTransform(opts) {
  const pad = opts.pad ?? 24;
  const minScale = opts.minScale ?? 0.02;
  const sx = (opts.viewportW - pad * 2) / Math.max(opts.contentW, 1e-9);
  const sy = (opts.viewportH - pad * 2) / Math.max(opts.contentH, 1e-9);
  const scale = Math.max(minScale, Math.min(sx, sy));
  return {
    scale,
    tx: (opts.viewportW - opts.contentW * scale) / 2,
    ty: (opts.viewportH - opts.contentH * scale) / 2,
  };
}

/**
 * Centre a world-space box in the viewport (zone jump / search hit).
 * @param {{ viewportW: number, viewportH: number, box: { x: number, y: number, width: number, height: number }, pad?: number, minScale: number, maxScale: number, preferScale?: number }} opts
 */
export function centerBoxTransform(opts) {
  const pad = opts.pad ?? 40;
  const box = opts.box;
  const sx = (opts.viewportW - pad * 2) / Math.max(box.width, 1);
  const sy = (opts.viewportH - pad * 2) / Math.max(box.height, 1);
  let scale = Math.min(sx, sy);
  if (opts.preferScale != null) {
    scale = Math.max(scale, opts.preferScale);
  }
  scale = Math.min(opts.maxScale, Math.max(opts.minScale, scale));
  return {
    scale,
    tx: opts.viewportW / 2 - (box.x + box.width / 2) * scale,
    ty: opts.viewportH / 2 - (box.y + box.height / 2) * scale,
  };
}

/** World (schematic) point under a screen/viewport-local point. */
export function screenToWorld(screen, transform) {
  return {
    x: (screen.x - transform.tx) / transform.scale,
    y: (screen.y - transform.ty) / transform.scale,
  };
}

/** Screen/viewport-local point for a world point. */
export function worldToScreen(world, transform) {
  return {
    x: world.x * transform.scale + transform.tx,
    y: world.y * transform.scale + transform.ty,
  };
}

/**
 * Project (tx, ty, scale) onto an SVG viewBox that maps the viewport 1:1.
 * @param {{ tx: number, ty: number, scale: number }} transform
 * @param {number} viewportW
 * @param {number} viewportH
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function transformToViewBox(transform, viewportW, viewportH) {
  const s = transform.scale > 0 ? transform.scale : 1e-9;
  return {
    x: -transform.tx / s,
    y: -transform.ty / s,
    w: viewportW / s,
    h: viewportH / s,
  };
}

/**
 * Inverse of {@link transformToViewBox}.
 * @param {{ x: number, y: number, w: number, h: number }} viewBox
 * @param {number} viewportW
 * @param {number} viewportH
 */
export function viewBoxToTransform(viewBox, viewportW, viewportH) {
  const scale = viewportW / Math.max(viewBox.w, 1e-9);
  return {
    scale,
    tx: -viewBox.x * scale,
    ty: -viewBox.y * scale,
  };
}

/** Format a viewBox object as the SVG attribute string. */
export function formatViewBox(viewBox) {
  return `${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`;
}

/**
 * Zoom so `focal` (viewport-local) stays locked on the same world point.
 * @param {{ tx: number, ty: number, scale: number }} transform
 * @param {{ x: number, y: number }} focal
 * @param {number} nextScale
 */
export function zoomAt(transform, focal, nextScale) {
  const world = screenToWorld(focal, transform);
  return {
    scale: nextScale,
    tx: focal.x - world.x * nextScale,
    ty: focal.y - world.y * nextScale,
  };
}

/**
 * Begin a two-finger pinch: capture distance, scale, and the world point
 * under the midpoint so later frames can keep that point pinned.
 * @param {{ x: number, y: number }} a
 * @param {{ x: number, y: number }} b
 * @param {{ tx: number, ty: number, scale: number }} transform
 */
export function beginPinch(a, b, transform) {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return {
    startDist: Math.hypot(a.x - b.x, a.y - b.y),
    startScale: transform.scale,
    startWorld: screenToWorld(mid, transform),
  };
}

/**
 * One pinch frame: scale by dist ratio and lock `startWorld` under the live midpoint.
 * Also pans when the midpoint moves (two-finger pan).
 * @param {{ startDist: number, startScale: number, startWorld: { x: number, y: number } }} pinch
 * @param {{ x: number, y: number }} a
 * @param {{ x: number, y: number }} b
 * @param {{ minScale: number, maxScale: number }} limits
 */
export function applyPinch(pinch, a, b, limits) {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  if (!(pinch.startDist > 0)) {
    return {
      scale: pinch.startScale,
      tx: mid.x - pinch.startWorld.x * pinch.startScale,
      ty: mid.y - pinch.startWorld.y * pinch.startScale,
    };
  }
  const next = Math.min(
    limits.maxScale,
    Math.max(limits.minScale, pinch.startScale * (dist / pinch.startDist)),
  );
  return {
    scale: next,
    tx: mid.x - pinch.startWorld.x * next,
    ty: mid.y - pinch.startWorld.y * next,
  };
}

/**
 * Re-anchor one-finger pan when dropping from two pointers to one, so the
 * remaining finger does not teleport the canvas.
 * @param {{ x: number, y: number }} remainingLocal
 * @param {{ tx: number, ty: number }} transform
 */
export function reanchorPan(remainingLocal, transform) {
  return {
    panX: remainingLocal.x - transform.tx,
    panY: remainingLocal.y - transform.ty,
  };
}

/** Apply a one-finger pan using viewport-local coordinates. */
export function applyPan(pointerLocal, panAnchor) {
  return {
    tx: pointerLocal.x - panAnchor.panX,
    ty: pointerLocal.y - panAnchor.panY,
  };
}
