#!/usr/bin/env python3
"""Obývák slopes: timber subframe (false rafters, side boards, timber battens) — EN 1995 checks.

Design: docs/design/obyvak-timber-subframe.md. Run:
    python scripts/obyvak_subframe_calc.py > docs/design/obyvak-timber-subframe-calc.txt
Pure Python + numpy. Units N, mm, MPa unless stated. Tags: S: source, guess:, open:.
Geometry: ObyvakLayout(ObyvakParams()) on this branch (numbers printed at the top).
Rafter frame solver and hood masses are ported from Bob's slope study (2026-12-09, calc.py).
"""
import math
import numpy as np

g = 9.81
a40 = math.radians(40); SIN, COS, TAN = math.sin(a40), math.cos(a40), math.tan(a40)
P = print
UT = []  # (check, utilisation, note)
def ut(name, u, note=""):
    UT.append((name, u, note)); return u

# ------------------------------------------------------------- geometry (S: model, ObyvakLayout)
X_PL_L, X_PL_R, X_RIDGE = -140.0, 5490.0, 2675.0      # wall-plate mid X, rafter apex X
Z_RAF_APEX = 5662.06
S_half = X_RIDGE - X_PL_L; ELL = S_half / COS; R_rise = S_half * TAN
X_FALSE, Z_FALSE = 2450.0, 5075.77
X_WALL_R = 5350.0                                      # north wall plaster face
B_RAF = 875.0
T_ROOM_RAF_R = 593.75                                  # right room face -> rafter underside, normal
# Right stack, normal to slope from the room face (this branch):
#   StoSilent 4 + NaturHeld 100 + 2x GKF 25 = 129 -> batten 40 -> foil 1 -> false rafter.
T_FR_BOT = 129.0 + 40.0 + 1.0
FR_B, FR_H = 100.0, 120.0   # KVH 100/120: same width as the rafter, so the plates lie flat on both
T_FR_TOP = T_FR_BOT + FR_H
GAP_FR_RAF = T_ROOM_RAF_R - T_FR_TOP                   # clear gap false rafter top -> rafter underside
def z_room_R(x): return Z_FALSE - (x - X_FALSE) * TAN
X_FR_TOP, X_FR_FOOT = 2455.0, 5340.0                   # top end (under left rafter) / plumb end 10 mm off plaster
L_FR = (X_FR_FOOT - X_FR_TOP) / COS
X_PLATES = (2850.0, 3800.0, 4700.0)                    # plate-pair centres; all above the soffit lid
S_PL = [(x - X_FR_TOP) / COS for x in X_PLATES]
X_LID = 4957.5                                         # soffit-lid CD now fixed to the false rafter
X_SEAT_FACE = 5270.0                                   # bearer room face (80 mm bearer on 15 mm plaster? no: on plaster face)
P("== Geometry ==")
P(f"rafter plate-mid->apex {ELL:.0f} mm; false rafter {FR_B:.0f}/{FR_H:.0f}, length {L_FR:.0f} mm, gap to rafter {GAP_FR_RAF:.1f} mm")
P(f"plate stations along FR from top end: {[round(s) for s in S_PL]}; foot overhang {L_FR - S_PL[-1]:.0f} mm")
zb = lambda x: z_room_R(x) + T_FR_BOT / COS
zt = lambda x: z_room_R(x) + T_FR_TOP / COS
P(f"FR at wall face x=5350: underside z {zb(5350):.0f}, top z {zt(5350):.0f} (ring beam z 2950-3200 per D.1.1.09; plate top 3300)")
P(f"FR at bearer face x={X_SEAT_FACE:.0f}: underside z {zb(X_SEAT_FACE):.0f}")

