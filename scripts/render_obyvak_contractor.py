#!/usr/bin/env python3
"""Contractor plates of the obývák roof build-up, cut from the live model solids.

Czech labels are build instructions only. Numbers come from ``ObyvakParams`` /
``ObyvakLayout``. Guess → „ověřit“; open → „nevyřešeno“. No doc-history notes.

    source .venv/bin/activate
    python scripts/render_obyvak_contractor.py
    python scripts/render_obyvak_contractor.py --rigips

Default writes ``docs/previews/obyvak-contractor/*.png``.
``--rigips`` writes the five Rigips technical-support figures to
``docs/previews/obyvak-rigips/`` (obr. 1–5; catalogue departures in red).
"""
from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))
sys.path.insert(0, str(ROOT / "src"))

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
from build123d import Box, Pos

from obyvak.parts import _parts
from obyvak.solids import FACE_GAP
from obyvak_geom import ObyvakLayout, ObyvakParams

OUT_CONTRACTOR = ROOT / "docs" / "previews" / "obyvak-contractor"
OUT_RIGIPS = ROOT / "docs" / "previews" / "obyvak-rigips"
OUT = OUT_CONTRACTOR
OUT.mkdir(parents=True, exist_ok=True)

# Five figures for Rigips technical support (Saint-Gobain). Titles match the
# email attachments obr. 1–5. docs/design/obyvak-rigips-hangers.md §8.
RIGIPS_FIGURES = (
    ("01-overall-section.png", "obr. 1", "Celkový příčný řez — systémy Rigips na šikminách a kastlíku"),
    ("02-right-slope-section.png", "obr. 2", "Pravá šikmina — řez osou krokve (Rigips 4.70.14)"),
    ("03-right-bay-3d.png", "obr. 3", "Pravá šikmina — 3D výřez jednoho až dvou polí"),
    ("04-soffit-lid.png", "obr. 4", "Detail víka kastlíku — OSB, GKF, dosednutí šikminy"),
    ("05-left-slope-section.png", "obr. 5", "Levá šikmina — řez osou krokve (Rigips 4.70.19)"),
)

COL = {
    "slope_naturheld_140": "#3d6bb3",
    "slope_gkf": "#c5c5d4",
    "slope_foil": "#f0d878",
    "slope_cd": "#6a6a6a",
    "slope_zaves_krokvovy": "#8a8a8a",
    "slope_nastavec": "#7a7a7a",
    "slope_trmen": "#959595",
    "plenum_wool": "#8fd4b8",
    "rafters": "#8b4513",
    "wall_plate": "#6b3a12",
    "false_rafter": "#d7782a",
    "subframe_plate": "#c9a46b",
    "top_joint_plate": "#b8956a",
    "joint_screw": "#444444",
    "soffit_osb": "#c4a574",
    "soffit_gkf": "#b8b8c8",
    "soffit_gkb": "#d0d0d0",
    "soffit_naturheld_140": "#3d6bb3",
    "soffit_mineral_wool": "#8fd4b8",
    "soffit_rail": "#a87840",
    "soffit_rib": "#b88850",
    "soffit_sill": "#a87840",
    "soffit_duct": "#9aa0a6",
    "masonry": "#d9c7b0",
    "plaster": "#eeeeee",
    "eps": "#f0f0c0",
    "furniture": "#f3efe6",
    "tie_rod": "#333333",
    "eave_ud": "#666666",
    "vapour_brake_tape": "#e8c84a",
    "roofing": "#705040",
    "racking_strap": "#555555",
}
CORE = set(COL)


def _mm(v: float, digits: int = 0) -> str:
    if digits == 0:
        return f"{v:.0f}".replace(".", ",")
    s = f"{v:.{digits}f}".rstrip("0").rstrip(".")
    return s.replace(".", ",")


def _on(g: ObyvakLayout, x: float, t: float, *, right: bool) -> tuple[float, float]:
    return (x, g.plane_z(x, t, right=right))


def _section_faces(solid, yc: float):
    bb = solid.bounding_box()
    if not (bb.min.Y - 0.5 < yc < bb.max.Y + 0.5):
        return []
    try:
        sl = solid & (Pos(2675, yc, 4000) * Box(14000, 0.25, 14000))
    except Exception:
        return []
    out = []
    for f in sl.faces():
        try:
            if abs(f.normal_at().Y) < 0.95:
                continue
            vs, ts = f.tessellate(1.5)
            out.append([[(vs[i].X, vs[i].Z) for i in t] for t in ts])
        except Exception:
            continue
    return out


def _draw_section(ax, parts, yc: float, labels: set[str] | None = None):
    want = labels or CORE
    for s in parts:
        lab = getattr(s, "label", None)
        if lab not in want or lab not in COL:
            continue
        for polys in _section_faces(s, yc):
            ax.add_collection(
                PolyCollection(
                    polys,
                    facecolor=COL[lab],
                    edgecolor="#333333",
                    linewidths=0.15,
                    alpha=0.97,
                )
            )


def _short_pin(ax, tip, n: int, *, toward: tuple[float, float], fontsize=8):
    """Number bubble next to the layer; short leader only."""
    ax.annotate(
        str(n),
        xy=tip,
        xytext=toward,
        fontsize=fontsize,
        fontweight="bold",
        ha="center",
        va="center",
        color="#111",
        arrowprops=dict(arrowstyle="-", color="#222", lw=0.8, shrinkA=0, shrinkB=1),
        bbox=dict(boxstyle="circle,pad=0.22", facecolor="#fff8c8", edgecolor="#333", lw=0.8),
        zorder=25,
    )


def _side_list(fig, lines: list[str], *, side: str = "left", title: str | None = None):
    """Numbered build list outside the axes (does not cover the drawing)."""
    text = (title + "\n" if title else "") + "\n".join(lines)
    x = 0.01 if side == "left" else 0.99
    ha = "left" if side == "left" else "right"
    fig.text(
        x,
        0.5,
        text,
        fontsize=7.8,
        va="center",
        ha=ha,
        linespacing=1.35,
        family="DejaVu Sans",
        bbox=dict(boxstyle="round,pad=0.45", facecolor="white", edgecolor="#444", lw=0.7),
        transform=fig.transFigure,
        zorder=30,
    )


def _dim_h(ax, x0, x1, z, text, *, above=True, fontsize=7.5):
    ax.annotate(
        "",
        xy=(x0, z),
        xytext=(x1, z),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.8),
    )
    ax.text(
        0.5 * (x0 + x1),
        z + (26 if above else -26),
        text,
        ha="center",
        va="bottom" if above else "top",
        fontsize=fontsize,
        bbox=dict(boxstyle="round,pad=0.12", facecolor="white", edgecolor="none", alpha=0.9),
        zorder=21,
    )


def _dim_v(ax, z0, z1, x, text, *, right=True, fontsize=7.5):
    ax.annotate(
        "",
        xy=(x, z0),
        xytext=(x, z1),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.8),
    )
    ax.text(
        x + (34 if right else -34),
        0.5 * (z0 + z1),
        text,
        ha="left" if right else "right",
        va="center",
        fontsize=fontsize,
        bbox=dict(boxstyle="round,pad=0.12", facecolor="white", edgecolor="none", alpha=0.9),
        zorder=21,
    )


def _local_note(ax, tip, text, offset: tuple[float, float], *, fontsize=7.5, ha="left"):
    """Short local callout — offset stays small so leaders stay near the part."""
    ax.annotate(
        text,
        xy=tip,
        xytext=(tip[0] + offset[0], tip[1] + offset[1]),
        fontsize=fontsize,
        ha=ha,
        va="center",
        linespacing=1.2,
        arrowprops=dict(arrowstyle="-", color="#222", lw=0.7, shrinkA=0, shrinkB=2),
        bbox=dict(boxstyle="round,pad=0.22", facecolor="white", edgecolor="#555", lw=0.55, alpha=0.95),
        zorder=22,
    )


def _finish(fig, ax, title: str, path: Path, *, tight=None, equal=True):
    ax.set_title(title, fontsize=11, pad=8)
    if equal:
        ax.set_aspect("equal")
    ax.grid(alpha=0.15, linewidth=0.35)
    if equal:
        ax.set_xlabel("X [mm]")
        ax.set_ylabel("Z [mm]")
    fig.savefig(path, bbox_inches=tight or "tight", facecolor="white")
    plt.close(fig)
    print("wrote", path.relative_to(ROOT))


