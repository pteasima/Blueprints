/**
 * Unit tests for docs/panels-transform.mjs (pinch / pan / fit math).
 *
 *   node src/blueprints/panels/panels-transform.test.mjs
 */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  MM_TO_CSS_PX,
  applyPan,
  applyPinch,
  beginPinch,
  centerBoxTransform,
  cssPxFromSvgLength,
  fitTransform,
  formatViewBox,
  reanchorPan,
  screenToWorld,
  svgCssSize,
  transformToViewBox,
  viewBoxToTransform,
  worldToScreen,
  zoomAt,
} from "../../../docs/panels-transform.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
assert.ok(root);

// --- length / CSS px -------------------------------------------------------

assert.equal(cssPxFromSvgLength("1502"), 1502);
assert.equal(cssPxFromSvgLength("1502px"), 1502);
assert.ok(Math.abs(cssPxFromSvgLength("25.4mm") - 96) < 1e-9);
assert.ok(Math.abs(cssPxFromSvgLength("1in") - 96) < 1e-9);
assert.equal(cssPxFromSvgLength(null), null);

{
  // mm width/height must resolve to the same CSS px as a matching viewBox
  // expressed in millimetres-as-user-units once converted.
  const vbW = 397.354; // ≈ 1502 / MM_TO_CSS_PX if someone authored mm attrs
  const vbH = 302.708;
  const size = svgCssSize({
    widthAttr: `${vbW}mm`,
    heightAttr: `${vbH}mm`,
    viewBoxWidth: vbW,
    viewBoxHeight: vbH,
  });
  assert.ok(Math.abs(size.width - vbW * MM_TO_CSS_PX) < 0.01);
  assert.ok(Math.abs(size.height - vbH * MM_TO_CSS_PX) < 0.01);

  // Unitless attrs matching viewBox stay 1:1 (current generator output).
  const native = svgCssSize({
    widthAttr: "1502",
    heightAttr: "1144",
    viewBoxWidth: 1502,
    viewBoxHeight: 1144,
  });
  assert.deepEqual(native, { width: 1502, height: 1144 });
}

// --- fit / jump ------------------------------------------------------------

{
  const fit = fitTransform({
    viewportW: 800,
    viewportH: 600,
    contentW: 1502,
    contentH: 1144,
    pad: 24,
  });
  // Content centre lands at viewport centre.
  const cx = (1502 / 2) * fit.scale + fit.tx;
  const cy = (1144 / 2) * fit.scale + fit.ty;
  assert.ok(Math.abs(cx - 400) < 0.01, `fit centre x ${cx}`);
  assert.ok(Math.abs(cy - 300) < 0.01, `fit centre y ${cy}`);
}

{
  // Same fit when content size comes from mm attrs converted to CSS px.
  const contentW = 400 * MM_TO_CSS_PX;
  const contentH = 300 * MM_TO_CSS_PX;
  const fitMm = fitTransform({
    viewportW: 800,
    viewportH: 600,
    contentW,
    contentH,
    pad: 24,
  });
  const cx = (contentW / 2) * fitMm.scale + fitMm.tx;
  const cy = (contentH / 2) * fitMm.scale + fitMm.ty;
  assert.ok(Math.abs(cx - 400) < 0.01, `mm fit centre x ${cx}`);
  assert.ok(Math.abs(cy - 300) < 0.01, `mm fit centre y ${cy}`);
}

{
  const jump = centerBoxTransform({
    viewportW: 800,
    viewportH: 600,
    box: { x: 100, y: 200, width: 40, height: 20 },
    pad: 40,
    minScale: 0.05,
    maxScale: 8,
  });
  const sx = worldToScreen({ x: 120, y: 210 }, jump);
  assert.ok(Math.abs(sx.x - 400) < 0.01, `jump centre x ${sx.x}`);
  assert.ok(Math.abs(sx.y - 300) < 0.01, `jump centre y ${sx.y}`);
}

// --- pinch: world point stays under moving midpoint ------------------------

{
  let transform = { tx: 50, ty: 80, scale: 1.25 };
  // Two fingers around world point (200, 150).
  let a = { x: 180, y: 140 };
  let b = { x: 320, y: 220 };
  const pinch = beginPinch(a, b, transform);
  const mid0 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const pinned = pinch.startWorld;
  assert.deepEqual(pinned, screenToWorld(mid0, transform));

  // Multi-frame pinch: scale up, mid drifts, fingers move asymmetrically.
  const frames = [
    [
      { x: 160, y: 120 },
      { x: 380, y: 260 },
    ],
    [
      { x: 140, y: 100 },
      { x: 420, y: 300 },
    ],
    [
      { x: 200, y: 180 },
      { x: 500, y: 360 },
    ],
    [
      { x: 90, y: 60 },
      { x: 450, y: 340 },
    ],
  ];
  for (const [fa, fb] of frames) {
    transform = applyPinch(pinch, fa, fb, { minScale: 0.05, maxScale: 8 });
    const mid = { x: (fa.x + fb.x) / 2, y: (fa.y + fb.y) / 2 };
    const underMid = screenToWorld(mid, transform);
    assert.ok(
      Math.abs(underMid.x - pinned.x) < 0.01,
      `pinch world x drift ${underMid.x - pinned.x}`,
    );
    assert.ok(
      Math.abs(underMid.y - pinned.y) < 0.01,
      `pinch world y drift ${underMid.y - pinned.y}`,
    );
    const screen = worldToScreen(pinned, transform);
    assert.ok(Math.abs(screen.x - mid.x) < 0.01, `screen x ${screen.x} vs mid ${mid.x}`);
    assert.ok(Math.abs(screen.y - mid.y) < 0.01, `screen y ${screen.y} vs mid ${mid.y}`);
  }
}

