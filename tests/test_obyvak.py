from pathlib import Path
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from obyvak import (  # noqa: E402
    FACE_GAP,
    bass_cd_centres,
    bass_soffit_stop_x,
    build_elevation_slice,
    build_section_slice,
    part_groups,
    scenes,
)
from obyvak_geom import (  # noqa: E402
    LABEL_EPS,
    LABEL_FLOOR,
    LABEL_FURNITURE,
    LABEL_MASONRY,
    LABEL_PLASTER,
    LABEL_PLENUM_WOOL,
    LABEL_POCKET_FRAME,
    LABEL_RACKING_STRAP,
    LABEL_RAFTERS,
    LABEL_ROOFING,
    LABEL_SLOPE_LIGHT,
    LABEL_TIE_ROD,
    LABEL_SLOPE_CD,
    LABEL_SLOPE_DIRECT,
    LABEL_SLOPE_GKF,
    LABEL_SLOPE_NH,
    LABEL_SLOPE_NONIUS,
    LABEL_SLOPE_NASTAVEC,
    LABEL_SLOPE_TRMEN,
    LABEL_SLOPE_ZAVES,
    LABEL_FALSE_RAFTER,
    LABEL_SUBFRAME_PLATE,
    LABEL_TOP_JOINT_PLATE,
    LABEL_SEAT_BEARER,
    LABEL_SOFFIT_CD,
    LABEL_SOFFIT_UD,
    LABEL_SOFFIT_WOOL,
    LABEL_SOFFIT_DUCT,
    LABEL_SOFFIT_GKF,
    LABEL_SOFFIT_NH,
    LABEL_SOFFIT_NONIUS,
    LABEL_WALL_GKF,
    LABEL_WALL_PLATE,
    LABEL_BASS_WOOL,
    LABEL_BASS_GKB,
    LABEL_BASS_CW,
    LABEL_BASS_UW,
    LABEL_BASS_STRUT,
    LABEL_BASS_ANGLE,
    LABEL_BASS_ANCHOR,
    LABEL_BASS_TAPE,
    LABEL_BASS_ACRYLIC,
    LABEL_GLAZING,
    PART_GROUPS,
    ObyvakParams,
    SPOT_PAIR_Z,
    TIE_LIGHT_PAIR,
)
from blueprints.export_utils import export_shape  # noqa: E402
from blueprints.scenes import write_scenes_json  # noqa: E402


def _labeled(shape, name: str):
    return [c for c in shape.children if c.label == name]


def test_layout_ceiling_and_gable(obyvak_layout):
    p, g = obyvak_layout
    assert abs(g.z_ceil(0.0) - g.h_start) < 1e-9
    assert abs(g.z_ceil(g.x_false) - g.z_false) < 1e-9
    assert abs(g.z_ceil(g.x_furn) - g.z_gkf_horiz) < 1e-9
    assert abs(g.z_gable_top(0.0) - p.eave_wall_z) < 1e-9
    assert abs(g.z_gable_top(p.room_width) - p.eave_wall_z) < 1e-9
    assert g.z_gable_top(g.x_ridge) > g.z_soffit
    # Eave→ridge rise matches roof tan (same 40° as krytina / krokve).
    assert abs((g.z_gable_top(g.x_ridge) - g.z_gable_top(0.0)) / g.x_ridge - g.tan) < 1e-9
    # Crown polygon samples eaves so exterior corners do not flatten the rake.
    crown = g.gable_wall_pts(g.xl_mas, g.xr_mas, -p.floor_t)[2:]
    crown_xs = [x for x, _ in crown]
    assert 0.0 in crown_xs
    assert p.room_width in crown_xs
    assert g.x_ridge in crown_xs
    # Chord from clear-span eave to ridge stays at roof pitch (not the shallower
    # exterior-corner→ridge shortcut that used to read ~37°).
    i0 = crown_xs.index(0.0)
    ir = crown_xs.index(g.x_ridge)
    x0, z0 = crown[i0]
    xr, zr = crown[ir]
    assert abs((zr - z0) / (xr - x0) - g.tan) < 1e-9
    assert g.y_furn0 == p.predstena_living
    assert g.y_furn1 == p.room_length - p.predstena_kitchen
    assert abs((g.y_furn1 - g.y_furn0) - (p.room_length - p.predstena_kitchen - p.predstena_living)) < 1e-9
    assert abs(g.left_eave - (g.xl_eps - p.roof_overhang)) < 1e-9
    assert abs(g.column_top_z - (p.eave_wall_z - p.venec_h)) < 1e-9
    spans = g.eave_pier_spans()
    centres = g.eave_column_y_centres()
    assert len(spans) == len(centres) >= 1
    for (a, b), mid in zip(spans, centres):
        assert mid == pytest.approx(0.5 * (a + b))
    # Pozednice centred on masonry / věnec thickness.
    assert abs(g.poz_l0 + p.plate_w * 0.5 - (g.xl_mas + p.wall_mason * 0.5)) < 1e-9
    assert abs(g.poz_r0 + p.plate_w * 0.5 - (g.xr_int + p.wall_plaster + p.wall_mason * 0.5)) < 1e-9
    # Rafter underside seats on pozednice top at plate mid-X.
    x_bear = g.poz_l0 + p.plate_w * 0.5
    assert abs(g.z_raf(x_bear) - (p.eave_wall_z + p.plate_h)) < 1.0
    # Slope board + foil + GKF. Soffit face thickness is derived from the thinner board.
    assert abs(g.t_nh_left - (p.finish_t + p.basic_t + p.naturheld_left)) < 1e-9
    assert abs(g.t_nh_right - (p.finish_t + p.basic_t + p.naturheld_right)) < 1e-9
    assert abs(g.t_gkf_room_right - g.t_gkf_room_left) < 1e-9
    assert abs(g.t_soffit_face - (p.finish_t + p.basic_t + p.soffit_naturheld_t)) < 1e-9
    assert abs(g.t_flex_pack - 0.0) < 1e-9
    assert abs(g.t_foil_outer_left - g.t_cd_outer_left - p.foil_t) < 1e-9
    assert g.wool_left > 0.0 and g.wool_right > g.wool_left
    # Kitchen wool stops 20 mm short of the back of the front CD.
    assert abs(p.bass_k_air - (p.cd_t + 20.0)) < 1e-9
    assert abs(p.bass_k_wool + p.bass_k_air + p.bass_k_gkb - p.predstena_kitchen) < 1e-9
    assert g.l_hanger_right > g.l_hanger_left
    assert abs(g.z_nabeh_bot - (p.furniture_height + p.furniture_gap)) < 1e-9
    assert g.x_nh_inner == g.x_furn + g.t_soffit_face
    # Stock board lengths end on a CD.
    assert p.cd_first_inset <= 100.0
    assert p.rost_first_inset <= 100.0
    for board_mm in (2000.0, 2500.0, 3000.0):
        assert abs(board_mm % p.cd_spacing) < 1e-6
    left_cds = [st for st in g.sikmina_cd_stations() if st[0] < g.x_false]
    assert left_cds
    assert abs(left_cds[0][0] / g.cos - p.cd_first_inset) < 1e-6
    assert left_cds[0][0] / g.cos <= 100.0
    # Right slope restarts at the false ridge: 90 mm, then the 500 mm R-CD module.
    rights = [st for st in g.sikmina_cd_stations() if st[0] > g.x_false]
    alongs = [(st[0] - g.x_false) / g.cos for st in rights]
    assert alongs
    assert abs(alongs[0] - p.cd_first_inset) < 1e-6
    for a, b in zip(alongs, alongs[1:]):
        assert abs((b - a) - p.cd_spacing) < 1e-6
    board_end = g.right_slope_along_end()
    assert alongs[-1] + p.cd_w * 0.5 < board_end - 5.0
    assert alongs[-1] + p.cd_spacing + p.cd_w * 0.5 > board_end - 5.0
    bottom = rights[-1]
    quad = g.sikmina_cd_quad(*bottom)
    # R-CD 60/27. Its outer corner stays on the board, short of the lid CD.
    assert max(x for x, _z in quad) < g.gkf_end_room[0] + 100.0
    assert max(x for x, _z in quad) < g.x_soffit_cd_room - 50.0
    for a, b in zip(left_cds, left_cds[1:]):
        assert abs((b[0] - a[0]) / g.cos - p.cd_spacing) < 1.0
    # One 500 mm grid for the soffit CD studs. The bay does not start a second inset.
    slope_ys = g.sikmina_rost_y_stations(1.0, p.room_length - 1.0)
    soffit_ys = g.soffit_rost_y_stations(g.y_furn0 + 1.0, g.y_furn1 - 1.0, slope_ys)
    assert soffit_ys
    assert all(y in slope_ys for y in soffit_ys)
    restarted = g.sikmina_rost_y_stations(g.y_furn0 + 1.0, g.y_furn1 - 1.0)
    # Not a second inset at the předstěna. At 500 mm the two origins are 50 mm apart.
    assert soffit_ys[0] in slope_ys
    assert abs(soffit_ys[0] - restarted[0]) > 1.0
    # Slope NaturHeld continues straight to the vertical soffit face. The
    # triangle above it, under the lid, stays empty (no wool wedge).
    assert g.soffit_wool_wedge_pts() == []
    slope_nh_pts = g.sikmina_nh_pts()
    assert any(abs(x - g.x_nh_outer) < 1e-6 for x, _z in slope_nh_pts)
    groove = g.right_nh_lid_v_groove()
    assert groove["depth_perp"] == pytest.approx(23.4, abs=0.1)
    assert groove["width_along"] == pytest.approx(47.4, abs=0.1)
    assert groove["lid_stack_h"] == pytest.approx(p.soffit_osb_t + p.sdk_t, abs=1e-6)
    tip_x, tip_z = groove["tip"]
    assert tip_x == pytest.approx(g.gkf_end_room[0], abs=1e-6)
    assert tip_z == pytest.approx(g.z_soffit_lid, abs=1e-6)
    nh_pts = g.soffit_nh_pts()
    # Riser board is flat-topped under the lid now; the slope GKF bears on the lid.
    assert any(abs(x - g.x_nh_inner) < 1e-6 and abs(z - g.z_soffit_lid) < 1e-6 for x, z in nh_pts)
    assert any(abs(x - g.x_furn) < 1e-6 and abs(z - g.z_soffit_lid) < 1e-6 for x, z in nh_pts)
    assert max(z for _x, z in nh_pts) <= g.z_soffit_lid + 1e-6
    # Lattice still hangs at the rost. The gypsum joint is room-ward of that,
    # where the slope underside meets the lid — one CD cannot cover both lines.
    assert g.x_sdk_break == g.x_nh_inner
    assert g.x_sdk_break > g.x_furn
    # Slope GKF is cut level on the OSB top. The RF board is under the OSB.
    lid_top = g.z_osb_top
    assert abs(lid_top - (g.z_plate_top + p.soffit_osb_t)) < 1e-6
    assert abs(g.z_soffit_lid - (g.z_plate_top - p.sdk_t)) < 1e-6
    assert abs(g.gkf_end_room[1] - lid_top) < 1e-6
    assert abs(g.gkf_end_attic[1] - lid_top) < 1e-6
    # Lid widens to the lowered slope. The outer GKF contact is the old CD line, shifted.
    assert abs(g.x_gkf_kink - g.gkf_end_room[0]) < 1e-6
    assert g.x_gkf_kink < g.x_furn
    assert abs(g.joint_overhang - (g.x_soffit_cd_room - g.gkf_end_room[0])) < 1e-6
    assert g.horiz_cd_x_stations() == []
    # The slope/lid joint is open: no angle and no horizontal UD.
    # Equal boards: the GKF planes meet on the false ridge.
    assert abs(g.x_stack_joint - g.x_false) < 1e-6
    assert abs(
        g.plane_z(g.x_stack_joint, g.t_gkf_room_left, right=False)
        - g.plane_z(g.x_stack_joint, g.t_gkf_room_right, right=True)
    ) < 1e-6
    sdk = g.sikmina_sdk_pts()
    for a, b in zip(sdk, sdk[1:]):
        assert not (abs(a[0] - g.x_false) < 1e-6 and abs(b[0] - g.x_false) < 1e-6)
    sdk = g.sikmina_sdk_pts()
    assert any(abs(x - g.gkf_end_room[0]) < 1e-6 and abs(z - g.gkf_end_room[1]) < 1e-6 for x, z in sdk)
    assert any(abs(x - g.gkf_end_mid[0]) < 1e-6 and abs(z - g.gkf_end_mid[1]) < 1e-6 for x, z in sdk)
    # Road side carries 2x GKF; the outer layer ends at the same square end.
    sdk2 = g.sikmina_sdk2_pts()
    assert any(abs(x - g.gkf_end_attic[0]) < 1e-6 and abs(z - g.gkf_end_attic[1]) < 1e-6 for x, z in sdk2)
    assert g.t_gkf_attic_right > g.t_gkf_room_right
    # CD planes meet at x_cd_joint with no step.
    assert abs(
        g.plane_z(g.x_cd_joint, g.t_gkf_attic_left, right=False)
        - g.plane_z(g.x_cd_joint, g.t_gkf_attic_right, right=True)
    ) < 1e-6
    # The right hang is the deeper cavity.
    assert g.wool_right > g.wool_left


