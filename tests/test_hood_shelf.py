"""Hood shelf in the obývák model. docs/design/furnishings.md "Hood shelf"."""

from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


def _overlap_volume(a, b) -> float:
    ba, bb = a.bounding_box(), b.bounding_box()
    if (
        min(ba.max.X, bb.max.X) <= max(ba.min.X, bb.min.X)
        or min(ba.max.Y, bb.max.Y) <= max(ba.min.Y, bb.min.Y)
        or min(ba.max.Z, bb.max.Z) <= max(ba.min.Z, bb.min.Z)
    ):
        return 0.0
    hit = a.intersect(b)
    if hit is None or not hit:
        return 0.0
    solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
    return sum(float(s.volume) for s in solids if s is not None)


def _meets_room_face(solid, g) -> None:
    """Top lies on the slope room face: 1 mm below is inside, 0.5 mm above is not."""
    bb = solid.bounding_box()
    right = bb.center().X > g.x_false
    y = bb.center().Y
    for x in (bb.min.X + 1.0, bb.center().X, bb.max.X - 1.0):
        z = g.plane_z(x, 0.0, right=right)
        assert solid.is_inside((x, y, z - 1.0), tolerance=0.05), (solid.label, x, z)
        assert not solid.is_inside((x, y, z + 0.5), tolerance=0.05), (solid.label, x, z)


def test_default_position_and_reported_clearances(obyvak_layout):
    """Near edge 2140, underside 1850, and the signed plan clearances of the note.

    The rafter numbers are negative on purpose. That plan overlap is an open
    question for Petr; the test records it and does not treat it as a failure.
    A tie-rod clearance of zero or less does fail.
    """
    from obyvak.hood_shelf import (
        HOOD_SHELF_CASING_D,
        HOOD_SHELF_DEPTH,
        HOOD_SHELF_HEIGHT,
        HOOD_SHELF_LENGTH,
        HOOD_SHELF_NEAR_EDGE,
        HOOD_SHELF_X0,
        HOOD_SHELF_Z,
        plan_clearances,
        placement,
    )
    from obyvak.solids import FACE_GAP

    p, g = obyvak_layout
    place = placement(p)
    assert HOOD_SHELF_NEAR_EDGE == 2140.0
    assert place["y_near"] == pytest.approx(p.room_length - 2140.0)
    assert place["y_far"] == pytest.approx(place["y_near"] - HOOD_SHELF_DEPTH)
    assert place["y_axis"] == pytest.approx(8760.0)
    assert place["x0"] == HOOD_SHELF_X0 == 1275.0
    assert place["x1"] - place["x0"] == HOOD_SHELF_LENGTH == 2150.0
    assert place["z0"] == HOOD_SHELF_Z == 1850.0
    assert place["z1"] - place["z0"] == HOOD_SHELF_HEIGHT == 200.0
    assert HOOD_SHELF_DEPTH == 400.0

    clear = plan_clearances(p, g, gap=FACE_GAP)
    print(
        "hood shelf plan clearances mm (negative overlaps the face): "
        f"box/rafter {clear['box_rafter']:.0f}, "
        f"casing Ø300/rafter {clear['casing_rafter']:.0f}, "
        f"envelope Ø340/rafter {clear['envelope_rafter']:.0f}, "
        f"box/rod {clear['box_rod']:.0f}, "
        f"casing/rod {clear['casing_rod']:.0f}, "
        f"envelope/rod {clear['envelope_rod']:.0f}"
    )
    assert clear["rafter3_face"] == pytest.approx(8901.0)
    assert clear["rod2_face"] == pytest.approx(8403.0)
    assert clear["box_rafter"] == pytest.approx(-59.0)
    assert clear["casing_rafter"] == pytest.approx(-9.0)
    assert clear["envelope_rafter"] == pytest.approx(-29.0)
    assert clear["box_rod"] == pytest.approx(157.0)
    assert clear["casing_rod"] == pytest.approx(207.0)
    assert clear["envelope_rod"] == pytest.approx(187.0)
    assert clear["box_rod"] > 0.0
    assert clear["casing_rod"] > 0.0
    assert clear["envelope_rod"] > 0.0


