#!/usr/bin/env python3
"""Obývák slopes on Rigips metal hangers (Petr, 2026-12-11): LEFT 4.70.19 (nastavec + trmen), RIGHT 4.70.14 (zaves krokvovy) on false rafters — EN 1995 checks and the hanger fit.

Design: docs/design/obyvak-rigips-hangers.md. Adapted from obyvak_subframe_calc.py (timber battens).
Run (one variant per call, output file per variant):
    python scripts/obyvak_rigips_hangers_calc.py 100 > docs/design/obyvak-rigips-hangers-calc.txt        # design: false rafter 100/100, plates 400 wide, one screw row
    python scripts/obyvak_rigips_hangers_calc.py 80  > docs/design/obyvak-rigips-hangers-calc-80.txt     # Petr's 100/80 variant, for comparison (does not fit the hanger screws)
Argument = false-rafter depth in mm (the dimension normal to the slope). Pure Python + numpy. Units N, mm, MPa unless stated.
Tags: S: source, guess:, open:.
Rafter frame solver and hood masses are ported from Bob's slope study (2026-12-09, calc.py).
"""
import sys
import math
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "models"))
from obyvak_geom import ObyvakLayout, ObyvakParams  # noqa: E402

LAY = ObyvakLayout(ObyvakParams())
PP = LAY.p

g = 9.81
a40 = math.radians(40); SIN, COS, TAN = math.sin(a40), math.cos(a40), math.tan(a40)
P = print
UT = []  # (check, utilisation, note)
def ut(name, u, note=""):
    UT.append((name, u, note)); return u

# ------------------------------------------------------------- geometry (S: model, ObyvakLayout)
# Wall-plate mids and the rafter apex, read off the layout.
X_PL_L = LAY.poz_l0 + PP.plate_w * 0.5
X_PL_R = LAY.poz_r0 + PP.plate_w * 0.5
X_RIDGE = LAY.x_ridge
Z_RAF_APEX = LAY.z_raf(LAY.x_ridge)
S_half = X_RIDGE - X_PL_L; ELL = S_half / COS; R_rise = S_half * TAN
X_FALSE, Z_FALSE = LAY.x_false, LAY.z_false
X_WALL_R = PP.room_width                               # north wall plaster face
B_RAF = PP.rafter_spacing
T_ROOM_RAF_R = LAY.t_right                             # right room face -> rafter underside, normal
T_ROOM_RAF_L = LAY.t_left                              # left room face -> rafter underside, normal
T_BOARD_BACK_R, T_BOARD_BACK_L = LAY.t_gkf_attic_right, LAY.t_gkf_attic_left
RAF_H = 160.0
# --- Rigips 4.70.19 hanger geometry (S = Rigips TL 2/2024 p.28-29, katalog 2025 p.156, priručka VI p.157; D = derived)
NAST_L = 230.0          # S: krokvový nástavec 230 mm (KB515237)
P_MAX, X_MAX, D_MAX = 160.0, 80.0, 240.0   # S: p.29 drawing: max 160 below timber underside, x <= 80, total <= 240
O_MIN = NAST_L - P_MAX  # D: 70 = the drawing's "min. 70" overlap on the timber side
X_DESIGN = 80.0         # guess: třmen 65 (the sheet's maximum) -> x at its maximum; actual x for 35/65 třmen: open:
FR_B = 100.0
FR_H = float(sys.argv[1]) if len(sys.argv) > 1 else 100.0     # KVH width 100 = rafter width, plates lie flat on both
# RIGHT: Rigips 4.70.14 (Petr, t1180u, 2026-12-11). Short rafter hanger -> false rafter stays at the PR #203 plane.
D_FR = LAY.t_foil_outer_right - LAY.t_gkf_attic_right   # board back -> false-rafter underside
T_FR_BOT = LAY.t_foil_outer_right
T_FR_TOP = T_FR_BOT + FR_H
GAP_FR_RAF = T_ROOM_RAF_R - T_FR_TOP                   # clear gap false rafter top -> rafter underside
def z_room_R(x): return Z_FALSE - (x - X_FALSE) * TAN
Z_RAF_L = lambda x: Z_RAF_APEX - (X_RIDGE - x) * TAN   # left rafter underside (x <= ridge)
# Level cut on the OSB top. The underside hit is the end of the member.
# Petr, 2026-12-15. Not the old square foot at room-face s 3306.
(X_FR_FOOT, _Z_FR_FOOT), _FR_FOOT_TOP = LAY.false_rafter_foot()
# Extended through the false ridge to the left rafter underside (Petr, 2026-12-11).
# The end face is that underside. Length is measured on the underside.
def _meet_left_rafter(t_off):
    lo, hi = 1800.0, X_RIDGE
    for _ in range(60):
        mid = 0.5 * (lo + hi)
        z = z_room_R(mid) + t_off / COS
        if z > Z_RAF_L(mid):
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)
(X_FR_TOP, _Z_FR_TOP), _ = LAY.false_rafter_cut()  # underside corner of the cut, from the model
X_FR_TOP_FACE = _meet_left_rafter(T_FR_TOP)            # top corner; follows FR_H (the 80 mm comparison)
L_FR = (X_FR_FOOT - X_FR_TOP) / COS
# CD rows on the right, from the model: 90, then every 500.
ROWS_R = [(st[0] - X_FALSE) / LAY.cos for st in LAY.right_cd_stations()]
# Plate-pair centres from the model, s along the slope from the false ridge.
S_PL_RIDGE = list(PP.subframe_plate_s)
N_HANG = len(S_PL_RIDGE)
# Along the underside, same measure as the cut and the foot. The room-face X
# of a plate centre sits t*sin short of the underside point.
X_PLATES = tuple(X_FALSE + s * LAY.cos + T_FR_BOT * LAY.sin for s in S_PL_RIDGE)
S_PL = [(x - X_FR_TOP) / COS for x in X_PLATES]
PLATE_W = PP.subframe_plate_w
# The lid hangs on the level cut. The old lid CD at X 4957.5 is gone.
X_LID = X_FR_FOOT
P("== Geometry ==")
P(f"rafter plate-mid->apex {ELL:.0f} mm; false rafter {FR_B:.0f}/{FR_H:.0f} (depth normal to the slope {FR_H:.0f}), length {L_FR:.0f} mm, underside cut x {X_FR_TOP:.1f}, top-of-cut x {X_FR_TOP_FACE:.1f}, gap to the right rafter {GAP_FR_RAF:.1f} mm")
P(f"false rafter underside t {T_FR_BOT:.1f}, top t {T_FR_TOP:.1f} from the room face (board back {T_BOARD_BACK_R:.0f}); D = FR underside -> board back = {D_FR:.0f} mm (PR #203 plane)")
P(f"plate stations along FR from the cut: {[round(s) for s in S_PL]} (from the false ridge {S_PL_RIDGE}); foot overhang {L_FR - S_PL[-1]:.0f} mm; plate width {PLATE_W:.0f}")
P(f"right CD rows from the false ridge (s along slope): {ROWS_R}; FR underside starts {(X_FR_TOP - X_FALSE) / COS:.0f} mm before the false ridge")
HW_HANGER = 20.0   # guess: half the hanger footprint along the slope incl. screws (open: hanger width not in the sources)
clear = min(abs(r - sp) - PLATE_W / 2 - HW_HANGER for r in ROWS_R for sp in S_PL_RIDGE)
P(f"hanger rows vs plates: smallest clear distance hanger edge -> plate edge {clear:.0f} mm (guess hanger half-width {HW_HANGER:.0f}); first row {ROWS_R[0]:.0f} from the false ridge; last row {ROWS_R[-1]:.0f} (board end at {LAY.right_slope_along_end():.0f})")
P(f"across-slope top-joint plate pair stays dropped (it covers the hanger at s {ROWS_R[0]:.0f})")
# Splice at the cut. guess: 100 x 300, long axis along the FR, 150 mm each side of the cut.
# 2 x SPAX 5x60 into each member, on each of the two side plates.
TOP_PLATE_L, TOP_PLATE_W = 300.0, 100.0
N_SPLICE = 2
P(f"splice plates (bonus, both side faces): 2 x {TOP_PLATE_W:.0f} x {TOP_PLATE_L:.0f} x 22, long axis along the FR; {N_SPLICE} x SPAX 5x60 into each member per plate")

