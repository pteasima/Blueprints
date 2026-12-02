"""Kesseböhmer Tandem Side III door frames (docs/design/kitchen-cabinets.md).

A steel frame pivots on brackets screwed to the carcass side and is linked
to the hinged door, so the tray load is not on the cup hinges (Kesseböhmer
MA 406910 0000, Rev. 005-2025-08-13; product page). Soft close comes from
the door hinges, not from this fitting. Dimensions marked manufacturer are
from that mounting-instruction table; the rest are ``guess:``.
"""
from __future__ import annotations

from .geometry import c_range

# Manufacturer, MA 406910 0000 p. 3: frame height FHT and the clear opening
# the unit is sold for (CH). Widths 450 / 500 / 600; we use 500 and 600.
TANDEM_SIDE_FHT = {600: 574.0, 1100: 1074.0, 1700: 1674.0}
TANDEM_SIDE_CH_MIN = {600: 600.0, 1100: 1100.0, 1700: 1700.0}
TANDEM_SIDE_CW = {
    450: (412.0, 418.0),
    500: (462.0, 468.0),
    600: (562.0, 568.0),
}
TANDEM_SIDE_CD_MIN = 180.0
# Manufacturer: trays need carcass shelves shortened by 175 mm (classic);
# YouBoxxes 135 mm. We model Arena classic.
TANDEM_SIDE_SHELF_SETBACK = 175.0
TANDEM_SIDE_LOAD_KG = 24.0  # door element (catalogue / product page)
TANDEM_SIDE_TRAY_KG = 4.0
TANDEM_SIDE_MAX_OPEN_DEG = 110.0
# Loomah recommended basket count by frame height (also Démos 1700 = 5).
TANDEM_SIDE_BASKETS = {600: 2, 1100: 4, 1700: 5}

# The rest are not in the cutting list we have. guess:.
TANDEM_SIDE_POST = 22.0  # vertical frame tube, square, guess:
TANDEM_SIDE_ARM = 20.0  # top and bottom pivot arms, square, guess:
TANDEM_SIDE_TRAY_DEPTH = 155.0  # classic tray, guess: (175 mm setback less a gap)
TANDEM_SIDE_TRAY_GAP = 5.0  # behind the door's inner face, guess:
TANDEM_SIDE_TRAY_FLOOR = 2.0  # white base, guess:
TANDEM_SIDE_TRAY_WALL = 3.0  # rail / lip, guess:
TANDEM_SIDE_TRAY_LIP = 40.0  # rail height above the floor, guess:
TANDEM_SIDE_TRAY_INSET = 8.0  # tray ends short of the post and the far stile, guess:
TANDEM_SIDE_MARGIN = 50.0  # first/last tray to the frame ends, guess:
TANDEM_SIDE_BRACKET = 30.0  # carcass-side pivot plate, guess:
TANDEM_SIDE_BRACKET_T = 3.0  # plate thickness, guess:
TANDEM_SIDE_BRACKET_PROJ = 25.0  # projects into the opening, guess:


def parse_tandem_side(raw) -> tuple[int, int] | None:
    """``600/1100`` → (cabinet width, nominal height). ``None`` if unset."""
    if raw is None or str(raw).strip() == "":
        return None
    text = str(raw).strip().replace("x", "/").replace("×", "/")
    parts = text.split("/")
    if len(parts) != 2:
        raise ValueError(f"tandem_side={raw!r} needs width/height, e.g. 600/1100")
    width, height = int(parts[0]), int(parts[1])
    if width not in TANDEM_SIDE_CW:
        raise ValueError(f"tandem_side width {width} is not a Kesseböhmer size "
                         f"{sorted(TANDEM_SIDE_CW)}")
    if height not in TANDEM_SIDE_FHT:
        raise ValueError(f"tandem_side height {height} is not a Kesseböhmer size "
                         f"{sorted(TANDEM_SIDE_FHT)}")
    return width, height


def _unit_span(bay, hinge: str, width: int) -> tuple[float, float, float]:
    """(a0, a1, hinge_side_a) of the nominal clear-width window, from the
    hinge-side inner face. Leftover width sits on the latch side."""
    lo, hi = TANDEM_SIDE_CW[width]
    nominal = (lo + hi) / 2.0
    hinge_low = (hinge == "L") == bay.front_low
    side = bay.clear_lo if hinge_low else bay.clear_hi
    if side == bay.clear_lo:
        a0, a1 = side, side + nominal
    else:
        a0, a1 = side - nominal, side
    if a0 < bay.clear_lo - 0.5 or a1 > bay.clear_hi + 0.5:
        raise ValueError(
            f"{bay.id}: Tandem Side {width} needs {nominal:g} clear width, "
            f"the bay has {bay.clear_hi - bay.clear_lo:g}"
        )
    return a0, a1, side