def test_near_edge_moves_the_whole_shelf(obyvak_layout):
    from obyvak.hood_shelf import hood_shelf_parts

    p, g = obyvak_layout
    near = hood_shelf_parts(p, g, near_edge=2140.0)
    far = hood_shelf_parts(p, g, near_edge=2240.0)
    assert len(near) == len(far)
    for a, b in zip(near, far):
        assert a.label == b.label
        ca, cb = a.bounding_box().center(), b.bounding_box().center()
        assert cb.Y == pytest.approx(ca.Y - 100.0)
        assert cb.X == pytest.approx(ca.X)
        assert cb.Z == pytest.approx(ca.Z)


def test_shelf_in_the_model_meets_the_slopes_and_misses_the_rods(obyvak_model, obyvak_layout):
    from obyvak_geom import (
        LABEL_HOOD_SHELF_BOX,
        LABEL_HOOD_SHELF_CASING,
        LABEL_HOOD_SHELF_HOOD,
        LABEL_HOOD_SHELF_LED,
        LABEL_HOOD_SHELF_PLANTER,
        LABEL_HOOD_SHELF_POST,
        LABEL_HOOD_SHELF_RAIL,
        LABEL_RAFTERS,
        LABEL_SLOPE_NH,
        LABEL_TIE_ROD,
    )

    p, g = obyvak_layout
    shape, _meta = obyvak_model
    parts = [c for c in shape.children if str(c.label).startswith("hood_shelf")]
    by = {}
    for part in parts:
        by.setdefault(part.label, []).append(part)
    assert set(by) == {
        LABEL_HOOD_SHELF_BOX,
        LABEL_HOOD_SHELF_POST,
        LABEL_HOOD_SHELF_RAIL,
        LABEL_HOOD_SHELF_CASING,
        LABEL_HOOD_SHELF_HOOD,
        LABEL_HOOD_SHELF_LED,
        LABEL_HOOD_SHELF_PLANTER,
    }
    assert len(by[LABEL_HOOD_SHELF_POST]) == 4
    assert len(by[LABEL_HOOD_SHELF_RAIL]) == 4
    assert len(by[LABEL_HOOD_SHELF_PLANTER]) == 6

    box = by[LABEL_HOOD_SHELF_BOX][0].bounding_box()
    assert box.min.Z == pytest.approx(1850.0)
    assert box.max.Z == pytest.approx(2050.0)
    assert box.min.X == pytest.approx(1275.0)
    assert box.max.X == pytest.approx(3425.0)
    assert box.min.Y == pytest.approx(8560.0)
    assert box.max.Y == pytest.approx(8960.0)
    assert p.room_length - box.max.Y == pytest.approx(2140.0)

    casing = by[LABEL_HOOD_SHELF_CASING][0]
    cbb = casing.bounding_box()
    assert cbb.center().X == pytest.approx(1725.0)
    assert cbb.center().Y == pytest.approx(8760.0)
    assert cbb.size.X == pytest.approx(300.0, abs=0.1)
    assert cbb.size.Y == pytest.approx(300.0, abs=0.1)
    assert cbb.min.Z == pytest.approx(2051.0, abs=0.1)

    hood = by[LABEL_HOOD_SHELF_HOOD][0].bounding_box()
    assert hood.center().X == pytest.approx(1725.0)
    assert hood.center().Y == pytest.approx(8760.0)
    assert hood.size.X == pytest.approx(560.0)
    assert hood.size.Y == pytest.approx(290.0)
    assert hood.min.Z == pytest.approx(1850.0)
    assert hood.max.Z == pytest.approx(2000.0)

    led = by[LABEL_HOOD_SHELF_LED][0].bounding_box()
    assert led.min.Z == pytest.approx(1840.0)
    assert led.max.Z == pytest.approx(1849.0)
    assert led.min.X == pytest.approx(2053.0)
    assert led.max.X - led.min.X == pytest.approx(1200.0)
    assert led.max.Y - led.min.Y == pytest.approx(300.0)
    assert led.max.Z < box.min.Z

    for post in by[LABEL_HOOD_SHELF_POST]:
        _meets_room_face(post, g)
    _meets_room_face(casing, g)

    rods = [c for c in shape.children if c.label == LABEL_TIE_ROD]
    rafters = [c for c in shape.children if c.label == LABEL_RAFTERS]
    boards = [c for c in shape.children if c.label == LABEL_SLOPE_NH]
    for part in parts:
        for other in rods + rafters + boards:
            assert _overlap_volume(part, other) < 1.0, (part.label, other.label)
    # The hood sits in a pocket; it does not share a volume with the box.
    assert _overlap_volume(by[LABEL_HOOD_SHELF_BOX][0], by[LABEL_HOOD_SHELF_HOOD][0]) < 1.0