# ---- LEFT: Rigips 4.70.19 fit (unchanged content) ----
def fit19(label, H, D, x=X_DESIGN):
    p_ = D - x; o_ = NAST_L - p_
    P(f"  {label}: timber depth {H:.0f}, D {D:.0f} -> projection p = D - x = {p_:.0f} (max {P_MAX:.0f}), overlap o = 230 - p = {o_:.0f} (min {O_MIN:.0f}, max {H:.0f}), D <= {D_MAX:.0f}: "
      f"{'OK' if (p_ <= P_MAX + 1e-9 and o_ >= O_MIN - 1e-9 and o_ <= H and D <= D_MAX + 1e-9 and p_ >= 0) else 'DOES NOT FIT'}")
P("== Hanger fit LEFT, Rigips 4.70.19 (x = nastavec underside -> board back, design x = 80) ==")
fit19("left, rafter 100/160", RAF_H, T_ROOM_RAF_L - T_BOARD_BACK_L)
d_fn = 4.8   # guess: the FN screw is "vrut do svislych zavesu" 4.8 x 35, KB515707 (katalog 2025)
a4t = 7 * d_fn; a4c = 5 * d_fn    # EN 1995-1-1 Tab 8.2: loaded edge (underside) 7d, unloaded edge 5d
P(f"  nastavec screws (2 x FN 4.8x35): Rigips minima lower >= 20, upper >= 40 above the lower, strap overlap >= 70 (p.29 drawing, min 20 / min 40 / min 70).")
P(f"  EN 1995 Tab 8.2 for d = 4.8: loaded edge a4,t = 7d = {a4t:.1f}; top edge a4,c = 5d = {a4c:.1f}")

# ---- RIGHT: Rigips 4.70.14 fit ----
# S: Rigips pozarni katalog 3/2025 p.103 (TL 2/2024 p.12 refers to 'strana 101' of the fire catalogue; the 3/2025 edition has the table on p.103),
#    same table in Montazni prirucka sadrokartonare 2022 p.152.
#    length / max projection V / screw spacing R / capacity kg per hanger:
KTAB = [(150, 100, 20, 7.5), (150, 80, 40, 15), (170, 100, 40, 15), (200, 130, 40, 15), (250, 140, 80, 15)]
P("== Hanger fit RIGHT, Rigips 4.70.14 (zaves krokvovy on the side of the false rafter) ==")
P("  V = vylozeni, timber underside -> board back (max.); lower screw 20 above the timber underside; upper screw R above the lower one (drawing, prirucka 2022 p.152)")
for Ln, V, R, cap in KTAB:
    P(f"  hanger length {Ln}: V max {V}, R {R}, capacity {cap} kg/hanger")
LH, VH, RH = 150.0, 80.0, 40.0       # chosen: shortest hanger, V 80 >= D 41, R 40 (the 15 kg variant; R 20 is only 7.5 kg)
P(f"  chosen hanger {LH:.0f} mm, V max {VH:.0f} >= D {D_FR:.0f}: OK ({VH - D_FR:.0f} mm spare); top of hanger above the FR underside = {LH - D_FR:.0f} mm; gap FR top -> rafter underside {GAP_FR_RAF:.0f} mm")
low_min = max(20.0, a4t)              # lower screw above the FR underside
up_off = RH                           # upper screw above the lower one
H_min_ec5 = low_min + up_off + a4c
H_min_rigips = 20.0 + up_off + 20.0   # Rigips 20 for the lower screw; top edge distance not stated by Rigips
P(f"  hanger screws (2 x FN, d = 4.8 guess): lower >= {low_min:.1f} (EN 1995 loaded edge 7d; Rigips drawing 20), upper R = {RH:.0f} above it, top edge >= {a4c:.1f} (EN 1995 a4,c = 5d)")
P(f"  minimum false-rafter depth: {low_min:.1f} + {up_off:.0f} + {a4c:.1f} = {H_min_ec5:.1f} -> smallest round KVH depth 100; with only Rigips' 20 mm lower distance: {H_min_rigips:.0f} (upper screw at 60, 20 to the top edge)")
for H_ in (80.0, 90.0, 100.0, 120.0):
    lo = low_min; hi = lo + up_off
    P(f"  depth {H_:.0f}: screws at {lo:.1f} / {hi:.1f}, top edge distance {H_ - hi:.1f} (need {a4c:.1f}) -> {'OK' if H_ - hi >= a4c - 1e-9 else 'DOES NOT FIT'}"
      + (f"; hanger top {LH - D_FR:.0f} above the FR underside is {LH - D_FR - H_:.0f} mm above the FR top edge" if LH - D_FR > H_ else f"; hanger top {LH - D_FR:.0f} above the FR underside stays on the FR side ({H_ - (LH - D_FR):.0f} mm below its top edge)"))
P(f"FR foot underside x {X_FR_FOOT:.1f}, z {LAY.z_osb_top:.1f} (level cut on the OSB). The member does not reach the wall.")

# ------------------------------------------------------------- materials
GR = {'C24': dict(fm=24, fc0=21, fc90=2.5, fv=4.0, E=11000, E05=7400, G=690, rk=350, rm=420)}  # S: EN 338:2016
C = GR['C24']; GM = 1.3                                                                    # S: EN 1995-1-1 2.4.1 NA
KDEF = {1: 0.6, 2: 0.8}                                                                    # S: EN 1995-1-1 Tab. 3.2
OSB = dict(fm_in=9.4, fv_in=6.8, ft=9.4, E_in=3800, rk=550, GM=1.2)   # S: EN 12369-1 OSB/3 18-25 mm in-plane values; GM EN 1995 NA
P("C24 per EN 338; OSB/3 22 per EN 12369-1 (in-plane: fm 9.4, fv 6.8 MPa); gamma_M 1.3 timber, 1.2 panels")