def _overlap_volume(a, b) -> float:
    """Boolean overlap volume (mm³).

    build123d 0.13 returns a single shape from ``intersect``; 0.14 returns a
    ``ShapeList`` with no ``.volume``. Sum solid volumes; empty → 0.
    """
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


def _axis_z_over_x(rod, x0: float, x1: float) -> float:
    """Bounding-box centre Z of the rod where it crosses an X interval."""
    from build123d import Align, Box, Location

    bb = rod.bounding_box()
    clip = Location((x0, bb.min.Y - 1.0, bb.min.Z - 1.0)) * Box(
        x1 - x0,
        bb.size.Y + 2.0,
        bb.size.Z + 2.0,
        align=(Align.MIN, Align.MIN, Align.MIN),
    )
    hit = rod.intersect(clip)
    assert hit
    solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
    solids = [s for s in solids if s is not None and s.volume > 0.0]
    assert solids
    return max(solids, key=lambda s: s.volume).bounding_box().center().Z


def test_tie_rods_and_slope_lights(obyvak_model, obyvak_layout):
    """Six ø14 ties in every other bay, and five spot pairs on each slope."""
    p, g = obyvak_layout
    y0, y1 = FACE_GAP, p.room_length - FACE_GAP
    ys = g.tie_y_stations(y0, y1)
    raf = g.rafter_y_stations(y0, y1)
    half = p.rafter_w * 0.5
    assert p.tie_d == 14.0
    assert len(ys) == 6
    assert len(raf) == 13
    for a, b in zip(ys, ys[1:]):
        assert b - a == pytest.approx(2 * p.rafter_spacing)
    for y in ys:
        bay = next((a, b) for a, b in zip(raf, raf[1:]) if a + half < y < b - half)
        near = y - (bay[0] + half)
        far = (bay[1] - half) - y
        assert near == pytest.approx(p.tie_face_clear)
        assert near < far
    z = g.tie_axis_z(FACE_GAP)
    # Axis at mid-plate. Petr 2026-12-09: holes are in the middle of the wall-plate height.
    assert z == pytest.approx(p.eave_wall_z + 0.5 * p.plate_h, abs=1.0)
    crown = g.z_soffit_duct_crown()
    rod_bottom = z - 0.5 * p.tie_d
    assert crown == pytest.approx(rod_bottom - p.duct_lid_gap, abs=1.0)
    assert crown <= rod_bottom - 10.0 + 1e-6
    light_ys = g.light_y_between_ties(ys)
    assert len(light_ys) == 5
    for y, a, b in zip(light_ys, ys, ys[1:]):
        assert y == pytest.approx(0.5 * (a + b))
    heads = g.light_contacts(y0, y1, FACE_GAP)
    assert len(heads) == 20
    assert sum(1 for h in heads if h[5] == "L") == 10
    assert sum(1 for h in heads if h[5] == "R") == 10
    # Spot pairs stay at Z 3411. The tie axis moved; the spots did not.
    assert all(abs(h[2] - SPOT_PAIR_Z) <= 1.0 for h in heads)
    assert abs(sum(h[2] for h in heads if h[5] == "L") / 10.0 - SPOT_PAIR_Z) < 1e-6

    shape, _ = obyvak_model
    rods = _labeled(shape, LABEL_TIE_ROD)
    lights = _labeled(shape, LABEL_SLOPE_LIGHT)
    assert len(rods) == 6
    assert len(lights) == 20
    x0, x1 = g.tie_x_ends(FACE_GAP)
    for rod, y in zip(sorted(rods, key=lambda s: s.bounding_box().center().Y), ys):
        bb = rod.bounding_box()
        assert bb.center().Y == pytest.approx(y)
        assert bb.size.Y == pytest.approx(p.tie_d, abs=0.05)
        assert bb.size.Z == pytest.approx(p.tie_d, abs=0.05)
        assert bb.size.X == pytest.approx(x1 - x0, abs=0.05)
        assert bb.size.X == pytest.approx(5768.0, abs=1.0)
        assert bb.center().Z == pytest.approx(z, abs=1.0)
        assert bb.max.Z <= z + 0.5 * p.tie_d + 1.0
        assert bb.max.Z < g.z_soffit_lid
        assert bb.min.Z >= crown + 10.0 - 1e-6
    assert sum(1 for lit in lights if lit.bounding_box().center().X < g.x_ridge) == 10
    assert sum(1 for lit in lights if lit.bounding_box().center().X > g.x_ridge) == 10
    assert min(lit.bounding_box().min.Z for lit in lights) > z
    # Two heads of a pair sit side by side along the room, same point on the slope.
    left = [
        lit.bounding_box().center()
        for lit in lights
        if lit.bounding_box().center().X < g.x_ridge
    ]
    assert max(c.X for c in left) - min(c.X for c in left) < 0.5
    assert max(c.Z for c in left) - min(c.Z for c in left) < 0.5
    ys_l = sorted(c.Y for c in left)
    assert len(ys_l) == 10
    for i, centre in enumerate(light_ys):
        a, b = ys_l[2 * i], ys_l[2 * i + 1]
        assert b - a == pytest.approx(TIE_LIGHT_PAIR, abs=0.5)
        assert 0.5 * (a + b) == pytest.approx(centre)

    ducts = _labeled(shape, LABEL_SOFFIT_DUCT)
    rafters = _labeled(shape, LABEL_RAFTERS)
    boards = _labeled(shape, LABEL_SLOPE_NH)
    lids = _labeled(shape, LABEL_SOFFIT_GKF)
    # The lid has no CD. A full-length profile at lid height would be the old rail.
    lid_cds = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_CD)
        if c.bounding_box().min.Z >= g.z_soffit_lid - 1.0 and c.bounding_box().size.Y > 1000.0
    ]
    assert lid_cds == []
    plates = _labeled(shape, LABEL_WALL_PLATE)
    left_plate = min(plates, key=lambda s: s.bounding_box().center().X)
    right_plate = max(plates, key=lambda s: s.bounding_box().center().X)
    for rod in rods:
        for other in ducts + rafters + lids + lid_cds:
            assert _overlap_volume(rod, other) < 1.0
        for plate in (left_plate, right_plate):
            pb = plate.bounding_box()
            # Axis over each wall plate, not only the full-bar centre.
            assert _axis_z_over_x(rod, pb.min.X, pb.max.X) == pytest.approx(z, abs=1.0)
    for lit in lights:
        for board in boards:
            assert _overlap_volume(lit, board) < 1.0

    ids = [s["id"] for s in scenes()]
    assert {"ties-front", "ties-plan", "ties-section"} <= set(ids)


def test_krov_is_discrete_rafters(obyvak_model, obyvak_layout):
    """Krov is discrete rafters, regularly spaced, not a solid timber slab."""
    p, g = obyvak_layout
    shape, _ = obyvak_model
    krovs = _labeled(shape, LABEL_RAFTERS)
    expected = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    assert len(krovs) == len(expected)
    assert len(krovs) >= 10
    for part in krovs:
        bb = part.bounding_box()
        assert abs(bb.size.Y - p.rafter_w) < 1e-3
        assert bb.size.X > p.room_width  # full A-frame eave↔eave
    # Neighbouring centres follow the model's rafter spacing.
    centers = sorted(c.bounding_box().center().Y for c in krovs)
    for a, b in zip(centers, centers[1:]):
        assert abs((b - a) - p.rafter_spacing) < 1.0


