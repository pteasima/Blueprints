"""Write inputs/ground_floor/pracovna-1.15.yaml: the west-wall Blum REVEGO
wardrobe and the soffit of room 1.15 (Pracovna).

Petr, 2026-11-29 (t1024u/t1025u): option B, REVEGO uno + duo in the north
and duo + duo in the south, seven equal fronts, front top 2450 in line with
the windows, a drywall soffit from about 2470 to the ceiling, 740 deep.
Facts, Blum quotes and the arithmetic: docs/design/pracovna.md.

The room faces and the window jamb are read from ground-floor.yaml, the Blum
rules are checked here, and the YAML is rewritten. Edit the parameters below
(or the walls) and rerun:

    python scripts/pracovna_revego_layout.py
"""
from __future__ import annotations

from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
WALLS = ROOT / "inputs" / "ground_floor" / "ground-floor.yaml"
OUT = ROOT / "inputs" / "ground_floor" / "pracovna-1.15.yaml"

# --- Blum REVEGO planning (me28767817, EP-564/4 01.24), mm ---------------
POB_DUO = 150.0        # pocket width, duo (p. 12)
POB_UNO = 100.0        # pocket width, uno (p. 24)
POTV = 100.0           # pocket depth loss, >= 100 (p. 19)
PORW = 3.0             # pocket back, >= 3 (p. 15, p. 19)
FS = 2.0               # front gap to the pocket (p. 19, ET = POT + FS + FD)
FD = 18.0              # front thickness, 18-26 (guess: 18 board)
POSD = 19.0            # pocket side thickness, 15-19 (guess: 19)
ZBD = 19.0             # fixed shelf thickness, >= 15 (guess: 19)
LA = 100.0             # track cut-out (p. 22)
LBH = 83.0             # track cover panel height (p. 22)
LBD = 19.0             # track cover panel thickness, 15-19 (guess: 19)
PORS = 35.0            # pocket back cut: cover panel / shelf front behind the front (p. 22)
FU_MIN = 7.0
FB_DUO = (442.0, 748.0)
FB_UNO = (442.0, 898.0)
EB_DUO_DUO = (1800.0, 3000.0)
EB_UNO_DUO = (1350.0, 2400.0)
POVH_TOP = 10.0        # pocket connector top, gap Fo 0-6 (p. 17)
POVH_BOTTOM = 3.0      # pocket connector bottom, no plinth, gap Fu 7-13 (p. 17)
FO = 3.0               # top gap, 0-6 (guess: mid)
FU_GAP = 7.0           # bottom gap, >= 7: front 10 above the floor, Blum's minimum (p. 20)

# --- Petr / site -----------------------------------------------------------
ET = 740.0             # unit depth: west wall to the window's west edge on site (t1025u)
FRONT_TOP = 2450.0     # front top, in line with the windows (Petr, t1025u)
SOFFIT_UNDER = 2470.0  # guess: "from about 2470" (Petr, t1025u); house soffit line
CEILING = 3000.0       # 1.15 clear height (ground-floor.yaml header)
GKB = 12.5             # soffit boards, guess: one 12.5 GKB layer, frame not drawn
FSL_WALL = 2.0         # end gap at the north and south walls, 1-4
FSM = 3.0              # gap between fronts, 2-8; the system joint is 1.5 + 1.5


def faces() -> dict:
    doc = yaml.safe_load(WALLS.read_text())
    walls = {w["id"]: w for w in doc["walls"]}
    ops = {o["id"]: o for o in doc["openings"]}

    def axis(wid):
        w = walls[wid]
        return w["Axis"]["Start"], w["Axis"]["End"], float(w["Thickness"])

    (wx, _), _, wt = axis("W-044")
    (sx0, sy), _, st = axis("W-002")
    (_, ny), _, nt = axis("W-013")
    op = ops["OP21"]
    return {
        "west": (wx + wt / 2) * 1000,
        "south": (sy + st / 2) * 1000,
        "north": (ny - nt / 2) * 1000,
        "window_west": (sx0 + float(op["AlongAxis"])) * 1000,
        "window_head": (float(op.get("SillHeight") or 0) + float(op["Height"])) * 1000,
    }


