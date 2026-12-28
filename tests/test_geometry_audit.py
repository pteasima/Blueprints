"""Wall-corner face gaps and door-to-wall see-through slivers must stay closed."""

from __future__ import annotations

from pathlib import Path
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from ground_floor.geometry_audit import (  # noqa: E402
    CORNER_GAP_MAX_M,
    DOOR_CLEARANCE_MM,
    close_corner_rings,
    corner_corridor_probes,
    door_wall_slivers,
    wall_corner_gaps,
)
from ground_floor.document import load_document  # noqa: E402


def _document():
    return load_document()


# Reviewer-confirmed empty corridors that the first closer missed (float edge
# at 150 mm, or gaps above the old 150 mm cap). Must appear in the source audit.
REQUIRED_SOURCE_GAPS = {
    ("W-015", "W-054"),
    ("W-020", "W-050"),
    ("W-021", "W-056"),
    ("W-013", "W-033"),
    ("W-020", "W-051"),
    ("W-021", "W-055"),
    ("W-018", "W-033"),
    ("W-002", "W-049"),
}


def test_source_yaml_still_has_the_known_corner_gaps():
    """Regression baseline: the vendored axes still leave Bob's near-miss corners.

    Closing happens in the builder on footprints, not by rewriting YAML lengths.
    """
    from yaml_ifc import footprints

    doc = _document()
    gaps = wall_corner_gaps(doc, footprints(doc))
    assert gaps, "expected the known near-miss corners in the source footprints"
    pairs = {(row["a"], row["b"]) for row in gaps} | {(row["b"], row["a"]) for row in gaps}
    for pair in REQUIRED_SOURCE_GAPS:
        assert pair in pairs or (pair[1], pair[0]) in pairs, pair
    # Bridged three-wall corner: leave alone (W-061 fills the strip).
    assert ("W-008", "W-063") not in pairs and ("W-063", "W-008") not in pairs
    for row in gaps:
        assert 2.0 < row["gap_m"] * 1000.0 <= CORNER_GAP_MAX_M * 1000.0 + 0.01
    assert max(row["gap_m"] for row in gaps) >= 0.249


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


def _hit_masonry(wall_parts: dict[str, list], pt) -> bool:
    from build123d import Vector

    x, y, z = pt
    for parts in wall_parts.values():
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


def test_built_model_closes_corners_and_plasters_door_jambs(ground_floor_model):
    """Builder fills corner gaps and plastered jambs; audit of the solid is clean."""
    from ground_floor import LABEL_DOOR, LABEL_GLAZING, LABEL_MASONRY
    from ground_floor.walls import _axis, _thickness_m, _void
    from ground_floor.constants import MM
    from yaml_ifc import footprints

    shape, meta = ground_floor_model
    assert meta["derived"]["corner_gaps_closed"] >= 1
    assert meta["corner_gaps_closed"], "builder should record which corners it closed"
    # The six previously-missed corridors must be among those closed.
    closed_pairs = {
        (row["a"], row["b"]) for row in meta["corner_gaps_closed"]
    } | {(row["b"], row["a"]) for row in meta["corner_gaps_closed"]}
    for pair in (
        ("W-015", "W-054"),
        ("W-020", "W-050"),
        ("W-021", "W-056"),
        ("W-013", "W-033"),
        ("W-020", "W-051"),
        ("W-021", "W-055"),
    ):
        assert pair in closed_pairs or (pair[1], pair[0]) in closed_pairs, pair

    doc = _document()
    raw = footprints(doc)
    closed = close_corner_rings(raw, doc)
    assert wall_corner_gaps(doc, closed) == []

    walls = {wall["id"]: wall for wall in doc["walls"]}
    openings = {item["id"]: item for item in doc["openings"]}
    doors = {item["id"]: item for item in doc["doors"]}
    wall_parts: dict[str, list] = {}
    for child in shape.children:
        wid = getattr(child, "wall_id", None)
        if wid and child.label in {LABEL_MASONRY, LABEL_GLAZING}:
            wall_parts.setdefault(wid, []).append(child)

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
            host = {wall["id"]: wall_parts.get(wall["id"], [])}
            assert _hit_masonry(host, pt), (
                f"{row['door']} {which} jamb still empty at {pt} "
                f"(side_sliver_mm={row['side_sliver_mm']})"
            )


def test_built_model_fills_corner_corridors_in_3d(ground_floor_model):
    """Independent 3D mid-corridor probes: every near-miss strip is solid masonry.

    Uses ``corner_corridor_probes`` (detector only, up to CORNER_GAP_MAX_M) so
    the assertion is not a circular re-run of the closer alone.
    """
    from ground_floor import LABEL_GLAZING, LABEL_MASONRY
    from yaml_ifc import footprints

    shape, _meta = ground_floor_model
    doc = _document()
    raw = footprints(doc)
    probes = corner_corridor_probes(doc, raw)
    assert probes, "expected corridor probes for the source near-misses"
    assert max(row["gap_m"] for row in probes) >= 0.249
    assert any(
        {row["a"], row["b"]} == {"W-013", "W-033"} for row in probes
    ), "float-edge 150 mm W-013/W-033 must be in the probe set"

    wall_parts: dict[str, list] = {}
    for child in shape.children:
        wid = getattr(child, "wall_id", None)
        if wid and child.label in {LABEL_MASONRY, LABEL_GLAZING}:
            wall_parts.setdefault(wid, []).append(child)

    for row in probes:
        hosts = {
            row["a"]: wall_parts.get(row["a"], []),
            row["b"]: wall_parts.get(row["b"], []),
        }
        # Also allow any masonry: a third wall may sit in the strip after close.
        for pt in row["points_mm"]:
            ok = _hit_masonry(hosts, pt) or _hit_masonry(wall_parts, pt)
            assert ok, (
                f"corner corridor {row['a']}-{row['b']} "
                f"(gap={row['gap_m']*1000:.1f}mm) empty at {pt}"
            )