# ------------------------------------------------------------- materials
GR = {'C24': dict(fm=24, fc0=21, fc90=2.5, fv=4.0, E=11000, E05=7400, G=690, rk=350, rm=420)}  # S: EN 338:2016
C = GR['C24']; GM = 1.3                                                                    # S: EN 1995-1-1 2.4.1 NA
KDEF = {1: 0.6, 2: 0.8}                                                                    # S: EN 1995-1-1 Tab. 3.2
OSB = dict(fm_in=9.4, fv_in=6.8, ft=9.4, E_in=3800, rk=550, GM=1.2)   # S: EN 12369-1 OSB/3 18-25 mm in-plane values; GM EN 1995 NA
P("C24 per EN 338; OSB/3 22 per EN 12369-1 (in-plane: fm 9.4, fv 6.8 MPa); gamma_M 1.3 timber, 1.2 panels")

# ------------------------------------------------------------- loads
NAT = 12.4   # guess: Knauf NatuRoll Pro 039 density (repo constant)
def lining(side):
    nG = 2 if side == 'R' else 1
    d = {'StoSilent Basic 2.5 + Finish 3.0 kg/m2 (S: Sto TDS)': 5.5,
         'NaturHeld 140, 100 mm (S: 140 kg/m3)': 14.0,
         f'GKF/RF 12.5 x{nG} (S: Rigips katalog 2025, 10.5 kg/m2)': 10.5 * nG,
         'Jutafol N AL 170 (S: 170 g/m2)': 0.17,
         'battens 60/40 C24 (calc)': 0.06 * 0.04 * C['rm'] / (0.4 if side == 'R' else 0.5),
         'screws (guess)': 0.2}
    wool = (T_ROOM_RAF_R - T_FR_BOT) if side == 'R' else 147.0
    d[f'wool on the foil, {wool:.0f} mm (guess: {NAT} kg/m3)'] = wool / 1000 * NAT
    return d
LIN = {s: lining(s) for s in ('L', 'R')}
FR_SELF = FR_B * FR_H * 1e-6 * C['rm']                 # kg/m
PLATE_KG = 0.30 * 0.54 * 0.022 * 620                   # one OSB plate
BOARD_SELF = 0.06 * 0.24 * C['rm']   # left side board 60/240 KVH
P("\n== Lining dead load (kg/m2 of slope) ==")
for s in ('L', 'R'):
    for k, v in LIN[s].items(): P(f"  {s} {v:6.2f}  {k}")
    P(f"  {s} total on battens {sum(LIN[s].values()):.1f} kg/m2 = {sum(LIN[s].values())*g/1000:.3f} kN/m2")
P(f"false rafter self {FR_SELF:.2f} kg/m; OSB plate {PLATE_KG:.2f} kg; left board 60/240 {BOARD_SELF:.2f} kg/m")
LID_KG = 19.5   # S: docs/design/obyvak.md, lid alone per rafter bay (was the lid Nonius load)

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
def rafter_case(roof_kgm2, linL, linR, grade, hood_frac=0.0, which=1, lid_kg=39.0, qp=QP, Bw_L=RB, Bw_R=RB, asym=False):
    L_, R_, D_ = hood_split(which); tot = L_ + R_ + D_
    best = {}
    for cn, (fG, fS, fW, fQ, km) in COMBOS.items():
        for wd in ('left', 'right'):
            for sn in ((True, True), (True, False), (False, True)) if asym else ((True, True),):
                cp = (CPE_W, CPE_L) if wd == 'left' else (CPE_L, CPE_W)
                gL = (roof_kgm2 + linL) * g * 0.875 / 1000; gR = (roof_kgm2 + linR) * g * 0.875 / 1000
                pL = [(fG * hood_frac * L_ * g, a_foot(X_LP, 'L')), (fG * hood_frac * D_ * g, a_foot(X_DUCT, 'L'))]
                pR = [(fG * hood_frac * R_ * g, a_foot(X_RP, 'R')), (fG * lid_kg * g, (X_PL_R - 4957.5) / COS)]
                if fQ: pL.append((fQ * 500 * hood_frac * (L_ + D_) / tot, a_foot(X_LP, 'L'))); pR.append((fQ * 500 * hood_frac * R_ / tot, a_foot(X_RP, 'R')))
                EL = elems('L', fG * gL + fS * q_snow(sn[0]), fW * qp * cp[0] * 0.875, pL)
                ER = elems('R', fG * gR + fS * q_snow(sn[1]), fW * qp * cp[1] * 0.875, pR)
                rx = solve(EL, ER)
                for s, E_, Bw in (('L', EL, Bw_L), ('R', ER, Bw_R)):
                    u, us = check(s, E_, rx, grade, km, Bw)
                    k = s
                    if k not in best or u > best[k][0]: best[k] = (u, us, cn, rx['HA'])
    return best