def layout() -> dict:
    f = faces()
    x0, y0, y1 = f["west"], f["south"], f["north"]
    length = y1 - y0
    # South to north: wall | 2 | F 3 F 3 F 3 F | 1.5+1.5 | F 3 F 3 F | 2 | wall
    gaps = [FSL_WALL, FSM, FSM, FSM, 1.5 + 1.5, FSM, FSM, FSL_WALL]
    fb = (length - sum(gaps)) / 7.0
    fronts, y = [], y0
    for i in range(7):
        y += gaps[i]
        fronts.append((y, y + fb))
        y += fb
    assert abs(y + gaps[-1] - y1) < 1e-6
    eb_dd = FSL_WALL + 4 * fb + 3 * FSM + 1.5       # Blum: FB = (EB - Fsl - 3 Fsm - Fsr) / 4
    eb_ud = length - eb_dd
    lwa2_dd = (eb_dd - 2 * POB_DUO) / 2.0           # EB = 2 LWA2 + 2 POB
    lwa2_ud = 2 * fb + 1.5 + FSM + 1.5 - POB_DUO     # FB = (LWA2 + POB2 - Fsl - Fsm - Fsr) / 2
    lwa1_ud = fb + 1.5 + FSL_WALL - POB_UNO          # FB = LWA1 + POB1 - Fsl - Fsr
    assert abs(eb_ud - (lwa1_ud + lwa2_ud + POB_UNO + POB_DUO)) < 1e-6
    pot = ET - FS - FD                              # ET = POT + FS + FD
    nl = pot - POTV - PORW                          # NL = POT - POTV - PORW
    fu = fb - nl + 15.0                             # FU = FB - NL + 15
    fh = FRONT_TOP - (POVH_BOTTOM + FU_GAP)         # front bottom 10 above the floor
    poh = fh + FO + FU_GAP                          # POH = FH + Fo + Fu
    z_pocket = POVH_BOTTOM
    z_pocket_top = z_pocket + poh
    eh = POVH_BOTTOM + poh + POVH_TOP               # EH <= POH + POVH top and bottom
    lv = LA + ZBD
    checks = {
        "FB duo range": FB_DUO[0] <= fb <= FB_DUO[1],
        "FB uno range": FB_UNO[0] <= fb <= FB_UNO[1],
        "EB duo+duo range": EB_DUO_DUO[0] <= eb_dd <= EB_DUO_DUO[1],
        "EB uno+duo range": EB_UNO_DUO[0] <= eb_ud <= EB_UNO_DUO[1],
        "LWA duo <= 1350": lwa2_dd <= 1350 and lwa2_ud <= 1350,
        "LWA uno <= 800": lwa1_ud <= 800,
        "NL <= FB + 8": nl <= fb + 8,
        "NL >= 450 (smallest set, POT from 553)": nl >= 450,
        "FU >= 7": fu >= FU_MIN,
        "ET >= 574": ET >= 574,
        "FH 1800-2980": 1800 <= fh <= 2980,
        "POH 1807-2999": 1807 <= poh <= 2999,
        "Fo 0-6": 0 <= FO <= 6,
        "Fu 7-13": 7 <= FU_GAP <= 13,
        "EH under the soffit": eh <= SOFFIT_UNDER,
        "ET is the window jamb": abs((f["window_west"] - x0) - ET) < 0.01,
    }
    bad = [k for k, ok in checks.items() if not ok]
    if bad:
        raise SystemExit("REVEGO rules broken: " + ", ".join(bad))
    return {
        "faces": f, "length": length, "fb": fb, "fronts": fronts, "eb_dd": eb_dd, "eb_ud": eb_ud,
        "lwa2_dd": lwa2_dd, "lwa2_ud": lwa2_ud, "lwa1_ud": lwa1_ud, "pot": pot, "nl": nl, "fu": fu,
        "fh": fh, "poh": poh, "z_pocket": z_pocket, "z_pocket_top": z_pocket_top, "eh": eh, "lv": lv,
    }


def m(v: float) -> float:
    return round(v / 1000.0, 6)


def box(eid, name, desc, x0, x1, y0, y1, z0, z1, otype, key="systemFurniture", extra=None):
    e = {
        "id": eid, "Name": name, "Description": desc,
        "PredefinedType": "USERDEFINED", "ObjectType": otype,
        "ContainedInStructure": "SP-1.15",
        "Origin": [m(x0), m(y0)], "Elevation": m(z0),
        "Width": m(x1 - x0), "Depth": m(y1 - y0), "Height": m(z1 - z0),
    }
    if extra:
        e["PropertySets"] = extra
    return key, e


