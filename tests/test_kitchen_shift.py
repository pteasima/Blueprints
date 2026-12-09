"""190 mm kitchen pre-wall, the +0.190 shift, and the north tall run.

Petr t1108u (the pre-wall), t1109u (fridge clearances, T4 the remainder),
t1110u (DISPENSA, table centred, lights left alone).
"""
from pathlib import Path
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from ground_floor import load_furnishings  # noqa: E402
from ground_floor.prewall import cassette_depth_m, pocket_leaf_offset_m, prewall_element  # noqa: E402
from obyvak_geom import ObyvakParams  # noqa: E402
import kitchen_cabinet as kc  # noqa: E402


def _by_id(doc):
    out = {}
    for key in ("furniture", "systemFurniture", "electricAppliances", "sanitaryTerminals"):
        for element in doc.get(key) or []:
            out[element["id"]] = element
    return out


def _pset(element, name):
    for pset in element.get("PropertySets") or []:
        if pset.get("Name") == name:
            return pset.get("Properties") or {}
    return {}


@pytest.fixture(scope="module")
def furn():
    return load_furnishings()


def test_prewall_matches_obyvak_parameter(furn):
    pw = prewall_element(furn)
    assert pw is not None and pw["id"] == "PW-KITCHEN"
    assert pw["Width"] == pytest.approx(0.19)
    assert pw["Origin"] == pytest.approx([18.80, 10.25])
    assert pw["Height"] == pytest.approx(2.45)
    assert pw["Depth"] == pytest.approx(5.35)
    assert ObyvakParams().predstena_kitchen == pytest.approx(190.0)
    assert pw["Width"] == pytest.approx(ObyvakParams().predstena_kitchen / 1000.0)


def test_west_run_island_and_aisle(furn):
    ids = _by_id(furn)
    pw_east = ids["PW-KITCHEN"]["Origin"][0] + ids["PW-KITCHEN"]["Width"]
    assert pw_east == pytest.approx(18.99)
    front = ids["SF-C850"]["Origin"][0]
    assert front == pytest.approx(pw_east + 0.6)
    for bay in ("SF-B800", "SF-A600", "SF-A250"):
        assert ids[bay]["Origin"][0] == pytest.approx(front)
    for upper in ("SF-CH850", "SF-BH800", "SF-AH850"):
        assert ids[upper]["Origin"][0] == pytest.approx(front - 0.25)
    island = ids["SF-I500a"]["Origin"][0]
    assert island == pytest.approx(front + 1.1)
    for bay in ("SF-I600a", "SF-I500b", "SF-I600b", "SF-I300"):
        assert ids[bay]["Origin"][0] == pytest.approx(island)
    # Hood chain: island west face is 1890 from the masonry, not the pre-wall.
    assert island - 18.80 == pytest.approx(1.890)
    assert ids["SF-E700"]["Origin"][0] == pytest.approx(island + 0.63 + 0.53)
    assert ids["SN-RS15"]["Origin"][0] == pytest.approx(front - 0.041)
    assert ids["EA-SBD6ECX"]["Origin"][0] == pytest.approx(front - 0.07)
    assert ids["SN-RS1840"]["Origin"][0] == pytest.approx(island + 0.095)


def test_north_run_centres_the_fridge_and_closes_on_the_pier(furn):
    ids = _by_id(furn)
    gaps = _pset(ids["EA-WQ9I"], "Pset_ApplianceClearance")
    assert gaps["SideGap"] == pytest.approx(0.0125)
    assert gaps["RearGap"] == pytest.approx(0.050)
    t1, fridge, t2, t3, t4 = (ids[i] for i in ("SF-T1", "EA-WQ9I", "SF-T2", "SF-T3", "SF-T4"))
    tf = ids["SF-TF"]
    assert t1["Width"] == pytest.approx(0.6835)
    assert t2["Width"] == pytest.approx(0.6)
    assert t3["Width"] == pytest.approx(0.6)
    assert t4["Width"] == pytest.approx(0.3435)
    assert t4["Width"] >= 0.300
    side = gaps["SideGap"]
    assert fridge["Origin"][0] == pytest.approx(t1["Origin"][0] + t1["Width"] + side)
    assert t2["Origin"][0] == pytest.approx(fridge["Origin"][0] + fridge["Width"] + side)
    assert t3["Origin"][0] == pytest.approx(t2["Origin"][0] + t2["Width"])
    assert t4["Origin"][0] == pytest.approx(t3["Origin"][0] + t3["Width"])
    assert t4["Origin"][0] + t4["Width"] == pytest.approx(ids["SF-F052"]["Origin"][0])
    assert t4["Origin"][0] + t4["Width"] == pytest.approx(22.15)
    total = t1["Width"] + side + fridge["Width"] + side + t2["Width"] + t3["Width"] + t4["Width"]
    assert total == pytest.approx(3.160)
    # Fridge centred on the aisle. Rear 50 mm off the north wall.
    aisle_centre = (ids["SF-C850"]["Origin"][0] + ids["SF-I500a"]["Origin"][0]) / 2.0
    assert fridge["Origin"][0] + fridge["Width"] / 2.0 == pytest.approx(aisle_centre)
    assert aisle_centre == pytest.approx(20.14)
    assert fridge["Origin"][1] == pytest.approx(14.834)
    assert fridge["Origin"][1] + fridge["Depth"] == pytest.approx(15.60 - gaps["RearGap"])
    # Cabinet over the fridge hides both gaps.
    assert tf["Origin"][0] == pytest.approx(t1["Origin"][0] + t1["Width"])
    assert tf["Origin"][0] + tf["Width"] == pytest.approx(t2["Origin"][0])
    assert tf["Width"] == pytest.approx(0.933)
    assert tf["Name"] == "Nad lednicí 933"