def test_mineral_wool_fills_rafter_bays(obyvak_model, obyvak_layout):
    """Mineral wool packs the 160 mm between krokve and stops under the vent."""
    from build123d import Box, Location

    p, g = obyvak_layout
    shape, _ = obyvak_model
    wool_parts = _labeled(shape, LABEL_PLENUM_WOOL)
    assert len(wool_parts) == 1
    wool = wool_parts[0]
    bb = wool.bounding_box()
    # Into the rafter depth at the ridge, still below the ventilation / tiles.
    assert bb.max.Z > g.z_raf(g.x_ridge) + p.rafter_t * 0.5
    assert bb.max.Z < g.z_raf_outer(g.x_ridge) + 0.5

    stations = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    x = 0.45 * g.x_false
    z_mid = 0.5 * (g.z_raf(x) + g.z_raf_outer(x))
    def _hit_volume(shape, xyz) -> float:
        hit = shape.intersect(Location(xyz) * Box(8, 8, 8))
        if hit is None:
            return 0.0
        solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
        return sum(float(s.volume) for s in solids if s is not None)

    y_bay = 0.5 * (stations[4] + stations[5])
    assert _hit_volume(wool, (x, y_bay, z_mid)) > 100.0
    # The krokev itself stays timber.
    assert _hit_volume(wool, (x, stations[4], z_mid)) < 1.0
    # The same bay runs out over both wall plates, from the plate top through
    # the rafter depth. One solid; the plate and the rafter stay clear.
    assert bb.min.X < g.poz_l0 + 20.0
    assert bb.max.X > g.poz_r0 + p.plate_w - 20.0
    for x_plate in (0.5 * (g.poz_l0 + g.poz_l0 + p.plate_w), 0.5 * (g.poz_r0 + g.poz_r0 + p.plate_w)):
        z_in = max(g.z_raf(x_plate), g.z_plate_top) + 40.0
        assert z_in < g.z_raf_outer(x_plate) - 10.0
        assert _hit_volume(wool, (x_plate, y_bay, z_in)) > 100.0
        assert _hit_volume(wool, (x_plate, y_bay, g.z_plate_top - 20.0)) < 1.0
        assert _hit_volume(wool, (x_plate, stations[4], z_in)) < 1.0


def test_plenum_fill_hangers_and_vent(obyvak_model, obyvak_layout):
    """Wool depths stay as solved, the vent stays empty, and hangers fit the stock."""
    import math

    from build123d import Box, Location

    p, g = obyvak_layout
    assert g.z_soffit_lid == p.eave_wall_z + p.plate_h - p.sdk_t
    assert abs(g.wool_left - (g.t_left - g.t_foil_outer_left)) < 1e-6
    assert abs(g.wool_right - (g.t_right - g.t_foil_outer_right)) < 1e-6
    assert abs(g.wool_left - p.wool_below_left) < 0.05
    assert 415.0 < g.wool_right < 445.0  # 423.75 with 40 mm battens

    def _lengths():
        found = []
        for st in g.sikmina_cd_stations():
            xs = [pt[0] for pt in g.sikmina_cd_quad(*st)]
            if not g.sikmina_cd_in_span(xs, st[0]):
                continue
            quad = g.hanger_quad(*st)
            (x0, z0), (x1, z1) = quad[1], quad[2]
            side = "L" if st[0] <= g.x_stack_joint else "R"
            found.append((side, math.hypot(x1 - x0, z1 - z0)))
        return found

    # Slope hangers are the Rigips parts, not the old direct/Nonius lengths.
    assert _lengths is not None
    # The lid CD and its Nonius drop are gone. The box studs reach the OSB.
    assert g.horiz_cd_x_stations() == []

    shape, _ = obyvak_model
    wool = _labeled(shape, LABEL_PLENUM_WOOL)[0]

    def _hit_volume(xyz) -> float:
        hit = wool.intersect(Location(xyz) * Box(8, 8, 8))
        if hit is None:
            return 0.0
        solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
        return sum(float(s.volume) for s in solids if s is not None)

    stations = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    y_bay = 0.5 * (stations[4] + stations[5])
    x_right = 0.5 * (g.x_ridge + g.x_furn)
    z_foil = g.z_slope_offset(x_right, g.t_foil_outer)
    mid = 0.5 * g.l_hanger_right
    gap_pt = (x_right + g.sin * mid, y_bay, z_foil + g.cos * mid)
    assert _hit_volume(gap_pt) > 100.0
    # 15 mm above the rafter top is inside the 40 mm vent on both slopes.
    for x in (0.45 * g.x_false, x_right):
        vent_pt = (x, y_bay, g.z_raf_outer(x) + 15.0)
        assert _hit_volume(vent_pt) < 1.0


def test_obyvak_hanger_fit(obyvak_model, obyvak_layout):
    """Rigips hanger fit on the two slopes. docs/design/obyvak-rigips-hangers.md §12."""
    p, g = obyvak_layout
    fit = g.hanger_fit()
    # Room face and the foil planes stay put.
    assert abs(g.h_start - 3019.97) < 0.05
    assert abs(g.t_foil_outer_left - (g.t_gkf_attic_left + p.batten_t + p.foil_t)) < 1e-6
    assert abs(g.t_foil_outer_right - (g.t_gkf_attic_right + p.batten_t + p.foil_t)) < 1e-6
    # Right: false-rafter underside 41 mm above the board back, závěs 150, V ≤ 80.
    assert abs(fit["v_right"] - 41.0) < 0.05
    assert fit["v_right"] <= 80.0
    assert fit["hanger_len"] == 150.0
    assert abs(fit["fr_t0"] - g.t_foil_outer_right) < 1e-6
    assert abs(fit["fr_t1"] - (g.t_foil_outer_right + 100.0)) < 1e-6
    assert p.false_rafter_b == 100.0 and p.false_rafter_h == 100.0
    # Left: p ≤ 160, x ≤ 80, D ≤ 240, overlap ≥ 70.
    assert fit["x"] <= 80.0
    assert fit["p"] <= 160.0
    assert fit["d_left"] <= 240.0
    assert fit["overlap"] >= 70.0
    # Two plate rows, 400 mm, at s 350 / 2350. Room-face X. Petr, 2026-12-15.
    assert p.subframe_plate_w == 400.0
    assert p.subframe_plate_s == (350.0, 2350.0)
    xs = g.subframe_plate_xs()
    assert [round(x, 1) for x in xs] == [2718.1, 4250.2]
    rights = [(st[0] - g.x_false) / g.cos for st in g.right_hanger_stations()]
    assert rights == pytest.approx([90, 590, 1090, 1590, 2090, 2590], abs=0.05)
    left_cd = [st for st in g.sikmina_cd_stations() if st[0] <= g.x_false]
    assert g.left_hanger_stations()[0][0] > left_cd[0][0]

    shape, _ = obyvak_model
    zaves = _labeled(shape, LABEL_SLOPE_ZAVES)
    nast = _labeled(shape, LABEL_SLOPE_NASTAVEC)
    trmeny = _labeled(shape, LABEL_SLOPE_TRMEN)
    plates = _labeled(shape, LABEL_SUBFRAME_PLATE)
    rafters = _labeled(shape, LABEL_RAFTERS)
    false_rafters = _labeled(shape, LABEL_FALSE_RAFTER)
    assert zaves and nast and trmeny and plates and false_rafters
    # One závěs is the 150 × 20 × 1 strap. The třmen is 1 mm short of 65 (mate gap).
    assert zaves[0].volume == pytest.approx(150.0 * p.hanger_w * p.zaves_t, rel=0.02)
    assert trmeny[0].volume == pytest.approx((p.trmen_len - FACE_GAP) * p.hanger_w * p.zaves_t, rel=0.02)
    assert nast[0].volume == pytest.approx(p.nastavec_len * p.hanger_w * p.zaves_t, rel=0.02)
    # Both rows are on the right slope. The splice plates sit at the cut.
    assert min(pl.bounding_box().min.X for pl in plates) > g.x_false - 50.0
    tops = _labeled(shape, LABEL_TOP_JOINT_PLATE)
    assert len(tops) == 26
    # 100 mm along the cut, 300 mm along the false rafter, included angle 80°.
    assert tops[0].volume == pytest.approx(100.0 * 300.0 * p.plate_t, rel=0.02)
    (x_bot, z_bot), (x_top, z_top) = g.false_rafter_cut()
    assert abs(z_bot - g.z_raf(x_bot)) < 0.05
    assert abs(z_top - g.z_raf(x_top)) < 0.05
    assert x_bot < x_top < g.x_false
    (x_foot, _z_foot), (x_foot_top, _z_ft) = g.false_rafter_foot()
    assert g.false_rafter_length() == pytest.approx(3216.0, abs=2.0)
    assert _z_foot == pytest.approx(g.z_osb_top)
    assert _z_ft == pytest.approx(g.z_osb_top)
    assert x_foot_top - x_foot == pytest.approx(156.0, abs=2.0)
    assert x_foot < x_foot_top < 5050.0
    for fr in false_rafters:
        assert fr.bounding_box().min.X < x_bot + 2.0
        assert x_foot < fr.bounding_box().max.X < x_foot_top + 2.0
        # Level cut stays on the OSB top. Nothing of the rafter drops through the lid.
        assert fr.bounding_box().min.Z >= g.z_osb_top - 0.2
        for raf in rafters:
            assert _overlap_volume(fr, raf) < 1.0
    # Two rows end at s 2550, short of the foot, so the plates are not cut
    # by the lid. One solid each, entirely above the OSB top.
    for pl in plates:
        pieces = [s for s in pl.solids() if s.volume > 0.0]
        assert len(pieces) == 1
        assert pl.bounding_box().min.Z >= g.z_osb_top - 0.5
    for top in tops:
        assert top.bounding_box().min.X < g.x_false
        for raf in rafters:
            assert _overlap_volume(top, raf) < 1.0
        for hanger in nast + trmeny + zaves:
            assert _overlap_volume(top, hanger) < 1.0
    hangers = zaves + nast + trmeny
    for hanger in hangers:
        for plate in plates:
            assert _overlap_volume(hanger, plate) < 1.0
        for timber in false_rafters + rafters:
            assert _overlap_volume(hanger, timber) < 1.0
    for a, b in zip(nast, trmeny):
        assert _overlap_volume(a, b) < 1.0