def elements(L: dict) -> list:
    f = L["faces"]
    x0, ys, yn = f["west"], f["south"], f["north"]
    x_pocket = x0 + L["pot"]
    x_front0 = x_pocket + FS
    x_front1 = x_front0 + FD
    zp0, zp1 = L["z_pocket"], L["z_pocket_top"]
    out = []
    # Pockets, south to north: (id, y0, width, system, which)
    dd_n0 = ys + L["eb_dd"] - POB_DUO
    pockets = [
        ("P1", ys, POB_DUO, "duo + duo", "south pocket of the south duo + duo, against the south wall"),
        ("P2", dd_n0, POB_DUO, "duo + duo", "north pocket of the south duo + duo"),
        ("P3", ys + L["eb_dd"], POB_DUO, "uno + duo", "duo pocket of the north uno + duo (its south end)"),
        ("P4", yn - POB_UNO, POB_UNO, "uno + duo", "uno pocket of the north uno + duo, against the north wall"),
    ]
    pocket_note = (f"Pocket depth POT {L['pot']:.0f} (ET {ET:.0f} - FS 2 - FD 18), NL {L['nl']:.0f}, "
                   f"z {zp0:.0f}-{zp1:.0f} (POH {L['poh']:.0f} on the 3 mm no-plinth bottom connector). ")
    for pid, py0, w, system, which in pockets:
        py1 = py0 + w
        common = f"REVEGO {system}: {which}. " + pocket_note
        out.append(box(f"REV-{pid}-SIDE-S", f"REVEGO {pid} pocket side S", common + f"South side, {POSD:.0f} (guess: 19 board).",
                       x0, x_pocket, py0, py0 + POSD, zp0, zp1, "RevegoPocketSide"))
        out.append(box(f"REV-{pid}-SIDE-N", f"REVEGO {pid} pocket side N", common + f"North side, {POSD:.0f} (guess: 19 board).",
                       x0, x_pocket, py1 - POSD, py1, zp0, zp1, "RevegoPocketSide"))
        out.append(box(f"REV-{pid}-BACK", f"REVEGO {pid} pocket back", common + f"Pocket back {PORW:.0f} (Blum: at least 3), on the west wall between the sides. open: fixing of the pocket to the wall.",
                       x0, x0 + PORW, py0 + POSD, py1 - POSD, zp0, zp1, "RevegoPocketBack"))
    # Fixed shelf and track cover panel per system, between the inner pocket sides.
    z_shelf1 = zp1 - LA
    z_shelf0 = z_shelf1 - ZBD
    x_cover1 = x_front0 - PORS
    x_cover0 = x_cover1 - LBD
    spans = [
        ("DD", ys + POB_DUO, dd_n0, "duo + duo", L["lwa2_dd"] * 2),
        ("UD", ys + L["eb_dd"] + POB_DUO, yn - POB_UNO, "uno + duo", L["lwa2_ud"] + L["lwa1_ud"]),
    ]
    for sid, a, b, system, lwa in spans:
        out.append(box(f"REV-{sid}-SHELF", f"REVEGO {system} fixed shelf",
                       f"Fixed shelf (ZB) carrying the track, {ZBD:.0f} thick, top LA 100 under the pocket top "
                       f"(LV = LA + ZBD = {L['lv']:.0f}). Spans the walk-in, internal width {lwa:.0f}, from the west wall "
                       f"to 35 behind the fronts (PORS). No back panel. open: Blum recommends a cross member; "
                       f"how it is held (pocket connectors, wall angles or the soffit) is not decided.",
                       x0, x_cover1, a, b, z_shelf0, z_shelf1, "RevegoFixedShelf"))
        out.append(box(f"REV-{sid}-COVER", f"REVEGO {system} track cover panel",
                       f"Track cover panel LBH 83 x LBD {LBD:.0f}, top flush with the pocket top, front face 35 behind "
                       f"the fronts (PORS). The aluminium track behind it is not drawn.",
                       x_cover0, x_cover1, a, b, zp1 - LBH, zp1, "RevegoTrackCover"))
    # Fronts, closed.
    z_f0 = POVH_BOTTOM + FU_GAP
    systems = ["duo + duo"] * 4 + ["uno + duo"] * 3
    roles = ["duo, folds into P1", "duo, folds into P1", "duo, folds into P2", "duo, folds into P2",
             "duo, folds into P3", "duo, folds into P3", "uno, slides into P4"]
    for i, (fy0, fy1) in enumerate(L["fronts"], start=1):
        out.append(box(f"REV-F{i}", f"REVEGO front {i}",
                       f"Front {i} of 7 (south to north), REVEGO {systems[i-1]}, {roles[i-1]}. "
                       f"FB {L['fb']:.1f} x FH {L['fh']:.0f} x {FD:.0f}, bottom {z_f0:.0f} above the floor (Blum minimum), "
                       f"top {FRONT_TOP:.0f} in line with the windows. Drawn closed. When open it stands "
                       f"FU {L['fu']:.1f} out of its pocket. open: handles (must sit in the FU zone); "
                       f"guess: 18 board.",
                       x_front0, x_front1, fy0, fy1, z_f0, z_f0 + L["fh"], "RevegoFront"))
    # Soffit.
    x_face0 = x0 + ET - GKB
    out.append(box("SOFFIT-1.15-FACE", "Soffit face 1.15",
                   f"Drywall soffit along the whole west wall (Petr built it on site, t1025u). Face in line with the "
                   f"REVEGO fronts and the window's west edge ({ET:.0f} from the west wall). guess: one 12.5 GKB "
                   f"on a CD frame; the frame is not drawn.",
                   x_face0, x0 + ET, ys, yn, SOFFIT_UNDER, CEILING, "Soffit", key="coverings"))
    out.append(box("SOFFIT-1.15-UNDERSIDE", "Soffit underside 1.15",
                   f"Underside at {SOFFIT_UNDER:.0f} (guess: Petr \"from about 2470\"), 20 over the front tops, the "
                   f"house's 2450 furniture line and 2470 soffit line. The REVEGO pocket top connectors end at "
                   f"{L['eh']:.0f}; open: the {SOFFIT_UNDER - L['eh']:.0f} mm between them and the soffit (packing).",
                   x0, x_face0, ys, yn, SOFFIT_UNDER, SOFFIT_UNDER + GKB, "Soffit", key="coverings"))
    return out


