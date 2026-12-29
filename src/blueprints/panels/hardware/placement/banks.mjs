export function bankSize(count, d4184Mm, d4184GapX, d4184GapY) {
  if (count <= 0) return { w: 0, h: 0, cols: 0, rows: 0 };
  const cols = Math.ceil(count / 2);
  const rows = Math.min(2, count);
  const w = cols * (d4184Mm.w + d4184GapX) - d4184GapX;
  const h = rows * (d4184Mm.h + d4184GapY) - d4184GapY;
  return { w, h, cols, rows };
}

export function groupWidth(
  g,
  d4184Mm,
  d4184GapX,
  d4184GapY,
  espPwmGutterMm,
  pinCalloutLeftMm,
  pinCalloutRightMm,
  carrier,
) {
  const left = bankSize(g.leftPwms.length, d4184Mm, d4184GapX, d4184GapY);
  const right = bankSize(g.rightPwms.length, d4184Mm, d4184GapX, d4184GapY);
  return (
    left.w +
    (left.w ? espPwmGutterMm : 0) +
    pinCalloutLeftMm +
    carrier.w +
    pinCalloutRightMm +
    (right.w ? espPwmGutterMm : 0) +
    right.w
  );
}

export function groupHeight(g, d4184Mm, d4184GapX, d4184GapY, carrier) {
  const left = bankSize(g.leftPwms.length, d4184Mm, d4184GapX, d4184GapY);
  const right = bankSize(g.rightPwms.length, d4184Mm, d4184GapX, d4184GapY);
  return Math.max(carrier.h, left.h, right.h) + 10;
}