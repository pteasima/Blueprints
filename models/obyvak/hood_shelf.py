"""Rough hood shelf over the kitchen island.

The obývák model places it with ``HOOD_SHELF_NEAR_EDGE``. The ground floor
reuses these solids (``models/ground_floor/hood_shelf.py``, ``SF-HOOD-SHELF``)
and links the near edge to the island's west face. Petr, t1103u: correct
outer dimensions here; the detailed shelf is still later. ``HOOD_SHELF_NEAR_EDGE``
is the distance from the kitchen-gable inner face to the box's near edge.

World matches the section: X window wall → cabinet wall, Y living gable →
kitchen gable, Z up. Facts: docs/design/furnishings.md "Hood shelf".

Not modelled (``open:``): roof anchoring, where the casing leaves the roof,
OSB ribs and a separate metal skin, wiring, and any move of the rafters,
tie rods, lining, hob or island. Posts and the casing stop on the slope
room face and are labelled as continuing up to the rafters.
"""

from __future__ import annotations

from build123d import Align, Box, Cylinder, Location, Plane

from obyvak_geom import (
    LABEL_HOOD_SHELF_BOX,
    LABEL_HOOD_SHELF_CASING,
    LABEL_HOOD_SHELF_HOOD,
    LABEL_HOOD_SHELF_LED,
    LABEL_HOOD_SHELF_PLANTER,
    LABEL_HOOD_SHELF_POST,
    LABEL_HOOD_SHELF_RAIL,
    ObyvakLayout,
    ObyvakParams,
    xz_face,
)

from .solids import FACE_GAP, _box, _extrude_y, _paint

# Distance from the kitchen-gable inner face (Y = room_length) to the box's
# near edge, along the ridge. Petr, t1101u, confirmed t1102u: 190 sliding-door
# pocket + 600 counter + 1100 aisle + 250 = 2140. The ground-floor kitchen is
# not shifted in this model; that 190 mm is a separate change.
HOOD_SHELF_NEAR_EDGE = 2140.0

# Section X, from the page-2 chain 1275 / 2150 / 1925. Casing axis X 1725.
HOOD_SHELF_X0 = 1275.0
HOOD_SHELF_LENGTH = 2150.0
HOOD_SHELF_DEPTH = 400.0
HOOD_SHELF_HEIGHT = 200.0
HOOD_SHELF_Z = 1850.0  # underside above the floor
HOOD_SHELF_CASING_X = 1725.0
HOOD_SHELF_CASING_D = 300.0
# Clearance envelope in the design note, not a second solid. Ø300 plus 20 mm
# of sheet each side. ``open:`` what is inside the casing.
HOOD_SHELF_CASING_ENVELOPE_D = 340.0
HOOD_SHELF_POST = 20.0  # jekl 20×20

# ``guess:`` the PDF names no hood. Footprint centred on the casing axis.
HOOD_PLACEHOLDER = (560.0, 290.0, 150.0)  # X, Y, Z

# LED panel 300×1200×9, long side along section X. The yaml origin corner's
# across-room coordinate is kept (storey y 12.303 → section X 2053). The
# short side is centred on the casing axis. Bottom at 1840: 1850 − 9, rounded
# to the registered elevation 1.84 m, which leaves 1 mm under the shelf.
LED_X0 = 2053.0
LED_LENGTH = 1200.0
LED_DEPTH = 300.0
LED_THICK = 9.0
LED_Z = 1840.0

# ``guess:`` two rows of three on top of the box, in the plan's X ≈ 2045–3425
# band, kept off the 20×20 frame by ``FACE_GAP``. Lechuza Cube Color Triple,
# 400×140×135, long side along X.
PLANTER_X0 = 2045.0
PLANTER_SIZE = (400.0, 140.0, 135.0)  # X, Y, Z
PLANTER_COUNT_X = 3
PLANTER_COUNT_Y = 2

# Storey frame. docs/design/README.md "Two plan frames".
STOREY_KITCHEN_GABLE_X = 18.80
STOREY_WINDOW_Y = 10.25

