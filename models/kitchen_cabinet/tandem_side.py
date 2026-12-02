"""Kesseböhmer Tandem Side III door frames (docs/design/kitchen-cabinets.md).

A slim two-post steel ladder (top and bottom tubes only — no side, top or
bottom *panels*) pivots on brackets screwed to the carcass side and is
linked to the hinged door, so the tray load is not on the cup hinges
(Kesseböhmer MA 406910 0000, Rev. 005-2025-08-13; official 600/1100 STEP
from Hranipex F005255). Soft close comes from the door hinges, not from
this fitting. Four Arena classic trays hang on the posts.

Dimensions marked manufacturer are from the mounting-instruction table or
from that STEP / published tray sizes. The rest are ``guess:`` or, for the
500 mm tray width, inferred from the 450 and 600 sizes.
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

# --- Frame, from the official F005255 STEP (600 / 1100, 19 mm carcass) ---
# Posts are 20 × 20 mm tubes, 1070.5 mm tall. The 600 unit's hinge-side
# post sits 61 mm in from the hinge-side inner wall (room for the pivot
# brackets); the latch-side post sits 11 mm in from the latch-side inner
# wall of a 600 × 19 mm carcass. 500 mm units keep those hinge-side gaps
# and shrink the span by 100 mm (the leftover in a wider bay stays on the
# latch side; packers are not drawn).
TANDEM_SIDE_POST = 20.0  # manufacturer, F005255 STEP part 670757 / 670758
TANDEM_SIDE_POST_LEN = 1070.5  # manufacturer, same parts
TANDEM_SIDE_HINGE_WALL_GAP = 61.0  # manufacturer, 600 CAD: inner 581 to post 520
TANDEM_SIDE_LATCH_WALL_GAP = 11.0  # manufacturer, 600 CAD: post 30, inner 19
TANDEM_SIDE_POST_FRONT = 20.0  # manufacturer, CAD Y of the post's door-side face
TANDEM_SIDE_POST_Z0 = 17.0  # manufacturer, post bottom above the carcass floor (CAD 36 − 19)
# Slim rails: manufacturer STEP part 670753 is 17.6 × 25 mm, ~530 mm long
# on the 600 frame, at the top and the bottom of the posts. These are
# tubes, not panels.
TANDEM_SIDE_RAIL_T = 18.0
TANDEM_SIDE_RAIL_H = 25.0
TANDEM_SIDE_BOTTOM_RAIL_Z = 31.0  # manufacturer, CAD Z 50 − 19, rail centre-ish bottom
TANDEM_SIDE_TOP_RAIL_Z = 1073.0  # manufacturer, CAD Z 1092 − 19

# Arena classic trays. Depth and the 45 / 60 body sizes are published
# (SOTECH / retailer: 285 × 154 × 75 and 435 × 154 × 75). Overall
# bounding box of the 60 tray in the F005255 STEP (part 236527-60ER) is
# 472 × 154 × 88, which includes the hooks that clip onto the posts.
# The 50 body width is not published; inferred below.
TANDEM_SIDE_TRAY_DEPTH = 154.0  # manufacturer, STEP and published sizes
TANDEM_SIDE_TRAY_BODY_W = {450: 285.0, 500: 335.0, 600: 435.0}
# 500 = 285 + (435 − 285) × (500 − 450) / (600 − 450): inferred, no
# primary source found for the 50 tray.
TANDEM_SIDE_TRAY_BODY_W_SOURCE = {
    450: "manufacturer/retailer (SOTECH, 285 × 154 × 75)",
    500: "inferred from the 450 and 600 published body widths",
    600: "manufacturer/retailer (SOTECH, 435 × 154 × 75); STEP overall 472 × 154 × 88 with hooks",
}
TANDEM_SIDE_TRAY_BODY_H = 75.0  # published rail / body height
TANDEM_SIDE_TRAY_OVERALL_H = 88.0  # manufacturer, STEP including hooks / end hoops
TANDEM_SIDE_TRAY_FLOOR = 16.0  # manufacturer, STEP floor thickness (~Z 93–109)
TANDEM_SIDE_TRAY_FRONT = 12.4  # manufacturer, CAD Y of the tray front
TANDEM_SIDE_WIRE = 5.0  # guess: chrome rail section (photos / STEP, not dimensioned)
# Default 1100 / 4-tray bottoms, mm above the carcass floor (CAD Z − 19).
# Manufacturer, F005255 STEP. Not even: the top two sit closer together.
TANDEM_SIDE_TRAY_Z0_1100 = (73.89, 353.89, 648.89, 848.89)

# Door-link and carcass-bracket envelopes, manufacturer (F005255 STEP),
# simplified to a few boxes. guess: on the exact plate outline.
TANDEM_SIDE_DOOR_LINK_L = 24.0
TANDEM_SIDE_DOOR_LINK_H = 22.0
TANDEM_SIDE_DOOR_LINK_D = 24.0
TANDEM_SIDE_BRACKET_T = 16.0  # plate thickness; official parts are compact blocks, not a 4 mm sliver
TANDEM_SIDE_TOP_BRACKET_H = 40.0
TANDEM_SIDE_TOP_BRACKET_PROJ = 58.0
TANDEM_SIDE_BOT_BRACKET_H = 18.0
TANDEM_SIDE_BOT_BRACKET_PROJ = 63.0



def tray_bottoms(z0: float, height: int) -> list[float]:
    """Bottom of each Arena classic tray, mm, above the same origin as ``z0``
    (the door-band floor). The 1100 unit uses the factory F005255 STEP
    spacing; other heights are even (guess:; we only use 1100)."""
    n = TANDEM_SIDE_BASKETS[height]
    if height == 1100 and n == 4:
        return [z0 + off for off in TANDEM_SIDE_TRAY_Z0_1100]
    inner = TANDEM_SIDE_POST_LEN - 2 * 70.0
    step = inner / n
    pz0 = z0 + TANDEM_SIDE_POST_Z0
    return [pz0 + 70.0 + i * step for i in range(n)]


def tray_floor_tops(z0: float, height: int) -> list[float]:
    """Usable tray-floor surface: the top of the 16 mm floor plate."""
    return [z + TANDEM_SIDE_TRAY_FLOOR for z in tray_bottoms(z0, height)]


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


def _hinge_sign(bay, hinge: str) -> tuple[float, float, float]:
    """Hinge-side inner face, latch-side inner face, and +1 if a increases
    toward the latch (hinge is at the low-a end)."""
    hinge_low = (hinge == "L") == bay.front_low
    if hinge_low:
        return bay.clear_lo, bay.clear_hi, 1.0
    return bay.clear_hi, bay.clear_lo, -1.0


def _posts(bay, hinge: str, width: int) -> tuple[tuple[float, float], tuple[float, float], float]:
    """((hinge_post a0, a1), (latch_post a0, a1), toward-latch sign)."""
    hinge_inner, _latch_inner, toward_latch = _hinge_sign(bay, hinge)
    # Shrink the 600 CAD span by 100 mm for a 500 unit (and 150 mm for 450).
    shrink = 600 - width
    wall = TANDEM_SIDE_HINGE_WALL_GAP
    post = TANDEM_SIDE_POST
    # Hinge post: wall-facing face `wall` in from the hinge inner face.
    h_wall = hinge_inner + toward_latch * wall
    h_open = h_wall + toward_latch * post
    hinge_span = (min(h_wall, h_open), max(h_wall, h_open))
    # 600 CAD: latch post wall-facing (latch-outer) face is 551 mm in from
    # the hinge inner (581 − 30). Then 20 mm back toward the hinge.
    latch_outer_from_hinge = (581.0 - 30.0) - shrink
    l_outer = hinge_inner + toward_latch * latch_outer_from_hinge
    l_inner = l_outer - toward_latch * post
    latch_span = (min(l_outer, l_inner), max(l_outer, l_inner))
    # The unit must still fit in the clear opening.
    a0 = min(hinge_span[0], latch_span[0])
    a1 = max(hinge_span[1], latch_span[1])
    if a0 < min(bay.clear_lo, bay.clear_hi) - 0.5 or a1 > max(bay.clear_lo, bay.clear_hi) + 0.5:
        raise ValueError(
            f"{bay.id}: Tandem Side {width} frame {a1 - a0:g} does not fit "
            f"the clear width {abs(bay.clear_hi - bay.clear_lo):g}"
        )
    return hinge_span, latch_span, toward_latch


def tandem_side_boxes(bay, p: dict, hinge: str, width: int, height: int,
                      z0: float, z_hi: float) -> dict:
    """Two posts, slim top and bottom rails, hanging trays, door links
    (they swing with the door) and fixed carcass brackets.

    ``z0`` is the door-band floor (top of the mid board), treated as the
    carcass floor in the F005255 1100 CAD. The 1100 frame is 11–17 mm
    above that floor so FHT 1,074 still fits under a 1,100 opening.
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

    hinge_span, latch_span, toward_latch = _posts(bay, hinge, width)
    post = TANDEM_SIDE_POST
    pz0 = z0 + TANDEM_SIDE_POST_Z0
    pz1 = pz0 + TANDEM_SIDE_POST_LEN
    post_c0, post_c1 = c_range(bay, TANDEM_SIDE_POST_FRONT,
                               TANDEM_SIDE_POST_FRONT + post)

    moving = [
        (hinge_span[0], hinge_span[1], post_c0, post_c1, pz0, pz1),
        (latch_span[0], latch_span[1], post_c0, post_c1, pz0, pz1),
    ]

    # Slim top and bottom rails between the posts, extending to the
    # hinge-side inner face (they carry the pivot). Tubes, not panels.
    rail_t = TANDEM_SIDE_RAIL_T
    rail_h = TANDEM_SIDE_RAIL_H
    rail_c0, rail_c1 = c_range(bay, TANDEM_SIDE_POST_FRONT,
                               TANDEM_SIDE_POST_FRONT + rail_t)
    hinge_inner, _, _ = _hinge_sign(bay, hinge)
    rail_a0 = min(hinge_inner, latch_span[0], hinge_span[0])
    rail_a1 = max(hinge_inner, latch_span[1], hinge_span[1])
    bz = z0 + TANDEM_SIDE_BOTTOM_RAIL_Z
    tz = z0 + TANDEM_SIDE_TOP_RAIL_Z
    moving += [
        (rail_a0, rail_a1, rail_c0, rail_c1, bz, bz + rail_h),
        (rail_a0, rail_a1, rail_c0, rail_c1, tz, tz + rail_h),
    ]

    # Door links on the latch-side post, top and bottom (F005255).
    dl, dh, dd = (TANDEM_SIDE_DOOR_LINK_L, TANDEM_SIDE_DOOR_LINK_H,
                  TANDEM_SIDE_DOOR_LINK_D)
    # Extend a little toward the latch and toward the door.
    if toward_latch > 0:
        da0, da1 = latch_span[0] - dl * 0.25, latch_span[1] + dl * 0.35
    else:
        da0, da1 = latch_span[0] - dl * 0.35, latch_span[1] + dl * 0.25
    door_c0, door_c1 = c_range(bay, 0.0, dd)
    moving += [
        (da0, da1, door_c0, door_c1, pz0, pz0 + dh),
        (da0, da1, door_c0, door_c1, pz1 - dh, pz1),
    ]

    tray_z0s = tray_bottoms(z0, height)
    n = len(tray_z0s)

    body_w = TANDEM_SIDE_TRAY_BODY_W[width]
    # Centre the body between the post faces that look at each other;
    # hooks reach onto the posts.
    if toward_latch > 0:
        h_open_face = hinge_span[1]
        l_open_face = latch_span[0]
    else:
        h_open_face = hinge_span[0]
        l_open_face = latch_span[1]
    mid = (h_open_face + l_open_face) / 2.0
    body_a0, body_a1 = mid - body_w / 2.0, mid + body_w / 2.0
    # Overall 60 tray is 472; hooks add (472 − 435) / 2 = 18.5 mm a side.
    hook = (472.0 - 435.0) / 2.0
    tray_a0, tray_a1 = body_a0 - hook, body_a1 + hook
    tray_c0, tray_c1 = c_range(bay, TANDEM_SIDE_TRAY_FRONT,
                               TANDEM_SIDE_TRAY_FRONT + TANDEM_SIDE_TRAY_DEPTH)
    for tz0 in tray_z0s:
        moving += _tray(tray_a0, tray_a1, body_a0, body_a1, tray_c0, tray_c1, tz0)

    # Fixed carcass brackets on the hinge-side inner face (do not swing).
    br_t = TANDEM_SIDE_BRACKET_T
    if toward_latch > 0:
        br_a0, br_a1 = hinge_inner, hinge_inner + br_t
    else:
        br_a0, br_a1 = hinge_inner - br_t, hinge_inner
    top_c0, top_c1 = c_range(bay, 0.0, TANDEM_SIDE_TOP_BRACKET_PROJ)
    bot_c0, bot_c1 = c_range(bay, 0.0, TANDEM_SIDE_BOT_BRACKET_PROJ)
    brackets = [
        (br_a0, br_a1, bot_c0, bot_c1, z0, z0 + TANDEM_SIDE_BOT_BRACKET_H),
        (br_a0, br_a1, top_c0, top_c1,
         z0 + TANDEM_SIDE_TOP_RAIL_Z, z0 + TANDEM_SIDE_TOP_RAIL_Z + TANDEM_SIDE_TOP_BRACKET_H),
    ]

    a0 = min(hinge_span[0], latch_span[0])
    a1 = max(hinge_span[1], latch_span[1])
    return {
        "moving": moving,
        "brackets": brackets,
        "z0": pz0,
        "z1": pz1,
        "width": width,
        "height": height,
        "fht": fht,
        "baskets": n,
        "cw": a1 - a0,
        "a0": a0,
        "a1": a1,
        "leftover": (bay.clear_hi - bay.clear_lo) - (a1 - a0),
        "tray_body_w": body_w,
        "tray_body_w_source": TANDEM_SIDE_TRAY_BODY_W_SOURCE[width],
    }


