"""Wall-corner face gaps and door-to-wall see-through slivers must stay closed."""

from __future__ import annotations

from pathlib import Path
import sys

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from ground_floor.geometry_audit import (  # noqa: E402
    DOOR_CLEARANCE_MM,
    close_corner_rings,
    door_wall_slivers,
    wall_corner_gaps,
)
from ground_floor.document import load_document  # noqa: E402


def _document():
    return load_document()


def test_source_yaml_still_has_the_known_corner_gaps():
    """Regression baseline: the vendored axes still leave Bob's near-miss corners.

    Closing happens in the builder on footprints, not by rewriting YAML lengths.
    """
    from yaml_ifc import footprints

    doc = _document()
    gaps = wall_corner_gaps(doc, footprints(doc))
    assert gaps, "expected the known near-miss corners in the source footprints"
    # The bedroom/hallway L at W-018/W-033 (~100 mm) is the clearest visible one.
    pairs = {(row["a"], row["b"]) for row in gaps} | {(row["b"], row["a"]) for row in gaps}
    assert ("W-018", "W-033") in pairs
    for row in gaps:
        assert 2.0 < row["gap_m"] * 1000.0 <= 150.0


def test_closed_footprints_have_no_corner_gaps():
    from yaml_ifc import footprints

    doc = _document()
    raw = footprints(doc)
    gaps = wall_corner_gaps(doc, raw)
    closed = close_corner_rings(raw, doc, gaps=gaps)
    assert wall_corner_gaps(doc, closed) == []


def test_source_yaml_still_has_door_frame_slivers():
    """Void wider than the leaf (plastered-frame zone) is still in the YAML."""
    slivers = door_wall_slivers(_document())
    assert slivers, "expected door frame-zone slivers in the source openings"
    by_door = {row["door"]: row for row in slivers}
    # OP19: 1150 void, 800 leaf → ~175 mm each side before clearance.
    assert by_door["D-OP19"]["side_sliver_mm"] == pytest.approx(175.0 - DOOR_CLEARANCE_MM)
    assert by_door["D-OP17"]["side_sliver_mm"] == pytest.approx(100.0 - DOOR_CLEARANCE_MM)


def test_built_model_closes_corners_and_plasters_door_jambs(ground_floor_model):
    """Builder fills corner gaps and plastered jambs; audit of the solid is clean."""
    from build123d import Vector

    from ground_floor import LABEL_DOOR, LABEL_GLAZING, LABEL_MASONRY
    from ground_floor.geometry_audit import jamb_fill_boxes
    from ground_floor.walls import _axis, _thickness_m, _void
    from ground_floor.constants import MM

    shape, meta = ground_floor_model
    assert meta["derived"]["corner_gaps_closed"] >= 1
    assert meta["corner_gaps_closed"], "builder should record which corners it closed"

    doc = _document()
    # Re-check plan rings after the same close the builder uses.
    from yaml_ifc import footprints
    from ground_floor.geometry_audit import close_corner_rings, wall_corner_gaps

    raw = footprints(doc)
    closed = close_corner_rings(raw, doc)
    assert wall_corner_gaps(doc, closed) == []

    walls = {wall["id"]: wall for wall in doc["walls"]}
    openings = {item["id"]: item for item in doc["openings"]}
    doors = {item["id"]: item for item in doc["doors"]}
    wall_parts: dict[str, list] = {}
    door_parts: dict[str, list] = {}
    for child in shape.children:
        wid = getattr(child, "wall_id", None)
        eid = getattr(child, "element_id", None)
        if wid and child.label in {LABEL_MASONRY, LABEL_GLAZING}:
            wall_parts.setdefault(wid, []).append(child)
        if child.label == LABEL_DOOR and eid:
            door_parts.setdefault(eid, []).append(child)

    def hit(parts, pt) -> bool:
        x, y, z = pt
        for part in parts:
            bb = part.bounding_box()
            if not (
                bb.min.X - 1 <= x <= bb.max.X + 1
                and bb.min.Y - 1 <= y <= bb.max.Y + 1
                and bb.min.Z - 1 <= z <= bb.max.Z + 1
            ):
                continue
            try:
                if part.is_inside(Vector(x, y, z)):
                    return True
            except Exception:
                continue
        return False

    # Every reported YAML sliver must have masonry (jamb fill or wall) in the
    # mid-jamb probe, not empty air.
    for row in door_wall_slivers(doc):
        door = doors[row["door"]]
        opening = openings[door["FillsOpening"]]
        wall = walls[opening["VoidsElement"]]
        frame = _axis(wall)
        assert frame is not None
        (sx, sy), (ex, ey), length = frame
        ux, uy = (ex - sx) / length, (ey - sy) / length
        void = _void(opening)
        assert void is not None
        along_m, width_m, oheight_m, sill_m = void
        z = (sill_m + oheight_m / 2.0) * MM
        thick, _ = _thickness_m(wall)
        # Centre of the start-side frame zone (half the side sliver in from the jamb).
        side = (row["void_w_mm"] - row["leaf_w_mm"]) / 2.0
        if side < 5.0:
            continue
        inset = (side / 2.0) / MM
        for which, along in (
            ("start", along_m + inset),
            ("end", along_m + width_m - inset),
        ):
            ax = sx + ux * along
            ay = sy + uy * along
            pt = (ax * MM, ay * MM, z)
            host = wall_parts.get(wall["id"], [])
            assert hit(host, pt), (
                f"{row['door']} {which} jamb still empty at {pt} "
                f"(side_sliver_mm={row['side_sliver_mm']})"
            )