def _figure_banner(fig, obr: str, title: str):
    """Figure number + Czech title inside the image (email attachments obr. 1–5)."""
    fig.suptitle(
        f"{obr} — {title}",
        fontsize=13,
        fontweight="bold",
        y=0.985,
        color="#111",
    )


def _red_callout(ax, tip, n: int, text: str, offset: tuple[float, float], *, fontsize=7.2, ha="left"):
    """Catalogue-departure callout: red numbered note (mimo katalog Rigips)."""
    marks = {1: "①", 2: "②", 3: "③"}
    mark = marks.get(n, str(n))
    body = text if text.startswith(("①", "②", "③")) else f"{mark} {text}"
    ax.annotate(
        body,
        xy=tip,
        xytext=(tip[0] + offset[0], tip[1] + offset[1]),
        fontsize=fontsize,
        ha=ha,
        va="center",
        color="#7a0000",
        linespacing=1.25,
        arrowprops=dict(arrowstyle="-", color="#c62828", lw=1.15, shrinkA=0, shrinkB=3),
        bbox=dict(
            boxstyle="round,pad=0.30",
            facecolor="#ffe8e8",
            edgecolor="#c62828",
            lw=1.05,
            alpha=0.97,
        ),
        zorder=28,
    )


# ── plates ───────────────────────────────────────────────────────────────────


def render_left_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(13, 9), dpi=130)
    fig.subplots_adjust(left=0.34, right=0.98, top=0.90, bottom=0.08)
    labs = {
        "rafters", "wall_plate", "plenum_wool", "slope_naturheld_140", "slope_gkf",
        "slope_foil", "slope_cd", "slope_nastavec", "slope_trmen", "eave_ud",
        "vapour_brake_tape", "masonry", "plaster", "eps", "roofing",
    }
    _draw_section(ax, parts, yc, labs)

    # Room → attic; tips staggered along X so short pins do not stack.
    layer_spec = [
        (700, 0.45 * g.t_nh_left,
         f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
         f"NaturHeld 140, {_mm(p.naturheld_left)} mm — šroubovat přes GKF do CD"),
        (900, g.t_nh_left + 0.5 * p.sdk_t,
         f"GKF/RF {_mm(p.sdk_t, 1)} mm — 1 vrstva"),
        (1100, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t,
         f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
         f"1. osa {_mm(p.cd_first_inset)} mm od líce"),
        (1300, g.t_foil_outer_left - 0.5,
         "Parozábrana Jutafol N AL 170 Speciál\nna půdní straně CD"),
        (1500, g.t_gkf_attic_left + p.cd_t + 30,
         f"Nástavec {_mm(p.nastavec_len)} mm (KB515237)\n"
         f"+ třmen {_mm(p.trmen_len)} mm (KB510144), Rigips 4.70.19\n"
         f"x nástavce {_mm(p.nastavec_x)} mm — ověřit"),
        (1700, g.t_foil_outer_left + 0.5 * g.wool_left,
         f"Minerální vata λ 0,039\n{_mm(p.rafter_t)} mm mezi krokvemi\n"
         f"+ {_mm(g.wool_left)} mm pod krokví"),
        (1900, g.t_left + 0.5 * p.rafter_t,
         f"Krokev KVH {_mm(p.rafter_w)}/{_mm(p.rafter_t)}, rozteč ≈ {_mm(p.rafter_spacing)} mm"),
    ]
    layers = [(_on(g, xx, tt, right=False), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] - 30, tip[1] - 50))

    _local_note(
        ax,
        (g.x_eave_ud_l + 15, g.z_eave_ud_l),
        "UD 28/27 na omítce\n(konec šikminy u okna)",
        (-180, -120),
        fontsize=7,
    )
    _dim_v(
        ax,
        g.z_plate_top - p.plate_h,
        g.z_plate_top,
        g.poz_l0 - 60,
        f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}",
        right=False,
        fontsize=7,
    )

    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="left",
        title="Levá šikmina — místnost → půda",
    )
    ax.set_xlim(-350, 2700)
    ax.set_ylim(2850, 5550)
    _finish(
        fig,
        ax,
        f"Levá šikmina (okna) — řez osou krokve, Y = {_mm(yc)} mm",
        OUT / "01-left-slope-section.png",
        tight=None,
    )


def render_right_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(15, 10), dpi=130)
    fig.subplots_adjust(left=0.04, right=0.68, top=0.90, bottom=0.08)
    labs = {
        "rafters", "wall_plate", "plenum_wool", "slope_naturheld_140", "slope_gkf",
        "slope_foil", "slope_cd", "slope_zaves_krokvovy", "false_rafter",
        "subframe_plate", "top_joint_plate", "soffit_osb", "soffit_gkf",
        "masonry", "plaster", "eps", "roofing", "tie_rod",
    }
    _draw_section(ax, parts, yc, labs)

    # Whole right slope: past the false ridge → eave. Pins staggered along X
    # so short leaders never cross.
    fr_len = math.hypot(
        g.false_rafter_foot()[0][0] - g.false_rafter_quad()[0][0],
        g.false_rafter_foot()[0][1] - g.false_rafter_quad()[0][1],
    )
    # (x_along_slope, t_normal, list text)
    layer_spec = [
        (g.x_false + 900, 0.45 * g.t_nh_right,
         f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
         f"NaturHeld 140, {_mm(p.naturheld_right)} mm"),
        (g.x_false + 1100, g.t_nh_right + p.sdk_t,
         f"2× GKF/RF {_mm(p.sdk_t, 1)} mm"),
        (g.x_false + 1300, g.t_gkf_attic_right + 0.5 * p.cd_t,
         f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
         f"1. řada s = {_mm(p.cd_first_inset)} od falešného hřebene"),
        (g.x_false + 1500, g.t_foil_outer_right - 0.5,
         "Parozábrana Jutafol N AL 170 Speciál"),
        (g.x_false + 1700, g.t_gkf_attic_right + 18,
         f"Závěs krokvový {_mm(p.zaves_len)} mm (KB510181)\n"
         f"Rigips 4.70.14, bok podkrokevnice"),
        (g.x_false + 1900, g.t_foil_outer_right + 0.5 * p.false_rafter_h,
         f"Podkrokevnice KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}\n"
         f"spodní líc na fólii; délka ≈ {_mm(fr_len)} mm"),
        (g.subframe_plate_xs()[0], g.t_foil_outer_right + p.false_rafter_h + 40,
         f"Příložky OSB/3 {_mm(p.plate_t)} mm, šířka {_mm(p.subframe_plate_w)} mm\n"
         f"2 řady s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])}, oba boky"),
        (g.x_false + 2100, g.t_foil_outer_right + 0.55 * g.wool_right,
         f"Minerální vata λ 0,039\ndutina pod krokví {_mm(g.wool_right)} mm"),
        (g.x_false + 2300, g.t_right + 0.5 * p.rafter_t,
         f"Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}, rozteč ≈ {_mm(p.rafter_spacing)} mm"),
    ]
    layers = [(_on(g, xx, tt, right=True), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        # Pin sits ~45 mm toward the room, almost on the tip — no long leaders.
        _short_pin(ax, tip, i, toward=(tip[0] + 25, tip[1] - 45))

    foot = g.false_rafter_foot()
    _local_note(
        ax,
        (0.5 * (foot[0][0] + foot[1][0]), g.z_osb_top + 6),
        f"Vodorovný řez podkrokevnice\nna OSB (Z = {_mm(g.z_osb_top)})\n"
        f"X {_mm(foot[0][0])}…{_mm(foot[1][0])}; vruty zdola",
        (0, 120),
        fontsize=7,
        ha="center",
    )
    cut = g.false_rafter_cut()
    _local_note(
        ax,
        (0.5 * (cut[0][0] + cut[1][0]), 0.5 * (cut[0][1] + cut[1][1])),
        "Šikmý řez na spodní líc\nlevé krokve",
        (-140, 60),
        fontsize=7,
        ha="right",
    )

    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="right",
        title="Pravá šikmina — místnost → půda",
    )
    # Full right slope including structural peak above the false ridge.
    ax.set_xlim(1850, 5600)
    ax.set_ylim(3180, 6300)
    _finish(
        fig,
        ax,
        f"Pravá šikmina (skříně) — řez osou krokve a podkrokevnice, Y = {_mm(yc)} mm",
        OUT / "02-right-slope-section.png",
    )


def render_right_bay(parts, p, g, yc_bay):
    fig, ax = plt.subplots(figsize=(12, 8.5), dpi=130)
    fig.subplots_adjust(left=0.05, right=0.72, top=0.90, bottom=0.09)
    labs = {
        "rafters", "wall_plate", "plenum_wool", "slope_naturheld_140", "slope_gkf",
        "slope_foil", "slope_cd", "slope_zaves_krokvovy", "false_rafter",
        "subframe_plate", "soffit_osb", "soffit_gkf", "masonry", "plaster", "tie_rod",
    }
    _draw_section(ax, parts, yc_bay, labs)
    x = g.x_false + 0.5 * (g.x_furn - g.x_false)
    layers = [
        (_on(g, x, 0.4 * g.t_nh_right, right=True),
         f"NaturHeld {_mm(p.naturheld_right)} + StoSilent + 2× RF {_mm(p.sdk_t, 1)}"),
        (_on(g, x, g.t_gkf_attic_right + 0.5 * p.cd_t, right=True),
         f"R-CD @ {_mm(p.cd_spacing)} mm (příčný profil)"),
        (_on(g, g.subframe_plate_xs()[1], g.t_foil_outer_right + 40, right=True),
         f"Hrana příložky OSB/3 {_mm(p.plate_t)} mm"),
        (_on(g, x, g.t_foil_outer_right + 0.5 * g.wool_right, right=True),
         f"Vata v poli, dutina {_mm(g.wool_right)} mm"),
    ]
    for i, (tip, _txt) in enumerate(layers, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] + 65, tip[1] - 50))
    _dim_h(
        ax, g.x_false, g.x_furn, 3180,
        f"falešný hřeben → líc skříní {_mm(g.x_furn - g.x_false)} mm",
        fontsize=7,
    )
    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="right",
        title="Řez středem pole",
    )
    ax.set_xlim(2300, 5550)
    ax.set_ylim(3100, 5750)
    _finish(
        fig,
        ax,
        f"Pravá šikmina — řez středem pole, Y = {_mm(yc_bay)} mm",
        OUT / "03-right-slope-bay.png",
    )


