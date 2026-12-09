"""Kitchen-gable pre-wall (předstěna) in front of masonry W-050.

One yaml element, ``PW-KITCHEN``, is the ground-floor thickness. The obývák
model's ``ObyvakParams.predstena_kitchen`` is the same 190 mm; a test ties
them. The generic furnishing builder skips ``ObjectType: PreWall``.

Below ``Height`` (the pocket-door stack, 2450) the solid is the wall runs
between OP24 and OP25. Above that, one bass-trap solid follows
``ceiling_line.ceiling_z`` out to the new room face. Sub-layers (cassette,
timber, wool, GKB) are not modelled here. Sources: docs/design/ground-floor.md.
"""
from __future__ import annotations

import math

from build123d import Align, Box, Face, Pos, Solid, Vector, Wire

import ceiling_line
from obyvak_geom import ObyvakLayout, ObyvakParams

from .constants import ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1
from .paint import _paint

PREWALL_TYPE = "PreWall"
LABEL_STACK = "kitchen_prewall_pouzdra"
LABEL_TRAP = "kitchen_prewall_bass"
# Walk-through openings whose reveals continue through the 190.
POCKET_OPENINGS = ("OP24", "OP25")
ROOM = (ROOM_X0, ROOM_X1, ROOM_Y0, ROOM_Y1)


def prewall_element(doc: dict) -> dict | None:
    for key in ("furniture", "systemFurniture"):
        for element in doc.get(key) or []:
            if element.get("ObjectType") == PREWALL_TYPE:
                return element
    return None


def cassette_depth_m() -> float:
    """The 120 mm pouzdro cassette right behind the masonry.

    The kitchen cavity behind the SDK is deeper (``predstena_kitchen`` minus
    the face board). The leaf is centred in this cassette, not in that cavity.
    Source: ``ObyvakParams.pouzdro_d``.
    """
    return ObyvakParams().pouzdro_d / 1000.0


def pocket_leaf_offset_m(
    axis_x: float,
    axis_y: float,
    end_x: float,
    end_y: float,
    masonry_face_x: float,
    cassette_d: float,
) -> float:
    """Wall-local +Y that centres a leaf in the cassette.

    The leaf is built on the wall axis and then rotated with the wall.
    Local +Y is to the left of the axis direction, so on W-050 (running
    north) local +Y is west and a negative offset moves the leaf east.
    """
    length = math.hypot(end_x - axis_x, end_y - axis_y)
    if length < 1e-9:
        raise ValueError("pocket leaf host wall has a zero-length axis")
    sin_a = (end_y - axis_y) / length
    if abs(sin_a) < 1e-6:
        raise ValueError("pocket leaf offset needs a north-south wall (local +Y east-west)")
    centre_x = masonry_face_x + cassette_d / 2.0
    return (axis_x - centre_x) / sin_a


def with_pocket_leaf_offset(filler: dict, furnishings: dict, sx: float, sy: float, ex: float, ey: float) -> dict:
    """Copy ``filler`` with ``LeafOffset`` derived from ``PocketHost``.

    ``PocketHost`` names the pre-wall element. The offset is not typed:
    it is the cassette centre relative to the wall axis.
    """
    host_id = None
    for pset in filler.get("PropertySets") or []:
        host_id = (pset.get("Properties") or {}).get("PocketHost") or host_id
    if not host_id:
        return filler
    host = None
    for key in ("furniture", "systemFurniture"):
        for element in furnishings.get(key) or []:
            if element.get("id") == host_id:
                host = element
                break
    # A partial furnishings document (a unit fixture) has no pre-wall.
    # The real file always does; the leaf-position test catches a typo.
    if host is None or host.get("Origin") is None:
        return filler
    offset = pocket_leaf_offset_m(
        sx, sy, ex, ey, float(host["Origin"][0]), cassette_depth_m()
    )
    out = dict(filler)
    out["LeafOffset"] = offset
    return out


def _find_wall(doc: dict, wall_id: str) -> dict:
    for wall in doc.get("walls") or []:
        if wall.get("id") == wall_id:
            return wall
    raise ValueError(f"pre-wall openings need {wall_id}")


