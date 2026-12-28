"""Detect wall-corner face gaps and door-to-wall see-through slivers.

Used by the ground-floor builder (to close defects) and by regression tests.
Plan lengths are metres; solid checks use the built millimetre model.

Corner gaps: Bob's silná-axis extraction left some perpendicular walls
50–125 mm short of each other. Connected ``footprints`` already meet; these
are the unconnected near-misses. Source: plan footprints vs construction
practice (walls meet at L/T). Docs: docs/design/ground-floor.md.

Door slivers: the masonry void is often wider than the leaf (frame zone).
Reverse doors have no separate frame solid (docs/OpeningsSpec.md), so the
frame zone must be filled with plastered masonry or the leaf leaves a
see-through slit. ``LEAF_GAP_MM`` around a leaf that already matches the
void is the same class of slit.
"""
from __future__ import annotations

from typing import Any

from .constants import LEAF_GAP_MM, MM
from .walls import _axis, _thickness_m, _void

# Face-to-face plan gap that is clearly a broken corner, not a doorway and
# not float noise. Doorways are ≥ ~0.7 m; float is ≪ 1 mm.
CORNER_GAP_MIN_M = 0.002
CORNER_GAP_MAX_M = 0.150
# Leaf-to-jamb clear operational gap kept empty (swing / pocket clearance).
DOOR_CLEARANCE_MM = 3.0
# Report a door sliver when either side jamb (void − leaf) / 2 exceeds this
# after subtracting the intentional clearance.
DOOR_SLIVER_MIN_MM = 5.0


def _polygon(wall: dict, rings: dict[str, list]):
    import shapely.geometry as sg

    wid = wall["id"]
    ring = rings.get(wid)
    if ring is None:
        frame = _axis(wall)
        if frame is None:
            return None
        (sx, sy), (ex, ey), length = frame
        thick, _ = _thickness_m(wall)
        ux, uy = (ex - sx) / length, (ey - sy) / length
        nx, ny = -uy, ux
        h = thick / 2.0
        return sg.Polygon(
            [
                (sx + nx * h, sy + ny * h),
                (ex + nx * h, ey + ny * h),
                (ex - nx * h, ey - ny * h),
                (sx - nx * h, sy - ny * h),
            ]
        )
    return sg.Polygon([(float(p[0]), float(p[1])) for p in ring])


def _unit(wall: dict) -> tuple[float, float] | None:
    frame = _axis(wall)
    if frame is None:
        return None
    (sx, sy), (ex, ey), length = frame
    return (ex - sx) / length, (ey - sy) / length


def _perpendicular(a: dict, b: dict) -> bool:
    ua, ub = _unit(a), _unit(b)
    if ua is None or ub is None:
        return False
    return abs(ua[0] * ub[0] + ua[1] * ub[1]) < 0.2


def _connected_pairs(doc: dict) -> set[tuple[str, str]]:
    pairs: set[tuple[str, str]] = set()
    for row in doc.get("connections") or []:
        pairs.add(tuple(sorted((row["RelatingElement"], row["RelatedElement"]))))
    return pairs


def wall_corner_gaps(doc: dict, rings: dict[str, list] | None = None) -> list[dict[str, Any]]:
    """Plan face gaps at unconnected perpendicular wall pairs (metres).

    Each hit is ``{a, b, gap_m, nearest_a, nearest_b}``. ``rings`` defaults to
    ``yaml_ifc.footprints(doc)`` (including the W-017 placeholder rectangle).
    """
    import shapely.geometry as sg
    from shapely.ops import nearest_points

    if rings is None:
        from yaml_ifc import footprints

        rings = footprints(doc)

    walls = {wall["id"]: wall for wall in (doc.get("walls") or [])}
    polys: dict[str, Any] = {}
    for wid, wall in walls.items():
        poly = _polygon(wall, rings)
        if poly is None:
            continue
        polys[wid] = poly if poly.is_valid else poly.buffer(0)

    connected = _connected_pairs(doc)
    ids = sorted(polys)
    found: list[dict[str, Any]] = []
    for i, a in enumerate(ids):
        for b in ids[i + 1 :]:
            if tuple(sorted((a, b))) in connected:
                continue
            if not _perpendicular(walls[a], walls[b]):
                continue
            pa, pb = polys[a], polys[b]
            gap = float(pa.distance(pb))
            if not (CORNER_GAP_MIN_M < gap <= CORNER_GAP_MAX_M):
                continue
            p1, p2 = nearest_points(pa, pb)
            # Skip when a third wall already covers the gap strip (three-wall
            # corner: the pairwise faces are apart but the joint is filled).
            corridor = sg.LineString([p1, p2]).buffer(max(gap / 2.0, 0.01), cap_style=2)
            bridged = False
            for other_id, other in polys.items():
                if other_id in (a, b):
                    continue
                covered = corridor.intersection(other)
                if not covered.is_empty and covered.area >= corridor.area * 0.5:
                    bridged = True
                    break
            if bridged:
                continue
            found.append(
                {
                    "a": a,
                    "b": b,
                    "gap_m": gap,
                    "nearest_a": (float(p1.x), float(p1.y)),
                    "nearest_b": (float(p2.x), float(p2.y)),
                }
            )
    found.sort(key=lambda row: -row["gap_m"])
    return found