# Central masses, kg. All ``guess:`` except where furnishings.md names a
# product. Sum of the parts is 160.5; the note rounds the total to 160 kg
# (about 1.57 kN). Not an IFC pset: the ground-floor element comes later (t1103u).
HOOD_SHELF_MASS_KG = {
    "osb_box": 35.0,
    "skin": 12.0,
    "frame": 28.0,
    "led": 4.5,
    "hood": 25.0,
    "casing": 27.0,
    "planters": 24.0,
    "fixings": 5.0,
}


def placement(p: ObyvakParams, near_edge: float = HOOD_SHELF_NEAR_EDGE) -> dict:
    """Box and casing axis for one near-edge distance, millimetres."""
    if near_edge <= 0 or near_edge + HOOD_SHELF_DEPTH >= p.room_length:
        raise ValueError(f"hood shelf near edge {near_edge} does not fit the room")
    y_near = p.room_length - near_edge
    y_far = y_near - HOOD_SHELF_DEPTH
    return {
        "x0": HOOD_SHELF_X0,
        "x1": HOOD_SHELF_X0 + HOOD_SHELF_LENGTH,
        "y_far": y_far,
        "y_near": y_near,
        "y_axis": y_near - HOOD_SHELF_DEPTH * 0.5,
        "z0": HOOD_SHELF_Z,
        "z1": HOOD_SHELF_Z + HOOD_SHELF_HEIGHT,
        "casing_x": HOOD_SHELF_CASING_X,
        "near_edge": near_edge,
    }


def storey_x(section_y: float, room_length: float) -> float:
    """Section Y (mm, living → kitchen) to storey X (m, east → west is decreasing)."""
    return STOREY_KITCHEN_GABLE_X + (room_length - section_y) / 1000.0


def _right_slope(g: ObyvakLayout, x0: float, x1: float) -> bool:
    if x1 <= g.x_false + 1e-6:
        return False
    if x0 >= g.x_false - 1e-6:
        return True
    raise ValueError(f"hood shelf member X {x0:.0f}–{x1:.0f} crosses the false ridge")


def _as_one_solid(shape, label: str):
    if shape is None:
        raise RuntimeError(f"{label} cut failed")
    solids = []
    if hasattr(shape, "solids"):
        solids = [s for s in shape.solids() if s is not None and float(s.volume) > 0.0]
    if len(solids) == 1:
        return solids[0]
    if len(solids) > 1:
        raise RuntimeError(f"{label} cut split into {len(solids)} solids")
    volume = float(getattr(shape, "volume", 0.0) or 0.0)
    if volume <= 0.0:
        raise RuntimeError(f"{label} cut failed")
    return shape


def _cut_strict(solid, tool, label: str):
    try:
        nxt = solid.cut(tool)
    except Exception as exc:
        raise RuntimeError(f"{label} cut failed") from exc
    return _paint(_as_one_solid(nxt, label), label)


def _clip_to_room_face(solid, g: ObyvakLayout, *, right: bool, label: str):
    """Drop everything on the attic side of the slope room face.

    The remaining top lies on the plane. The solid is not extended into the
    roof build-up. ``open:`` anchoring, and where the casing leaves the roof.
    """
    bb = solid.bounding_box()
    x_ref = bb.min.X - 30.0
    z_ref = g.plane_z(x_ref, 0.0, right=right)
    if right:
        x_dir = (g.cos, 0.0, -g.sin)
        z_dir = (g.sin, 0.0, g.cos)
    else:
        x_dir = (g.cos, 0.0, g.sin)
        z_dir = (-g.sin, 0.0, g.cos)
    span = bb.size.X + bb.size.Z + 400.0
    plane = Plane(
        origin=(x_ref, bb.center().Y, z_ref),
        x_dir=x_dir,
        z_dir=z_dir,
    )
    cutter = plane * Box(
        span,
        bb.size.Y + 80.0,
        span,
        align=(Align.MIN, Align.CENTER, Align.MIN),
    )
    return _cut_strict(solid, cutter, label)