def render_soffit(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(12, 10), dpi=130)
    fig.subplots_adjust(left=0.05, right=0.70, top=0.90, bottom=0.08)
    labs = {
        "rafters", "wall_plate", "false_rafter", "subframe_plate",
        "slope_naturheld_140", "slope_gkf", "slope_foil", "slope_cd",
        "slope_zaves_krokvovy", "plenum_wool", "soffit_osb", "soffit_gkf",
        "soffit_gkb", "soffit_naturheld_140", "soffit_mineral_wool",
        "soffit_rail", "soffit_rib", "soffit_sill", "soffit_duct",
        "masonry", "plaster", "furniture", "tie_rod",
    }
    _draw_section(ax, parts, yc, labs)

    groove = g.right_nh_lid_v_groove()
    x_nh_joint = g.right_nh_joint_x()
    items = [
        ((0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t),
         (40, 90),
         f"OSB {_mm(p.soffit_osb_t)} mm na pozednici\n"
         f"dosah {_mm(p.soffit_osb_bearing)} mm — ověřit\n"
         f"Z {_mm(g.z_osb_bot)}…{_mm(g.z_osb_top)}"),
        ((0.5 * (g.x_gkf_kink + g.poz_r0), 0.5 * (g.z_soffit_lid + g.z_osb_bot)),
         (40, -70),
         f"RF {_mm(p.sdk_t, 1)} mm zespodu na OSB\n"
         f"Z líce = {_mm(g.z_soffit_lid)}\n"
         f"EI 15 / systém SDK — nevyřešeno"),
        ((0.5 * (g.false_rafter_foot()[0][0] + g.false_rafter_foot()[1][0]), g.z_osb_top + 4),
         (-30, 110),
         "Vodorovný řez podkrokevnice\nlícem s OSB; vruty zdola"),
        ((g.gkf_end_room[0], g.z_osb_top - 4),
         (-200, 60),
         f"Konec GKF na OSB\nX {_mm(g.gkf_end_room[0])} / {_mm(g.gkf_end_mid[0])} / {_mm(g.gkf_end_attic[0])}"),
        ((0.5 * (x_nh_joint + g.x_nh_outer), g.plane_z(0.5 * (x_nh_joint + g.x_nh_outer), 0.45 * g.t_nh_right, right=True)),
         (-40, -90),
         f"NaturHeld {_mm(p.naturheld_right)} mm pokračuje rovně\n"
         f"až k boční stěně podhledu\n"
         f"zezadu V-drážka u rohu víka\n"
         f"{_mm(groove['depth_perp'], 1)} × {_mm(groove['width_along'], 1)} mm\n"
         f"styčná spára u svislé NH — ověřit"),
        ((g.x_nh_outer + 15, g.z_nabeh_bot + 180),
         (-30, 0),
         f"NaturHeld {_mm(p.soffit_naturheld_t)} mm svisle\n"
         f"líc X = {_mm(g.x_nh_outer)}"),
        ((g.x_nh_inner + 60, g.z_nabeh_bot + 0.5 * p.soffit_bottom_t),
         (-20, -70),
         f"GKB {_mm(p.soffit_bottom_t, 1)} mm spodek\nZ = {_mm(g.z_nabeh_bot)}"),
        ((g.x_furn + 90, 3050),
         (30, 40),
         "Vata v kastlíku\n(končí před Ø160)\n"
         "trojúhelník pod víkem prázdný"),
        ((g.x_furn + 100, g.z_soffit_duct_crown()),
         (80, -10),
         f"Spirály Ø160\nkoruna Z = {_mm(g.z_soffit_duct_crown())}\n"
         f"kotvené do zdi — kastlík nenesí"),
    ]
    # Numbered local pins + side list (same text).
    list_lines = []
    for i, (tip, off, txt) in enumerate(items, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] + off[0] * 0.35, tip[1] + off[1] * 0.35))
        list_lines.append(f"{i}. {txt}")

    _dim_v(
        ax, g.z_nabeh_bot, g.z_soffit_lid, g.x_furn - 35,
        f"{_mm(g.z_soffit_lid - g.z_nabeh_bot)} mm",
        right=False, fontsize=7,
    )
    _dim_h(ax, g.x_furn, p.room_width, 2380, f"{_mm(p.furniture_width)} mm", fontsize=7)

    _side_list(fig, list_lines, side="right", title="Podhled / víko")
    ax.set_xlim(4400, 5600)
    ax.set_ylim(2350, 3850)
    _finish(
        fig,
        ax,
        f"Podhled / víko u okapu — Y = {_mm(yc)} mm",
        OUT / "04-soffit-lid.png",
    )