def test_table_is_centred_between_island_and_sofa(furn):
    ids = _by_id(furn)
    table = ids["FN-GATTA"]
    island_east = ids["SF-E700"]["Origin"][0]
    sofa_west = ids["FN-BW1"]["Origin"][0]
    centre = table["Origin"][0] + table["Width"] / 2.0
    assert centre == pytest.approx((island_east + sofa_west) / 2.0)
    table_gap = table["Origin"][0] - island_east
    sofa_gap = sofa_west - (table["Origin"][0] + table["Width"])
    assert table_gap == pytest.approx(sofa_gap)
    assert table_gap == pytest.approx(1.285)
    # Chairs move with the table. West backs and east backs are 540 off the top.
    assert ids["FN-CHW1"]["Origin"][0] == pytest.approx(table["Origin"][0] - ids["FN-CHW1"]["Width"])
    assert ids["FN-CHE1"]["Origin"][0] == pytest.approx(table["Origin"][0] + table["Width"])
    child = ids["FN-CHN"]
    assert child["Origin"][0] + child["Width"] / 2.0 == pytest.approx(centre)
    # Chair-back clearance is the table gap minus the 540 chair depth, both sides.
    west_back = ids["FN-CHW1"]["Origin"][0]
    east_back = ids["FN-CHE1"]["Origin"][0] + ids["FN-CHE1"]["Width"]
    assert west_back - island_east == pytest.approx(0.745)
    assert sofa_west - east_back == pytest.approx(0.745)


def test_pocket_leaf_offset_is_derived():
    # W-050 axis x 18.675, running north. Cassette centre 18.80 + 0.06.
    offset = pocket_leaf_offset_m(18.675, 10.25, 18.675, 15.825, 18.80, cassette_depth_m())
    assert cassette_depth_m() == pytest.approx(0.12)
    assert offset == pytest.approx(-0.185)


def test_dispensa_upper_band_and_oven_niche():
    runs = {run.id: run for run in kc.runs(load_furnishings())}
    tall = runs["KR-TALL"]
    disp = tall.part("SF-T4-DISP1")
    assert disp.role == "PullOut" and disp.props["System"] == "Kesseböhmer DISPENSA"
    assert disp.props["OpenSides"] is True
    assert disp.props["Shelves"] == 5
    assert disp.props["TrayWidth"] == pytest.approx(0.252)
    assert disp.props["TrayDepth"] == pytest.approx(0.464)
    assert disp.props["Extension"] == pytest.approx(0.470)
    assert disp.props["RunnerHeight"] == pytest.approx(0.035)
    # The front is a decor leaf, not a slab the full interior depth.
    assert disp.boxes[0][3] - disp.boxes[0][2] == pytest.approx(18.0)
    inside = disp.props["InsideHeight"]
    assert 1.600 <= inside <= 2.000
    # Front is the carcass minus the 3 mm gaps (340.5 on a 343.5 bay).
    assert disp.boxes[0][1] - disp.boxes[0][0] == pytest.approx(340.5)
    # Lower drawer band is unchanged.
    drawer = tall.part("SF-T4-D1")
    assert drawer.props["InnerDrawers"] == "M"
    assert drawer.drawer.front[4] == pytest.approx(101.5)
    assert "tandem_side" not in (tall.bay("SF-T4").element and "")
    layout = next(
        pset["Properties"]["Layout"]
        for pset in tall.bay("SF-T4").element["PropertySets"]
        if pset["Name"] == "Pset_Fronts"
    )
    assert "tandem_side" not in layout and "dispensa" in layout
    # T3 niches stay 564 mm, inside both makers' 560–568.
    for zone in runs["KR-TALL"].bay("SF-T3").zones:
        if zone.niche is None:
            continue
        clear = zone.niche[1] - zone.niche[0]
        assert clear == pytest.approx(564.0)
        assert 560.0 <= clear <= 568.0
    # Pulled-out front to the island's north end stays at least 500 mm.
    frame = tall.frame
    front = disp.drawer.front
    c_face = min(front[2], front[3]) if disp.drawer.out < 0 else max(front[2], front[3])
    c_open = c_face + disp.drawer.out * disp.drawer.extension
    open_y = frame.world((front[0] + front[1]) / 2.0, c_open, front[4])[1]
    isl = runs["KR-ISL"]
    a0, a1, c0, c1, _z0, _z1 = isl.worktop
    island_north = max(isl.frame.world(a, c, 0.0)[1] for a in (a0, a1) for c in (c0, c1))
    assert (island_north - open_y) / 1000.0 >= 0.500 or (open_y - island_north) / 1000.0 >= 0.500


