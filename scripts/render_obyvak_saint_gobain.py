#!/usr/bin/env python3
"""Explanatory plates of the obývák slopes for Saint-Gobain / Rigips support.

Reuses the solid-section pipeline from ``render_obyvak_contractor.py``.
Czech figure titles (Obr. 1…N) live in the image. Red „!N“ callouts mark
points outside the Rigips catalogue. Guess → „ověřit“. No names, no URLs.

    source .venv/bin/activate
    python scripts/render_obyvak_saint_gobain.py

Writes ``docs/previews/obyvak-saint-gobain/*.png``.
Does not rewrite the contractor set in ``docs/previews/obyvak-contractor/``.
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "models"))
sys.path.insert(0, str(ROOT / "src"))

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection

import render_obyvak_contractor as rc
from obyvak.parts import _parts
from obyvak.solids import FACE_GAP
from obyvak_geom import ObyvakLayout, ObyvakParams

OUT = ROOT / "docs" / "previews" / "obyvak-saint-gobain"
OUT.mkdir(parents=True, exist_ok=True)

# Catalogue deviations asked of Rigips (docs/design/obyvak-rigips-hangers.md §8, §9).
ALERTS = {
    1: (
        "4.70.14 ve sklonu: dodatečné přitížení NaturHeld + StoSilent\n"
        "≈ 19,5 kg/m² vs limit 5 kg/m² na šikmé ploše;\n"
        "závěs ≈ 18–21 kg vs dovolené 15 kg/závěs (R-CD @ 500)."
    ),
    2: (
        "Závěsy krokvové neseny podkrokevnicí (falešná krokev),\n"
        "zavěšenou přes příložky OSB/3 na krokvi — ne přímo krokví."
    ),
    3: (
        "Víko kastlíku: OSB na pozednici, 1× GKF/RF přišroubovaný\n"
        "přímo zespodu (bez závěsů, bez mezery); GKF šikminy leží na víku.\n"
        "Tloušťka OSB 18 mm — ověřit."
    ),
}


def _fig_banner(fig, n: int, title: str):
    """Large Obr. N + Czech title across the top of the figure."""
    fig.suptitle(
        f"Obr. {n} — {title}",
        fontsize=13,
        fontweight="bold",
        y=0.98,
        family="DejaVu Sans",
    )


def _alert_pin(ax, tip, n: int, *, toward: tuple[float, float], fontsize=9):
    """Red numbered „!N“ bubble for a catalogue deviation."""
    ax.annotate(
        f"!{n}",
        xy=tip,
        xytext=toward,
        fontsize=fontsize,
        fontweight="bold",
        ha="center",
        va="center",
        color="#fff",
        arrowprops=dict(arrowstyle="-", color="#b00000", lw=1.1, shrinkA=0, shrinkB=2),
        bbox=dict(
            boxstyle="circle,pad=0.28",
            facecolor="#c62828",
            edgecolor="#7f0000",
            lw=1.0,
        ),
        zorder=28,
    )


def _alert_panel(fig, numbers: list[int], *, side: str = "bottom"):
    """Legend of red !N notes outside the drawing."""
    lines = [f"!{n}  {ALERTS[n]}" for n in numbers]
    text = "Mimo katalog Rigips / k ověření:\n" + "\n\n".join(lines)
    if side == "bottom":
        fig.text(
            0.5,
            0.012,
            text,
            fontsize=7.2,
            va="bottom",
            ha="center",
            linespacing=1.25,
            family="DejaVu Sans",
            color="#7f0000",
            bbox=dict(
                boxstyle="round,pad=0.4",
                facecolor="#fff5f5",
                edgecolor="#c62828",
                lw=0.9,
            ),
            transform=fig.transFigure,
            zorder=30,
        )
    else:
        x = 0.01 if side == "left" else 0.99
        ha = "left" if side == "left" else "right"
        fig.text(
            x,
            0.22,
            text,
            fontsize=7.0,
            va="bottom",
            ha=ha,
            linespacing=1.25,
            family="DejaVu Sans",
            color="#7f0000",
            bbox=dict(
                boxstyle="round,pad=0.4",
                facecolor="#fff5f5",
                edgecolor="#c62828",
                lw=0.9,
            ),
            transform=fig.transFigure,
            zorder=30,
        )


def _finish_sg(fig, ax, n: int, title: str, path: Path, *, tight=None):
    _fig_banner(fig, n, title)
    ax.set_aspect("equal")
    ax.grid(alpha=0.15, linewidth=0.35)
    ax.set_xlabel("X [mm]")
    ax.set_ylabel("Z [mm]")
    fig.savefig(path, bbox_inches=tight or "tight", facecolor="white")
    plt.close(fig)
    print("wrote", path.relative_to(ROOT))


# ── Obr. 1 — overall ─────────────────────────────────────────────────────────


def render_01_overall(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(16, 10.5), dpi=130)
    fig.subplots_adjust(left=0.20, right=0.80, top=0.88, bottom=0.22)
    labs = rc.CORE - {"joint_screw"}
    rc._draw_section(ax, parts, yc, labs)

    left_list = [
        f"L1. StoSilent + NaturHeld 140 tl. {_mm(p.naturheld_left)} + 1× GKF (RF) {_mm(p.sdk_t, 1)}",
        f"L2. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} + parozábrana",
        f"L3. Minerální vata {_mm(g.wool_left)} mm pod krokví + {_mm(p.rafter_t)} v poli",
        f"L4. 4.70.19: nástavec {_mm(p.nastavec_len)} (KB515237)",
        f"    + třmen {_mm(p.trmen_len)} (KB510144) na bok krokve",
        f"L5. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)}",
    ]
    right_list = [
        f"P1. StoSilent + NaturHeld 140 tl. {_mm(p.naturheld_right)} + 2× GKF (RF) {_mm(p.sdk_t, 1)}",
        f"P2. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} + parozábrana",
        f"P3. 4.70.14: závěs krokvový {_mm(p.zaves_len)} (KB510181)",
        f"    na podkrokevnici KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}",
        f"P4. Příložky OSB/3 {_mm(p.plate_t)} š. {_mm(p.subframe_plate_w)} + vata {_mm(g.wool_right)}",
        f"P5. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24",
        f"P6. Víko: OSB {_mm(p.soffit_osb_t)} (ověřit) na pozednici",
        f"    + 1× GKF {_mm(p.sdk_t, 1)} zespodu; NH k svislé stěně (V-drážka)",
    ]
    tip_r = rc._on(g, g.x_false + 0.40 * (g.x_furn - g.x_false), 25, right=True)
    tip_fr = rc._on(
        g,
        g.x_false + 0.55 * (g.x_furn - g.x_false),
        g.t_foil_outer_right + 50,
        right=True,
    )
    tip_lid = (0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.4 * p.soffit_osb_t)

    # Only red !N markers on the drawing (side lists carry L*/P* keys).
    _alert_pin(ax, tip_r, 1, toward=(tip_r[0] + 100, tip_r[1] + 200))
    _alert_pin(ax, tip_fr, 2, toward=(tip_fr[0] + 180, tip_fr[1] + 100))
    _alert_pin(ax, tip_lid, 3, toward=(tip_lid[0] - 180, tip_lid[1] - 160))

    ax.text(
        g.x_false,
        g.z_false + 70,
        f"Falešný hřeben\nX = {_mm(g.x_false)}, Z = {_mm(g.z_false)}",
        ha="center",
        va="bottom",
        fontsize=7.5,
        bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="#555", lw=0.5),
    )
    rc._dim_h(ax, 0, g.x_furn, 2550, f"světlá šířka k líci skříní {_mm(g.x_furn)} mm", fontsize=7)
    rc._dim_h(
        ax, 0, p.room_width, 2400, f"světlá šířka místnosti {_mm(p.room_width)} mm", above=False, fontsize=7
    )
    rc._dim_v(ax, g.h_start, g.z_false, 180, f"{_mm(g.z_false - g.h_start)} mm", right=True, fontsize=7)
    ax.text(
        200,
        g.h_start - 80,
        f"sklon {_mm(p.roof_angle_deg)}°",
        fontsize=8,
        fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.15", facecolor="#fff8c8", edgecolor="#555", lw=0.5),
    )

    rc._side_list(fig, left_list, side="left", title="Levá — 4.70.19")
    rc._side_list(fig, right_list, side="right", title="Pravá — 4.70.14 + víko")
    _alert_panel(fig, [1, 2, 3], side="bottom")
    ax.set_xlim(-200, 5550)
    ax.set_ylim(2280, 5900)
    _finish_sg(
        fig,
        ax,
        1,
        "Celkový příčný řez — systémy na šikminách a víko kastlíku",
        OUT / "01-overall-section.png",
    )


# ── Obr. 2 — right slope section ──────────────────────────────────────────────


def render_02_right_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(15.5, 11.5), dpi=130)
    fig.subplots_adjust(left=0.04, right=0.66, top=0.88, bottom=0.20)
    labs = {
        "rafters",
        "wall_plate",
        "plenum_wool",
        "slope_naturheld_140",
        "slope_gkf",
        "slope_foil",
        "slope_cd",
        "slope_zaves_krokvovy",
        "false_rafter",
        "subframe_plate",
        "top_joint_plate",
        "soffit_osb",
        "soffit_gkf",
        "masonry",
        "plaster",
        "eps",
        "roofing",
        "tie_rod",
    }
    rc._draw_section(ax, parts, yc, labs)

    fr_len = math.hypot(
        g.false_rafter_foot()[0][0] - g.false_rafter_quad()[0][0],
        g.false_rafter_foot()[0][1] - g.false_rafter_quad()[0][1],
    )
    fit = g.hanger_fit()
    layer_spec = [
        (
            g.x_false + 900,
            0.45 * g.t_nh_right,
            f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
            f"NaturHeld 140, tl. {_mm(p.naturheld_right)} mm",
        ),
        (g.x_false + 1100, g.t_nh_right + p.sdk_t, f"2× GKF (RF) {_mm(p.sdk_t, 1)} mm"),
        (
            g.x_false + 1300,
            g.t_gkf_attic_right + 0.5 * p.cd_t,
            f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
            f"1. řada s = {_mm(p.cd_first_inset)} od falešného hřebene",
        ),
        (g.x_false + 1500, g.t_foil_outer_right - 0.5, "Parozábrana Jutafol N AL 170 Speciál"),
        (
            g.x_false + 1700,
            g.t_gkf_attic_right + 18,
            f"Závěs krokvový {_mm(p.zaves_len)} mm (KB510181)\n"
            f"Rigips 4.70.14, bok podkrokevnice\n"
            f"vyložení V ≈ {_mm(fit['v_right'])} mm (≤ 80)",
        ),
        (
            g.x_false + 1900,
            g.t_foil_outer_right + 0.5 * p.false_rafter_h,
            f"Falešná krokev KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}\n"
            f"spodní líc na fólii; délka ≈ {_mm(fr_len)} mm",
        ),
        (
            g.subframe_plate_xs()[0],
            g.t_foil_outer_right + p.false_rafter_h + 40,
            f"Příložky OSB/3 {_mm(p.plate_t)} mm, šířka {_mm(p.subframe_plate_w)} mm\n"
            f"2 řady s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])}, oba boky",
        ),
        (
            g.x_false + 2100,
            g.t_foil_outer_right + 0.55 * g.wool_right,
            f"Minerální vata λ 0,039\ndutina pod krokví {_mm(g.wool_right)} mm",
        ),
        (
            g.x_false + 2300,
            g.t_right + 0.5 * p.rafter_t,
            f"Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)} mm",
        ),
    ]
    layers = [(rc._on(g, xx, tt, right=True), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        rc._short_pin(ax, tip, i, toward=(tip[0] + 25, tip[1] - 45))

    # !1 on the lining stack (extra load), !2 on the false-rafter / hanger
    tip_load = rc._on(g, g.x_false + 1050, 0.5 * g.t_nh_right, right=True)
    tip_hang = rc._on(g, g.x_false + 1750, g.t_gkf_attic_right + 25, right=True)
    _alert_pin(ax, tip_load, 1, toward=(tip_load[0] + 160, tip_load[1] - 200))
    _alert_pin(ax, tip_hang, 2, toward=(tip_hang[0] + 40, tip_hang[1] + 160))

    foot = g.false_rafter_foot()
    rc._local_note(
        ax,
        (0.5 * (foot[0][0] + foot[1][0]), g.z_osb_top + 6),
        f"Vodorovný řez podkrokevnice\nna OSB (Z = {_mm(g.z_osb_top)})\n"
        f"X {_mm(foot[0][0])}…{_mm(foot[1][0])}; vruty zdola",
        (0, 120),
        fontsize=7,
        ha="center",
    )
    cut = g.false_rafter_cut()
    rc._local_note(
        ax,
        (0.5 * (cut[0][0] + cut[1][0]), 0.5 * (cut[0][1] + cut[1][1])),
        "Šikmý řez na spodní líc\nlevé krokve",
        (-140, 60),
        fontsize=7,
        ha="right",
    )
    rc._dim_h(
        ax,
        g.x_false,
        g.x_furn,
        3120,
        f"falešný hřeben → líc skříní {_mm(g.x_furn - g.x_false)} mm · sklon {_mm(p.roof_angle_deg)}°",
        fontsize=7,
    )

    rc._side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="right",
        title="Pravá šikmina — místnost → půda",
    )
    _alert_panel(fig, [1, 2], side="bottom")
    ax.set_xlim(1850, 5600)
    ax.set_ylim(3080, 6350)
    _finish_sg(
        fig,
        ax,
        2,
        "Pravá šikmina — řez osou krokve (4.70.14 na podkrokevnici)",
        OUT / "02-right-slope-section.png",
    )


# ── Obr. 3 — right slope 3D bay cutaway ───────────────────────────────────────


def render_03_right_cutaway_3d(parts, p, g, stations):
    """One–two bays of the right slope from below/side: plates, false rafters, hangers, CD."""
    y0 = stations[5] - p.rafter_w * 0.5 - 40
    y1 = stations[7] + p.rafter_w * 0.5 + 40
    x0, x1 = g.x_false - 80, p.room_width + 80
    z0, z1 = g.z_osb_top - 40, g.z_false + 120

    show = {
        "rafters": "#8b4513",
        "false_rafter": "#d7782a",
        "subframe_plate": "#c9a46b",
        "top_joint_plate": "#b8956a",
        "slope_zaves_krokvovy": "#555555",
        "slope_cd": "#6a6a6a",
        "slope_gkf": "#c5c5d4",
        "soffit_osb": "#c4a574",
        "wall_plate": "#6b3a12",
    }
    # Semi-transparent room lining so the grid reads behind it.
    alpha = {
        "slope_gkf": 0.35,
        "slope_cd": 0.95,
        "slope_zaves_krokvovy": 1.0,
        "false_rafter": 1.0,
        "subframe_plate": 0.95,
        "top_joint_plate": 0.9,
        "rafters": 0.85,
        "soffit_osb": 0.7,
        "wall_plate": 0.7,
    }

    fig = plt.figure(figsize=(14.5, 10.5), dpi=130)
    ax = fig.add_subplot(111, projection="3d")
    fig.subplots_adjust(left=0.02, right=0.72, top=0.88, bottom=0.18)

    for s in parts:
        lab = getattr(s, "label", None)
        if lab not in show:
            continue
        bb = s.bounding_box()
        if bb.max.Y < y0 or bb.min.Y > y1:
            continue
        if bb.max.X < x0 or bb.min.X > x1:
            continue
        if bb.max.Z < z0 or bb.min.Z > z1:
            continue
        # Skip left-slope rafters past the false ridge for clarity.
        if lab == "rafters" and bb.max.X < g.x_false - 50:
            continue
        try:
            verts, tris = s.tessellate(8.0)
        except Exception:
            continue
        polys = []
        for t in tris:
            pts = [(verts[i].X, verts[i].Y, verts[i].Z) for i in t]
            # Keep triangles that sit mostly in the Y window.
            cy = sum(pt[1] for pt in pts) / 3.0
            if y0 - 30 <= cy <= y1 + 30:
                polys.append(pts)
        if not polys:
            continue
        ax.add_collection3d(
            Poly3DCollection(
                polys,
                facecolor=show[lab],
                edgecolor=(0, 0, 0, 0.18),
                linewidths=0.15,
                alpha=alpha.get(lab, 0.9),
            )
        )

    # Legend / numbered notes (Czech).
    notes = [
        f"1. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)} mm",
        f"2. Příložky OSB/3 {_mm(p.plate_t)} mm, šířka {_mm(p.subframe_plate_w)} mm\n"
        f"   (2 řady s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])})",
        f"3. Falešná krokev KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}",
        f"4. Závěs krokvový {_mm(p.zaves_len)} mm (KB510181), Rigips 4.70.14\n"
        f"   vyložení V ≈ {_mm(g.hanger_fit()['v_right'])} mm",
        f"5. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} mm (příčně ke krokvím)",
        f"6. 2× GKF (RF) {_mm(p.sdk_t, 1)} mm (poloprůhledné)",
        f"7. Víko OSB {_mm(p.soffit_osb_t)} mm na pozednici — ověřit",
    ]
    rc._side_list(fig, notes, side="right", title="Pravá šikmina — 1–2 pole")

    # Place !2 near mid-bay false rafter (approx).
    y_mid = 0.5 * (stations[6] + stations[7])
    x_fr = g.x_false + 0.5 * (g.x_furn - g.x_false)
    z_fr = g.plane_z(x_fr, g.t_foil_outer_right + 0.5 * p.false_rafter_h, right=True)
    ax.text(
        x_fr,
        y_mid,
        z_fr + 80,
        "!2",
        color="#c62828",
        fontsize=14,
        fontweight="bold",
        ha="center",
        zorder=40,
    )

    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_zlim(z0, z1)
    ax.set_box_aspect((x1 - x0, y1 - y0, z1 - z0))
    # From below / living-gable side so plates and hangers read.
    ax.view_init(elev=18, azim=-125)
    ax.set_xlabel("X [mm]")
    ax.set_ylabel("Y [mm]")
    ax.set_zlabel("Z [mm]")
    ax.tick_params(labelsize=6)
    _alert_panel(fig, [2], side="bottom")
    _fig_banner(
        fig,
        3,
        "Pravá šikmina — 3D výřez polí (příložky, podkrokevnice, závěsy, R-CD)",
    )
    path = OUT / "03-right-bay-cutaway-3d.png"
    fig.savefig(path, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("wrote", path.relative_to(ROOT))


# ── Obr. 4 — soffit lid ───────────────────────────────────────────────────────


def render_04_soffit(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(12.5, 11.5), dpi=130)
    fig.subplots_adjust(left=0.05, right=0.68, top=0.88, bottom=0.20)
    labs = {
        "rafters",
        "wall_plate",
        "false_rafter",
        "subframe_plate",
        "slope_naturheld_140",
        "slope_gkf",
        "slope_foil",
        "slope_cd",
        "slope_zaves_krokvovy",
        "plenum_wool",
        "soffit_osb",
        "soffit_gkf",
        "soffit_gkb",
        "soffit_naturheld_140",
        "soffit_mineral_wool",
        "soffit_rail",
        "soffit_rib",
        "soffit_sill",
        "soffit_duct",
        "masonry",
        "plaster",
        "furniture",
        "tie_rod",
    }
    rc._draw_section(ax, parts, yc, labs)

    groove = g.right_nh_lid_v_groove()
    x_nh_joint = g.right_nh_joint_x()
    items = [
        (
            (0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t),
            (40, 90),
            f"OSB {_mm(p.soffit_osb_t)} mm na pozednici — ověřit\n"
            f"dosah {_mm(p.soffit_osb_bearing)} mm — ověřit\n"
            f"Z {_mm(g.z_osb_bot)}…{_mm(g.z_osb_top)}",
        ),
        (
            (0.5 * (g.x_gkf_kink + g.poz_r0), 0.5 * (g.z_soffit_lid + g.z_osb_bot)),
            (40, -70),
            f"GKF (RF) {_mm(p.sdk_t, 1)} mm zespodu přímo na OSB\n"
            f"(bez závěsů, bez mezery)\n"
            f"Z líce = {_mm(g.z_soffit_lid)}",
        ),
        (
            (0.5 * (g.false_rafter_foot()[0][0] + g.false_rafter_foot()[1][0]), g.z_osb_top + 4),
            (-30, 110),
            "Vodorovný řez podkrokevnice\nlícem s OSB; vruty zdola",
        ),
        (
            (g.gkf_end_room[0], g.z_osb_top - 4),
            (-200, 60),
            f"GKF šikminy leží na víku\n"
            f"X {_mm(g.gkf_end_room[0])} / {_mm(g.gkf_end_mid[0])} / {_mm(g.gkf_end_attic[0])}",
        ),
        (
            (
                0.5 * (x_nh_joint + g.x_nh_outer),
                g.plane_z(0.5 * (x_nh_joint + g.x_nh_outer), 0.45 * g.t_nh_right, right=True),
            ),
            (-40, -90),
            f"NaturHeld {_mm(p.naturheld_right)} mm pokračuje rovně\n"
            f"až k boční stěně podhledu\n"
            f"zezadu V-drážka u rohu víka\n"
            f"{_mm(groove['depth_perp'], 1)} × {_mm(groove['width_along'], 1)} mm\n"
            f"styčná spára u svislé NH — ověřit",
        ),
        (
            (g.x_nh_outer + 15, g.z_nabeh_bot + 180),
            (-30, 0),
            f"NaturHeld {_mm(p.soffit_naturheld_t)} mm svisle\n"
            f"líc X = {_mm(g.x_nh_outer)}",
        ),
        (
            (g.x_nh_inner + 60, g.z_nabeh_bot + 0.5 * p.soffit_bottom_t),
            (-20, -70),
            f"GKB {_mm(p.soffit_bottom_t, 1)} mm spodek\nZ = {_mm(g.z_nabeh_bot)}",
        ),
        (
            (g.x_furn + 100, g.z_soffit_duct_crown()),
            (80, -10),
            f"Spirály Ø160\nkoruna Z = {_mm(g.z_soffit_duct_crown())}\n"
            f"kotvené do zdi — kastlík nenesí",
        ),
    ]
    list_lines = []
    for i, (tip, off, txt) in enumerate(items, start=1):
        rc._short_pin(ax, tip, i, toward=(tip[0] + off[0] * 0.35, tip[1] + off[1] * 0.35))
        list_lines.append(f"{i}. {txt}")

    tip_lid = (0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t)
    _alert_pin(ax, tip_lid, 3, toward=(tip_lid[0] - 220, tip_lid[1] + 140))

    rc._dim_v(
        ax,
        g.z_nabeh_bot,
        g.z_soffit_lid,
        g.x_furn - 35,
        f"{_mm(g.z_soffit_lid - g.z_nabeh_bot)} mm",
        right=False,
        fontsize=7,
    )
    rc._dim_h(ax, g.x_furn, p.room_width, 2380, f"{_mm(p.furniture_width)} mm", fontsize=7)
    rc._dim_v(
        ax,
        g.z_plate_top - p.plate_h,
        g.z_plate_top,
        g.poz_r0 + p.plate_w + 50,
        f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}",
        right=True,
        fontsize=7,
    )

    rc._side_list(fig, list_lines, side="right", title="Podhled / víko")
    _alert_panel(fig, [3], side="bottom")
    ax.set_xlim(4400, 5600)
    ax.set_ylim(2320, 3900)
    _finish_sg(
        fig,
        ax,
        4,
        "Detail víka kastlíku — OSB na pozednici, GKF zespodu, uložení šikminy",
        OUT / "04-soffit-lid.png",
    )


# ── Obr. 5 — left slope ───────────────────────────────────────────────────────


def render_05_left_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(13.5, 10.5), dpi=130)
    fig.subplots_adjust(left=0.34, right=0.98, top=0.88, bottom=0.10)
    labs = {
        "rafters",
        "wall_plate",
        "plenum_wool",
        "slope_naturheld_140",
        "slope_gkf",
        "slope_foil",
        "slope_cd",
        "slope_nastavec",
        "slope_trmen",
        "eave_ud",
        "vapour_brake_tape",
        "masonry",
        "plaster",
        "eps",
        "roofing",
    }
    rc._draw_section(ax, parts, yc, labs)

    fit = g.hanger_fit()
    layer_spec = [
        (
            700,
            0.45 * g.t_nh_left,
            f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
            f"NaturHeld 140, tl. {_mm(p.naturheld_left)} mm — šroubovat přes GKF do CD",
        ),
        (900, g.t_nh_left + 0.5 * p.sdk_t, f"GKF (RF) {_mm(p.sdk_t, 1)} mm — 1 vrstva"),
        (
            1100,
            g.t_nh_left + p.sdk_t + 0.5 * p.cd_t,
            f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
            f"1. osa {_mm(p.cd_first_inset)} mm od líce",
        ),
        (1300, g.t_foil_outer_left - 0.5, "Parozábrana Jutafol N AL 170 Speciál\nna půdní straně CD"),
        (
            1500,
            g.t_gkf_attic_left + p.cd_t + 30,
            f"4.70.19 krokvový nástavec {_mm(p.nastavec_len)} mm (KB515237)\n"
            f"+ stavěcí třmen {_mm(p.trmen_len)} mm (KB510144)\n"
            f"na bok krokve; x = {_mm(p.nastavec_x)} mm — ověřit\n"
            f"p = {_mm(fit['p'])} mm (≤ 160), overlap {_mm(fit['overlap'])} mm",
        ),
        (
            1700,
            g.t_foil_outer_left + 0.5 * g.wool_left,
            f"Minerální vata λ 0,039\n{_mm(p.rafter_t)} mm mezi krokvemi\n"
            f"+ {_mm(g.wool_left)} mm pod krokví",
        ),
        (
            1900,
            g.t_left + 0.5 * p.rafter_t,
            f"Krokev KVH {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)} mm",
        ),
    ]
    layers = [(rc._on(g, xx, tt, right=False), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        rc._short_pin(ax, tip, i, toward=(tip[0] - 30, tip[1] - 50))

    rc._local_note(
        ax,
        (g.x_eave_ud_l + 15, g.z_eave_ud_l),
        "UD 28/27 na omítce\n(konec šikminy u okna)",
        (-180, -120),
        fontsize=7,
    )
    rc._dim_v(
        ax,
        g.z_plate_top - p.plate_h,
        g.z_plate_top,
        g.poz_l0 - 60,
        f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}",
        right=False,
        fontsize=7,
    )
    z0 = g.plane_z(250, 0.0, right=False)
    z1 = g.plane_z(250, g.t_left, right=False)
    rc._dim_v(
        ax,
        z0,
        z1,
        250,
        f"líce → spodek krokve\n≈ {_mm(g.t_left / g.cos)} mm po sklonu",
        right=True,
        fontsize=7,
    )
    ax.text(
        400,
        g.h_start - 60,
        f"sklon {_mm(p.roof_angle_deg)}° · systém 4.70.19\n"
        f"(závěsy na krokvi — katalogový nosný prvek)",
        fontsize=7.5,
        bbox=dict(boxstyle="round,pad=0.25", facecolor="#e8f5e9", edgecolor="#2e7d32", lw=0.7),
    )

    rc._side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="left",
        title="Levá šikmina — místnost → půda",
    )
    ax.set_xlim(-350, 2700)
    ax.set_ylim(2800, 5550)
    _finish_sg(
        fig,
        ax,
        5,
        "Levá šikmina — 4.70.19 nástavec + třmen na krokvi",
        OUT / "05-left-slope-section.png",
    )


def _mm(v: float, digits: int = 0) -> str:
    return rc._mm(v, digits)


def main():
    p = ObyvakParams()
    g = ObyvakLayout(p)
    print("building parts…")
    parts = _parts(p, g)
    stations = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    yc = stations[6]
    yc_hang = stations[6] - p.rafter_w * 0.5 - 0.5
    print(f"section Y rafter={yc:.1f}, hangers={yc_hang:.1f}")
    print(f"n_parts={len(parts)}")

    render_01_overall(parts, p, g, yc)
    render_02_right_slope(parts, p, g, yc)
    render_03_right_cutaway_3d(parts, p, g, stations)
    render_04_soffit(parts, p, g, yc)
    render_05_left_slope(parts, p, g, yc_hang)
    print("done →", OUT)


if __name__ == "__main__":
    main()