def tandem_side_boxes(bay, p: dict, hinge: str, width: int, height: int,
                      z0: float, z_hi: float) -> dict:
    """Frame, trays (they swing with the door) and fixed carcass brackets.

    ``z0`` is the door-band floor (top of the mid board). The 1100 frame
    stands on that floor so the leftover height is above it for a full-depth
    shelf (Petr, t1065u). ``guess:`` on that placement: the instructions
    fix FHT and CH ≥ 1100, not where a short unit sits in a taller opening.
    """
    fht = TANDEM_SIDE_FHT[height]
    ch_min = TANDEM_SIDE_CH_MIN[height]
    clear_h = z_hi - z0
    if clear_h + 0.5 < ch_min:
        raise ValueError(
            f"{bay.id}: Tandem Side {height} needs clear height ≥ {ch_min:g}, "
            f"the door band has {clear_h:g}"
        )
    if z0 + fht > z_hi + 0.5:
        raise ValueError(
            f"{bay.id}: Tandem Side frame {fht:g} does not fit under {z_hi:g}"
        )
    z1 = z0 + fht
    a0, a1, side = _unit_span(bay, hinge, width)
    tf = p["FrontThickness"]
    post = TANDEM_SIDE_POST
    # The post sits on the hinge-side of the unit, just behind the door.
    if abs(side - a0) < abs(side - a1):
        post_a0, post_a1 = a0, a0 + post
        tray_a0, tray_a1 = a0 + post + TANDEM_SIDE_TRAY_INSET, a1 - TANDEM_SIDE_TRAY_INSET
    else:
        post_a0, post_a1 = a1 - post, a1
        tray_a0, tray_a1 = a0 + TANDEM_SIDE_TRAY_INSET, a1 - post - TANDEM_SIDE_TRAY_INSET
    tray_c0, tray_c1 = c_range(bay, tf + TANDEM_SIDE_TRAY_GAP,
                               tf + TANDEM_SIDE_TRAY_GAP + TANDEM_SIDE_TRAY_DEPTH)
    # Post and arms share the tray depth so the frame is one connected piece.
    post_c0, post_c1 = tray_c0, tray_c1
    arm = TANDEM_SIDE_ARM
    arm_c0, arm_c1 = c_range(bay, tf + TANDEM_SIDE_TRAY_GAP,
                             tf + TANDEM_SIDE_TRAY_GAP + TANDEM_SIDE_TRAY_DEPTH)
    moving = [
        (post_a0, post_a1, post_c0, post_c1, z0, z1),
        (a0, a1, arm_c0, arm_c1, z0, z0 + arm),
        (a0, a1, arm_c0, arm_c1, z1 - arm, z1),
    ]
    n = TANDEM_SIDE_BASKETS[height]
    inner = fht - 2 * TANDEM_SIDE_MARGIN
    # Even gaps between n trays, guess:.
    lip = TANDEM_SIDE_TRAY_LIP
    if n * lip > inner:
        raise ValueError(f"{bay.id}: {n} Tandem Side trays do not fit in {fht:g}")
    step = (inner - n * lip) / (n + 1)
    for k in range(n):
        tz = z0 + TANDEM_SIDE_MARGIN + step * (k + 1) + k * lip
        moving += _tray(tray_a0, tray_a1, tray_c0, tray_c1, tz, tz + lip)
    # Carcass brackets stay put: plates on the hinge-side inner face.
    br_t = TANDEM_SIDE_BRACKET_T
    br = TANDEM_SIDE_BRACKET
    proj = TANDEM_SIDE_BRACKET_PROJ
    if abs(side - a0) < abs(side - a1):
        br_a0, br_a1 = side, side + br_t
    else:
        br_a0, br_a1 = side - br_t, side
    br_c0, br_c1 = c_range(bay, tf + TANDEM_SIDE_TRAY_GAP,
                           tf + TANDEM_SIDE_TRAY_GAP + proj)
    brackets = [
        (br_a0, br_a1, br_c0, br_c1, z0, z0 + br),
        (br_a0, br_a1, br_c0, br_c1, z1 - br, z1),
    ]
    return {
        "moving": moving,
        "brackets": brackets,
        "z0": z0,
        "z1": z1,
        "width": width,
        "height": height,
        "fht": fht,
        "baskets": n,
        "cw": a1 - a0,
        "a0": a0,
        "a1": a1,
        "leftover": (bay.clear_hi - bay.clear_lo) - (a1 - a0),
    }


def _tray(a0, a1, c0, c1, z0, z1) -> list:
    """Low-poly Arena classic tray: a floor and a lip, guess: sizes."""
    fl = TANDEM_SIDE_TRAY_FLOOR
    w = TANDEM_SIDE_TRAY_WALL
    floor = (a0, a1, c0, c1, z0, z0 + fl)
    # Lips on all four edges, sitting on the floor.
    z_lo, z_hi = z0 + fl, z1
    # c0 is the door-side or the back depending on front_low; both edges get a lip.
    ca, cb = (c0, c0 + w) if c1 > c0 else (c0 - w, c0)
    cc, cd = (c1 - w, c1) if c1 > c0 else (c1, c1 + w)
    return [
        floor,
        (a0, a1, min(ca, cb), max(ca, cb), z_lo, z_hi),
        (a0, a1, min(cc, cd), max(cc, cd), z_lo, z_hi),
        (a0, a0 + w, c0, c1, z_lo, z_hi),
        (a1 - w, a1, c0, c1, z_lo, z_hi),
    ]


def tandem_ifc_props(spec: dict) -> dict:
    return {
        "TandemSide": f"{spec['width']}/{spec['height']}",
        "TandemSideSystem": "Kesseböhmer Tandem Side III, Arena classic",
        "TandemSideFrameHeight": round(spec["fht"] / 1000.0, 6),
        "TandemSideClearWidth": round(spec["cw"] / 1000.0, 6),
        "TandemSideBaskets": spec["baskets"],
        "TandemSideLoad_kg": TANDEM_SIDE_LOAD_KG,
        "TandemSideTrayLoad_kg": TANDEM_SIDE_TRAY_KG,
        "TandemSideShelfSetback": round(TANDEM_SIDE_SHELF_SETBACK / 1000.0, 6),
        "TandemSideMaxOpen_deg": TANDEM_SIDE_MAX_OPEN_DEG,
    }