# ------------------------------------------------------------- loads
NAT = 12.4   # guess: Knauf NatuRoll Pro 039 density (repo constant)
HANGER_SET_KG = 0.14 + 0.043 + 4 * 0.0038 + 2 * 0.0038   # left, 4.70.19. S: katalog 2025 p.156 carton weights: nastavec 7.00 kg/50, trmen 65 4.30 kg/100, FN 4.8x35 1.90 kg/500; 2 LB screws assumed like FN (guess)
HANGER_KG_R = 0.034 + 2 * 0.0038                          # right, 4.70.14: zaves krokvovy 150 (KB510181) 3.40 kg/100 (katalog 2025) + 2 FN screws
CD_KG_M = 0.54                                         # S: katalog 2025: R-CD 27/60/27 0.54 kg/m
def lining(side):
    nG = 2 if side == 'R' else 1
    bay = B_RAF / 1000 * 0.5                           # m2 per hanger at CD 500 and rafter spacing 875
    d = {'StoSilent Basic 2.5 + Finish 3.0 kg/m2 (S: Sto TDS)': 5.5,
         'NaturHeld 140, 100 mm (S: 140 kg/m3)': 14.0,
         f'GKF/RF 12.5 x{nG} (S: Rigips katalog 2025, 10.5 kg/m2)': 10.5 * nG,
         'Jutafol N AL 170 (S: 170 g/m2)': 0.17,
         'R-CD 60/27 at 500 (S: katalog 0.54 kg/m)': CD_KG_M / 0.5,
         ('hanger sets nastavec+trmen+screws (S: carton weights, one per CD x rafter)' if side == 'L' else 'zaves krokvovy 150 + 2 FN screws (S: carton weights, one per CD x rafter)'): (HANGER_SET_KG if side == 'L' else HANGER_KG_R) / bay,
         'board screws (guess)': 0.2}
    wool = (T_ROOM_RAF_R - T_BOARD_BACK_R - 41.0) if side == 'R' else 147.0   # foil plane unchanged: 41 above the board back
    d[f'wool on the foil, {wool:.0f} mm (guess: {NAT} kg/m3)'] = wool / 1000 * NAT
    return d
LIN = {s: lining(s) for s in ('L', 'R')}
FR_SELF = FR_B * FR_H * 1e-6 * C['rm']                 # kg/m
PLATE_H = (T_ROOM_RAF_R + RAF_H - 10.0) - T_FR_BOT      # plate: FR underside up to 10 mm under the rafter top (as the model's subframe_plate_quad)
PLATE_KG = PLATE_W / 1000 * PLATE_H / 1000 * 0.022 * 620   # one OSB plate
BOARD_SELF = 0.0                       # no left side board any more: hangers sit on the existing rafters
P("\n== Lining dead load (kg/m2 of slope) ==")
for s in ('L', 'R'):
    for k, v in LIN[s].items(): P(f"  {s} {v:6.2f}  {k}")
    P(f"  {s} total on the hangers incl. wool on the foil {sum(LIN[s].values()):.1f} kg/m2 = {sum(LIN[s].values())*g/1000:.3f} kN/m2; without the wool {sum(LIN[s].values()) - list(LIN[s].values())[-1]:.1f} kg/m2")
P(f"false rafter self {FR_SELF:.2f} kg/m; OSB plate {PLATE_W:.0f} x {PLATE_H:.0f} x 22: {PLATE_KG:.2f} kg")
# Lid alone, per rafter bay. guess: OSB 18 at 600 kg/m³ = 10.8 kg/m², plus RF 12.5
# at 10.5 kg/m² (S: Rigips katalog). The whole lid hangs from the false rafters.
# open: load check after detailing; part of the hood-shelf load goes to rafter 4.
LID_OSB_KGM2, LID_RF_KGM2 = 10.8, 10.5
LID_KG = 14.6   # bay 0.875 m: OSB ~0.75 m² and RF ~0.62 m² (the RF stops at the plate)
P(f"lid self-weight {LID_OSB_KGM2}+{LID_RF_KGM2} kg/m2 -> {LID_KG} kg per bay, the whole lid on the false rafters. "
  "open: load check after detailing; part of the hood-shelf load goes to rafter 4. Beam geometry is not reworked in this pass.")

SK = 1.5; MU1 = 0.8 * (60 - 40) / 30; CE = CT = 1.0
s_plan = MU1 * CE * CT * SK
P(f"\nSnow: sk {SK} kN/m2 (S: project D.1.2, zone III; open: snehovamapa.cz check), mu1(40) {MU1:.3f} (S: EN 1991-1-3 Tab 5.2) -> s {s_plan:.2f} kN/m2 plan;"
  " drift cases (ii)/(iii) 0.5*mu1 on one slope run as asymmetric cases")
QP = 0.57; CPE_W, CPE_L = 0.533, -0.133
P(f"Wind: qp {QP} kN/m2 (earlier hood study), cpe +{CPE_W}/{CPE_L} (EN 1991-1-4 Tab 7.4a, 40 deg, zones F-J averaged); project 0.85 checked as sensitivity")
P("Imposed: roof category H 0.75 kN/m2 (EN 1991-1-1 NA), not combined with snow; snow 0.80 governs. Hood service load 0.5 kN (guess).")
P("Roof build-up: 66.2 kg/m2 of slope incl. rafters (tiles 53.3 guess + battens, counter-battens, DHV, rafters; earlier roofload2.py)")

# ------------------------------------------------------------- rafter pair (ported from the 2026-12-09 slope study)
def kc(lrel, beta=0.2):
    k = 0.5 * (1 + beta * (lrel - 0.3) + lrel ** 2); return 1 / (k + math.sqrt(k * k - lrel * lrel))
def johansen(t1, t2, fh1, fh2, d, My, Fax):
    beta = fh2 / fh1
    a = fh1 * t1 * d; bb = fh2 * t2 * d
    c = fh1 * t1 * d / (1 + beta) * (math.sqrt(beta + 2 * beta**2 * (1 + t2 / t1 + (t2 / t1)**2) + beta**3 * (t2 / t1)**2) - beta * (1 + t2 / t1))
    e = 1.05 * fh1 * t1 * d / (2 + beta) * (math.sqrt(2 * beta * (1 + beta) + 4 * beta * (2 + beta) * My / (fh1 * d * t1**2)) - beta)
    f = 1.05 * fh1 * t2 * d / (1 + 2 * beta) * (math.sqrt(2 * beta**2 * (1 + beta) + 4 * beta * (1 + 2 * beta) * My / (fh1 * d * t2**2)) - beta)
    gg = 1.15 * math.sqrt(2 * beta / (1 + beta)) * math.sqrt(2 * My * fh1 * d)
    rope = min(Fax / 4, 1.0 * min(c, e, f, gg))     # screws: rope effect <= 100 % of Johansen part
    return min(a, bb, c + 0, e + rope, f + rope, gg + rope)