def render_overall(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(16, 9), dpi=120)
    fig.subplots_adjust(left=0.22, right=0.80, top=0.90, bottom=0.09)
    labs = CORE - {"joint_screw"}
    _draw_section(ax, parts, yc, labs)

    left_list = [
        f"L1. StoSilent + NH {_mm(p.naturheld_left)} + 1× RF {_mm(p.sdk_t, 1)}",
        f"L2. R-CD @ {_mm(p.cd_spacing)} + Jutafol",
        f"L3. Vata {_mm(g.wool_left)} mm pod krokví + {_mm(p.rafter_t)} v poli",
        f"L4. Nástavec/třmen 4.70.19",
        f"L5. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}",
    ]
    right_list = [
        f"P1. StoSilent + NH {_mm(p.naturheld_right)} + 2× RF {_mm(p.sdk_t, 1)}",
        f"P2. R-CD @ {_mm(p.cd_spacing)} + Jutafol",
        f"P3. Závěs 4.70.14 + podkrokevnice {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}",
        f"P4. Příložky OSB/3 + vata {_mm(g.wool_right)} mm",
        f"P5. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}",
        f"P6. Víko OSB {_mm(p.soffit_osb_t)} + RF {_mm(p.sdk_t, 1)}; "
        f"NH {_mm(p.naturheld_right)} rovně k svislé NH {_mm(p.soffit_naturheld_t)} "
        f"(V-drážka u víka); GKB {_mm(p.soffit_bottom_t, 1)}",
    ]
    # Compact pins near each slope face.
    _short_pin(ax, _on(g, 0.4 * g.x_false, 30, right=False), 1,
               toward=_on(g, 0.4 * g.x_false - 120, 30, right=False))
    _short_pin(ax, _on(g, g.x_false + 0.45 * (g.x_furn - g.x_false), 30, right=True), 1,
               toward=_on(g, g.x_false + 0.45 * (g.x_furn - g.x_false) + 120, 30, right=True))
    ax.text(
        g.x_false, g.z_false + 60,
        f"Falešný hřeben\nX = {_mm(g.x_false)}, Z = {_mm(g.z_false)}",
        ha="center", va="bottom", fontsize=7.5,
        bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="#555", lw=0.5),
    )

    _dim_h(ax, 0, g.x_furn, 2550, f"světlá šířka k líci skříní {_mm(g.x_furn)} mm", fontsize=7)
    _dim_h(ax, 0, p.room_width, 2400, f"světlá šířka místnosti {_mm(p.room_width)} mm", above=False, fontsize=7)
    _dim_v(ax, g.h_start, g.z_false, 180, f"{_mm(g.z_false - g.h_start)} mm", right=True, fontsize=7)

    _side_list(fig, left_list, side="left", title="Levá")
    _side_list(fig, right_list, side="right", title="Pravá + podhled")
    ax.set_xlim(-200, 5550)
    ax.set_ylim(2300, 5850)
    _finish(
        fig,
        ax,
        f"Celkový příčný řez — Y = {_mm(yc)} mm · sklon {_mm(p.roof_angle_deg)}°",
        OUT / "05-overall-section.png",
    )


def render_ridge_joint(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(11, 9), dpi=130)
    fig.subplots_adjust(left=0.08, right=0.68, top=0.90, bottom=0.09)
    labs = {
        "rafters", "plenum_wool", "slope_naturheld_140", "slope_gkf", "slope_foil",
        "slope_cd", "slope_nastavec", "slope_trmen", "slope_zaves_krokvovy",
        "false_rafter", "subframe_plate", "top_joint_plate", "joint_screw",
        "racking_strap",
    }
    _draw_section(ax, parts, yc, labs)
    cut = g.false_rafter_cut()
    items = [
        ((0.5 * (cut[0][0] + cut[1][0]), 0.5 * (cut[0][1] + cut[1][1])),
         f"Šikmý řez podkrokevnice\nna spodní líc levé krokve\nX {_mm(cut[0][0])}…{_mm(cut[1][0])}"),
        ((g.x_stack_joint, g.z_false - 20),
         f"Spoj líce NaturHeld X = {_mm(g.x_stack_joint)}\n"
         f"CD / fólie / vata X = {_mm(g.x_cd_joint)}"),
        ((cut[0][0] + 30, cut[0][1] - 50),
         "Spojovací příložka OSB/3 22\n≈ 100×300, oba boky\n2× SPAX 5×60 do každého prvku"),
    ]
    lines = []
    for i, (tip, txt) in enumerate(items, start=1):
        dx = -70 if i != 2 else 70
        dz = 50 if i == 1 else (-40 if i == 3 else 40)
        _short_pin(ax, tip, i, toward=(tip[0] + dx, tip[1] + dz))
        lines.append(f"{i}. {txt}")
    _side_list(fig, lines, side="right", title="Falešný hřeben")
    ax.set_xlim(2050, 2900)
    ax.set_ylim(4900, 5850)
    _finish(
        fig,
        ax,
        f"Falešný hřeben a napojení podkrokevnice — Y = {_mm(yc)} mm",
        OUT / "06-false-ridge-joint.png",
    )


def render_cutaway_3d(parts, p, g, yc):
    """Opaque exploded section: model solids peeled along the slope normal.

    Continuous boards stay as the real cut; each layer group is shifted along
    the attic normal so the stack reads step by step. Filename kept for the PR.
    """
    fig, ax = plt.subplots(figsize=(14, 9), dpi=130)
    fig.subplots_adjust(left=0.05, right=0.72, top=0.90, bottom=0.08)

    # Room → attic peel distance (mm along slope normal).
    peel = {
        "slope_naturheld_140": 0,
        "soffit_naturheld_140": 0,
        "soffit_gkb": 0,
        "slope_gkf": 55,
        "soffit_gkf": 55,
        "slope_cd": 110,
        "slope_foil": 150,
        "slope_zaves_krokvovy": 200,
        "slope_nastavec": 200,
        "slope_trmen": 200,
        "false_rafter": 260,
        "subframe_plate": 260,
        "top_joint_plate": 260,
        "plenum_wool": 320,
        "rafters": 400,
        "wall_plate": 400,
        "soffit_osb": 55,
        "masonry": 400,
        "plaster": 400,
        "roofing": 460,
    }
    # Left attic normal (−X, +Z); right attic normal (+X, +Z).
    n_l = (-g.sin, g.cos)
    n_r = (g.sin, g.cos)

    def offset_polys(polys, peel_t, *, right: bool):
        nx, nz = n_r if right else n_l
        dx, dz = nx * peel_t, nz * peel_t
        return [[(x + dx, z + dz) for x, z in poly] for poly in polys]

    for s in parts:
        lab = getattr(s, "label", None)
        if lab not in peel:
            continue
        for polys in _section_faces(s, yc):
            # Split left / right by polygon centroid X.
            out = []
            for poly in polys:
                cx = sum(pt[0] for pt in poly) / max(len(poly), 1)
                right = cx >= g.x_false - 30
                out.extend(offset_polys([poly], peel[lab], right=right))
            if out:
                ax.add_collection(
                    PolyCollection(
                        out,
                        facecolor=COL.get(lab, "#888"),
                        edgecolor="#222",
                        linewidths=0.2,
                        alpha=1.0,
                    )
                )

    # Labels on the peeled parts (short, Czech, build-only).
    def peeled_pt(x, t, peel_t, *, right):
        x0, z0 = _on(g, x, t, right=right)
        nx, nz = n_r if right else n_l
        return (x0 + nx * peel_t, z0 + nz * peel_t)

    notes = [
        (peeled_pt(800, 40, peel["slope_naturheld_140"], right=False),
         f"1 NaturHeld {_mm(p.naturheld_left)} + StoSilent"),
        (peeled_pt(1000, g.t_nh_left + 0.5 * p.sdk_t, peel["slope_gkf"], right=False),
         f"2 GKF/RF {_mm(p.sdk_t, 1)} (1×)"),
        (peeled_pt(1200, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, peel["slope_cd"], right=False),
         f"3 R-CD @ {_mm(p.cd_spacing)} + 4.70.19"),
        (peeled_pt(1400, g.t_foil_outer_left + 0.4 * g.wool_left, peel["plenum_wool"], right=False),
         f"4 vata {_mm(g.wool_left)} mm"),
        (peeled_pt(1600, g.t_left + 0.5 * p.rafter_t, peel["rafters"], right=False),
         f"5 krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}"),
        (peeled_pt(g.x_false + 900, 40, peel["slope_naturheld_140"], right=True),
         f"6 NaturHeld {_mm(p.naturheld_right)} + 2× RF"),
        (peeled_pt(g.x_false + 1100, g.t_gkf_attic_right + 10, peel["slope_cd"], right=True),
         f"7 R-CD + 4.70.14"),
        (peeled_pt(g.x_false + 1300, g.t_foil_outer_right + 0.5 * p.false_rafter_h, peel["false_rafter"], right=True),
         f"8 podkrokevnice {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}"),
        (peeled_pt(g.subframe_plate_xs()[0], g.t_foil_outer_right + p.false_rafter_h + 30, peel["subframe_plate"], right=True),
         "9 příložky OSB/3"),
        (peeled_pt(g.x_false + 1500, g.t_foil_outer_right + 0.5 * g.wool_right, peel["plenum_wool"], right=True),
         f"10 vata {_mm(g.wool_right)} mm"),
        ((0.5 * (g.x_gkf_kink + g.poz_r0) + n_r[0] * peel["soffit_osb"],
          g.z_osb_top + n_r[1] * peel["soffit_osb"]),
         f"11 víko OSB {_mm(p.soffit_osb_t)} + RF"),
        ((g.x_furn + 40, g.z_nabeh_bot + 150),
         f"12 podhled NH {_mm(p.soffit_naturheld_t)} / GKB"),
        ((0.5 * (g.right_nh_joint_x() + g.x_nh_outer),
          g.plane_z(0.5 * (g.right_nh_joint_x() + g.x_nh_outer), 0.4 * g.t_nh_right, right=True)),
         f"13 NH {_mm(p.naturheld_right)} rovně k svislé stěně\n   V-drážka u víka"),
    ]
    lines = []
    for i, (tip, txt) in enumerate(notes, start=1):
        # txt already starts with number
        _local_note(ax, tip, txt, (15, 25), fontsize=7, ha="left")
        lines.append(txt)

    _side_list(
        fig,
        lines,
        side="right",
        title="Odloupnutý řez — místnost → půda",
    )
    ax.set_xlim(200, 5600)
    ax.set_ylim(2400, 6200)
    _finish(
        fig,
        ax,
        f"Odloupnutí vrstev (řez Y = {_mm(yc)} mm) — neprůhledné, posun po normále sklonu",
        OUT / "07-cutaway-3d.png",
    )