def _leaf_size_mm(filler: dict, void_width_mm: float, void_height_mm: float) -> tuple[float, float]:
    """Match ``walls._leaf`` width/height for a door (millimetres)."""
    overall_w = filler.get("OverallWidth")
    overall_h = filler.get("OverallHeight")
    leaf_w = min(
        float(overall_w) * MM if overall_w is not None else void_width_mm,
        void_width_mm,
    )
    leaf_h = min(
        float(overall_h) * MM if overall_h is not None else void_height_mm,
        void_height_mm,
    )
    gap = min(LEAF_GAP_MM, leaf_w * 0.04, leaf_h * 0.02)
    if leaf_w > void_width_mm - 2.0 * gap:
        leaf_w = void_width_mm - 2.0 * gap
    if leaf_h > void_height_mm - gap:
        leaf_h = void_height_mm - gap
    return leaf_w, leaf_h


def door_wall_slivers(doc: dict) -> list[dict[str, Any]]:
    """Doors whose void is wider than the leaf by more than ``DOOR_CLEARANCE_MM`` each side.

    Reports side-jamb see-through width in millimetres (each side), plus the
    host wall and opening ids. Head gaps use the same leaf-gap rule as
    ``_leaf`` (sill flush, head = LEAF_GAP).
    """
    doors = {item["FillsOpening"]: item for item in (doc.get("doors") or []) if item.get("FillsOpening")}
    openings = {item["id"]: item for item in (doc.get("openings") or [])}
    found: list[dict[str, Any]] = []
    for oid, filler in doors.items():
        opening = openings.get(oid)
        if opening is None:
            continue
        void = _void(opening)
        if void is None:
            continue
        _along, width_m, oheight_m, _sill = void
        void_w = width_m * MM
        void_h = oheight_m * MM
        leaf_w, leaf_h = _leaf_size_mm(filler, void_w, void_h)
        side = (void_w - leaf_w) / 2.0
        head = void_h - leaf_h
        side_sliver = side - DOOR_CLEARANCE_MM
        head_sliver = head - DOOR_CLEARANCE_MM
        if side_sliver < DOOR_SLIVER_MIN_MM and head_sliver < DOOR_SLIVER_MIN_MM:
            continue
        found.append(
            {
                "door": filler.get("id"),
                "opening": oid,
                "host": opening.get("VoidsElement"),
                "side_sliver_mm": max(0.0, side_sliver),
                "head_sliver_mm": max(0.0, head_sliver),
                "void_w_mm": void_w,
                "leaf_w_mm": leaf_w,
                "void_h_mm": void_h,
                "leaf_h_mm": leaf_h,
            }
        )
    found.sort(key=lambda row: -(row["side_sliver_mm"] + row["head_sliver_mm"]))
    return found


def _end_edge_at(poly, point, gap_ux: float, gap_uy: float, thickness: float):
    """Exterior edge through ``point`` most perpendicular to the gap direction."""
    import shapely.geometry as sg

    coords = list(poly.exterior.coords)
    best = None
    best_score = -1.0
    for i in range(len(coords) - 1):
        x0, y0 = coords[i]
        x1, y1 = coords[i + 1]
        seg = sg.LineString([(x0, y0), (x1, y1)])
        if seg.distance(point) > 1e-6:
            continue
        length = seg.length
        if length < 1e-9:
            continue
        ex, ey = (x1 - x0) / length, (y1 - y0) / length
        # 1 when perpendicular to the gap, 0 when parallel.
        perpendicular = 1.0 - abs(ex * gap_ux + ey * gap_uy)
        end_like = 1.0 if length <= thickness * 1.5 + 1e-6 else 0.0
        score = perpendicular * 10.0 + end_like
        if score > best_score:
            best_score = score
            best = seg
    return best