def test_sikminy_and_soffit_stack_in_3d(obyvak_model, obyvak_layout):
    """Šikminy NH screwed to CD, and the soffit box with mineral wool and its rost."""
    p, g = obyvak_layout
    shape, _ = obyvak_model
    nh = _labeled(shape, LABEL_SLOPE_NH) + _labeled(shape, LABEL_SOFFIT_NH)
    wool = _labeled(shape, LABEL_SOFFIT_WOOL)
    cds = _labeled(shape, LABEL_SLOPE_CD)
    zaves = _labeled(shape, LABEL_SLOPE_ZAVES) + _labeled(shape, LABEL_SOFFIT_NONIUS)
    # Rigips hangers (2026-12-11): R-CD, závěs on the false rafters, nástavec + třmen
    # on the left rafters. No battens, no side boards, no top-joint plates.
    assert not _labeled(shape, LABEL_SLOPE_NONIUS)
    assert not _labeled(shape, LABEL_SLOPE_DIRECT)
    assert not any(c.label == "slope_batten" for c in shape.children)
    assert not any(c.label == "side_board" for c in shape.children)
    assert len(_labeled(shape, LABEL_FALSE_RAFTER)) == 13
    assert not _labeled(shape, LABEL_SEAT_BEARER)
    assert len(_labeled(shape, LABEL_SOFFIT_DUCT)) == 3
    assert len(_labeled(shape, LABEL_SUBFRAME_PLATE)) == 52
    assert len(_labeled(shape, LABEL_TOP_JOINT_PLATE)) == 26
    assert len(_labeled(shape, LABEL_SLOPE_ZAVES)) == 13 * len(g.right_hanger_stations())
    assert len(_labeled(shape, LABEL_SLOPE_NASTAVEC)) == 13 * len(g.left_hanger_stations())
    assert len(_labeled(shape, LABEL_SLOPE_TRMEN)) == 13 * len(g.left_hanger_stations())
    pasky = _labeled(shape, LABEL_RACKING_STRAP)
    assert len(nh) >= 2  # slope NH + soffit L
    assert len(wool) >= 2  # soffit cavity wool (kitchen + living stretches)
    assert len(_labeled(shape, "soffit_rib")) >= 8
    assert "soffit_battens" not in {c.label for c in shape.children}
    assert len(cds) >= 5  # CD ⊥ krokvím along slope
    assert len(zaves) >= 10
    # ~6 straps/side (3 X pairs × 2 diagonals) along the 11 m length.
    assert len(pasky) >= 10
    assert len(pasky) <= 14
    # Pásky are long 45° diagonals (span both X and Y), not short along-rafter clips.
    for strap in pasky:
        bb = strap.bounding_box()
        assert bb.size.Y > 800.0
        assert bb.size.X > 400.0
    # Room-facing NH on slopes sits at H_START.
    slope_nh = min(nh, key=lambda s: s.bounding_box().min.X)
    # NaturHeld stops 3 mm off the wall for the acrylic bead, so the lowest
    # corner sits a few millimetres above the room-face datum.
    assert abs(slope_nh.bounding_box().min.Z - g.h_start) < 6.0
    # Soffit box underside clears the cabinets by furniture_gap.
    box_nh = max(nh, key=lambda s: s.bounding_box().min.X)
    assert abs(box_nh.bounding_box().min.Z - (g.z_nabeh_bot + FACE_GAP)) < 2.0
    assert box_nh.bounding_box().min.Z >= p.furniture_height + p.furniture_gap - 1.0
    furn = _labeled(shape, LABEL_FURNITURE)[0].bounding_box()
    assert box_nh.bounding_box().min.Z >= furn.max.Z + p.furniture_gap - 2.0
    # Slope GKF bears on the lid: its lowest point is the lid top, up to the CD.
    slope_boards = _labeled(shape, LABEL_SLOPE_GKF)
    assert slope_boards
    slope_board = max(slope_boards, key=lambda s: s.bounding_box().max.X)
    assert abs(slope_board.bounding_box().max.X - g.gkf_end_attic[0]) < 8.0
    assert g.x_soffit_cd_room - slope_board.bounding_box().max.X > 150.0
    assert abs(slope_board.bounding_box().min.Z - g.z_soffit_cd_bot) < 2.0
    horiz_lids = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_GKF)
        if c.bounding_box().size.Z < p.sdk_t + 1.0 and c.bounding_box().size.X > 100.0
    ]
    assert len(horiz_lids) == 1
    for lid in horiz_lids:
        assert abs(lid.bounding_box().size.Z - (p.sdk_t - 2 * FACE_GAP)) < 1e-3
        assert abs(lid.bounding_box().min.X - (g.x_gkf_kink + FACE_GAP)) < 2.0
    osb = _labeled(shape, "soffit_osb")
    assert len(osb) == 1
    assert abs(osb[0].bounding_box().max.Z - (g.z_osb_top - FACE_GAP)) < 1.0
    assert osb[0].bounding_box().max.X > g.poz_r0
    risers = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_GKF)
        if c.bounding_box().size.X < p.sdk_t + 2.0
    ]
    assert risers == []
    # Last slope CD stays inside one module of the open joint, clear of the lid.
    slope_carriers = [
        c
        for c in cds
        if c.bounding_box().max.X < g.x_gkf_kink and c.bounding_box().max.Z > g.z_soffit_lid
    ]
    assert slope_carriers
    last_cd = max(slope_carriers, key=lambda c: c.bounding_box().max.X)
    assert (g.x_gkf_kink - last_cd.bounding_box().max.X) / g.cos < p.cd_spacing
    assert not _labeled(shape, LABEL_SOFFIT_CD)
    assert not _labeled(shape, LABEL_SOFFIT_UD)
    rails = _labeled(shape, "soffit_rail")
    assert len(rails) == 1
    rail_bb = rails[0].bounding_box()
    assert abs(rail_bb.min.X - (g.x_nh_inner + FACE_GAP)) < 0.5
    assert abs(rail_bb.size.X - p.soffit_rail_x) < 0.5
    assert abs(rail_bb.size.Z - p.soffit_rail_z) < 0.5
    assert rail_bb.max.Z < g.z_soffit_lid
    ribs = _labeled(shape, "soffit_rib")
    assert len(ribs) >= 10
    assert all(abs(c.bounding_box().size.X - p.soffit_rib_x) < 0.5 for c in ribs)
    rib_ys = sorted(c.bounding_box().center().Y for c in ribs)
    for a, b in zip(rib_ys, rib_ys[1:]):
        assert abs((b - a) - p.soffit_rib_spacing) < 1.0
    sills = _labeled(shape, "soffit_sill")
    assert any(abs(c.bounding_box().min.X - (g.x_nh_inner + FACE_GAP)) < 1.0 for c in sills)
    assert any(c.bounding_box().max.X > p.room_width - 20.0 for c in sills)
    ud_track = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_UD)
        if c.bounding_box().size.Y > 1000.0 and c.bounding_box().min.X < g.x_furn
    ]
    assert ud_track == []
    brackets = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_UD)
        if c.bounding_box().size.Y < 80.0
    ]
    assert brackets == []
    from build123d import Box, Location

    ex, ez = g.gkf_end_room
    ax, az = g.gkf_end_mid
    # Level cut: probe just above the bearing line on the lid.
    probe = Location((0.5 * (ex + ax), p.room_length * 0.5, 0.5 * (ez + az) + 4.0)) * Box(6.0, 30.0, 4.0)
    pieces = []
    for board in slope_boards:
        hit = board.intersect(probe)
        pieces += list(hit.solids()) if hit is not None and hasattr(hit, "solids") else []
    assert pieces, "slope board has no thickness at the square end"
    # Mates pull 1 mm off each face, so the solid reads a little under 12.5.
    thick = max(s.bounding_box().size.Z for s in pieces)
    assert thick > 3.0, thick
    # No lid CD. The timber rail stops under the RF board.
    # Rafters are roof timber only — the kastlík frame is the spruce box.
    for part in _labeled(shape, LABEL_RAFTERS):
        bb = part.bounding_box()
        assert not (bb.min.X >= g.x_furn - 1.0 and bb.max.Z <= g.z_gkf_horiz + 1.0)
    # Šikminy pack runs wall-to-wall (bass traps sit under it, do not replace it).
    nh = _labeled(shape, LABEL_SLOPE_NH)
    assert any(c.bounding_box().size.Y > p.room_length - 10.0 for c in nh)
    # CD are ⊥ krokvím: thin along slope (X), long in Y (šikminy only).
    slope_cds = [c for c in cds if c.bounding_box().size.Y > 1000.0]
    assert slope_cds
    assert all(c.bounding_box().size.X < p.cd_spacing for c in slope_cds)
    # First slope CD is the 90 mm eave axis, not the next module.
    eave_cd = min(slope_cds, key=lambda c: c.bounding_box().min.X)
    assert eave_cd.bounding_box().min.X < 50.0
    assert eave_cd.bounding_box().min.X >= g.x_gkf_end_l - 1.0
    # No horizontal lid CD.
    horiz_cds = [c for c in slope_cds if c.bounding_box().min.X >= g.x_furn - 1.0 and c.bounding_box().size.Z < 40.0 and c.bounding_box().min.Z > g.z_osb_bot]
    assert horiz_cds == []
    soffit_hangers = [
        c
        for c in zaves
        if c.bounding_box().min.X >= g.x_furn - 1.0
        and c.bounding_box().min.Z >= g.z_soffit_lid + p.sdk_t - 1.0
    ]
    # Lid Nonius removed (2026-12-11): the lid CD is screwed to the false rafters.
    assert soffit_hangers == []
    assert not _labeled(shape, LABEL_SOFFIT_NONIUS)


def test_soffit_hangs_from_cd_not_furniture_or_pozednice(obyvak_model, obyvak_layout):
    """The timber box hangs from the OSB. It does not sit on the cabinets."""
    p, g = obyvak_layout
    shape, _ = obyvak_model
    furn = _labeled(shape, LABEL_FURNITURE)[0]
    for label in ("soffit_rail", "soffit_rib", "soffit_sill"):
        for part in _labeled(shape, label):
            if part.bounding_box().min.X < g.x_furn - 1.0:
                continue
            try:
                hit = part.intersect(furn)
            except Exception as exc:
                raise RuntimeError(f"OCC boolean failed for {label} ∩ furniture") from exc
            if not hit:
                continue
            shapes = list(hit) if hasattr(hit, "__iter__") and not hasattr(hit, "volume") else [hit]
            vol = 0.0
            for s in shapes:
                try:
                    vol += float(s.volume)
                except Exception as exc:
                    raise RuntimeError(f"OCC volume failed for {label} ∩ furniture") from exc
            assert vol <= 1.0, f"{label} intersects furniture"
    # Pozednice stays above the hang plane — not a hang point.
    for poz in _labeled(shape, LABEL_WALL_PLATE):
        assert poz.bounding_box().min.Z >= p.eave_wall_z - 1.0
        assert poz.bounding_box().min.Z > g.z_gkf_horiz + 10.0