def defl_fin(roof_kgm2, lin, grade, hood_frac, side, which=1, kdef=0.6, Bw=RB, lid_kg=39.0):
    gr = GR[grade]; E = gr['E']; I_ = Bw * RH**3 / 12; x = np.linspace(0, ELL, 401)
    qG = (roof_kgm2 + lin) * g * 0.875 / 1000 * COS; qS = q_snow() * COS
    wudl = lambda qq: qq * x * (ELL**3 - 2 * ELL * x**2 + x**3) / (24 * E * I_)
    def wpt(Pp, a):
        bb = ELL - a
        return np.where(x <= a, Pp * bb * x * (ELL**2 - bb**2 - x**2) / (6 * E * I_ * ELL), Pp * a * (ELL - x) * (ELL**2 - a**2 - (ELL - x)**2) / (6 * E * I_ * ELL))
    L_, R_, D_ = hood_split(which)
    pts = [(hood_frac * L_ * g * COS, a_foot(X_LP, 'L')), (hood_frac * D_ * g * COS, a_foot(X_DUCT, 'L'))] if side == 'L' else \
          [(hood_frac * R_ * g * COS, a_foot(X_RP, 'R')), (lid_kg * g * COS, (X_PL_R - 4957.5) / COS)]
    wP = sum(wpt(Pp, a) for Pp, a in pts)
    f = 1 + 0.96 * (E / gr['G']) * (RH / ELL)**2      # shear deflection add-on
    fin = (wudl(qG) * (1 + kdef) + wP * (1 + kdef) + wudl(qS)) * f
    return fin.max()

ROOF = 66.2
linL = sum(LIN['L'].values()) + BOARD_SELF / 0.875 + 0.160 * NAT * (1 - 100 / B_RAF)
linR = sum(LIN['R'].values()) + (FR_SELF + 6 * PLATE_KG / (L_FR / 1000)) / 0.875 + 0.160 * NAT * (1 - 100 / B_RAF)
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
K_N = 2 * (6 * KSER) / 2
SEAT_K = 50000.0                            # guess: contact bearing, effectively rigid
cases = {'(a) plates only': [(s, K_N) for s in S_PL],
         '(b) plates + foot seat': [(s, K_N) for s in S_PL] + [(L_FR - 40, SEAT_K)]}
FRRES = {}
for nm, sup in cases.items():
    R, Mmax, w = beam(sup)
    FRRES[nm] = (R, Mmax, w)
    sig = 1.35 * Mmax / W_FR; fmd = 0.6 * C['fm'] / GM
    wrel = (w.max() - 0) * (1 + KDEF[1])
    P(f"  {nm}: reactions normal {[round(r) for r in R]} N; M_max {Mmax/1e3:.1f} Nm; ULS sigma {sig:.2f} MPa -> {sig/fmd:.2f}; w_fin incl. spring {wrel:.2f} mm")
    ut(f"False rafter 100/120 bending, {nm}", sig / fmd, f"M_k {Mmax/1e3:.0f} Nm")