// --- lifting one finger must not jump tx/ty --------------------------------

{
  let transform = { tx: 40, ty: 60, scale: 2 };
  const a = { x: 100, y: 120 };
  const b = { x: 300, y: 280 };
  const pinch = beginPinch(a, b, transform);
  transform = applyPinch(
    pinch,
    { x: 80, y: 100 },
    { x: 360, y: 320 },
    { minScale: 0.05, maxScale: 8 },
  );
  const before = { ...transform };
  // Finger B lifts; remaining finger stays at its last position.
  const remaining = { x: 80, y: 100 };
  const anchor = reanchorPan(remaining, transform);
  // Re-anchor alone must not change tx/ty.
  assert.equal(transform.tx, before.tx);
  assert.equal(transform.ty, before.ty);
  // And the first pan move with the same finger position keeps tx/ty stable.
  const still = applyPan(remaining, anchor);
  assert.ok(Math.abs(still.tx - before.tx) < 0.01, `lift jump tx ${still.tx - before.tx}`);
  assert.ok(Math.abs(still.ty - before.ty) < 0.01, `lift jump ty ${still.ty - before.ty}`);
  // Moving the remaining finger pans by the delta.
  const moved = applyPan({ x: remaining.x + 15, y: remaining.y - 7 }, anchor);
  assert.ok(Math.abs(moved.tx - (before.tx + 15)) < 0.01);
  assert.ok(Math.abs(moved.ty - (before.ty - 7)) < 0.01);
}

// --- wheel-style zoomAt keeps focal world point ----------------------------

{
  const transform = { tx: 10, ty: 20, scale: 1 };
  const focal = { x: 250, y: 180 };
  const world = screenToWorld(focal, transform);
  const next = zoomAt(transform, focal, 2.5);
  const under = screenToWorld(focal, next);
  assert.ok(Math.abs(under.x - world.x) < 0.01);
  assert.ok(Math.abs(under.y - world.y) < 0.01);
}

// --- viewBox projection matches CSS transform model ------------------------

{
  const viewportW = 390;
  const viewportH = 700;
  const transform = { tx: 40, ty: -120, scale: 12.5 };
  const vb = transformToViewBox(transform, viewportW, viewportH);
  assert.ok(Math.abs(vb.w - viewportW / transform.scale) < 1e-9);
  assert.ok(Math.abs(vb.h - viewportH / transform.scale) < 1e-9);
  assert.ok(Math.abs(vb.x - -transform.tx / transform.scale) < 1e-9);
  assert.ok(Math.abs(vb.y - -transform.ty / transform.scale) < 1e-9);
  assert.equal(formatViewBox(vb), `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);

  // Round-trip preserves tx/ty/scale.
  const back = viewBoxToTransform(vb, viewportW, viewportH);
  assert.ok(Math.abs(back.scale - transform.scale) < 1e-9);
  assert.ok(Math.abs(back.tx - transform.tx) < 1e-6);
  assert.ok(Math.abs(back.ty - transform.ty) < 1e-6);

  // Focal lock still holds when the same transform is applied as viewBox:
  // world under viewport centre equals screenToWorld of that centre.
  const focal = { x: viewportW / 2, y: viewportH / 2 };
  const world = screenToWorld(focal, transform);
  // viewBox pixel (focal) maps to world = viewBox.x + focal.x * (vb.w/viewportW)
  const worldFromVb = {
    x: vb.x + (focal.x / viewportW) * vb.w,
    y: vb.y + (focal.y / viewportH) * vb.h,
  };
  assert.ok(Math.abs(worldFromVb.x - world.x) < 1e-9, "viewBox focal x");
  assert.ok(Math.abs(worldFromVb.y - world.y) < 1e-9, "viewBox focal y");
}

{
  // Deep zoom (60×) still projects finite viewBox extents.
  const vb = transformToViewBox({ tx: 100, ty: 200, scale: 60 }, 390, 700);
  assert.ok(vb.w > 0 && vb.w < 10, `deep zoom viewBox w ${vb.w}`);
  assert.ok(Number.isFinite(vb.x) && Number.isFinite(vb.y));
}

console.log("panels-transform.test.mjs: ok");