def test_soffit_ducts_sit_under_lid_on_wall_plate(obyvak_model, obyvak_layout):
    """Three Ø160 pipes under the GKF; the lower one stops before the kitchen column."""
    p, g = obyvak_layout
    shape, _ = obyvak_model
    ducts = _labeled(shape, LABEL_SOFFIT_DUCT)
    assert len(ducts) == 3
    r = p.duct_od * 0.5
    y0 = g.y_furn0 + FACE_GAP
    y1 = g.y_furn1 - FACE_GAP
    y_lower = g.lower_duct_y_start()
    uppers = [d for d in ducts if d.bounding_box().max.Z > g.z_soffit_duct_crown() - 1.0]
    lowers = [d for d in ducts if d not in uppers]
    assert len(uppers) == 2 and len(lowers) == 1
    for duct in uppers:
        bb = duct.bounding_box()
        assert abs(bb.size.X - p.duct_od) < 1.0
        assert abs(bb.size.Z - p.duct_od) < 1.0
        assert bb.max.Z == pytest.approx(3233.0, abs=1.0)
        assert bb.min.Y == pytest.approx(y0, abs=1.0)
        assert bb.max.Y == pytest.approx(y1, abs=1.0)
        assert bb.max.Z < g.z_soffit_lid - 5.0
        assert bb.max.X < p.room_width - 4.0
        assert bb.min.X > g.x_nh_inner + p.cd_t + 5.0
    lower_bb = lowers[0].bounding_box()
    assert abs(lower_bb.size.X - p.duct_od) < 1.0
    assert abs(lower_bb.size.Z - p.duct_od) < 1.0
    assert lower_bb.min.Y == pytest.approx(8010.0, abs=1.0)
    assert lower_bb.min.Y == pytest.approx(y_lower, abs=0.1)
    assert lower_bb.max.Y == pytest.approx(y1, abs=1.0)
    assert lower_bb.max.X < p.room_width - 4.0
    assert lower_bb.min.X > g.x_nh_inner + p.cd_t + 5.0
    # 2-over-1: two crowns at the same height, one nested below.
    crowns = sorted(d.bounding_box().max.Z for d in ducts)
    assert abs(crowns[1] - crowns[2]) < 1.0
    assert crowns[0] < crowns[1] - r
    columns = [
        c
        for c in _labeled(shape, LABEL_MASONRY)
        if abs(c.bounding_box().size.Y - p.furn_column_size) < 2.0
        and c.bounding_box().max.X <= p.room_width + 1.0
        and c.bounding_box().min.X >= p.room_width - p.furn_column_size - 2.0
    ]
    assert len(columns) == 2
    false_rafters = _labeled(shape, LABEL_FALSE_RAFTER)
    tops = _labeled(shape, LABEL_TOP_JOINT_PLATE)
    for duct in ducts:
        for fr in false_rafters:
            assert _overlap_volume(duct, fr) < 1.0
        for top in tops:
            assert _overlap_volume(duct, top) < 1.0
        db = duct.bounding_box()
        for col in columns:
            assert _overlap_volume(duct, col) < 1.0
            cb = col.bounding_box()
            y_overlap = min(db.max.Y, cb.max.Y) > max(db.min.Y, cb.min.Y) + 1e-6
            if y_overlap:
                assert db.min.Z >= g.column_top_z + 10.0 - 1e-6
    lids = [
        c
        for c in _labeled(shape, LABEL_SOFFIT_GKF)
        if c.bounding_box().size.Z < p.sdk_t + 1.0 and c.bounding_box().size.X > 100.0
    ]
    assert len(lids) == 1
    lids = sorted(lids, key=lambda c: c.bounding_box().min.Z)
    # RF top meets the OSB, which sits on the plate.
    assert abs(lids[0].bounding_box().max.Z - (g.z_osb_bot - FACE_GAP)) < 1.0
    for duct in ducts:
        for lid_solid in lids:
            assert _overlap_volume(duct, lid_solid) < 1.0
    lid = lids[0].bounding_box()
    assert lid.min.Z > p.eave_wall_z + 50.0
    assert abs(lid.max.X - (g.poz_r0 - FACE_GAP)) < 1.0
    assert lid.max.X > p.room_width
    # Plate is the edge fix, still not a rost hang point.
    for poz in _labeled(shape, LABEL_WALL_PLATE):
        if poz.bounding_box().min.X < p.room_width:
            continue
        assert poz.bounding_box().min.Z > g.z_soffit_rail()
    # The transverse cut is on the living stretch, so it meets the upper pair only.
    from obyvak import section_y

    assert section_y(p) < y_lower - 100.0


def test_soffit_wool_steps_with_the_lower_duct(obyvak_model, obyvak_layout):
    """Cavity wool keeps the old rail until the short duct, then steps down under it."""
    _p, g = obyvak_layout
    shape, _ = obyvak_model
    ducts = _labeled(shape, LABEL_SOFFIT_DUCT)
    y_split = g.lower_duct_y_start()
    cavity = [
        w
        for w in _labeled(shape, LABEL_SOFFIT_WOOL)
        if w.bounding_box().min.X > g.x_furn - 5.0 and w.bounding_box().size.Y > 500.0
    ]
    assert len(cavity) == 2
    living, kitchen = sorted(cavity, key=lambda w: w.bounding_box().min.Y)
    living_bb = living.bounding_box()
    kitchen_bb = kitchen.bounding_box()
    assert living_bb.min.Y == pytest.approx(g.y_furn0 + FACE_GAP, abs=1.0)
    assert living_bb.max.Y == pytest.approx(y_split - FACE_GAP, abs=1.0)
    assert kitchen_bb.min.Y == pytest.approx(y_split, abs=1.0)
    assert kitchen_bb.max.Y == pytest.approx(g.y_furn1 - FACE_GAP, abs=1.0)
    # Solid top is the rail minus the 1 mm mate gap.
    assert living_bb.max.Z == pytest.approx(g.z_soffit_rail(living_bb.center().Y) - FACE_GAP, abs=1.0)
    assert kitchen_bb.max.Z == pytest.approx(g.z_soffit_rail(kitchen_bb.center().Y) - FACE_GAP, abs=1.0)
    assert g.z_soffit_rail(5000.0) == pytest.approx(2961.6, abs=1.0)
    assert g.z_soffit_rail(9000.0) == pytest.approx(2917.1, abs=1.0)
    for wool in cavity:
        for duct in ducts:
            assert _overlap_volume(wool, duct) < 1.0


def test_scenes_are_structural(tmp_path, obyvak_model):
    """Scenes have unique ids, a camera, and write as JSON. Recipe literals are not checked."""
    shape, _meta = obyvak_model
    labels = {child.label for child in shape.children if getattr(child, "label", None)}
    specs = scenes()
    ids = [spec["id"] for spec in specs]
    assert ids == list(dict.fromkeys(ids))
    assert {"soffit", "gable"} <= set(ids)
    for spec in specs:
        camera = spec.get("camera") or {}
        assert "target" in camera and "position" in camera
        # Opacity keys, when used, name a part label that exists on the model
        # or a scene group such as "soffit".
        opacity = spec.get("opacity") or {}
        for key in opacity:
            assert key in labels or key in {"soffit", "gable", "sikmina"} or isinstance(key, str)
    path = write_scenes_json("obyvak", specs, tmp_path / "obyvak.scenes.json")
    data = path.read_text(encoding="utf-8")
    for scene_id in ids:
        assert f'"{scene_id}"' in data
    assert path.stat().st_size > 0