HEADER = """# Room 1.15 (Pracovna): the west-wall Blum REVEGO wardrobe and its soffit.
# GENERATED by scripts/pracovna_revego_layout.py from ground-floor.yaml and
# the Blum REVEGO rules; edit the script and rerun, do not edit by hand.
# Facts, Petr's decisions and the Blum quotes: docs/design/pracovna.md.
#
# Petr, 2026-11-29 (t1025u): "Model option B. 2450 height cause it aligns
# woth window height. I already foresaw this and had a soffit made from about
# 2470 to the ceiling, and that soffit is 740 deep to align with the the
# windows."
# Option B (t1024u/t1025u): REVEGO uno + duo in the north (uno pocket on the
# north wall, duo pocket at its south end), duo + duo in the south, seven
# equal fronts. No plinth, no floor rail, walk-ins with no back panel and
# nothing inside. Origin is the plan minimum corner [x, y] (X east, Y
# north), Width along X, Depth along Y, Height up, metres.
#
{summary}
"""


def main() -> None:
    L = layout()
    f = L["faces"]
    summary = "\n".join("# " + line for line in [
        f"West wall x {f['west']:.1f}, south face y {f['south']:.1f}, north face y {f['north']:.1f}: "
        f"{L['length']:.1f} long.",
        f"Window OP21 west jamb x {f['window_west']:.1f} = {f['window_west'] - f['west']:.1f} from the west wall; "
        f"opening head {f['window_head']:.0f}.",
        f"Fronts 7 x FB {L['fb']:.2f}, FH {L['fh']:.0f} (z {POVH_BOTTOM + FU_GAP:.0f}-{FRONT_TOP:.0f}), FD {FD:.0f}.",
        f"duo + duo EB {L['eb_dd']:.2f} (LWA2 {L['lwa2_dd']:.2f}); uno + duo EB {L['eb_ud']:.2f} "
        f"(LWA2 {L['lwa2_ud']:.2f}, LWA1 {L['lwa1_ud']:.2f}).",
        f"ET {ET:.0f} = POT {L['pot']:.0f} + FS 2 + FD 18; NL {L['nl']:.0f}; FU {L['fu']:.2f}.",
        f"POH {L['poh']:.0f} (z {L['z_pocket']:.0f}-{L['z_pocket_top']:.0f}), EH {L['eh']:.0f}; soffit underside "
        f"{SOFFIT_UNDER:.0f} to the {CEILING:.0f} ceiling.",
    ])
    doc = {
        "schema": "IFC4 ADD2 TC1",
        "units": {"LengthUnit": "METRE"},
        "project": {"id": "PRJ", "Name": "RD Šíma", "Aggregates": ["SITE"]},
        "site": {"id": "SITE", "Name": "Bor u Tachova", "RefElevation": 472.1, "Aggregates": ["BLD"]},
        "building": {"id": "BLD", "Name": "RD Šíma", "Aggregates": ["STOREY-1NP"]},
        "storey": {"id": "STOREY-1NP", "Name": "1.NP", "Elevation": 0},
        "spaces": [{"id": "SP-1.15", "Name": "1.15 Pracovna", "LongName": "Pracovna", "PredefinedType": "INTERNAL"}],
        "walls": [], "openings": [], "doors": [], "windows": [],
        "systemFurniture": [], "coverings": [],
    }
    for key, e in elements(L):
        doc[key].append(e)
    text = HEADER.format(summary=summary) + yaml.safe_dump(doc, sort_keys=False, allow_unicode=True, width=100)
    OUT.write_text(text)
    print(summary.replace("# ", ""))


if __name__ == "__main__":
    main()