COMP = [  # name, kg central, low, high, section X, 'DUCT' if on left slope at the casing (S: furnishings.md hood masses, guess:)
 ('OSB box', 35, 25, 45, 2350, None), ('sheet skin', 12, 8, 15, 2350, None), ('jekl 20x20 frame', 28, 20, 40, 2350, None),
 ('LED panel', 4.5, 3, 6, 2735, None), ('hood + motor', 25, 12, 40, 1725, None), ('casing + pipe', 27, 18, 40, 1725, 'DUCT'),
 ('planters', 24, 18, 30, 2735, None), ('cables etc.', 5, 2, 8, 2350, None)]
X_LP, X_RP, X_DUCT = 1275.0, 3425.0, 1725.0
def hood_split(which=1):
    L = R = D = 0.0
    for nm, c, lo, hi, X, sh in COMP:
        m = (lo, c, hi)[which]
        if sh: D += m; continue
        fl = min(max((X_RP - X) / (X_RP - X_LP), 0), 1); L += m * fl; R += m * (1 - fl)
    return L, R, D
Y_RAF = [201 + 875 * i for i in range(13)]
def lever_shares(y):
    for i in range(12):
        if Y_RAF[i] <= y <= Y_RAF[i + 1]:
            t = (y - Y_RAF[i]) / 875; return {i: 1 - t, i + 1: t}
    return {}
def hood_shares(yc, depth=400):
    tot = {}
    for y in (yc - depth / 2, yc + depth / 2):
        for k, v in lever_shares(y).items(): tot[k] = tot.get(k, 0) + v / 2
    return tot, lever_shares(yc)
def spread_shares(yc, rafters, k_beam_rigid=True):
    ys = np.array([Y_RAF[i] for i in rafters]); yb = ys.mean(); e = yc - yb
    return {i: 1 / len(ys) + e * (y - yb) / ((ys - yb)**2).sum() for i, y in zip(rafters, ys)}
def a_foot(X, side): return ((X - X_PL_L) if side == 'L' else (X_PL_R - X)) / COS
U = {'L': np.array([COS, SIN]), 'R': np.array([-COS, SIN])}
NIN = {'L': np.array([SIN, -COS]), 'R': np.array([-SIN, -COS])}
def foot(s): return np.array([-S_half, -R_rise]) if s == 'L' else np.array([S_half, -R_rise])
def pos_(s, z): return foot(s) + z * U[s]
def cr(r, F): return r[0] * F[1] - r[1] * F[0]
def elems(s, qv, qn, pts, n=160):
    out = []; dz = ELL / n
    for i in range(n):
        z = (i + .5) * dz; out.append((np.array([0, -qv]) * dz + NIN[s] * qn * dz, z))
    for Pk, z in pts: out.append((np.array([0, -Pk]), z))
    return out
def solve(EL, ER):
    FL = sum((F for F, z in EL), np.zeros(2)); FR = sum((F for F, z in ER), np.zeros(2))
    ML = sum(cr(pos_('L', z), F) for F, z in EL); MR = sum(cr(pos_('R', z), F) for F, z in ER)
    M = np.array([[0, 0, 1, 0, 1, 0], [1, 0, 0, 0, 0, 1], [-S_half, 0, R_rise, 0, 0, 0], [0, 0, 0, -1, -1, 0], [0, 1, 0, 0, 0, -1], [0, S_half, 0, -R_rise, 0, 0]], float)
    s = np.linalg.solve(M, [-FL[0], -FL[1], -ML, -FR[0], -FR[1], -MR]); return dict(zip(['Va', 'Vb', 'HA', 'HB', 'Cx', 'Cy'], s))
RB, RH = 100.0, 160.0; RA = RB * RH; RW = RB * RH**2 / 6; RI = RB * RH**3 / 12; ri = RH / math.sqrt(12)
def check(s, E_, rx, grade, kmod, Bw=RB):
    gr = GR[grade]; W_ = Bw * RH**2 / 6; A_ = Bw * RH
    F0 = np.array([rx['HA'], rx['Va']]) if s == 'L' else np.array([-rx['HB'], rx['Vb']])
    lr = (ELL / ri) / math.pi * math.sqrt(gr['fc0'] / gr['E05']); k_c = kc(lr)
    best = 0; Vf = 0
    for z in np.linspace(0, ELL, 241):
        Pp = foot(s) + z * U[s]; Fs = F0.copy(); M = cr(foot(s) - Pp, F0)
        for F, zz in E_:
            if zz <= z: Fs = Fs + F; M += cr(pos_(s, zz) - Pp, F)
        N = Fs @ U[s]; V = abs(Fs @ NIN[s])
        if z == 0: Vf = V
        u = max(N, 0) / A_ / (k_c * kmod * gr['fc0'] / GM) + abs(M) / W_ / (kmod * gr['fm'] / GM)
        best = max(best, u)
    tau = 1.5 * Vf / (0.67 * Bw * (RH - 40))      # guess: 40 mm birdsmouth, kcr 0.67
    return best, tau / (kmod * gr['fv'] / GM)
QP = 0.57; CPE_W, CPE_L = 0.533, -0.133      # wind as in earlier work (S: hood-shelf study); 0.85 project value run too
SK = 1.5; MU = 0.8 * (60 - 40) / 30          # S: D.1.2 zone III sk 1.5; S: EN 1991-1-3 mu1(40 deg)
s_plan = MU * SK                              # kN/m2 plan
def q_snow(full=True): return s_plan * COS * 0.875 * (1 if full else 0.5)   # N/mm along slope (vertical)
COMBOS = {'perm (kmod .6)': (1.35, 0, 0, 0, .6), 'snow-lead +0.6W (kmod .9)': (1.35, 1.5, .9, 0, .9),
          'wind-lead +0.5S (kmod 1.0)': (1.35, .75, 1.5, 0, 1.0), 'service-lead +0.5S (kmod .9)': (1.35, .75, 0, 1.5, .9)}
def rafter_case(roof_kgm2, linL, linR, grade, hood_frac=0.0, which=1, lid_kg=39.0, qp=QP, Bw_L=RB, Bw_R=RB, asym=False, extra_R=None):
    L_, R_, D_ = hood_split(which); tot = L_ + R_ + D_
    best = {}
    for cn, (fG, fS, fW, fQ, km) in COMBOS.items():
        for wd in ('left', 'right'):
            for sn in ((True, True), (True, False), (False, True)) if asym else ((True, True),):
                cp = (CPE_W, CPE_L) if wd == 'left' else (CPE_L, CPE_W)
                gL = (roof_kgm2 + linL) * g * 0.875 / 1000; gR = (roof_kgm2 + linR) * g * 0.875 / 1000
                pL = [(fG * hood_frac * L_ * g, a_foot(X_LP, 'L')), (fG * hood_frac * D_ * g, a_foot(X_DUCT, 'L'))]
                pR = [(fG * hood_frac * R_ * g, a_foot(X_RP, 'R'))]
                if extra_R:
                    # Lid edge is inside these reactions. Do not add it again.
                    pR.extend((fG * Pk, z) for Pk, z in extra_R)
                else:
                    pR.append((fG * lid_kg * g, (X_PL_R - X_LID) / COS))
                if fQ: pL.append((fQ * 500 * hood_frac * (L_ + D_) / tot, a_foot(X_LP, 'L'))); pR.append((fQ * 500 * hood_frac * R_ / tot, a_foot(X_RP, 'R')))
                EL = elems('L', fG * gL + fS * q_snow(sn[0]), fW * qp * cp[0] * 0.875, pL)
                ER = elems('R', fG * gR + fS * q_snow(sn[1]), fW * qp * cp[1] * 0.875, pR)
                rx = solve(EL, ER)
                for s, E_, Bw in (('L', EL, Bw_L), ('R', ER, Bw_R)):
                    u, us = check(s, E_, rx, grade, km, Bw)
                    k = s
                    if k not in best or u > best[k][0]: best[k] = (u, us, cn, rx['HA'])
    return best