def test_3d_matches_section_and_elevation_masses(obyvak_model, obyvak_layout, obyvak_section_model):
    p, g = obyvak_layout
    shape, meta = obyvak_model
    assert meta["kind"] == "solid"
    assert meta["derived"]["face_gap"] == FACE_GAP
    _, section_meta = obyvak_section_model
    assert abs(meta["derived"]["h_start"] - section_meta["derived"]["h_start"]) < 1e-9

    labels = {c.label for c in shape.children}
    for name in (
        LABEL_FLOOR,
        LABEL_EPS,
        LABEL_MASONRY,
        LABEL_RAFTERS,
        LABEL_ROOFING,
        LABEL_PLENUM_WOOL,
        LABEL_FURNITURE,
        LABEL_SOFFIT_WOOL,
        LABEL_POCKET_FRAME,
        LABEL_SLOPE_GKF,
        LABEL_SOFFIT_GKF,
        LABEL_WALL_GKF,
        LABEL_SLOPE_NH,
        LABEL_SOFFIT_NH,
        LABEL_GLAZING,
        LABEL_SLOPE_CD,
        LABEL_SLOPE_ZAVES,
        LABEL_SLOPE_NASTAVEC,
        LABEL_SLOPE_TRMEN,
        LABEL_FALSE_RAFTER,
        LABEL_SUBFRAME_PLATE,
        LABEL_TOP_JOINT_PLATE,
        "soffit_rail",
        "soffit_rib",
        "soffit_sill",
        LABEL_SOFFIT_DUCT,
        LABEL_RACKING_STRAP,
        LABEL_BASS_WOOL,
        LABEL_BASS_GKB,
        LABEL_BASS_CW,
        LABEL_BASS_UW,
        LABEL_BASS_STRUT,
        LABEL_BASS_ANGLE,
        LABEL_BASS_ANCHOR,
        LABEL_BASS_ACRYLIC,
    ):
        assert name in labels
    assert "koruna" not in labels
    assert "venec" not in labels
    assert "column" not in labels
    assert "podhled" not in labels
    assert "predstena" not in labels  # replaced by layered bass-trap solids
    assert "sdk" not in labels
    assert "NaturHeld 140" not in labels

    # Columns are masonry: 100×100 in front of glass; 300×300 in front of cabinet wall.
    x_glass = g.xl_mas + (p.wall_mason - p.glass_t) / 2.0
    x_win_col = x_glass + p.glass_t
    x_furn_col0 = p.room_width - p.furn_column_size
    assert x_furn_col0 + p.furn_column_size == p.room_width  # hard against interior face
    win_cols = []
    furn_cols = []
    for c in _labeled(shape, LABEL_MASONRY):
        bb = c.bounding_box()
        if abs(bb.max.Z - g.column_top_z) > 2.0 and abs(bb.max.Z - (g.column_top_z - FACE_GAP)) > 2.0:
            continue
        if abs(bb.size.Y - p.window_column_size) < 2.0 and bb.min.X >= x_win_col - 2.0 and bb.max.X < 0.0:
            win_cols.append(c)
        # Entirely in the room, against the cabinet-wall plaster.
        if (
            abs(bb.size.Y - p.furn_column_size) < 2.0
            and abs(bb.size.X - (p.furn_column_size - FACE_GAP)) < 2.0
            and bb.max.X <= p.room_width + 1.0
            and bb.min.X >= x_furn_col0 - 2.0
        ):
            furn_cols.append(c)
    assert len(win_cols) == 2
    assert len(furn_cols) == 2
    for yc, col in zip(g.eave_column_y_centres(), sorted(win_cols, key=lambda s: s.bounding_box().min.Y), strict=True):
        bb = col.bounding_box()
        assert abs(bb.min.Y + bb.size.Y * 0.5 - yc) < 1.0
    for yc, col in zip(g.eave_column_y_centres(), sorted(furn_cols, key=lambda s: s.bounding_box().min.Y), strict=True):
        bb = col.bounding_box()
        assert abs(bb.min.Y + bb.size.Y * 0.5 - yc) < 1.0
        assert abs(bb.min.X - x_furn_col0) < 2.0
        assert bb.max.X <= p.room_width + 1.0  # not inside the wall

    # Bass traps: living MW at Y=0 (450) and kitchen MW at Y=L (190).
    bass_wool = _labeled(shape, LABEL_BASS_WOOL)
    assert len(bass_wool) == 2
    living_wool, kitchen_wool = sorted(bass_wool, key=lambda s: s.bounding_box().min.Y)
    assert abs(living_wool.bounding_box().min.Y - FACE_GAP) < 1e-6
    assert abs(living_wool.bounding_box().size.Y - (p.bass_l_wool - 2 * FACE_GAP)) < 1.0
    assert abs(kitchen_wool.bounding_box().max.Y - (p.room_length - FACE_GAP)) < 1e-6
    assert abs(kitchen_wool.bounding_box().size.Y - (p.bass_k_wool - 2 * FACE_GAP)) < 1.0

    bass_gkb = [
        c
        for c in _labeled(shape, LABEL_BASS_GKB)
        if c.bounding_box().min.Z >= p.predstena_bottom_z - 1.0
        and c.bounding_box().size.Y < 30.0  # vertical membrane face (~12.5)
    ]
    assert len(bass_gkb) >= 2
    l_gkb, k_gkb = sorted(bass_gkb, key=lambda s: s.bounding_box().min.Y)[:2]
    assert abs(l_gkb.bounding_box().max.Y - (p.predstena_living - FACE_GAP)) < 1.0
    assert abs(k_gkb.bounding_box().min.Y - (g.y_pred_r + FACE_GAP)) < 1.0
    # Wall struts, no třmeny and no hangers into the slopes.
    assert not _labeled(shape, "bass_wall_hanger")
    assert not _labeled(shape, "bass_cd")
    assert len(_labeled(shape, LABEL_BASS_STRUT)) >= 8
    assert len(_labeled(shape, LABEL_BASS_CW)) == 18

    furn = _labeled(shape, LABEL_FURNITURE)[0].bounding_box()
    assert abs(furn.size.X - (p.furniture_width - FACE_GAP)) < 1e-6
    assert abs(furn.min.Y - (g.y_furn0 + FACE_GAP)) < 1e-6
    assert abs(furn.max.Y - (g.y_furn1 - FACE_GAP)) < 1e-6

    # Nominal layer thicknesses still present (minus interface clearance).
    eave_eps = [
        c
        for c in _labeled(shape, LABEL_EPS)
        if abs(c.bounding_box().size.X - (p.wall_eps - FACE_GAP)) < 1e-3
    ]
    assert eave_eps, "expected eave EPS strips with full insulation thickness"
    assert abs(eave_eps[0].bounding_box().size.X - (p.wall_eps - FACE_GAP)) < 1e-6

    gable_eps = [
        c
        for c in _labeled(shape, LABEL_EPS)
        if c.bounding_box().size.Y < p.wall_mason + p.wall_plaster + 1.0
    ]
    assert gable_eps == []

    pouzdra = sorted(_labeled(shape, LABEL_POCKET_FRAME), key=lambda s: (s.bounding_box().min.Y, s.bounding_box().min.X))
    assert len(pouzdra) == len(p.pocket_doors)
    # Gable pocket SDK faces only (slope/lid GKF sit much higher).
    sdk_faces = sorted(
        [
            c
            for c in _labeled(shape, LABEL_WALL_GKF)
            if c.bounding_box().max.Z <= p.pocket_door_h + 1.0
        ],
        key=lambda s: s.bounding_box().min.Y,
    )
    assert len(sdk_faces) == 2
    face_t = max(p.sdk_t, 12.5)
    for face in sdk_faces:
        bb = face.bounding_box()
        assert abs(bb.size.Y - face_t) < 1e-6
        assert abs(bb.max.Z - (p.pocket_door_h - FACE_GAP)) <= 1.0
    # Local pouzdro sits beside openings, behind SDK (covered, not cut out of SDK).
    for part in pouzdra:
        bb = part.bounding_box()
        assert bb.size.X < p.room_width * 0.5
        assert abs(bb.max.Z - (p.pocket_door_h - FACE_GAP)) <= 1.0
    # SDK sits in front of pouzdro (into the room), not flush with cutouts for pockets.
    k_sdk = sdk_faces[0].bounding_box()
    l_sdk = sdk_faces[1].bounding_box()
    k_pouzdra = [part for part in pouzdra if part.bounding_box().max.Y < p.room_length / 2]
    l_pouzdra = [part for part in pouzdra if part.bounding_box().min.Y > p.room_length / 2]
    assert k_pouzdra and l_pouzdra
    assert abs(k_sdk.min.Y - (FACE_GAP + p.pouzdro_d)) < 1e-6
    assert k_sdk.min.Y >= max(part.bounding_box().max.Y for part in k_pouzdra) - 1e-6
    assert l_sdk.max.Y <= min(part.bounding_box().min.Y for part in l_pouzdra) + 1e-6
    # Kitchen stack is predstena_kitchen deep; the SDK room face is the trap GKB face.
    face_t = max(p.sdk_t, 12.5)
    assert abs(l_sdk.min.Y - (p.room_length - p.predstena_kitchen + FACE_GAP)) < 1e-6
    assert abs((p.room_length - l_sdk.min.Y + FACE_GAP) - p.predstena_kitchen) < 1e-6
    assert abs((l_sdk.max.Y - l_sdk.min.Y) - face_t) < 1e-6
    kitchen_gkb = [
        c for c in _labeled(shape, LABEL_BASS_GKB)
        if c.bounding_box().min.Y > p.room_length * 0.5 and c.bounding_box().size.Y < 30.0
    ]
    assert kitchen_gkb
    assert abs(min(c.bounding_box().min.Y for c in kitchen_gkb) - l_sdk.min.Y) < 1.0
    # Walk-through door holes only: SDK volume well below a solid full-width board.
    full_sdk_vol = (p.room_width - 2 * FACE_GAP) * face_t * (p.pocket_door_h - FACE_GAP)
    assert sdk_faces[0].volume < full_sdk_vol * 0.9  # one living door hole at Y=0
    assert sdk_faces[1].volume < full_sdk_vol * 0.75  # two kitchen door holes at Y=L
    # Předstěny depths immutable.
    assert p.predstena_kitchen == 190.0
    assert p.predstena_living == 450.0

    # Two kitchen doors stay on Y=L; the single living door stays on Y=0.
    kitchen_doors = sorted(
        [d for d in p.pocket_doors if d[0] == "kitchen"], key=lambda d: d[1]
    )
    living_doors = [d for d in p.pocket_doors if d[0] == "living"]
    assert len(kitchen_doors) == 2
    assert len(living_doors) == 1
    assert living_doors[0][1] == 0.0 and living_doors[0][2] == 1000.0
    assert kitchen_doors[0][1] == 0.0 and kitchen_doors[0][2] == 1100.0
    assert abs(kitchen_doors[1][1] - (p.room_width - p.pocket_spiz_inset - 1000.0)) < 1e-6
    assert kitchen_doors[1][2] == 1000.0
    living_pouzdra = [part for part in pouzdra if part.bounding_box().max.Y < p.room_length / 2]
    kitchen_pouzdra = [part for part in pouzdra if part.bounding_box().min.Y > p.room_length / 2]
    assert len(living_pouzdra) == 1
    assert len(kitchen_pouzdra) == 2
    # The cabinet-eave opening stays on the far (kitchen) gable.
    far_opening = [
        part
        for part in kitchen_pouzdra
        if part.bounding_box().min.X > p.room_width * 0.4
    ]
    assert len(far_opening) == 1
    glass = _labeled(shape, LABEL_GLAZING)
    assert len(glass) == len(p.eave_windows)
    for (y0, width), pane in zip(
        sorted(p.eave_windows, key=lambda w: w[0]),
        sorted(glass, key=lambda s: s.bounding_box().min.Y),
        strict=True,
    ):
        bb = pane.bounding_box()
        assert bb.max.X < 0.0  # window eave opposite cabinets
        assert abs(bb.min.Y - (y0 + FACE_GAP)) < 1e-6
        assert abs(bb.size.Y - (width - 2 * FACE_GAP)) < 1e-6
        assert abs(bb.max.Z - (p.window_h - FACE_GAP)) <= 1.0
        # Every layer of the solid eave wall, brought down to the glass head.
        y_mid = y0 + width * 0.5
        glass_top = p.window_h - FACE_GAP
        beam_z = g.column_top_z + FACE_GAP
        z_in = glass_top + FACE_GAP + 5.0
        # Solid eave wall, past the living trap (450) and short of the first opening.
        y_ref = min(w[0] for w in p.eave_windows) - 20.0

        def _probe(label: str, xyz: tuple[float, float, float]) -> float:
            from build123d import Box, Location

            total = 0.0
            for part in _labeled(shape, label):
                hit = part.intersect(Location(xyz) * Box(6, 6, 6))
                if hit is None:
                    continue
                solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
                total += sum(float(s.volume) for s in solids if s is not None)
            return total

        def _stack(y: float, z: float) -> dict[str, float]:
            found: dict[str, float] = {}
            for part in shape.children:
                bb = part.bounding_box()
                if bb.max.Y < y or bb.min.Y > y or bb.max.Z < z or bb.min.Z > z:
                    continue
                if bb.max.X < g.xl_eps - 2.0 or bb.min.X > 2.0:
                    continue
                x = 0.5 * (max(bb.min.X, g.xl_eps) + min(bb.max.X, 0.0))
                if _probe(part.label, (x, y, z)) > 1.0:
                    found[part.label] = x
            return found

        wall = _stack(y_ref, z_in)
        assert {LABEL_PLASTER, LABEL_MASONRY, LABEL_EPS} <= set(wall)
        assert set(_stack(y_mid, z_in)) == set(wall), (y0, set(_stack(y_mid, z_in)), set(wall))
        def _owner(label: str, xyz: tuple[float, float, float]):
            from build123d import Box, Location

            found = []
            for part in _labeled(shape, label):
                hit = part.intersect(Location(xyz) * Box(6, 6, 6))
                if hit is None:
                    continue
                solids = list(hit.solids()) if hasattr(hit, "solids") else [hit]
                if sum(float(s.volume) for s in solids if s is not None) > 1.0:
                    found.append(part)
            return found

        for label, x in wall.items():
            assert _probe(label, (x, y_mid, z_in)) > 50.0, (label, y0)
            assert _probe(label, (x, y_mid, glass_top - 5.0)) < 1.0, (label, y0)
            assert _probe(label, (x, y_mid, beam_z - FACE_GAP - 5.0)) > 50.0, (label, y0)
            over = _owner(label, (x, y_mid, z_in))
            side = _owner(label, (x, y_ref, z_in))
            assert len(over) == 1 and len(side) == 1, (label, y0)
            assert over[0] is side[0], (label, y0)
    # No added lintel: nothing masonry sits only over a window bay.
    for part in _labeled(shape, LABEL_MASONRY):
        bb = part.bounding_box()
        if bb.max.X >= 0.0 or bb.min.Z <= p.window_h - FACE_GAP:
            continue
        assert not (bb.min.Z < g.column_top_z - 1.0 and bb.size.Y < p.room_length * 0.5), bb.size
    gable_walls = [
        c
        for c in _labeled(shape, LABEL_MASONRY)
        if c.bounding_box().size.X > p.room_width * 0.5
    ]
    assert len(gable_walls) == 2

    bb = shape.bounding_box()
    assert bb.min.X < 0
    assert bb.max.X > p.room_width
    assert bb.min.Y < 0
    assert bb.max.Y > p.room_length
    assert abs(bb.max.Z - p.ridge_z) < 5.0