def _post(g: ObyvakLayout, x: float, y: float, z_base: float, label: str):
    """20×20 post from the box up to the slope room face. Outer corner at (x, y)."""
    s = HOOD_SHELF_POST
    right = _right_slope(g, x, x + s)
    z_a = g.plane_z(x, 0.0, right=right)
    z_b = g.plane_z(x + s, 0.0, right=right)
    if min(z_a, z_b) <= z_base + 10.0:
        raise ValueError(f"hood shelf post at X {x:.0f} does not reach the slope")
    face = xz_face([(x, z_base), (x + s, z_base), (x + s, z_b), (x, z_a)], label)
    return _extrude_y(face, y, y + s, label)


def _casing(g: ObyvakLayout, place: dict, label: str):
    """Vertical Ø300 from the box top to the left-slope room face."""
    r = HOOD_SHELF_CASING_D * 0.5
    cx, cy = place["casing_x"], place["y_axis"]
    z0 = place["z1"] + FACE_GAP
    if _right_slope(g, cx - r, cx + r):
        raise ValueError("hood casing is not on the left slope")
    z_top = g.plane_z(cx + r, 0.0, right=False) + 20.0
    solid = Cylinder(r, z_top - z0, align=(Align.CENTER, Align.CENTER, Align.MIN))
    solid = Location((cx, cy, z0)) * solid
    solid = _paint(solid, label)
    return _clip_to_room_face(solid, g, right=False, label=label)


def _planter_origins(place: dict) -> list[tuple[float, float]]:
    """``guess:`` grid inside the frame, starting at the drawn X ≈ 2045."""
    s = HOOD_SHELF_POST
    gap = FACE_GAP
    inner_x1 = place["x1"] - s - gap
    inner_y0 = place["y_far"] + s + gap
    inner_y1 = place["y_near"] - s - gap
    length, width, _height = PLANTER_SIZE
    span_x = inner_x1 - PLANTER_X0
    gap_x = (span_x - PLANTER_COUNT_X * length) / (PLANTER_COUNT_X - 1)
    if gap_x < gap:
        raise ValueError("planters do not fit between the frame rails")
    free_y = (inner_y1 - inner_y0) - PLANTER_COUNT_Y * width
    gap_y = free_y / (PLANTER_COUNT_Y + 1)
    if gap_y < 0:
        raise ValueError("planter rows do not fit in the box depth")
    origins = []
    for row in range(PLANTER_COUNT_Y):
        y = inner_y0 + gap_y + row * (width + gap_y)
        for col in range(PLANTER_COUNT_X):
            x = PLANTER_X0 + col * (length + gap_x)
            origins.append((x, y))
    return origins