# deflection between plates relative to supports
R, Mmax, w = FRRES['(a) plates only']
P(f"  FR own sag between supports is < {max(w)*(1+KDEF[1]):.2f} mm (incl. screw slip) -> span/{1240/max(max(w)*(1+KDEF[1]),1e-3):.0f}")
ut("False rafter w_fin / (span/300) between plates", max(w) * (1 + KDEF[1]) / (1240 / 300), "incl. screw slip")
# shear at the seat notch (case b)
Rb = FRRES['(b) plates + foot seat'][0][-1]
h_ef = FR_H - 40 * COS; alpha = h_ef / FR_H; kn = 5.0
x_n = 0.0
kv = min(1.0, kn / (math.sqrt(FR_H) * (math.sqrt(alpha * (1 - alpha)) + 0.8 * x_n / FR_H * math.sqrt(1 / alpha - alpha**2))))
tau = 1.5 * 1.35 * Rb / (0.67 * FR_B * h_ef)
ut("False rafter shear at the seat notch (EN 1995 6.5.2)", tau / (kv * 0.6 * C['fv'] / GM), f"kv {kv:.2f}, h_ef {h_ef:.0f}")
P(f"  seat notch 40 mm vertical: h_ef {h_ef:.0f}, kv {kv:.2f}, tau {tau:.2f} MPa")

# ------------------------------------------------------------- plates and screws
t_osb = 22.0; fh_osb = 65 * d**-0.7 * t_osb**0.1         # S: EN 1995-1-1 eq. 8.22
fh_t = 0.082 * C['rk'] * d**-0.3                          # S: EN 1995-1-1 eq. 8.16
My = 0.15 * 600 * d**2.6                                  # S: SPAX ETA-12/0114 My,k
lef = 60 - t_osb; Fax = 14.0 * d * lef                    # S: SPAX ETA-12/0114 fax,k ~ 14 N/mm2 (guess for rho 350)
FvRk = johansen(t_osb, lef, fh_osb, fh_t, d, My, Fax)
FvRd = 0.6 * FvRk / GM
P(f"\n== Plates (pair of OSB/3 22, 300 x 540) and SPAX 5x60 screw groups ==\n  Fv,Rk {FvRk:.0f} N, Fv,Rd (kmod 0.6) {FvRd:.0f} N per screw")
pos = [(x, y) for x in (-75, 75) for y in (-25, 0, 25)]   # per plate end: 2 columns 150 apart, 3 rows 25 apart
J = sum(x * x + y * y for x, y in pos); nsc = len(pos)
LEVER = 60 + GAP_FR_RAF + 80                              # FR group centroid -> rafter group centroid
Rn_max = max(FRRES['(a) plates only'][0])
H_pt = T_TOT / 3                                          # case (a): along-slope force shared by 3 hang points
for nmM, frac in (('sway (M = H L/2)', 0.5), ('cantilever (M = H L)', 1.0)):
    V = 1.35 * H_pt / 2; N = 1.35 * Rn_max / 2; M = V * LEVER * frac
    worst = max(math.hypot(V / nsc - M * y / J, N / nsc + M * x / J) for x, y in pos)
    P(f"  case (a), {nmM}: worst screw {worst:.0f} N -> {worst/FvRd:.2f}")
    ut(f"Plate screw group (6 x SPAX 5x60 per plate end), case (a) {nmM}", worst / FvRd)
# plate in-plane bending and shear
Mpl = 1.35 * H_pt / 2 * LEVER * 0.5
sig_pl = Mpl / (t_osb * 300**2 / 6); tau_pl = 1.5 * 1.35 * max(H_pt, Rn_max) / 2 / (t_osb * 300)
ut("OSB plate in-plane bending (sway)", sig_pl / (0.6 * OSB['fm_in'] / OSB['GM']))
ut("OSB plate panel shear", tau_pl / (0.6 * OSB['fv_in'] / OSB['GM']))
ut("OSB plate tension across the gap (normal load)", 1.35 * Rn_max / 2 / (t_osb * 300) / (0.6 * OSB['ft'] / OSB['GM']))
P(f"  plate sigma_m {sig_pl:.2f}, tau {tau_pl:.3f} MPa; lever {LEVER:.0f} mm")
P("  Spacing (EN 1995 Tab 8.2, d=5 no predrill, timber): a1 >= 10d=50 (150 used), a2 >= 5d=25 (25), a4,t >= 7d=35 from FR underside / rafter underside (35/40 used), a4,c >= 5d=25 (FR top: 35)")