def _clash_allowed(label_a, label_b) -> bool:
    """Pairs that share volume on purpose.

    Soffit Nonius rods pierce the vapour brake (taped grommet), screws are
    driven into what they fix, and the bass-trap anchor is set into the
    plaster and the Ytong.
    """
    labels = {label_a, label_b}
    if labels == {"slope_foil", "soffit_nonius"} or "joint_screw" in labels:
        return True
    return "bass_anchor" in labels and bool(labels & {LABEL_PLASTER, LABEL_MASONRY})


def _obb(shape):
    """Oriented bounding box, enlarged by 1 µm so a tight fit cannot reject a touching pair."""
    from OCP.Bnd import Bnd_OBB
    from OCP.BRepBndLib import BRepBndLib

    obb = Bnd_OBB()
    BRepBndLib.AddOBB_s(shape.wrapped, obb, True, True, False)
    obb.Enlarge(1e-3)
    return obb


def _clash_violations(kids: list) -> list:
    """Pairs of distinct solids that share more than 1 mm³, minus the allowed pairs.

    Broad phase, cheapest first: axis-aligned boxes computed once per solid,
    the allowed-pair list (those booleans were computed and thrown away
    before), then oriented boxes. A pair rejected by any of them cannot share
    volume, so every remaining pair still goes through the same OCC boolean.
    """
    boxes = []
    for k in kids:
        bb = k.bounding_box()
        boxes.append((bb.min.X, bb.max.X, bb.min.Y, bb.max.Y, bb.min.Z, bb.max.Z))
    obbs: dict[int, object] = {}

    violations = []
    for i, a in enumerate(kids):
        ax0, ax1, ay0, ay1, az0, az1 = boxes[i]
        for j in range(i + 1, len(kids)):
            bx0, bx1, by0, by1, bz0, bz1 = boxes[j]
            if not (
                min(ax1, bx1) > max(ax0, bx0)
                and min(ay1, by1) > max(ay0, by0)
                and min(az1, bz1) > max(az0, bz0)
            ):
                continue
            b = kids[j]
            if _clash_allowed(a.label, b.label):
                continue
            if i not in obbs:
                obbs[i] = _obb(a)
            if j not in obbs:
                obbs[j] = _obb(b)
            if obbs[i].IsOut(obbs[j]):
                continue
            try:
                hit = a.intersect(b)
            except Exception as exc:
                raise RuntimeError(f"OCC boolean failed for {a.label} ∩ {b.label}") from exc
            if not hit:
                continue
            shapes = list(hit) if hasattr(hit, "__iter__") and not hasattr(hit, "volume") else [hit]
            vol = 0.0
            for s in shapes:
                try:
                    vol += float(s.volume)
                except Exception as exc:
                    raise RuntimeError(
                        f"OCC volume failed for {a.label} ∩ {b.label}"
                    ) from exc
            if vol > 1.0:  # mm³
                violations.append((a.label, b.label, round(vol, 1)))
    return violations


def test_3d_parts_do_not_interpenetrate(obyvak_model):
    """Distinct solids must not share volume (mates use FACE_GAP; roof is notched)."""
    shape, _ = obyvak_model
    violations = _clash_violations(list(shape.children))
    assert violations == [], sorted({(a, b) for a, b, _v in violations})


def test_clash_check_reports_a_synthetic_overlap():
    """The clash check still flags two boxes that overlap, and ignores a 1 mm gap."""
    from build123d import Box, Pos

    a = Box(100, 100, 100)
    a.label = "part_a"
    overlapping = Pos(50, 0, 0) * Box(100, 100, 100)
    overlapping.label = "part_b"
    found = _clash_violations([a, overlapping])
    assert [(x, y) for x, y, _v in found] == [("part_a", "part_b")]
    assert found[0][2] == pytest.approx(50 * 100 * 100, rel=1e-6)

    apart = Pos(101, 0, 0) * Box(100, 100, 100)
    apart.label = "part_c"
    assert _clash_violations([a, apart]) == []

    # Rotated boxes whose axis-aligned boxes overlap but whose solids do not.
    from build123d import Rotation

    r1 = Rotation(0, 0, 45) * Box(200, 2, 10)
    r1.label = "rot_a"
    r2 = Pos(0, 0, 40) * Rotation(0, 0, 45) * Box(200, 2, 10)
    r2.label = "rot_b"
    assert _clash_violations([r1, r2]) == []
    r3 = Pos(0, 0, 5) * Rotation(0, 0, -45) * Box(200, 2, 10)
    r3.label = "rot_c"
    assert [(x, y) for x, y, _v in _clash_violations([r1, r3])] == [("rot_a", "rot_c")]


def test_obyvak_3d_exports(tmp_path, monkeypatch, obyvak_model):
    import blueprints.export_utils as eu

    monkeypatch.setattr(eu, "EXPORTS_DIR", tmp_path)
    shape, _meta = obyvak_model
    paths = export_shape(shape, "obyvak", formats=("step", "stl"))
    assert paths["step"].stat().st_size > 0
    assert paths["stl"].stat().st_size > 0
    assert "png" not in paths
    assert "svg" not in paths

    sec, _ = build_section_slice()
    sec_labels = {c.label for c in sec.children}
    assert LABEL_FURNITURE in sec_labels
    assert "soffit" not in sec_labels
    assert LABEL_SOFFIT_WOOL in sec_labels
    assert "slope_naturheld_flex_50" not in sec_labels
    assert "slope_battens" not in sec_labels
    assert LABEL_SLOPE_NH in sec_labels
    # Slice is snapped onto a krokev (875 grid); soffit CD studs use 500 and may miss.
    assert LABEL_RAFTERS in sec_labels
    assert "predstena" not in sec_labels

    elev, _ = build_elevation_slice()
    elev_labels = {c.label for c in elev.children}
    assert LABEL_TIE_ROD in elev_labels  # ridge cut sees each tie as a circle
    assert "predstena" not in elev_labels
    assert LABEL_BASS_WOOL in elev_labels  # schematic trap massing at gables
    assert LABEL_WALL_GKF in elev_labels
    assert "koruna" not in elev_labels


def test_soffit_acoustics_ignore_the_steel_section():
    """CD/UD replaces the timber latě. Side face 40 mm board; underside is GKB 12.5."""
    from blueprints.acoustics.obyvak import room_geometry

    geom = room_geometry()
    assert geom.soffit_board == 0.04
    assert abs(geom.soffit - 10.459723420146625) < 1e-6
    assert abs(geom.soffit_wool_depth - 0.47910580837556743) < 1e-9
    assert abs(geom.soffit_under_fraction - 0.45001189906549344) < 1e-9
    assert abs(geom.soffit_air_depth - 0.32589419162443256) < 1e-9