def render_left_hangers_zoom(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(11, 8.5), dpi=130)
    fig.subplots_adjust(left=0.08, right=0.68, top=0.90, bottom=0.09)
    labs = {
        "rafters", "plenum_wool", "slope_naturheld_140", "slope_gkf", "slope_foil",
        "slope_cd", "slope_nastavec", "slope_trmen", "eave_ud", "wall_plate",
        "masonry", "plaster",
    }
    _draw_section(ax, parts, yc, labs)
    x = 850
    layers = [
        (_on(g, x, g.t_foil_outer_left + 0.5 * g.wool_left, right=False),
         f"Vata pod krokví {_mm(g.wool_left)} mm\n"
         f"(řez na −Y líci krokve {_mm(p.rafter_w)}/{_mm(p.rafter_t)})"),
        (_on(g, x, g.t_gkf_attic_left + p.cd_t + 18, right=False),
         f"Nástavec {_mm(p.nastavec_len)} mm + třmen {_mm(p.trmen_len)} mm\n"
         f"KB515237 / KB510144\nx nástavce {_mm(p.nastavec_x)} mm — ověřit"),
        (_on(g, x, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, right=False),
         f"R-CD, hloubka mřížky k fólii {_mm(g.t_foil_outer_left - g.t_gkf_attic_left)} mm"),
        (_on(g, x, 0.45 * g.t_nh_left, right=False),
         f"NaturHeld {_mm(p.naturheld_left)} + 1× RF {_mm(p.sdk_t, 1)} + StoSilent"),
    ]
    for i, (tip, _txt) in enumerate(layers, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] - 70, tip[1] - 45))
    _local_note(
        ax, (g.x_eave_ud_l + 8, g.z_eave_ud_l),
        "UD na omítce\nbez závěsu skrz pozednici",
        (80, -90), fontsize=7,
    )
    z0 = g.plane_z(250, 0.0, right=False)
    z1 = g.plane_z(250, g.t_left, right=False)
    _dim_v(
        ax, z0, z1, 250,
        f"líce → spodek krokve\n≈ {_mm(g.t_left / g.cos)} mm po sklonu",
        right=True, fontsize=7,
    )
    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="right",
        title="Závěsy 4.70.19",
    )
    ax.set_xlim(-150, 2000)
    ax.set_ylim(3000, 5000)
    _finish(
        fig,
        ax,
        f"Levá šikmina — detail závěsů 4.70.19, Y = {_mm(yc)} mm",
        OUT / "08-left-hangers-detail.png",
    )


# ── Rigips technical-support figures (obr. 1–5) ──────────────────────────────


def rigips_overall(parts, p, g, yc):
    """obr. 1 — both slopes + soffit box; which Rigips system where."""
    fig, ax = plt.subplots(figsize=(16, 9.5), dpi=130)
    fig.subplots_adjust(left=0.20, right=0.82, top=0.88, bottom=0.09)
    _figure_banner(fig, "obr. 1", RIGIPS_FIGURES[0][2])
    labs = CORE - {"joint_screw"}
    _draw_section(ax, parts, yc, labs)

    left_list = [
        f"L1. StoSilent + NaturHeld 140 tl. {_mm(p.naturheld_left)} mm",
        f"L2. GKF {_mm(p.sdk_t, 1)} mm — 1 vrstva",
        f"L3. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} mm",
        f"L4. Parozábrana + minerální vata",
        f"L5. Rigips 4.70.19: nástavec {_mm(p.nastavec_len)} mm",
        f"    (KB515237) + stavěcí třmen {_mm(p.trmen_len)} mm (KB510144)",
        f"L6. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)}",
    ]
    right_list = [
        f"P1. StoSilent + NaturHeld 140 tl. {_mm(p.naturheld_right)} mm",
        f"P2. 2× GKF {_mm(p.sdk_t, 1)} mm",
        f"P3. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} mm",
        f"P4. Rigips 4.70.14: závěs krokvový {_mm(p.zaves_len)} mm (KB510181)",
        f"P5. Falešná krokev KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}",
        f"P6. Desky OSB/3 {_mm(p.plate_t)} š. {_mm(p.subframe_plate_w)} mm",
        f"P7. Víko: OSB {_mm(p.soffit_osb_t)} mm (ověřit) + 1× GKF",
    ]
    # System markers on each slope face.
    tip_l = _on(g, 0.35 * g.x_false, 40, right=False)
    tip_r = _on(g, g.x_false + 0.4 * (g.x_furn - g.x_false), 40, right=True)
    _local_note(
        ax, tip_l,
        f"Rigips 4.70.19\nnástavec + třmen\nna boku krokve",
        (-280, -40), fontsize=7.5, ha="right",
    )
    _local_note(
        ax, tip_r,
        f"Rigips 4.70.14\nzávěs krokvový\nna boku falešné krokve",
        (200, -40), fontsize=7.5, ha="left",
    )
    ax.text(
        g.x_false, g.z_false + 70,
        f"Falešný hřeben\nX = {_mm(g.x_false)}, Z = {_mm(g.z_false)}\nsklon {_mm(p.roof_angle_deg)}°",
        ha="center", va="bottom", fontsize=7.5,
        bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="#555", lw=0.5),
    )
    # Catalogue departures (a)+(b) on the right; (c) at the soffit.
    # Offsets keep the three red notes apart (phone / A4 readable).
    _red_callout(
        ax,
        tip_r,
        1,
        "① 4.70.14 na sklonu: dodatečné přitížení\n"
        f"≈ 19,5 kg/m² (NaturHeld + StoSilent)\n"
        "proti limitu 5 kg/m² (TL 4.70.14)",
        (-40, 520),
        fontsize=6.8,
        ha="center",
    )
    fr_mid = _on(g, g.x_false + 1600, g.t_foil_outer_right + 0.5 * p.false_rafter_h, right=True)
    _red_callout(
        ax,
        fr_mid,
        2,
        "② Závěsy nese falešná krokev\n"
        "zavěšená přes OSB desky na krokev,\n"
        "nikoli přímo krokev",
        (420, 160),
        fontsize=6.8,
    )
    lid_tip = (0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t)
    _red_callout(
        ax,
        lid_tip,
        3,
        "③ Víko: OSB volně na pozednici,\n"
        "kotvené do falešných krokví;\n"
        "1× GKF přímo zespodu (bez závěsů);\n"
        "GKF šikminy dosedá na víko",
        (-560, -360),
        fontsize=6.8,
        ha="right",
    )

    _dim_h(ax, 0, g.x_furn, 2550, f"světlá šířka k líci skříní {_mm(g.x_furn)} mm", fontsize=7)
    _dim_h(ax, 0, p.room_width, 2400, f"světlá šířka místnosti {_mm(p.room_width)} mm", above=False, fontsize=7)
    _dim_v(ax, g.h_start, g.z_false, 160, f"{_mm(g.z_false - g.h_start)} mm", right=True, fontsize=7)

    _side_list(fig, left_list, side="left", title="Levá (okna) — 4.70.19")
    _side_list(fig, right_list, side="right", title="Pravá (skříně) — 4.70.14")
    ax.set_xlim(-250, 5600)
    ax.set_ylim(2280, 6000)
    _finish(
        fig, ax,
        f"Y = {_mm(yc)} mm · rozteč krokví ≈ {_mm(p.rafter_spacing)} mm",
        OUT / RIGIPS_FIGURES[0][0],
    )