def close_corner_rings(
    rings: dict[str, list],
    doc: dict,
    *,
    gaps: list[dict[str, Any]] | None = None,
) -> dict[str, list]:
    """Return a copy of ``rings`` with near-miss corner faces closed.

    A corridor along the nearest face-pair is unioned onto one wall so the
    solids meet without overlapping. Walls omitted from ``rings`` (W-017) are
    left unchanged — their placeholder box already meets its neighbours.
    """
    import shapely.geometry as sg
    import shapely.ops
    from shapely.ops import nearest_points

    gaps = list(gaps) if gaps is not None else wall_corner_gaps(doc, rings)
    if not gaps:
        return {wid: [list(p) for p in ring] for wid, ring in rings.items()}

    walls = {wall["id"]: wall for wall in (doc.get("walls") or [])}
    polys: dict[str, Any] = {}
    for wid, ring in rings.items():
        poly = sg.Polygon([(float(p[0]), float(p[1])) for p in ring])
        polys[wid] = poly if poly.is_valid else poly.buffer(0)

    for hit in gaps:
        a, b = hit["a"], hit["b"]
        extend_id, other_id = (a, b) if a in polys else (b, a)
        if extend_id not in polys or other_id not in polys:
            continue
        # Prefer extending the wall whose thickness is already the corridor
        # width (its end face is the short side of the gap).
        ta, _ = _thickness_m(walls[extend_id])
        tb, _ = _thickness_m(walls[other_id])
        if extend_id == a and tb < ta and b in polys:
            extend_id, other_id = b, a
            ta = tb
        pa, pb = polys[extend_id], polys[other_id]
        gap = float(pa.distance(pb))
        if gap <= CORNER_GAP_MIN_M:
            continue
        p1, p2 = nearest_points(pa, pb)
        dx, dy = float(p2.x - p1.x), float(p2.y - p1.y)
        gap_len = (dx * dx + dy * dy) ** 0.5
        if gap_len < 1e-12:
            continue
        ux, uy = dx / gap_len, dy / gap_len
        # End face of ``pa`` at the gap: the exterior edge through ``p1`` that
        # is most perpendicular to the gap (not the long side face).
        edge = _end_edge_at(pa, p1, ux, uy, ta)
        if edge is None:
            continue
        # Clip to the junction width (other wall's thickness about p1), so a
        # long side face at a T is not extruded along its whole length.
        edge = edge.intersection(sg.Point(p1).buffer(max(tb, ta) / 2.0 + 0.005))
        if edge.is_empty:
            continue
        if edge.geom_type == "MultiLineString":
            edge = max(edge.geoms, key=lambda g: g.length)
        if edge.geom_type == "Point" or edge.length < 1e-9:
            continue
        c0 = list(edge.coords)
        c1 = [(x + ux * (gap + 0.0005), y + uy * (gap + 0.0005)) for x, y in c0]
        corridor = sg.Polygon(c0 + c1[::-1])
        if not corridor.is_valid or corridor.area < 1e-12:
            corridor = corridor.buffer(0)
        if corridor.is_empty:
            continue
        merged = shapely.ops.unary_union([pa, corridor])
        # Trim intrusion into every other footprint so butt-joint overlap ~0.
        others = [
            poly
            for wid, poly in polys.items()
            if wid != extend_id and poly is not None and not poly.is_empty
        ]
        trimmed = merged
        for other in others:
            trimmed = trimmed.difference(other)
        if trimmed.is_empty:
            continue
        if trimmed.geom_type == "MultiPolygon":
            trimmed = max(trimmed.geoms, key=lambda g: g.area)
        if trimmed.geom_type != "Polygon":
            continue
        polys[extend_id] = trimmed

    out: dict[str, list] = {}
    for wid, poly in polys.items():
        if poly is None or poly.is_empty:
            continue
        if poly.geom_type == "MultiPolygon":
            poly = max(poly.geoms, key=lambda g: g.area)
        coords = list(poly.exterior.coords)
        if len(coords) > 1 and coords[0] == coords[-1]:
            coords = coords[:-1]
        out[wid] = [[float(x), float(y)] for x, y in coords]
    return out


def jamb_fill_boxes(
    along: float,
    width: float,
    sill: float,
    oheight: float,
    leaf,
    thickness: float,
) -> list:
    """Wall-local millimetre boxes that plaster the frame zone around ``leaf``.

    Leaves ``DOOR_CLEARANCE_MM`` empty around the leaf. Returns an empty list
    when the void already matches the leaf within the clearance.
    """
    from build123d import Align, Box, Pos

    bb = leaf.bounding_box()
    lx0, lx1 = float(bb.min.X), float(bb.max.X)
    lz0, lz1 = float(bb.min.Z), float(bb.max.Z)
    clear = DOOR_CLEARANCE_MM
    x0, x1 = along, along + width
    z0, z1 = sill, sill + oheight
    # Keep fills inside the void; inset the leaf contact by clearance.
    inner_x0 = lx0 - clear
    inner_x1 = lx1 + clear
    inner_z1 = lz1 + clear
    fills = []
    # Start jamb.
    jw = inner_x0 - x0
    if jw >= DOOR_SLIVER_MIN_MM:
        fills.append(
            Pos(x0, 0.0, z0)
            * Box(jw, thickness, z1 - z0, align=(Align.MIN, Align.CENTER, Align.MIN))
        )
    # End jamb.
    jw = x1 - inner_x1
    if jw >= DOOR_SLIVER_MIN_MM:
        fills.append(
            Pos(inner_x1, 0.0, z0)
            * Box(jw, thickness, z1 - z0, align=(Align.MIN, Align.CENTER, Align.MIN))
        )
    # Head (between jambs, above the leaf).
    hw = max(0.0, min(inner_x1, x1) - max(inner_x0, x0))
    hh = z1 - inner_z1
    if hw >= DOOR_SLIVER_MIN_MM and hh >= DOOR_SLIVER_MIN_MM:
        fills.append(
            Pos(max(inner_x0, x0), 0.0, inner_z1)
            * Box(hw, thickness, hh, align=(Align.MIN, Align.CENTER, Align.MIN))
        )
    return fills