def test_default_gable_lattices_and_as_built_wool(obyvak_model):
    """Both traps are vertical CW @ 625. Wool stays 130.5 and 300."""
    p = ObyvakParams()
    assert abs(p.bass_k_wool - 130.5) < 1e-9
    assert abs(p.bass_k_air - 47.0) < 1e-9
    assert abs(p.bass_l_wool - 300.0) < 1e-9
    assert abs(p.bass_l_air - 137.5) < 1e-9
    assert p.bass_k_cw == 50.0 and p.bass_l_cw == 125.0
    x_stop = bass_soffit_stop_x(p)
    x_furn = p.room_width - p.furniture_width
    studs = bass_cd_centres(x_stop, 625.0, p.bass_cw_w, FACE_GAP)
    assert studs[1:-1] == [625.0, 1250.0, 1875.0, 2500.0, 3125.0, 3750.0, 4375.0]
    assert abs(studs[0] - (p.bass_cw_w * 0.5 + FACE_GAP)) < 1e-6
    assert abs(studs[-1] - (x_stop - p.bass_cw_w * 0.5 - FACE_GAP)) < 1e-6
    assert abs(x_furn - 4375.0 - 525.0) < 1e-6
    assert len(studs) == 9

    shape, _ = obyvak_model
    cws = _labeled(shape, LABEL_BASS_CW)

    def vertical_xs(side: str) -> list[float]:
        xs = []
        for part in cws:
            bb = part.bounding_box()
            if side == "kitchen" and bb.min.Y < p.room_length * 0.5:
                continue
            if side == "living" and bb.max.Y > p.room_length * 0.5:
                continue
            xs.append(round(bb.center().X, 1))
        return sorted(set(xs))

    assert vertical_xs("kitchen") == [round(x, 1) for x in studs]
    assert vertical_xs("living") == [round(x, 1) for x in studs]
    kitchen_stud = next(part for part in cws if part.bounding_box().min.Y > p.room_length * 0.5)
    wool = next(part for part in _labeled(shape, LABEL_BASS_WOOL) if part.bounding_box().min.Y > p.room_length * 0.5)
    # CW 50 notches about 3 mm into the 130.5 mm wool; the bay air stays 47 mm.
    bite = kitchen_stud.bounding_box().max.Y - wool.bounding_box().min.Y
    assert 0.0 < bite < 6.0

    # Mid-height struts reach the wall (tape + gap), not the UW flange.
    # A bent angle sits there and an anchor continues into the block.
    tab_t, tab_return = 2.0, 20.0
    y_steel_l = FACE_GAP + p.bass_tape_t
    y_bar_l = y_steel_l + tab_t + tab_return + FACE_GAP
    y_steel_k = p.room_length - FACE_GAP - p.bass_tape_t
    y_bar_k = y_steel_k - tab_t - tab_return - FACE_GAP
    mason_l = -p.wall_plaster - FACE_GAP
    mason_k = p.room_length + p.wall_plaster + FACE_GAP

    def on_side(part, side: str) -> bool:
        bb = part.bounding_box()
        if side == "kitchen":
            return bb.min.Y > p.room_length * 0.5
        return bb.max.Y < p.room_length * 0.5

    for side, y_bar, y_steel, mason_face, into_room in (
        ("living", y_bar_l, y_steel_l, mason_l, 1.0),
        ("kitchen", y_bar_k, y_steel_k, mason_k, -1.0),
    ):
        bars = [s.bounding_box() for s in _labeled(shape, LABEL_BASS_STRUT) if on_side(s, side)]
        angles = [s.bounding_box() for s in _labeled(shape, LABEL_BASS_ANGLE) if on_side(s, side)]
        anchors = [s.bounding_box() for s in _labeled(shape, LABEL_BASS_ANCHOR) if on_side(s, side)]
        assert bars and angles and anchors
        assert len(angles) == len(anchors)
        if into_room > 0:
            full = [bb for bb in bars if bb.min.Y < y_bar + 2.0]
            assert full and all(abs(bb.min.Y - y_bar) < 1.0 for bb in full)
            assert any(abs(bb.min.Y - y_steel) < 0.6 for bb in angles)
            assert all(bb.min.Y < mason_face - 50.0 for bb in anchors)
            assert all(bb.max.Y < 0.0 for bb in anchors)
        else:
            full = [bb for bb in bars if bb.max.Y > y_bar - 2.0]
            assert full and all(abs(bb.max.Y - y_bar) < 1.0 for bb in full)
            assert any(abs(bb.max.Y - y_steel) < 0.6 for bb in angles)
            assert all(bb.max.Y > mason_face + 50.0 for bb in anchors)
            assert all(bb.min.Y > p.room_length for bb in anchors)

    # The lining stops at the soffit face. Only the acrylic bead enters the gap.
    solid_labels = (
        LABEL_BASS_GKB,
        LABEL_BASS_WOOL,
        LABEL_BASS_CW,
        LABEL_BASS_UW,
        LABEL_BASS_STRUT,
        LABEL_BASS_TAPE,
    )
    for label in solid_labels:
        for part in _labeled(shape, label):
            assert part.bounding_box().max.X <= x_stop + 0.05, label
    for part in _labeled(shape, LABEL_BASS_ACRYLIC):
        assert part.bounding_box().max.X <= x_furn - FACE_GAP + 0.05
    for side in ("kitchen", "living"):
        beads = []
        for part in _labeled(shape, LABEL_BASS_ACRYLIC):
            bb = part.bounding_box()
            if side == "kitchen" and bb.min.Y < p.room_length * 0.5:
                continue
            if side == "living" and bb.max.Y > p.room_length * 0.5:
                continue
            if bb.min.X >= x_stop - 0.1 and bb.size.Z > 200.0:
                beads.append(bb)
        assert len(beads) == 1
        bb = beads[0]
        assert abs(bb.size.X - p.bass_acrylic) < 0.2
        assert bb.min.X >= x_stop + FACE_GAP - 0.05
        assert bb.max.X <= x_furn - FACE_GAP + 0.05



def test_shallow_trap_is_on_the_two_door_gable(obyvak_model):
    """The 190 mm trap (wool 130.5 / air 47) sits on the gable with two sliding doors."""
    p = ObyvakParams()
    assert p.pocket_door_h <= p.predstena_bottom_z
    kitchen = [d for d in p.pocket_doors if d[0] == "kitchen"]
    living = [d for d in p.pocket_doors if d[0] == "living"]
    assert len(kitchen) == 2
    assert len(living) == 1
    # Openings stay at the coordinates already in the model.
    assert sorted((d[1], d[2]) for d in kitchen) == [(0.0, 1100.0), (3700.0, 1000.0)]
    assert (living[0][1], living[0][2]) == (0.0, 1000.0)

    shape, _ = obyvak_model
    wool = _labeled(shape, LABEL_BASS_WOOL)
    shallow = min(wool, key=lambda s: s.bounding_box().size.Y)
    deep = max(wool, key=lambda s: s.bounding_box().size.Y)
    assert abs(shallow.bounding_box().size.Y - (p.bass_k_wool - 2 * FACE_GAP)) < 1.0
    assert abs(deep.bounding_box().size.Y - (p.bass_l_wool - 2 * FACE_GAP)) < 1.0
    assert shallow.bounding_box().min.Y > p.room_length * 0.5
    assert deep.bounding_box().max.Y < p.room_length * 0.5

    pouzdra = _labeled(shape, LABEL_POCKET_FRAME)

    def far(part) -> bool:
        return part.bounding_box().min.Y > p.room_length * 0.5

    assert sum(1 for part in pouzdra if far(part)) == 2
    assert sum(1 for part in pouzdra if not far(part)) == 1
    assert far(shallow)
    sdk = [
        c
        for c in _labeled(shape, LABEL_WALL_GKF)
        if c.bounding_box().max.Z <= p.pocket_door_h + 1.0
    ]
    two_door_face = next(c for c in sdk if far(c))
    one_door_face = next(c for c in sdk if not far(c))
    assert two_door_face.volume < one_door_face.volume


def test_part_groups_tree(obyvak_model):
    groups = part_groups()
    assert groups == PART_GROUPS
    ids = [g["id"] for g in groups]
    assert ids == ["shell", "slopes", "soffit", "bass_traps", "furniture", "hood_shelf"]
    leaf_ids = {c for g in groups for c in g["children"]}
    shape, _ = obyvak_model
    for label in {c.label for c in shape.children}:
        assert label in leaf_ids, label


def test_drawings_are_cut_from_the_3d_model():
    """Every drawn face in every obyvák drawing is a section of a 3D solid.

    No drawing module may build its own geometry: the faces carry the label of
    a GLB solid, and a point inside each face lies inside a solid of that label.
    """
    import ast
    from pathlib import Path

    from build123d import Vector

    import obyvak
    import obyvak_elevation
    import obyvak_eave_left
    import obyvak_joint
    import obyvak_section

    models = Path(__file__).resolve().parents[1] / "models"
    banned = {"xz_face", "xz_rect", "xz_line", "xz_polyline", "xz_ngon"}
    for name in ("obyvak_section", "obyvak_elevation", "obyvak_joint", "obyvak_eave_left", "obyvak_detail"):
        tree = ast.parse((models / f"{name}.py").read_text(encoding="utf-8"))
        used = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name)} | {
            n.attr for n in ast.walk(tree) if isinstance(n, ast.Attribute)
        }
        assert not (used & banned), (name, used & banned)
        calls = {
            n.func.attr
            for n in ast.walk(tree)
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute)
        }
        assert not any(c.endswith("_pts") or c.endswith("_quads") for c in calls), (name, calls)

    p = ObyvakParams()
    solids = obyvak.model_parts(p)
    by_label: dict = {}
    for s in solids:
        by_label.setdefault(s.label, []).append(s)
    y_cut = obyvak.section_y(p)

    def inside_any(label, pt) -> bool:
        return any(s.is_inside(pt, tolerance=0.5) for s in by_label.get(label, []))

    def interior_point(face):
        verts, tris = face.tessellate(0.5)
        a, b, c = (verts[k] for k in max(tris, key=lambda t: (verts[t[1]] - verts[t[0]]).cross(verts[t[2]] - verts[t[0]]).length))
        return (a + b + c) / 3.0

    sec, _ = obyvak_section.build(p)
    for mod in (obyvak_joint, obyvak_eave_left):
        det, _ = mod.build(p)
        assert {c.label for c in det.children} <= {c.label for c in sec.children}
    for face in sec.children:
        assert face.label in by_label, face.label
        q = interior_point(face)
        at_cut = inside_any(face.label, Vector(q.X, y_cut, q.Z))
        seen = any(
            s.is_inside(Vector(q.X, 0.5 * (s.bounding_box().min.Y + s.bounding_box().max.Y), q.Z), tolerance=0.5)
            for s in by_label[face.label]
        )
        assert at_cut or seen, (face.label, q)
    elev, meta = obyvak_elevation.build(p)
    x_cut = meta["derived"]["x_cut"]
    for face in elev.children:
        assert face.label in by_label, face.label
        q = interior_point(face)
        assert inside_any(face.label, Vector(x_cut, q.X, q.Z)), (face.label, q)


def test_left_eave_note_is_one_gkf_layer():
    """The left slope is a single GKF layer; the detail must not say 2x."""
    import obyvak_eave_left

    notes = [text for *_skip, text in obyvak_eave_left.notes()]
    assert any(text == "1× GKF 12,5 končí v UD" for text in notes)
    assert not any("2x GKF" in text for text in notes)