def rigips_right_slope(parts, p, g, yc):
    """obr. 2 — right slope section through a rafter with stack + dimensions."""
    fig, ax = plt.subplots(figsize=(15.5, 10.5), dpi=130)
    fig.subplots_adjust(left=0.04, right=0.66, top=0.88, bottom=0.08)
    _figure_banner(fig, "obr. 2", RIGIPS_FIGURES[1][2])
    labs = {
        "rafters", "wall_plate", "plenum_wool", "slope_naturheld_140", "slope_gkf",
        "slope_foil", "slope_cd", "slope_zaves_krokvovy", "false_rafter",
        "subframe_plate", "top_joint_plate", "soffit_osb", "soffit_gkf",
        "masonry", "plaster", "eps", "roofing", "tie_rod",
    }
    _draw_section(ax, parts, yc, labs)

    v_right = g.t_foil_outer_right - g.t_gkf_attic_right
    fr_len = math.hypot(
        g.false_rafter_foot()[0][0] - g.false_rafter_quad()[0][0],
        g.false_rafter_foot()[0][1] - g.false_rafter_quad()[0][1],
    )
    layer_spec = [
        (g.x_false + 850, 0.45 * g.t_nh_right,
         f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
         f"NaturHeld 140, tl. {_mm(p.naturheld_right)} mm"),
        (g.x_false + 1050, g.t_nh_right + p.sdk_t,
         f"2× GKF {_mm(p.sdk_t, 1)} mm"),
        (g.x_false + 1250, g.t_gkf_attic_right + 0.5 * p.cd_t,
         f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
         f"1. osa {_mm(p.cd_first_inset)} mm od falešného hřebene"),
        (g.x_false + 1450, g.t_foil_outer_right - 0.5,
         "Parozábrana Jutafol N AL 170 Speciál"),
        (g.x_false + 1650, g.t_gkf_attic_right + 0.5 * v_right,
         f"Závěs krokvový {_mm(p.zaves_len)} mm (KB510181)\n"
         f"Rigips 4.70.14 · vyložení V ≈ {_mm(v_right)} mm"),
        (g.x_false + 1850, g.t_foil_outer_right + 0.5 * p.false_rafter_h,
         f"Falešná krokev KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}\n"
         f"spodní líc na fólii; délka ≈ {_mm(fr_len)} mm"),
        (g.subframe_plate_xs()[0], g.t_foil_outer_right + p.false_rafter_h + 35,
         f"Desky OSB/3 {_mm(p.plate_t)} mm, šířka {_mm(p.subframe_plate_w)} mm\n"
         f"2 řady s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])}, oba boky"),
        (g.x_false + 2050, g.t_foil_outer_right + 0.55 * g.wool_right,
         f"Minerální vata λ 0,039\ndutina pod krokví ≈ {_mm(g.wool_right)} mm"),
        (g.x_false + 2250, g.t_right + 0.5 * p.rafter_t,
         f"Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24, rozteč ≈ {_mm(p.rafter_spacing)} mm"),
    ]
    layers = [(_on(g, xx, tt, right=True), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] + 25, tip[1] - 45))

    # Dimension: V = hanger projection.
    x_v = g.x_false + 1600
    z_board = g.plane_z(x_v, g.t_gkf_attic_right, right=True)
    z_fr = g.plane_z(x_v, g.t_foil_outer_right, right=True)
    _dim_v(ax, z_board, z_fr, x_v + 80, f"V ≈ {_mm(v_right)} mm", right=True, fontsize=7)

    foot = g.false_rafter_foot()
    _local_note(
        ax,
        (0.5 * (foot[0][0] + foot[1][0]), g.z_osb_top + 6),
        f"Vodorovný řez falešné krokve\nna OSB (Z = {_mm(g.z_osb_top)})",
        (0, 110),
        fontsize=7,
        ha="center",
    )

    _red_callout(
        ax,
        layers[4][0],
        1,
        "① 4.70.14 na sklonu: ≈ 19,5 kg/m²\n"
        "navíc (NaturHeld + StoSilent)\n"
        "proti limitu 5 kg/m²",
        (-80, 420),
        fontsize=6.8,
        ha="center",
    )
    _red_callout(
        ax,
        layers[5][0],
        2,
        "② Závěs na falešné krokvi,\n"
        "která visí na OSB deskách\n"
        "připevněných ke krokvi",
        (380, 80),
        fontsize=6.8,
    )

    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="right",
        title="Pravá šikmina — místnost → půda",
    )
    ax.set_xlim(1850, 5600)
    ax.set_ylim(3180, 6350)
    _finish(
        fig, ax,
        f"Řez osou krokve a falešné krokve, Y = {_mm(yc)} mm · sklon {_mm(p.roof_angle_deg)}°",
        OUT / RIGIPS_FIGURES[1][0],
    )