def defl_fin(roof_kgm2, lin, grade, hood_frac, side, which=1, kdef=0.6, Bw=RB, lid_kg=39.0, extra_R=None):
    gr = GR[grade]; E = gr['E']; I_ = Bw * RH**3 / 12; x = np.linspace(0, ELL, 401)
    qG = (roof_kgm2 + lin) * g * 0.875 / 1000 * COS; qS = q_snow() * COS
    wudl = lambda qq: qq * x * (ELL**3 - 2 * ELL * x**2 + x**3) / (24 * E * I_)
    def wpt(Pp, a):
        bb = ELL - a
        return np.where(x <= a, Pp * bb * x * (ELL**2 - bb**2 - x**2) / (6 * E * I_ * ELL), Pp * a * (ELL - x) * (ELL**2 - a**2 - (ELL - x)**2) / (6 * E * I_ * ELL))
    L_, R_, D_ = hood_split(which)
    if side == 'L':
        pts = [(hood_frac * L_ * g * COS, a_foot(X_LP, 'L')), (hood_frac * D_ * g * COS, a_foot(X_DUCT, 'L'))]
    elif extra_R:
        pts = [(hood_frac * R_ * g * COS, a_foot(X_RP, 'R'))] + [(Pk * COS, z) for Pk, z in extra_R]
    else:
        pts = [(hood_frac * R_ * g * COS, a_foot(X_RP, 'R')), (lid_kg * g * COS, (X_PL_R - X_LID) / COS)]
    wP = sum(wpt(Pp, a) for Pp, a in pts)
    f = 1 + 0.96 * (E / gr['G']) * (RH / ELL)**2      # shear deflection add-on
    fin = (wudl(qG) * (1 + kdef) + wP * (1 + kdef) + wudl(qS)) * f
    return fin.max()

ROOF = 66.2
linL = sum(LIN['L'].values()) + BOARD_SELF / 0.875 + 0.160 * NAT * (1 - 100 / B_RAF)
linR = sum(LIN['R'].values()) + (FR_SELF + (2 * N_HANG) * PLATE_KG / (L_FR / 1000)) / 0.875 + 0.160 * NAT * (1 - 100 / B_RAF)
P(f"\nTotal lining on the rafters incl. new timber and bay wool: left {linL:.1f}, right {linR:.1f} kg/m2")
P("\n== Hood shelf shares (S: furnishings.md, posts Y 8560/8960, lever rule) ==")
sh, _ = hood_shares(8760)
P("  " + ", ".join(f"rafter idx {k} (Y {Y_RAF[k]}): {v:.1%}" for k, v in sorted(sh.items())))
r3 = sh.get(10, 0); r4 = sh.get(9, 0)
P(f"  rafter 3 from the kitchen gable = idx 10 share {r3:.2f}; rafter 4 = idx 9 share {r4:.2f}")
P("\n== Real rafters 100/160 C24, EN 1995 6.3.2 bending+compression, shear at foot ==")
RES = {}
for nm, frac in (('typical (no hood)', 0.0), ('rafter 3 (hood)', r3), ('rafter 4 (hood)', r4)):
    b = rafter_case(ROOF, linL, linR, 'C24', hood_frac=frac, asym=True, lid_kg=LID_KG)
    for s in ('L', 'R'):
        u, us, cn, _ = b[s]
        RES[(nm, s)] = (u, us)
        P(f"  {nm:18s} {s}: bending+compr {u:.2f}, shear {us:.2f}  [{cn}]")
        ut(f"Rafter {nm}, {'left' if s=='L' else 'right'} slope: bending + compression", u, cn)
        ut(f"Rafter {nm}, {'left' if s=='L' else 'right'} slope: shear at foot", us, "guess: 40 mm birdsmouth")
    bw = rafter_case(ROOF, linL, linR, 'C24', hood_frac=frac, qp=0.85, lid_kg=LID_KG)
    P(f"     with project wind 0.85: L {bw['L'][0]:.2f} R {bw['R'][0]:.2f}")
P("\n== Rafter deflection w_fin (L/250 = %.1f mm, L/300 = %.1f) ==" % (ELL / 250, ELL / 300))
for nm, frac in (('typical', 0.0), ('rafter 3', r3), ('rafter 4', r4)):
    for s, lin in (('L', linL), ('R', linR)):
        for sc in (1, 2):
            w = defl_fin(ROOF, lin, 'C24', frac, s, kdef=KDEF[sc], lid_kg=LID_KG)
            P(f"  {nm:9s} {s} SC{sc}: w_fin {w:.1f} mm = L/{ELL/w:.0f}")
            if sc == 1: ut(f"Rafter {nm}, {'left' if s=='L' else 'right'}: w_fin / (L/250), SC1", w / (ELL / 250), f"{w:.1f} mm")
            else: P(f"            SC2 ratio {w/(ELL/250):.2f}")
# Rigips 4.70.11 condition: bending stress in supporting members <= 9 MPa (S: Rigips pozarni katalog 3/2025 p.96)
qk = (ROOF + linR) * g / 1000 * 0.875 * COS + s_plan * COS * COS * 0.875
sig_k = qk * ELL**2 / 8 / (100 * 160**2 / 6)
P(f"  characteristic (G+S, simple span) rafter bending stress {sig_k:.1f} MPa vs Rigips fire condition 9 MPa")
ut("Rafter characteristic bending stress vs Rigips 4.70.11 fire condition 9 MPa", sig_k / 9, "simple span, G+S, no hood")

# ------------------------------------------------------------- false rafter: FE beam on springs
E = C['E']; I_FR = FR_B * FR_H**3 / 12; W_FR = FR_B * FR_H**2 / 6; A_FR = FR_B * FR_H
qG_R = sum(LIN['R'].values()) * g / 1000 * B_RAF / 1000 + FR_SELF * g / 1000   # N/mm vertical on one FR
qn, qt = qG_R * COS, qG_R * SIN
P_LID = LID_KG * g
s_lid = (X_LID - X_FR_TOP) / COS
P(f"\n== False rafter: load {qG_R:.3f} N/mm vertical -> normal {qn:.3f}, along slope {qt:.3f}; lid edge {P_LID:.0f} N at s {s_lid:.0f} ==")
T_TOT = qt * L_FR + P_LID * SIN
P(f"  total along-slope force per FR (char.) {T_TOT:.0f} N; ULS x1.35 {1.35*T_TOT:.0f} N")

