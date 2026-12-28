/**
 * Host-wall fit helpers: project a distribution board onto its wall axis and
 * test against openings from inputs/ground_floor/ground-floor.yaml.
 */

/**
 * @param {object} wall  { Axis: { Start: [x,y], End: [x,y] }, Thickness? }
 * @returns {{ start: number[], end: number[], length: number, ux: number, uy: number }}
 */
export function wallAxis(wall) {
  const start = wall.Axis.Start;
  const end = wall.Axis.End;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.hypot(dx, dy);
  return { start, end, length, ux: dx / length, uy: dy / length };
}

/**
 * Parameter along the wall axis (metres from Start) for a house XY point.
 * @param {ReturnType<typeof wallAxis>} axis
 * @param {number[]} pt
 */
export function alongParam(axis, pt) {
  return (pt[0] - axis.start[0]) * axis.ux + (pt[1] - axis.start[1]) * axis.uy;
}

/**
 * Board span along its host wall, as [t0, t1] metres from wall Start.
 * Origin is the corner; the box grows Width along RefDirection.
 * @param {object} board
 * @param {object} wall
 */
export function boardSpanAlongWall(board, wall) {
  const axis = wallAxis(wall);
  const [ox, oy] = board.Origin;
  const [rx, ry] = board.RefDirection || [1, 0];
  const rn = Math.hypot(rx, ry) || 1;
  const ux = rx / rn;
  const uy = ry / rn;
  const w = Number(board.Width) || 0;
  const a = alongParam(axis, [ox, oy]);
  const b = alongParam(axis, [ox + ux * w, oy + uy * w]);
  return {
    axis,
    t0: Math.min(a, b),
    t1: Math.max(a, b),
    z0: Number(board.Elevation) || 0,
    z1: (Number(board.Elevation) || 0) + (Number(board.Height) || 0),
  };
}

/**
 * @param {number} a0
 * @param {number} a1
 * @param {number} b0
 * @param {number} b1
 * @param {number} [eps]
 */
export function intervalsOverlap(a0, a1, b0, b1, eps = 1e-6) {
  return a0 < b1 - eps && b0 < a1 - eps;
}

/**
 * @param {object} board
 * @param {object} wall
 * @param {object[]} openings  openings that void this wall
 * @param {{ minClearanceM?: number, wallHeightM?: number }} [opts]
 * @returns {{ ok: boolean, errors: string[], span: ReturnType<typeof boardSpanAlongWall> }}
 */
export function checkBoardOnWall(board, wall, openings, opts = {}) {
  const minClearanceM = opts.minClearanceM ?? 0.05;
  const wallHeightM = opts.wallHeightM ?? 2.5;
  const span = boardSpanAlongWall(board, wall);
  /** @type {string[]} */
  const errors = [];

  if (span.t0 < -1e-6 || span.t1 > span.axis.length + 1e-6) {
    errors.push(
      `${board.id}: along-wall span [${span.t0.toFixed(3)}, ${span.t1.toFixed(3)}] ` +
        `outside wall length ${span.axis.length.toFixed(3)} m`,
    );
  }
  if (span.t0 < minClearanceM - 1e-6) {
    errors.push(
      `${board.id}: only ${(span.t0 * 1000).toFixed(0)} mm from wall start (need ≥ ${(minClearanceM * 1000).toFixed(0)} mm)`,
    );
  }
  if (span.axis.length - span.t1 < minClearanceM - 1e-6) {
    errors.push(
      `${board.id}: only ${((span.axis.length - span.t1) * 1000).toFixed(0)} mm from wall end (need ≥ ${(minClearanceM * 1000).toFixed(0)} mm)`,
    );
  }
  if (span.z0 < -1e-6 || span.z1 > wallHeightM + 1e-6) {
    errors.push(
      `${board.id}: elevation [${span.z0.toFixed(3)}, ${span.z1.toFixed(3)}] outside wall height 0–${wallHeightM} m`,
    );
  }

  for (const op of openings || []) {
    const o0 = Number(op.AlongAxis) || 0;
    const o1 = o0 + (Number(op.Width) || 0);
    const oz0 = Number(op.SillHeight) || 0;
    const oz1 = oz0 + (Number(op.Height) || 0);
    if (
      intervalsOverlap(span.t0, span.t1, o0, o1) &&
      intervalsOverlap(span.z0, span.z1, oz0, oz1)
    ) {
      errors.push(
        `${board.id}: overlaps opening ${op.id} along [${o0.toFixed(3)}, ${o1.toFixed(3)}] ` +
          `elev [${oz0.toFixed(3)}, ${oz1.toFixed(3)}]`,
      );
    }
  }

  return { ok: errors.length === 0, errors, span };
}

/**
 * Host wall id for a board (from Description / known map).
 * @param {object} board
 */
export function hostWallId(board) {
  const desc = String(board.Description || "");
  const m = desc.match(/\b(W-\d{3})\b/);
  if (m) return m[1];
  if (board.id === "RS-1") return "W-024";
  if (board.id === "RS-2") return "W-022";
  return null;
}