def rigips_right_bay_3d(parts, p, g, stations):
    """obr. 3 — 3D cut-away of one or two right-slope bays (plates, FR, hangers, CD)."""
    fig = plt.figure(figsize=(14.5, 9.5), dpi=130)
    ax = fig.add_subplot(111, projection="3d")
    fig.subplots_adjust(left=0.02, right=0.70, top=0.88, bottom=0.02)
    _figure_banner(fig, "obr. 3", RIGIPS_FIGURES[2][2])

    # Two rafter bays around station 6.
    y0 = stations[5] - p.rafter_w
    y1 = stations[7] + p.rafter_w
    x0, x1 = g.x_false - 80, g.x_furn + 80
    z0, z1 = g.z_osb_bot - 40, g.z_false + 200

    # Structure-first cut-away: plates, false rafters, hangers, CD, rafters.
    # Lining boards stay out so the grid and hangers read on a phone / A4.
    show = {
        "rafters": "#8b4513",
        "false_rafter": "#d7782a",
        "subframe_plate": "#c9a46b",
        "slope_zaves_krokvovy": "#333333",
        "slope_cd": "#5a5a5a",
        "wall_plate": "#6b3a12",
        "soffit_osb": "#c4a574",
    }
    tess = {
        "slope_cd": 5.0,
        "slope_zaves_krokvovy": 3.0,
        "false_rafter": 5.0,
        "subframe_plate": 7.0,
        "rafters": 9.0,
        "wall_plate": 12.0,
        "soffit_osb": 10.0,
    }
    for s in parts:
        lab = getattr(s, "label", None)
        if lab not in show:
            continue
        bb = s.bounding_box()
        if bb.max.X < x0 or bb.min.X > x1:
            continue
        if bb.max.Y < y0 or bb.min.Y > y1:
            continue
        if bb.max.Z < z0 or bb.min.Z > z1:
            continue
        try:
            verts, tris = s.tessellate(tess.get(lab, 8.0))
        except Exception:
            continue
        polys = []
        for t in tris:
            pts = [(verts[i].X, verts[i].Y, verts[i].Z) for i in t]
            # Keep triangles that sit mostly in the clipped window.
            cx = sum(pt[0] for pt in pts) / 3.0
            cy = sum(pt[1] for pt in pts) / 3.0
            cz = sum(pt[2] for pt in pts) / 3.0
            if x0 <= cx <= x1 and y0 <= cy <= y1 and z0 <= cz <= z1:
                polys.append(pts)
        if polys:
            ax.add_collection3d(
                Poly3DCollection(
                    polys,
                    facecolors=show[lab],
                    edgecolors="#333333",
                    linewidths=0.08,
                    alpha=0.95,
                )
            )

    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_zlim(z0, z1)
    ax.set_box_aspect((x1 - x0, y1 - y0, z1 - z0))
    # From below / living-gable side so hangers and plates read clearly.
    ax.view_init(elev=18, azim=-55)
    ax.set_xlabel("X [mm]", fontsize=7)
    ax.set_ylabel("Y [mm]", fontsize=7)
    ax.set_zlabel("Z [mm]", fontsize=7)
    ax.tick_params(labelsize=6)
    ax.xaxis.pane.fill = False
    ax.yaxis.pane.fill = False
    ax.zaxis.pane.fill = False

    legend_lines = [
        f"1. Falešná krokev KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}",
        f"2. Desky OSB/3 {_mm(p.plate_t)} š. {_mm(p.subframe_plate_w)} mm\n"
        f"   (s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])})",
        f"3. Závěs krokvový {_mm(p.zaves_len)} mm (KB510181)\n"
        f"   Rigips 4.70.14, bok falešné krokve",
        f"4. R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)} mm",
        f"5. Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}, rozteč ≈ {_mm(p.rafter_spacing)}",
        f"6. Víko OSB {_mm(p.soffit_osb_t)} mm (ověřit) na pozednici",
        "",
        "Obklad (2× GKF + NaturHeld + StoSilent)\n"
        "skryt — viz obr. 2.",
        "",
        "① Dodatečné přitížení ≈ 19,5 kg/m²\n"
        "   vs limit 5 kg/m² na sklonu",
        "② Závěsy na falešné krokvi\n"
        "   (ne přímo na krokvi)",
    ]
    fig.text(
        0.99, 0.5,
        "Pravá šikmina — 3D výřez\n\n" + "\n".join(legend_lines),
        fontsize=7.4,
        va="center",
        ha="right",
        linespacing=1.3,
        family="DejaVu Sans",
        bbox=dict(boxstyle="round,pad=0.45", facecolor="white", edgecolor="#444", lw=0.7),
        transform=fig.transFigure,
        zorder=30,
    )
    # Red notes as figure text (3D annotate is unreliable).
    fig.text(
        0.04, 0.08,
        "Mimo katalog Rigips: ① přitížení šikminy ② nosič = falešná krokev na OSB",
        fontsize=8,
        color="#7a0000",
        fontweight="bold",
        bbox=dict(boxstyle="round,pad=0.3", facecolor="#ffe8e8", edgecolor="#c62828", lw=1.0),
    )
    ax.set_title(
        f"Y ≈ {_mm(y0)}…{_mm(y1)} mm · dvě pole · pohled zespodu od obývacího štítu",
        fontsize=9,
        pad=4,
    )
    fig.savefig(OUT / RIGIPS_FIGURES[2][0], bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("wrote", (OUT / RIGIPS_FIGURES[2][0]).relative_to(ROOT))


def rigips_soffit(parts, p, g, yc):
    """obr. 4 — soffit lid: OSB on plate, GKF under, slope GKF bearing, NH + V-groove."""
    fig, ax = plt.subplots(figsize=(12.5, 10.5), dpi=130)
    fig.subplots_adjust(left=0.05, right=0.68, top=0.88, bottom=0.08)
    _figure_banner(fig, "obr. 4", RIGIPS_FIGURES[3][2])
    labs = {
        "rafters", "wall_plate", "false_rafter", "subframe_plate",
        "slope_naturheld_140", "slope_gkf", "slope_foil", "slope_cd",
        "slope_zaves_krokvovy", "plenum_wool", "soffit_osb", "soffit_gkf",
        "soffit_gkb", "soffit_naturheld_140", "soffit_mineral_wool",
        "soffit_rail", "soffit_rib", "soffit_sill", "soffit_duct",
        "masonry", "plaster", "furniture", "tie_rod",
    }
    _draw_section(ax, parts, yc, labs)

    groove = g.right_nh_lid_v_groove()
    x_nh_joint = g.right_nh_joint_x()
    items = [
        ((0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t),
         (50, 95),
         f"OSB {_mm(p.soffit_osb_t)} mm na pozednici — ověřit\n"
         f"dosah {_mm(p.soffit_osb_bearing)} mm — ověřit\n"
         f"Z {_mm(g.z_osb_bot)}…{_mm(g.z_osb_top)};\n"
         f"kotvené do falešných krokví"),
        ((0.5 * (g.x_gkf_kink + g.poz_r0), 0.5 * (g.z_soffit_lid + g.z_osb_bot)),
         (50, -75),
         f"1× GKF {_mm(p.sdk_t, 1)} mm zespodu na OSB\n"
         f"(bez závěsů / CD pod víkem)\n"
         f"Z líce = {_mm(g.z_soffit_lid)}"),
        ((0.5 * (g.false_rafter_foot()[0][0] + g.false_rafter_foot()[1][0]), g.z_osb_top + 4),
         (-40, 115),
         "Vodorovný řez falešné krokve\nlícem s OSB; vruty zdola"),
        ((g.gkf_end_room[0], g.z_osb_top - 4),
         (-210, 55),
         f"Konec GKF šikminy na OSB\n"
         f"X {_mm(g.gkf_end_room[0])} / {_mm(g.gkf_end_mid[0])} / {_mm(g.gkf_end_attic[0])}"),
        ((0.5 * (x_nh_joint + g.x_nh_outer),
          g.plane_z(0.5 * (x_nh_joint + g.x_nh_outer), 0.45 * g.t_nh_right, right=True)),
         (-50, -95),
         f"NaturHeld {_mm(p.naturheld_right)} mm pokračuje rovně\n"
         f"až k boční stěně podhledu\n"
         f"zezadu V-drážka u rohu víka\n"
         f"{_mm(groove['depth_perp'], 1)} × {_mm(groove['width_along'], 1)} mm"),
        ((g.x_nh_outer + 15, g.z_nabeh_bot + 180),
         (-30, 0),
         f"NaturHeld {_mm(p.soffit_naturheld_t)} mm svisle\n"
         f"líc X = {_mm(g.x_nh_outer)}"),
        ((g.x_nh_inner + 60, g.z_nabeh_bot + 0.5 * p.soffit_bottom_t),
         (-20, -70),
         f"GKB {_mm(p.soffit_bottom_t, 1)} mm spodek\nZ = {_mm(g.z_nabeh_bot)}"),
        ((g.poz_r0 + 0.5 * p.plate_w, g.z_plate_top - 0.5 * p.plate_h),
         (70, 40),
         f"Pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}\n"
         f"OSB leží na horním líci"),
    ]
    list_lines = []
    for i, (tip, off, txt) in enumerate(items, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] + off[0] * 0.35, tip[1] + off[1] * 0.35))
        list_lines.append(f"{i}. {txt}")

    _red_callout(
        ax,
        items[0][0],
        3,
        "③ Mimo katalog: OSB volně na pozednici,\n"
        "kotvené do falešných krokví;\n"
        "1× GKF šroubované přímo zespodu\n"
        "(bez závěsů); GKF šikminy dosedá na víko.\n"
        "GKF přímo na OSB — proti technologii Rigips\n"
        "(Příručka 2022). OSB tl. — ověřit.",
        (-580, -320),
        fontsize=6.5,
        ha="right",
    )

    _dim_v(
        ax, g.z_nabeh_bot, g.z_soffit_lid, g.x_furn - 35,
        f"{_mm(g.z_soffit_lid - g.z_nabeh_bot)} mm",
        right=False, fontsize=7,
    )
    _dim_h(ax, g.x_furn, p.room_width, 2380, f"{_mm(p.furniture_width)} mm", fontsize=7)
    _dim_v(
        ax, g.z_soffit_lid, g.z_osb_top, g.x_gkf_kink - 40,
        f"víko {_mm(p.soffit_osb_t + p.sdk_t, 1)} mm",
        right=False, fontsize=7,
    )

    _side_list(fig, list_lines, side="right", title="Podhled / víko kastlíku")
    ax.set_xlim(4400, 5600)
    ax.set_ylim(2350, 3900)
    _finish(
        fig, ax,
        f"Detail víka u okapu — Y = {_mm(yc)} mm",
        OUT / RIGIPS_FIGURES[3][0],
    )