def beam(supports, n=200):
    """Euler-Bernoulli FE, normal direction. supports: list of (s, k_N_per_mm). Returns reactions, M, w."""
    xs = np.linspace(0, L_FR, n + 1)
    for s, _ in supports + [(s_lid, 0)]:
        xs = np.sort(np.unique(np.append(xs, s)))
    ne = len(xs) - 1; K = np.zeros((2 * ne + 2,) * 2); F = np.zeros(2 * ne + 2)
    for e in range(ne):
        L = xs[e + 1] - xs[e]; k = E * I_FR / L**3 * np.array(
            [[12, 6 * L, -12, 6 * L], [6 * L, 4 * L * L, -6 * L, 2 * L * L], [-12, -6 * L, 12, -6 * L], [6 * L, 2 * L * L, -6 * L, 4 * L * L]])
        idx = [2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3]
        K[np.ix_(idx, idx)] += k
        F[idx] += qn * L * np.array([0.5, L / 12, 0.5, -L / 12])
    i_lid = int(np.where(np.isclose(xs, s_lid))[0][0]); F[2 * i_lid] += P_LID * COS
    Ks = K.copy(); nodes = []
    for s, kk in supports:
        i = int(np.where(np.isclose(xs, s))[0][0]); nodes.append(i); Ks[2 * i, 2 * i] += kk
    u = np.linalg.solve(Ks, F)
    R = [supports[j][1] * u[2 * i] for j, i in enumerate(nodes)]
    M = []
    for e in range(ne):
        L = xs[e + 1] - xs[e]; d = u[[2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3]]
        M.append(abs(E * I_FR / L**2 * (-6 * d[0] - 4 * L * d[1] + 6 * d[2] - 2 * L * d[3])))
    return R, max(M), u[0::2]

# plate hang-point stiffness (normal direction): screws in shear, 2 plates, 6 screws per plate end, 2 ends in series
d = 5.0
KSER = C['rm']**1.5 * d**0.8 / 30          # S: EN 1995-1-1 Tab 7.1 (screws d<=6 like nails, no predrill)
# screw pattern per plate end (x along the slope, y across the false-rafter depth from its mid-depth). guess: SPAX 5x60 as before.
#   ONE row (Petr's tentative choice) x 6 columns at a1 60 >= 10d; needs a plate >= 400.
#   row position: 100 deep -> mid-depth 50 (>= a4,t 35, top edge 50 >= a4,c 25); 80 deep -> 40 (>= 35, top edge 40 >= 25)
pos = [(x, 0.0) for x in (-150, -90, -30, 30, 90, 150)]
J = sum(x * x + y * y for x, y in pos); nsc = len(pos)
K_N = 2 * (nsc * KSER) / 2
# Seat is gone (Petr, 2026-12-11). Plates only. Overhang past the last plate is the foot.
cases = {'plates only': [(s, K_N) for s in S_PL]}
FRRES = {}
for nm, sup in cases.items():
    R, Mmax, w = beam(sup)
    FRRES[nm] = (R, Mmax, w)
    sig = 1.35 * Mmax / W_FR; fmd = 0.6 * C['fm'] / GM
    wrel = (w.max() - 0) * (1 + KDEF[1])
    P(f"  {nm}: reactions normal {[round(r) for r in R]} N; M_max {Mmax/1e3:.1f} Nm; ULS sigma {sig:.2f} MPa -> {sig/fmd:.2f}; w_fin incl. spring {wrel:.2f} mm")
    ut(f"False rafter 100/{FR_H:.0f} bending, plates only", sig / fmd, f"M_k {Mmax/1e3:.0f} Nm")
R, Mmax, w = FRRES['plates only']
SPAN_MAX = max(np.diff(list(S_PL) + [L_FR]))
P(f"  foot overhang {L_FR - S_PL[-1]:.0f} mm; FR sag (incl. screw slip) {max(w)*(1+KDEF[1]):.2f} mm")
ut("False rafter w_fin / (span/300) between plates", max(w) * (1 + KDEF[1]) / (SPAN_MAX / 300), "incl. screw slip")

# ------------------------------------------------------------- plates and screws
t_osb = 22.0; fh_osb = 65 * d**-0.7 * t_osb**0.1         # S: EN 1995-1-1 eq. 8.22
fh_t = 0.082 * C['rk'] * d**-0.3                          # S: EN 1995-1-1 eq. 8.16
My = 0.15 * 600 * d**2.6                                  # S: SPAX ETA-12/0114 My,k
lef = 60 - t_osb; Fax = 14.0 * d * lef                    # S: SPAX ETA-12/0114 fax,k ~ 14 N/mm2 (guess for rho 350)
FvRk = johansen(t_osb, lef, fh_osb, fh_t, d, My, Fax)
FvRd = 0.6 * FvRk / GM
P(f"\n== Plates (pair of OSB/3 22, {PLATE_W:.0f} x {PLATE_H:.0f}) and {nsc} x SPAX 5x60 per plate end ==\n  Fv,Rk {FvRk:.0f} N, Fv,Rd (kmod 0.6) {FvRd:.0f} N per screw")
LEVER = FR_H / 2 + GAP_FR_RAF + 80                              # FR group centroid -> rafter group centroid
Rn_max = max(FRRES['plates only'][0])
H_pt = T_TOT / N_HANG                                 # case (a): along-slope force shared by the hang points
for nmM, frac in (('sway (M = H L/2)', 0.5), ('cantilever (M = H L)', 1.0)):
    V = 1.35 * H_pt / 2; N = 1.35 * Rn_max / 2; M = V * LEVER * frac
    worst = max(math.hypot(V / nsc - M * y / J, N / nsc + M * x / J) for x, y in pos)
    P(f"  case (a), {nmM}: worst screw {worst:.0f} N -> {worst/FvRd:.2f}")
    ut(f"Plate screw group ({nsc} x SPAX 5x60 per plate end), case (a) {nmM}", worst / FvRd)
# plate in-plane bending and shear
Mpl = 1.35 * H_pt / 2 * LEVER * 0.5
sig_pl = Mpl / (t_osb * PLATE_W**2 / 6); tau_pl = 1.5 * 1.35 * max(H_pt, Rn_max) / 2 / (t_osb * PLATE_W)
ut("OSB plate in-plane bending (sway)", sig_pl / (0.6 * OSB['fm_in'] / OSB['GM']))
ut("OSB plate panel shear", tau_pl / (0.6 * OSB['fv_in'] / OSB['GM']))
ut("OSB plate tension across the gap (normal load)", 1.35 * Rn_max / 2 / (t_osb * PLATE_W) / (0.6 * OSB['ft'] / OSB['GM']))
P(f"  plate sigma_m {sig_pl:.2f}, tau {tau_pl:.3f} MPa; lever {LEVER:.0f} mm")
P(f"  Spacing (EN 1995 Tab 8.2, d=5 no predrill, timber): ONE row, a1 >= 10d=50 (60 used), a4,t >= 7d=35 from the FR underside ({50 if FR_H > 80 else 40} used), a4,c >= 5d=25 (FR top edge: {50 if FR_H > 80 else 40}); plate >= 6 x 60 + 2 x 50 end = 400")