def _tray(hook_a0, hook_a1, body_a0, body_a1, c0, c1, z0) -> list:
    """Arena classic: a white floor, thin chrome rails, end hoops, hooks.

    Floor thickness and overall height from the F005255 STEP; published
    body 75 mm; wire section ``guess:`` 5 mm. Axis-aligned boxes stand
    in for the bent wire (no rounded corners).
    """
    fl = TANDEM_SIDE_TRAY_FLOOR
    w = TANDEM_SIDE_WIRE
    z_floor1 = z0 + fl
    z_low = z_floor1 + 4.0  # guess: first rail just above the floor lip
    z_high = z0 + TANDEM_SIDE_TRAY_BODY_H - w
    z_hoop = z0 + TANDEM_SIDE_TRAY_OVERALL_H
    # Floor is the published body width; hooks sit outside it on the posts.
    floor = (body_a0, body_a1, c0, c1, z0, z_floor1)
    # Perimeter rails (two), on the body, sitting on the floor plan.
    def _loop(zlo, zhi):
        ca, cb = (c0, c0 + w) if c1 > c0 else (c0 - w, c0)
        cc, cd = (c1 - w, c1) if c1 > c0 else (c1, c1 + w)
        return [
            (body_a0, body_a1, min(ca, cb), max(ca, cb), zlo, zhi),
            (body_a0, body_a1, min(cc, cd), max(cc, cd), zlo, zhi),
            (body_a0, body_a0 + w, c0, c1, zlo, zhi),
            (body_a1 - w, body_a1, c0, c1, zlo, zhi),
        ]
    rails = _loop(z_low, z_low + w) + _loop(z_high, z_high + w)
    # U-shaped end hoops on the short sides, rising above the rails.
    hoop_w = w
    # a-side uprights at each end, just in from the body ends, at the
    # front and back, plus a top bar.
    inset = 12.0  # guess: hoop inset from the body end
    hoops = []
    for a in (body_a0 + inset, body_a1 - inset - hoop_w):
        # front and back uprights
        ca, cb = (c0, c0 + hoop_w) if c1 > c0 else (c0 - hoop_w, c0)
        cc, cd = (c1 - hoop_w, c1) if c1 > c0 else (c1, c1 + hoop_w)
        hoops += [
            (a, a + hoop_w, min(ca, cb), max(ca, cb), z_floor1, z_hoop),
            (a, a + hoop_w, min(cc, cd), max(cc, cd), z_floor1, z_hoop),
            (a, a + hoop_w, c0, c1, z_hoop - hoop_w, z_hoop),
        ]
    # Hook plates that clip onto the posts (the extra width in the STEP).
    hook_d = 8.0  # guess: hook plate depth
    hook_c0, hook_c1 = c_range_from(c0, c1, hook_d)
    hooks = [
        (hook_a0, body_a0, hook_c0, hook_c1, z_floor1, z_high + w),
        (body_a1, hook_a1, hook_c0, hook_c1, z_floor1, z_high + w),
    ]
    return [floor] + rails + hoops + hooks


def c_range_from(c0, c1, depth):
    """A strip of ``depth`` at the door-side of a (c0, c1) span."""
    if c1 > c0:
        return c0, c0 + depth
    return c0 - depth, c0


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
        "TandemSideTrayBodyWidth": round(spec["tray_body_w"] / 1000.0, 6),
    }