def rigips_left_slope(parts, p, g, yc):
    """obr. 5 — left slope: 4.70.19 nástavec + třmen, 1× GKF, NaturHeld, StoSilent."""
    fig, ax = plt.subplots(figsize=(13.5, 9.5), dpi=130)
    fig.subplots_adjust(left=0.34, right=0.98, top=0.88, bottom=0.08)
    _figure_banner(fig, "obr. 5", RIGIPS_FIGURES[4][2])
    labs = {
        "rafters", "wall_plate", "plenum_wool", "slope_naturheld_140", "slope_gkf",
        "slope_foil", "slope_cd", "slope_nastavec", "slope_trmen", "eave_ud",
        "vapour_brake_tape", "masonry", "plaster", "eps", "roofing",
    }
    _draw_section(ax, parts, yc, labs)

    hf = g.hanger_fit()
    layer_spec = [
        (700, 0.45 * g.t_nh_left,
         f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
         f"NaturHeld 140, tl. {_mm(p.naturheld_left)} mm"),
        (900, g.t_nh_left + 0.5 * p.sdk_t,
         f"GKF {_mm(p.sdk_t, 1)} mm — 1 vrstva"),
        (1100, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t,
         f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}, rozteč {_mm(p.cd_spacing)} mm\n"
         f"1. osa {_mm(p.cd_first_inset)} mm od líce"),
        (1300, g.t_foil_outer_left - 0.5,
         "Parozábrana Jutafol N AL 170 Speciál\nna půdní straně CD"),
        (1500, g.t_gkf_attic_left + p.cd_t + 30,
         f"Krokvový nástavec {_mm(p.nastavec_len)} mm (KB515237)\n"
         f"+ stavěcí třmen {_mm(p.trmen_len)} mm (KB510144)\n"
         f"Rigips 4.70.19, bok krokve\n"
         f"x nástavce {_mm(p.nastavec_x)} mm — ověřit\n"
         f"p ≈ {_mm(hf['p'])} mm, překrytí ≈ {_mm(hf['overlap'])} mm"),
        (1700, g.t_foil_outer_left + 0.5 * g.wool_left,
         f"Minerální vata λ 0,039\n{_mm(p.rafter_t)} mm mezi krokvemi\n"
         f"+ ≈ {_mm(g.wool_left)} mm pod krokví"),
        (1900, g.t_left + 0.5 * p.rafter_t,
         f"Krokev KVH {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24,\n"
         f"rozteč ≈ {_mm(p.rafter_spacing)} mm"),
    ]
    layers = [(_on(g, xx, tt, right=False), txt) for xx, tt, txt in layer_spec]
    for i, (tip, _txt) in enumerate(layers, start=1):
        _short_pin(ax, tip, i, toward=(tip[0] - 30, tip[1] - 50))

    _local_note(
        ax,
        (g.x_eave_ud_l + 15, g.z_eave_ud_l),
        "UD 28/27 na omítce\n(konec šikminy u okna)",
        (-180, -120),
        fontsize=7,
    )
    _dim_v(
        ax,
        g.z_plate_top - p.plate_h,
        g.z_plate_top,
        g.poz_l0 - 60,
        f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}",
        right=False,
        fontsize=7,
    )
    # Along-slope room-face → rafter underside.
    z0 = g.plane_z(250, 0.0, right=False)
    z1 = g.plane_z(250, g.t_left, right=False)
    _dim_v(
        ax, z0, z1, 250,
        f"líce → spodek krokve\n≈ {_mm(g.t_left / g.cos)} mm po sklonu",
        right=True, fontsize=7,
    )

    _side_list(
        fig,
        [f"{i}. {txt}" for i, (_t, txt) in enumerate(layers, start=1)],
        side="left",
        title="Levá šikmina — místnost → půda",
    )
    ax.set_xlim(-350, 2700)
    ax.set_ylim(2850, 5550)
    _finish(
        fig, ax,
        f"Řez u −Y líce krokve (nástavec + třmen), Y = {_mm(yc)} mm · sklon {_mm(p.roof_angle_deg)}°",
        OUT / RIGIPS_FIGURES[4][0],
    )


def write_rigips_readme(p, g):
    """Short README listing each figure and its Czech title."""
    v = g.t_foil_outer_right - g.t_gkf_attic_right
    lines = [
        "# Obývák — obrázky pro technickou podporu Rigips (Saint-Gobain)",
        "",
        "Pět příloh k e-mailovému dotazu (obr. 1–5). Vyříznuto z aktuálního 3D modelu",
        f"(`ObyvakParams` / `ObyvakLayout`). Sklon {_mm(p.roof_angle_deg)}°, rozteč krokví",
        f"≈ {_mm(p.rafter_spacing)} mm, vyložení závěsu V ≈ {_mm(v)} mm, R-CD po {_mm(p.cd_spacing)} mm.",
        "",
        "Zdroj: `docs/design/obyvak.md`, `docs/design/obyvak-rigips-hangers.md`.",
        "Generování: `python scripts/render_obyvak_contractor.py --rigips`.",
        "",
        "## Obrázky",
        "",
    ]
    for fname, obr, title in RIGIPS_FIGURES:
        lines.append(f"- **{obr}** — `{fname}` — {title}")
    lines.extend(
        [
            "",
            "## Body mimo katalog (červená čísla na obrázcích)",
            "",
            "1. **Přitížení šikminy u 4.70.14** — dodatečné ≈ 19,5 kg/m² (NaturHeld + StoSilent)",
            "   proti limitu 5 kg/m² na sklonu (TL 4.70.14).",
            "2. **Nosič závěsů** — závěs krokvový je na falešné krokvi KVH C24 100/100,",
            "   která visí na deskách OSB/3 22 š. 400 mm připevněných ke krokvi; ne přímo na krokvi.",
            "3. **Víko kastlíku** — OSB leží na pozednici, je kotvené do falešných krokví;",
            "   1× GKF je šroubované přímo zespodu (bez závěsů); GKF pravé šikminy dosedá na víko.",
            "   Tloušťka OSB 18 mm — ověřit. GKF přímo na OSB je proti technologii Rigips.",
            "",
            "Odhadnuté hodnoty jsou v popiscích označené „ověřit“.",
            "",
        ]
    )
    path = OUT / "README.md"
    path.write_text("\n".join(lines), encoding="utf-8")
    print("wrote", path.relative_to(ROOT))


def main_contractor(parts, p, g, yc, yc_hang, yc_bay):
    render_left_slope(parts, p, g, yc)
    render_right_slope(parts, p, g, yc)
    render_right_bay(parts, p, g, yc_bay)
    render_soffit(parts, p, g, yc)
    render_overall(parts, p, g, yc)
    render_ridge_joint(parts, p, g, yc)
    render_left_hangers_zoom(parts, p, g, yc_hang)
    render_cutaway_3d(parts, p, g, yc)


def main_rigips(parts, p, g, yc, stations):
    global OUT
    OUT = OUT_RIGIPS
    OUT.mkdir(parents=True, exist_ok=True)
    rigips_overall(parts, p, g, yc)
    rigips_right_slope(parts, p, g, yc)
    rigips_right_bay_3d(parts, p, g, stations)
    rigips_soffit(parts, p, g, yc)
    # Left hangers sit on the −Y face of the rafter; cut just beside the axis.
    yc_hang = stations[6] - p.rafter_w * 0.5 - 0.5
    rigips_left_slope(parts, p, g, yc_hang)
    write_rigips_readme(p, g)


def main(argv: list[str] | None = None):
    global OUT
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rigips",
        action="store_true",
        help="Write the five Rigips technical-support figures to docs/previews/obyvak-rigips/",
    )
    args = parser.parse_args(argv)

    p = ObyvakParams()
    g = ObyvakLayout(p)
    print("building parts…")
    parts = _parts(p, g)
    stations = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    yc = stations[6]
    yc_hang = stations[6] - p.rafter_w * 0.5 - 0.5
    yc_bay = 0.5 * (stations[6] + stations[7])
    print(f"section Y rafter={yc:.1f}, hangers={yc_hang:.1f}, bay={yc_bay:.1f}")
    print(f"n_parts={len(parts)}")

    if args.rigips:
        main_rigips(parts, p, g, yc, stations)
        print("done →", OUT_RIGIPS)
    else:
        OUT = OUT_CONTRACTOR
        OUT.mkdir(parents=True, exist_ok=True)
        main_contractor(parts, p, g, yc, yc_hang, yc_bay)
        print("done →", OUT_CONTRACTOR)


if __name__ == "__main__":
    main()