def test_ground_floor_hood_shelf_follows_the_island(furn):
    from obyvak.hood_shelf import plan_clearances
    from obyvak_geom import ObyvakLayout

    ids = _by_id(furn)
    shelf = ids["SF-HOOD-SHELF"]
    island = ids["SF-I500a"]["Origin"][0]
    assert shelf["Origin"][0] == pytest.approx(island + 0.25)
    assert shelf["Origin"][0] == pytest.approx(20.94)
    assert shelf["Width"] == pytest.approx(0.4)
    assert shelf["Elevation"] == pytest.approx(1.85)
    # 2140 from the masonry, and the 700 mm counter is a documented what-if.
    p = ObyvakParams()
    g = ObyvakLayout(p)
    now = plan_clearances(p, g, 2140.0)
    wider = plan_clearances(p, g, 2240.0)
    assert now["box_rod"] == pytest.approx(157.0)
    assert now["casing_rod"] == pytest.approx(207.0)
    assert now["casing_rafter"] == pytest.approx(-9.0)
    assert wider["box_rod"] == pytest.approx(57.0)
    assert wider["casing_rod"] == pytest.approx(107.0)


def test_dispensa_rejects_tandem_and_racks():
    from kitchen_cabinet.fronts import _FrontsMixin

    class _B:
        id = "X"

    zone = type("Z", (), {"opts": {"tandem_side": "500/1100", "shelves": "5"}})()
    with pytest.raises(ValueError, match="cannot combine"):
        _FrontsMixin._dispensa(None, _B(), {}, zone, None, 0, 100, 0, {})


def test_prewall_solids_and_pocket_leaves(ground_floor_model):
    shape, meta = ground_floor_model
    stacks = [c for c in shape.children if c.label == "kitchen_prewall_pouzdra"]
    traps = [c for c in shape.children if c.label == "kitchen_prewall_bass"]
    assert len(stacks) == 2 and len(traps) == 1
    for part in stacks + traps:
        bb = part.bounding_box()
        assert bb.min.X == pytest.approx(18800.0, abs=1.0)
        assert bb.max.X == pytest.approx(18800.0 + 190.0, abs=1.0)
    for part in stacks:
        bb = part.bounding_box()
        assert bb.min.Z == pytest.approx(0.0, abs=1.0)
        assert bb.max.Z == pytest.approx(2450.0, abs=1.0)
    trap = traps[0].bounding_box()
    assert trap.min.Z == pytest.approx(2450.0, abs=1.0)
    assert trap.max.Z > 2450.0
    # Voids: no stack solid covers the middle of OP24 or OP25.
    def covers(y):
        return any(p.bounding_box().min.Y < y < p.bounding_box().max.Y for p in stacks)
    assert not covers(10250 + 550)  # OP24, y 10.25–11.35
    assert not covers(13850 + 550)  # OP25, y 13.85–14.95
    assert covers(11350 + 100)  # pier between the doors
    leaves = [c for c in shape.children if getattr(c, "element_id", None) in ("D-OP24", "D-OP25")]
    assert len(leaves) == 2
    for leaf in leaves:
        bb = leaf.bounding_box()
        assert 18800.0 - 1.0 <= bb.min.X and bb.max.X <= 18800.0 + 190.0 + 1.0
        assert bb.min.X >= 18800.0 + 40.0  # inside the 120 cassette, not on the masonry
    motions = {m["id"]: m for m in meta["door_motions"]}
    assert motions["D-OP24"]["kind"] == "sliding"
    assert motions["D-OP25"]["kind"] == "sliding"
    # glTF Z is −CAD Y, the wall axis. The slide stays along the wall.
    for door_id in ("D-OP24", "D-OP25"):
        slide = motions[door_id]["panels"][0]["slide"]
        assert slide[0] == pytest.approx(0.0)
        assert slide[1] == pytest.approx(0.0)
        assert slide[2] != 0.0