def test_c183_sits_in_the_shelf_at_the_default_near_edge():
    """The light is registered in the electrical plan, not built from the shelf.

    t1103u keeps the shelf out of the ground floor. The yaml corner is checked
    against HOOD_SHELF_NEAR_EDGE so the two cannot drift. Origin is the plan
    corner: the 300 mm side is centred on the casing axis.
    """
    from electrical_rooms import load_document

    from obyvak.hood_shelf import (
        HOOD_SHELF_DEPTH,
        HOOD_SHELF_LENGTH,
        HOOD_SHELF_NEAR_EDGE,
        HOOD_SHELF_X0,
        HOOD_SHELF_Z,
        LED_DEPTH,
        LED_LENGTH,
        LED_THICK,
        LED_X0,
        STOREY_KITCHEN_GABLE_X,
        STOREY_WINDOW_Y,
    )

    doc = load_document(ROOT / "inputs" / "ground_floor" / "electrical-1.02.yaml")
    light = next(r for r in doc["lightFixtures"] if r["id"] == "C183-S")
    ox, oy = light["Origin"]
    assert light["Elevation"] == pytest.approx(1.84)
    assert light["Height"] == pytest.approx(LED_THICK / 1000.0)
    assert light["Width"] == pytest.approx(LED_DEPTH / 1000.0)
    assert light["Depth"] == pytest.approx(LED_LENGTH / 1000.0)
    axis = STOREY_KITCHEN_GABLE_X + (HOOD_SHELF_NEAR_EDGE + HOOD_SHELF_DEPTH * 0.5) / 1000.0
    assert ox + light["Width"] / 2.0 == pytest.approx(axis)
    assert axis == pytest.approx(21.140)
    assert oy == pytest.approx(STOREY_WINDOW_Y + LED_X0 / 1000.0)
    assert oy == pytest.approx(12.303)

    x0, x1 = ox, ox + light["Width"]
    y0, y1 = oy, oy + light["Depth"]
    shelf_x0 = STOREY_KITCHEN_GABLE_X + HOOD_SHELF_NEAR_EDGE / 1000.0
    shelf_x1 = shelf_x0 + HOOD_SHELF_DEPTH / 1000.0
    shelf_y0 = STOREY_WINDOW_Y + HOOD_SHELF_X0 / 1000.0
    shelf_y1 = shelf_y0 + HOOD_SHELF_LENGTH / 1000.0
    assert shelf_x0 < x0 < x1 < shelf_x1
    assert shelf_y0 < y0 < y1 < shelf_y1
    assert light["Elevation"] + light["Height"] < HOOD_SHELF_Z / 1000.0

    props = {}
    for group in light["PropertySets"]:
        props.update(group["Properties"])
    assert "Question" not in props
    others = [r for r in doc["lightFixtures"] if r["id"] != "C183-S" and r.get("Origin")]
    assert any(r["id"] == "C184-S" and r["Origin"] == [23.217, 11.576] for r in others)