# ------------------------------------------------------------- load-path cases for the along-slope force
k_rot = KSER * J
k_H = 2.0 / (LEVER**2 / (2 * k_rot) + 2 / (nsc * KSER))   # one hang point, two plates
# Splice: two plates in parallel, two screw groups (FR and rafter) in series.
K_TOP = (2 * N_SPLICE * KSER) / 2
P(f"\n== Along-slope force paths ==\n  hang point sway stiffness {k_H:.0f} N/mm (x{N_HANG} = {N_HANG*k_H:.0f}); splice joint axial {K_TOP:.0f} N/mm")
share_c = K_TOP / (K_TOP + N_HANG * k_H)
P(f"  plates only: each hang point {T_TOT/N_HANG:.0f} N char. The seat is removed.")
P(f"  tight top joint, if it were engaged: share {share_c:.0%} -> {share_c*T_TOT:.0f} N; with 1 mm slack the share drops to "
  f"{max(0, (T_TOT*K_TOP/(K_TOP+N_HANG*k_H)) - 1.0*N_HANG*k_H*K_TOP/(K_TOP+N_HANG*k_H))/T_TOT:.0%}")
# top joint sized for the full force (if tight)
Ft = 1.35 * T_TOT / 2 / nsc
ut("Top joint screws (pair of plates, 6 x SPAX 5x60 per end) for the full along-slope force, IF the across-slope pair is kept (it stays dropped)", Ft / FvRd)
# The joint that is built: two splice plates, not a beam support.
# Two screws into each member on each plate. The force passes through both
# groups; four screws govern. Bonus only.
n_group = 2 * N_SPLICE
Ft_splice = 1.35 * T_TOT / n_group
ut("Splice plates, along-slope pull (bonus, not a support)", Ft_splice / FvRd, f"2 plates x {N_SPLICE} SPAX 5x60 into each member")
TOP_PLATE_KG = 2 * (TOP_PLATE_L / 1000) * (TOP_PLATE_W / 1000) * 0.022 * 620
P(f"  splice 2 x {TOP_PLATE_W:.0f} x {TOP_PLATE_L:.0f} x 22: {TOP_PLATE_KG:.2f} kg per FR; FR length {L_FR:.0f} mm, mass {FR_SELF * L_FR / 1000:.2f} kg each")
# left rafter bending from that force near the apex: lever from apex ~ 250 mm, perpendicular-ish
M_top = 1.35 * T_TOT * math.sin(math.radians(80)) * 250 * (ELL - 250) / ELL
pass
# Plate reactions onto the right rafter. The lining the FR carries, the FR
# self-weight and the lid are inside these reactions, so they are not also a
# UDL or a lid point on the rafter. Roof, bay wool and the plates' own mass
# stay distributed. z is along the rafter from its foot.
# Each plate delivers the normal reaction and an equal share of the
# along-slope force; both have a vertical component.
Z_ON_RAFTER = [a_foot(x, 'R') for x in X_PLATES]
R_NORM = FRRES['plates only'][0]
H_EACH = T_TOT / N_HANG
P(f"\n== Rafter with FR plate reactions (lid through the FR) ==")
P(f"  stations from the rafter foot: {[round(z) for z in Z_ON_RAFTER]} mm")
P(f"  normal reactions {[round(r) for r in R_NORM]} N; along-slope share {H_EACH:.0f} N each")
lin_on_fr = sum(LIN['R'].values()) + FR_SELF / 0.875
linR_via_plates = linR - lin_on_fr
P(f"  right UDL kept on the rafter {linR_via_plates:.1f} kg/m2 (roof stays separate; {lin_on_fr:.1f} kg/m2 arrives at the plates)")
# Bob's study (cut-short, plates only, no ridge extension): FR bending 0.09,
# w_fin 0.99 mm, plate screws 0.32 / 0.52, rafter 3 right SC2 0.96, bending 0.58.
EXTRA_R = [(abs(r) * COS + H_EACH * SIN, z) for r, z in zip(R_NORM, Z_ON_RAFTER)]
P(f"  vertical point loads {[round(p) for p, _ in EXTRA_R]} N")
P("  Bob's cut-short study: FR bending 0.09, w_fin 0.99 mm, screws 0.32/0.52; rafter 3 right SC2 0.96, bending 0.58")
for nm, frac in (('typical (no hood)', 0.0), ('rafter 3 (hood)', r3), ('rafter 4 (hood)', r4)):
    b = rafter_case(ROOF, linL, linR_via_plates, 'C24', hood_frac=frac, asym=True, lid_kg=0, extra_R=EXTRA_R)
    for s in ('L', 'R'):
        u, us, cn, _ = b[s]
        P(f"  {nm:18s} {s}: bending+compr {u:.2f}, shear {us:.2f}  [{cn}]")
        ut(f"Rafter {nm} with FR reactions, {'left' if s=='L' else 'right'}: bending + compression", u, cn)
    for sc in (1, 2):
        w = defl_fin(ROOF, linR_via_plates, 'C24', frac, 'R', kdef=KDEF[sc], lid_kg=0, extra_R=EXTRA_R)
        P(f"    right SC{sc}: w_fin {w:.1f} mm = L/{ELL/max(w,1e-6):.0f}")
        if sc == 2 and nm.startswith('rafter 3'):
            ut("Rafter 3 right with FR reactions: w_fin / (L/250), SC2", w / (ELL / 250), f"{w:.1f} mm")

# ------------------------------------------------------------- hangers: loads, Table 1 and the hanger screws
P("\n== Load check vs Rigips Table 1: LEFT 4.70.19 (S: TL 2/2024 p.28-29), RIGHT 4.70.14 (S: TL 2/2024 p.12-13). NOT a compliance claim ==")
NH_STO = 5.5 + 14.0   # NaturHeld + StoSilent: the "extra load" in Table 1 terms (guess: Rigips counts everything beyond the listed board build-up as extra)
TABLE = {  # construction weight kg/m2 (S p.28), max extra load by Y column 750/900/1000/1200 (S p.29: 20 or 5)
    '1x RF 12.5': (14.0, {750: 20, 900: 20, 1000: 20, 1200: 20}),
    '1x RF 15':   (16.0, {750: 20, 900: 20, 1000: 5, 1200: 5}),
    '2x RF 12.5': (24.0, {750: 20, 900: 5, 1000: 5, 1200: 5})}