def _pocket_spans(walls_doc: dict, y0: float, y1: float, z_stack: float) -> list[tuple[float, float, float, float]]:
    """(y0, y1, z0, z1) metres of stack solid. Voids are the OP24/OP25 reveals."""
    wall = _find_wall(walls_doc, "W-050")
    axis_y = float(wall["Axis"]["Start"][1])
    voids = []
    for opening in walls_doc.get("openings") or []:
        if opening.get("id") not in POCKET_OPENINGS:
            continue
        along = float(opening["AlongAxis"])
        width = float(opening["Width"])
        sill = float(opening.get("SillHeight") or 0.0)
        head = sill + float(opening["Height"])
        voids.append((axis_y + along, axis_y + along + width, sill, head))
    spans = [(y0, y1)]
    solids = []
    for vy0, vy1, sill, head in voids:
        nxt = []
        for a, b in spans:
            if vy1 <= a or vy0 >= b:
                nxt.append((a, b))
                continue
            if vy0 > a + 1e-9:
                nxt.append((a, min(vy0, b)))
            if vy1 < b - 1e-9:
                nxt.append((max(vy1, a), b))
        spans = nxt
        # A head below the stack leaves a lintel; these openings are full height.
        if head < z_stack - 1e-6:
            a, b = max(vy0, y0), min(vy1, y1)
            if b > a + 1e-9:
                solids.append((a, b, head, z_stack))
        if sill > 1e-6:
            a, b = max(vy0, y0), min(vy1, y1)
            if b > a + 1e-9:
                solids.append((a, b, 0.0, min(sill, z_stack)))
    for a, b in spans:
        if b > a + 1e-6:
            solids.append((a, b, 0.0, z_stack))
    return solids


def _ceiling_profile(y0: float, y1: float, z_bottom: float) -> list[tuple[float, float]]:
    """Closed YZ profile, millimetres. The top is ``ceiling_line.ceiling_z``."""
    p = ObyvakParams()
    g = ObyvakLayout(p)
    y_base = ROOM[2] * 1000.0
    top: list[tuple[float, float]] = []
    for x in (0.0, g.x_false, g.x_furn, p.room_width):
        y = min(max(y_base + x, y0), y1)
        z = ceiling_line.ceiling_z(ROOM, y)
        if z <= z_bottom + 1.0:
            raise ValueError(f"kitchen pre-wall: ceiling {z:.0f} is not above the stack {z_bottom:.0f}")
        if top and abs(top[-1][0] - y) < 0.5:
            top[-1] = (y, z)
        else:
            top.append((y, z))
    if abs(top[0][0] - y0) > 0.5:
        top.insert(0, (y0, ceiling_line.ceiling_z(ROOM, y0)))
    else:
        top[0] = (y0, top[0][1])
    if abs(top[-1][0] - y1) > 0.5:
        top.append((y1, ceiling_line.ceiling_z(ROOM, y1)))
    else:
        top[-1] = (y1, top[-1][1])
    return [(y0, z_bottom), (y1, z_bottom), *reversed(top)]


def _extrude_x(pts: list[tuple[float, float]], x0: float, x1: float):
    face = Face(Wire.make_polygon([Vector(0.0, y, z) for y, z in pts]))
    depth = x1 - x0
    try:
        solid = Solid.extrude(face, (depth, 0.0, 0.0))
    except Exception:
        solid = Solid.extrude(face.reversed(), (depth, 0.0, 0.0))
    return Pos(x0, 0.0, 0.0) * solid


def _mm_box(x0, y0, z0, x1, y1, z1):
    return Pos(x0, y0, z0) * Box(
        x1 - x0, y1 - y0, z1 - z0, align=(Align.MIN, Align.MIN, Align.MIN)
    )


def prewall_solids(furnishings: dict, walls_doc: dict) -> list:
    """Stack runs and the bass trap. Empty when the element is absent."""
    element = prewall_element(furnishings)
    if element is None:
        return []
    origin = element.get("Origin")
    if origin is None or element.get("Width") is None:
        raise ValueError(f"{element.get('id')}: a pre-wall needs Origin, Width, Depth and Height")
    x0 = float(origin[0]) * 1000.0
    y0 = float(origin[1]) * 1000.0
    x1 = x0 + float(element["Width"]) * 1000.0
    y1 = y0 + float(element["Depth"]) * 1000.0
    z_stack = float(element["Height"]) * 1000.0
    parts = []
    for i, (a, b, z0, z1) in enumerate(
        _pocket_spans(walls_doc, y0 / 1000.0, y1 / 1000.0, z_stack / 1000.0), start=1
    ):
        solid = _mm_box(x0, a * 1000.0, z0 * 1000.0, x1, b * 1000.0, z1 * 1000.0)
        painted = _paint(solid, LABEL_STACK)
        painted.element_id = f"{element['id']}-POUZDRA-{i}"
        parts.append(painted)
    trap = _extrude_x(_ceiling_profile(y0, y1, z_stack), x0, x1)
    painted = _paint(trap, LABEL_TRAP)
    painted.element_id = f"{element['id']}-BASS"
    parts.append(painted)
    return parts