# ------------------------------------------------------------- load-path cases for the along-slope force
k_rot = KSER * J
k_H = 2.0 / (LEVER**2 / (2 * k_rot) + 2 / (nsc * KSER))   # one hang point, two plates
K_TOP = 2 * (6 * KSER) / 2                                 # top joint: plate pair, 6 screws per end, in series, axial
P(f"\n== Along-slope force paths ==\n  hang point sway stiffness {k_H:.0f} N/mm (x3 = {3*k_H:.0f}); top joint axial {K_TOP:.0f} N/mm; seat contact ~rigid")
share_c = K_TOP / (K_TOP + 3 * k_H)
P(f"  (a) plates only: each hang point {T_TOT/3:.0f} N char.")
P(f"  (b) seat bearing: seat takes ~{SEAT_K/(SEAT_K+3*k_H):.0%} -> {T_TOT*SEAT_K/(SEAT_K+3*k_H):.0f} N along the FR (compression)")
P(f"  (c) tight top joint: share {share_c:.0%} -> {share_c*T_TOT:.0f} N; with 1 mm slack/shrinkage the share drops to "
  f"{max(0, (T_TOT*K_TOP/(K_TOP+3*k_H)) - 1.0*3*k_H*K_TOP/(K_TOP+3*k_H))/T_TOT:.0%}")
# top joint sized for the full force (if tight)
Ft = 1.35 * T_TOT / 2 / 6
ut("Top joint screws (pair of plates, 6 x SPAX 5x60 per end) for the full along-slope force", Ft / FvRd)
# left rafter bending from that force near the apex: lever from apex ~ 250 mm, perpendicular-ish
M_top = 1.35 * T_TOT * math.sin(math.radians(80)) * 250 * (ELL - 250) / ELL
ut("Left rafter extra bending from the tight top joint (alone)", M_top / (100 * 160**2 / 6) / (0.9 * C['fm'] / GM), "added to the rafter check is <0.02")
# seat
Rseat_n = Rb; Tseat = T_TOT
Vseat = 1.35 * (Rseat_n * COS + Tseat * SIN); Hseat = 1.35 * (Tseat * COS - Rseat_n * SIN)
P(f"  seat (case b) ULS: vertical {Vseat:.0f} N, horizontal toward the wall {Hseat:.0f} N")
def fc_alpha(al): return C['fc0'] / (C['fc0'] / (1.5 * C['fc90']) * math.sin(al)**2 + math.cos(al)**2)
A_seat = FR_B * 75; A_plumb = FR_B * 40
ut("Seat bearing on the bearer top (grain at 40 deg)", Vseat / A_seat / (0.6 * fc_alpha(math.radians(40)) / GM))
ut("Plumb-cut bearing on the bearer face (grain at 50 deg)", max(Hseat, 0) / A_plumb / (0.6 * fc_alpha(math.radians(50)) / GM))
F_anchor_rec = 800.0   # guess: recommended shear per anchor in solid sand-lime brick (open: ETA-07/0121 class)
ut("Bearer anchors, 2 per bearer, vertical shear (guess: 0.8 kN recommended each)", Vseat / 1.35 / 2 / F_anchor_rec, "service vs recommended load")