Y_COL = 900   # Y = rafter spacing 875 lies between the 750 and 900 columns; the next column up (900) is used. 750 would need Y <= 750.
for side, nm, nb in (('L', '1x RF 12.5', 1), ('R', '2x RF 12.5', 2)):
    lin = LIN[side]; vals = list(lin.values()); wool = vals[-1]
    tot_nowool = sum(vals) - wool; tot = sum(vals)
    cw, lim = TABLE[nm]
    allowed = cw + lim[Y_COL]
    if side == 'R':
        # 4.70.14: Table 1 is "pro vodorovnou cast konstrukce"; "Vsechny plochy ve sklonu maji max. dovolene dodatecne pritizeni 5 kg/m2" (S: TL p.13)
        allowed = cw + 5
    P(f"  {'left, 4.70.19' if side == 'L' else 'right, 4.70.14'} ({nm}): layers and weights kg/m2 of slope:")
    for k, v in lin.items(): P(f"      {v:6.2f}  {k}")
    P(f"    carried by the CD grid and hangers: {tot_nowool:.1f} kg/m2 without the wool on the foil, {tot:.1f} with it (guess: wool 12.4 kg/m3)")
    if side == 'L':
        P(f"    table: construction {cw:.0f} + max extra {lim[Y_COL]} (column Y {Y_COL}; 750 column would allow +{lim[750]}) = {allowed:.0f} kg/m2")
        lim_ex = lim[Y_COL]
    else:
        P(f"    Table 1 grid (horizontal part only): construction {cw:.0f} + max extra {lim[Y_COL]} (column Y {Y_COL}) = {cw + lim[Y_COL]:.0f} kg/m2; but on a SLOPE the note caps the extra load at +5 -> allowed {allowed:.0f} kg/m2")
        lim_ex = 5
    P(f"    extra load as we count it (StoSilent + NaturHeld) {NH_STO:.1f} kg/m2 vs allowed extra {lim_ex} -> {NH_STO / lim_ex:.2f} x")
    P(f"    total {tot_nowool:.1f} / {tot:.1f} vs allowed {allowed:.0f} -> {tot_nowool / allowed:.2f} / {tot / allowed:.2f}")
    ut(f"Rigips Table 1 total weight {'left 4.70.19' if side == 'L' else 'right 4.70.14 (slope cap +5)'} {nm}: ours (no wool) / allowed {allowed:.0f} kg/m2", tot_nowool / allowed, f"with wool {tot / allowed:.2f}; extra {NH_STO / lim_ex:.2f} x its limit")
    if side == 'R':
        for cs in (500.0, 400.0):
            area = B_RAF / 1000 * cs / 1000
            P(f"    hanger capacity S (pozarni katalog p.103): 15 kg per hanger (150 mm hanger, R 40) -> load / 15 kg = {tot_nowool*area/15:.2f} (no wool), {tot*area/15:.2f} (with wool) at CD {cs:.0f}")
    for cs in (500.0, 400.0):
        area = B_RAF / 1000 * cs / 1000
        P(f"    per hanger at CD {cs:.0f} x rafters {B_RAF:.0f}: area {area:.4f} m2 -> {tot_nowool*area:.1f} kg (no wool), {tot*area:.1f} kg (with wool)")
P("  Per-hanger load that Rigips's own table already accepts (allowed kg/m2 x Y x 0.5 m CD spacing), for comparison:")
for nm, (cw, lim) in TABLE.items():
    for Y, ex in lim.items():
        P(f"    {nm:11s} Y {Y:5d}: ({cw:.0f}+{ex}) x {Y/1000:.2f} x 0.5 = {(cw+ex)*Y/1000*0.5:.1f} kg")
P("  Wool thickness: 4.70.19 sheet says system valid for total mineral wool up to 400 mm (S p.28/29, rafter 160); the 4.70.14 pages (p.12-13) give no total-wool limit. "
  f"Left: 160 + {T_ROOM_RAF_L - T_BOARD_BACK_L - 41:.0f} (foil to rafter underside) = {160 + T_ROOM_RAF_L - T_BOARD_BACK_L - 41:.0f} mm; "
  f"right: 160 + {T_ROOM_RAF_R - T_BOARD_BACK_R - 41:.0f} = {160 + T_ROOM_RAF_R - T_BOARD_BACK_R - 41:.0f} mm (wool above the foil, rafter top to foil) -> right exceeds 400")

P("\n== Hanger screws, nastavec (left) and zaves krokvovy (right) (guess: 2 x FN 4.8x35, S katalog 2025 'vrut do svislych zavesu' KB515707; thin steel strap, single shear) ==")
fh_fn = 0.082 * C['rk'] * d_fn**-0.3
My_fn = 0.3 * 600 * d_fn**2.6                            # guess: fu 600 N/mm2 (not given)
t1 = 35.0 - 3.0                                           # penetration into the timber, guess 3 mm strap + head
Fv_fn = min(0.4 * fh_fn * t1 * d_fn, 1.15 * math.sqrt(2 * My_fn * fh_fn * d_fn))
Fv_fn_d = 0.6 * Fv_fn / GM
for side, nm in (('R', 'right'), ('L', 'left')):
    kg = sum(LIN[side].values()) * B_RAF / 1000 * 0.5 + 0.0
    F = 1.35 * kg * g
    P(f"  {nm}: hanger load {kg:.1f} kg ULS {F:.0f} N, 2 screws Fv,Rd {2*Fv_fn_d:.0f} N (per screw {Fv_fn_d:.0f}) -> {F/(2*Fv_fn_d):.2f}  (loads perpendicular to grain; screw edge distances per above)")
    ut(f"Hanger screws 2 x FN 4.8x35 lateral ({nm}, guess: fu 600, no moment from the strap)", F / (2 * Fv_fn_d), "Rigips declares the hanger; this is only an EC5 sanity check")

# ------------------------------------------------------------- supporting members' bending stress (Rigips 4.70.14-19: <= 9 MPa, width >= 40)
qkFR = qG_R * 1000 / 1000 * COS + s_plan * COS * COS * B_RAF / 1000   # N/mm normal, characteristic G + S
span_max = max(np.diff(S_PL))
sig_FR = qkFR * span_max**2 / 8 / W_FR
P(f"\n== Supporting-member condition (S: Rigips pozarni katalog 3/2025 p.97: bending stress <= 9 MPa, width >= 40 mm) ==")
P(f"  false rafter 100/{FR_H:.0f}: characteristic G+S bending stress, simple span {span_max:.0f} mm: {sig_FR:.2f} MPa; rafter {sig_k:.1f} MPa")
ut(f"False rafter characteristic bending stress vs 9 MPa", sig_FR / 9, "simple span between plates, G+S")

P("\n== Thermal / dew point ==")
P("  Foil plane and room faces unchanged: the foil stays 41 mm above the board back (right t 170 / left t 157.5), so under-rafter wool is unchanged: left 147, right 423.75 mm. R-CD 27 mm sits below the foil (13 mm to spare).")

P("\n== Utilisation summary ==")
for nm, u, note in UT:
    P(f"| {nm} | {u:.2f} | {'OK' if u <= 1 else 'FAIL'} | {note} |")