def hood_shelf_parts(
    p: ObyvakParams, g: ObyvakLayout, near_edge: float = HOOD_SHELF_NEAR_EDGE
) -> list:
    """Shelf box, frame, casing, placeholder hood, LED panel and planters."""
    del p
    place = placement(g.p, near_edge)
    gap = FACE_GAP
    parts: list = []

    box = _box(
        place["x0"],
        place["y_far"],
        place["z0"],
        HOOD_SHELF_LENGTH,
        HOOD_SHELF_DEPTH,
        HOOD_SHELF_HEIGHT,
        LABEL_HOOD_SHELF_BOX,
    )
    hx, hy, hz = HOOD_PLACEHOLDER
    hx0 = place["casing_x"] - hx * 0.5
    hy0 = place["y_axis"] - hy * 0.5
    pocket = _box(
        hx0 - gap,
        hy0 - gap,
        place["z0"] - gap,
        hx + 2 * gap,
        hy + 2 * gap,
        hz + 2 * gap,
        "_hood_pocket",
    )
    parts.append(_cut_strict(box, pocket, LABEL_HOOD_SHELF_BOX))
    parts.append(_box(hx0, hy0, place["z0"], hx, hy, hz, LABEL_HOOD_SHELF_HOOD))

    z_frame = place["z1"] + gap
    s = HOOD_SHELF_POST
    corners = (
        (place["x0"], place["y_far"]),
        (place["x0"], place["y_near"] - s),
        (place["x1"] - s, place["y_far"]),
        (place["x1"] - s, place["y_near"] - s),
    )
    for x, y in corners:
        parts.append(_post(g, x, y, z_frame, LABEL_HOOD_SHELF_POST))

    # Rails on the box, between the posts, same 20×20 section.
    rail_x0 = place["x0"] + s + gap
    rail_x1 = place["x1"] - s - gap
    rail_y0 = place["y_far"] + s + gap
    rail_y1 = place["y_near"] - s - gap
    for y in (place["y_far"], place["y_near"] - s):
        parts.append(
            _box(rail_x0, y, z_frame, rail_x1 - rail_x0, s, s, LABEL_HOOD_SHELF_RAIL)
        )
    for x in (place["x0"], place["x1"] - s):
        parts.append(
            _box(x, rail_y0, z_frame, s, rail_y1 - rail_y0, s, LABEL_HOOD_SHELF_RAIL)
        )

    parts.append(_casing(g, place, LABEL_HOOD_SHELF_CASING))
    parts.append(
        _box(
            LED_X0,
            place["y_axis"] - LED_DEPTH * 0.5,
            LED_Z,
            LED_LENGTH,
            LED_DEPTH,
            LED_THICK,
            LABEL_HOOD_SHELF_LED,
        )
    )
    length, width, height = PLANTER_SIZE
    for x, y in _planter_origins(place):
        parts.append(_box(x, y, z_frame, length, width, height, LABEL_HOOD_SHELF_PLANTER))
    return parts


def _rafter_from_kitchen(g: ObyvakLayout, gap: float, index: int) -> float:
    """Rafter centre, 1-based from the kitchen gable."""
    stations = g.rafter_y_stations(gap, g.p.room_length - gap)
    if index < 1 or index > len(stations):
        raise IndexError(index)
    return stations[-index]


def _rod_from_kitchen(g: ObyvakLayout, gap: float, index: int) -> float:
    """Tie-rod axis, 1-based from the kitchen gable (west)."""
    stations = g.tie_y_stations(gap, g.p.room_length - gap)
    if index < 1 or index > len(stations):
        raise IndexError(index)
    return stations[-index]


def plan_clearances(
    p: ObyvakParams,
    g: ObyvakLayout,
    near_edge: float = HOOD_SHELF_NEAR_EDGE,
    gap: float = FACE_GAP,
) -> dict:
    """Signed plan clearances along the ridge, millimetres.

    Negative means the footprint crosses that face. The box itself is below
    the rafters, so a negative rafter number is a plan overlap of the posts
    and the casing only if they were continued up into the roof. The model
    stops them on the room face. The rod numbers must stay positive.
    """
    place = placement(p, near_edge)
    face = _rafter_from_kitchen(g, gap, 3) - p.rafter_w * 0.5
    rod_face = _rod_from_kitchen(g, gap, 2) + p.tie_d * 0.5
    y_axis = place["y_axis"]

    def to_rafter(y_hi: float) -> float:
        return face - y_hi

    def to_rod(y_lo: float) -> float:
        return y_lo - rod_face

    casing_r = HOOD_SHELF_CASING_D * 0.5
    envelope_r = HOOD_SHELF_CASING_ENVELOPE_D * 0.5
    return {
        "rafter3_face": face,
        "rod2_face": rod_face,
        "box_rafter": to_rafter(place["y_near"]),
        "casing_rafter": to_rafter(y_axis + casing_r),
        "envelope_rafter": to_rafter(y_axis + envelope_r),
        "box_rod": to_rod(place["y_far"]),
        "casing_rod": to_rod(y_axis - casing_r),
        "envelope_rod": to_rod(y_axis - envelope_r),
    }