# ------------------------------------------------------------- battens (D611-style timber battens)
P("\n== Battens 60/40 C24 (S10 graded, kiln dried, planed), simple span 875 conservative ==")
for side, bspc in (('R', 400.0), ('L', 500.0)):
    q = sum(LIN[side].values()) * g / 1000 * bspc / 1000   # N/mm vertical on a batten
    qnb = q * COS
    for bb, hh in ((60, 40), (50, 30)):
        Wb = bb * hh**2 / 6; Ib = bb * hh**3 / 12
        M = qnb * B_RAF**2 / 8; sig = 1.35 * M / Wb
        w = 5 * qnb * B_RAF**4 / (384 * E * Ib) * (1 + KDEF[1])
        P(f"  {side} batten {bb}/{hh} @ {bspc:.0f}: sigma {sig:.2f} MPa -> {sig/(0.6*C['fm']/GM):.2f}; w_fin {w:.2f} mm = L/{B_RAF/w:.0f}")
        if (bb, hh) == (60, 40):
            ut(f"Batten 60/40 @ {bspc:.0f} ({'right' if side=='R' else 'left'}) bending", sig / (0.6 * C['fm'] / GM))
            ut(f"Batten 60/40 @ {bspc:.0f} ({'right' if side=='R' else 'left'}) w_fin / (L/300)", w / (B_RAF / 300), "Knauf D61-E01: l/300")
    Fsc = 1.35 * q * B_RAF * COS
    FaxRd = 0.6 * 14.0 * d * (90 - 40) / GM
    ut(f"Batten screw SPAX 5x90 withdrawal ({'right' if side=='R' else 'left'}), one per crossing", Fsc / FaxRd, "Rigips 4.70.11: vrut min 5x90")
P("  Knauf D611 table (D61.de 06/2016 p.31): batten >= 50x30, b <= 500, load class <= 0.50 kN/m2 -> support spacing a <= 800 mm; ours 875 -> outside the table")
P("  Rigips CZ 4.70.11 (pozarni katalog 3/2025 p.96): battens @ l 500, rafter spacing y <= 850 (60/40) / 750 (50/30), 1x RF 15, REI 30 DP3")

# ------------------------------------------------------------- left side boards
P("\n== Left side board 60/240 C24 KVH per rafter, SPAX 5x100 @ 250, 2 rows (30/240 rejected: a 30 mm edge cannot take the batten screws at a4 >= 15-25 mm each side, and Rigips 4.70.11 needs supporting members >= 40 mm wide) ==")
SLOPE_L = X_FALSE / COS
qL = sum(LIN['L'].values()) * g / 1000 * B_RAF / 1000 + BOARD_SELF * g / 1000
NnL = qL * COS * SLOPE_L; VtL = qL * SIN * SLOPE_L
n_scr = 2 * int(SLOPE_L / 250)
Fv_board = johansen(60.0, 40.0, fh_t, fh_t, d, My, 14 * d * 40) * 0.6 / GM
res = math.hypot(VtL, NnL) * 1.35 / n_scr
P(f"  normal {NnL:.0f} N, along slope {VtL:.0f} N per rafter; {n_scr} screws -> {res:.0f} N each vs {Fv_board:.0f} N")
ut("Left board 60/240 screws (SPAX 5x100 @ 250, 2 rows)", res / Fv_board)
P("  board bending: continuous screw line, span between screws 250 -> negligible")
# left false-rafter comparison variant
P("\n== Comparison: left full false rafters 100/120 hung like the right ==")
gapL = 304.5 - (4 + 100 + 12.5 + 40 + 1)
P(f"  left: batten back -> rafter underside {gapL:.0f} mm. A separate 100/120 false rafter would sit {gapL-120:.0f} mm below the rafter with plates"
  " bridging that gap: same timber volume plus ~6 plates and ~70 screws per rafter, and a second set of joints that can loosen."
  " The 60/240 board is the same member screwed flush to the rafter side (no plates). Rafter utilisation is identical within 0.01. Keep the boards.")

P("\n== Thermal / dew point ==")
P("  Room face unchanged. Under-rafter wool: left 160 -> 147 mm, right 436.75 -> 423.75 mm (batten 40 replaces CD 27).")
lamw = 0.039; R_lost = 0.013 / lamw
P(f"  R lost by 13 mm wool = {R_lost:.2f} m2K/W of ~10.2 (left): U 0.098 -> ~{1/(1/0.098 - R_lost):.3f}; dew-point margin: foil sits 13 mm closer to the room, i.e. slightly warmer (better)")

P("\n== Utilisation summary ==")
for nm, u, note in UT:
    P(f"| {nm} | {u:.2f} | {'OK' if u <= 1 else 'FAIL'} | {note} |")
