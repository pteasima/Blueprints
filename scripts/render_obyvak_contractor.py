#!/usr/bin/env python3
"""Contractor plates of the obývák roof build-up, cut from the live model solids.

Czech labels and dimensions only. Every number is read from ``ObyvakParams`` /
``ObyvakLayout`` (or rounded from a measured solid). Items the design docs mark
``guess:`` are labelled ``ověřit`` or left off and listed in the PR report.

    source .venv/bin/activate
    python scripts/render_obyvak_contractor.py

Writes ``docs/previews/obyvak-contractor/*.png``.
"""
from __future__ import annotations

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

OUT = ROOT / "docs" / "previews" / "obyvak-contractor"
OUT.mkdir(parents=True, exist_ok=True)

# Room-side → attic colours for the stack. Timber / metal keep distinct hues.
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
}

# Parts to keep for a given view (others skipped to speed slicing).
CORE = set(COL)


def _mm(v: float, digits: int = 0) -> str:
    if digits == 0:
        return f"{v:.0f}".replace(".", ",")
    s = f"{v:.{digits}f}".rstrip("0").rstrip(".")
    return s.replace(".", ",")


def _on(g: ObyvakLayout, x: float, t: float, *, right: bool) -> tuple[float, float]:
    """(X, Z) on a slope-parallel plane at normal offset ``t`` from the room face."""
    return (x, g.plane_z(x, t, right=right))


def _section_faces(solid, yc: float):
    """XZ faces of a solid cut by a thin slab at ``yc``."""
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
                    alpha=0.95,
                )
            )


def _callout(ax, tip, text, label_xy, *, fontsize=8, ha="left"):
    """Leader from tip to a label box. tip/label_xy are (x, z) in mm."""
    ax.annotate(
        text,
        xy=tip,
        xytext=label_xy,
        fontsize=fontsize,
        ha=ha,
        va="center",
        linespacing=1.25,
        arrowprops=dict(
            arrowstyle="-",
            color="#222222",
            lw=0.7,
            shrinkA=0,
            shrinkB=2,
        ),
        bbox=dict(
            boxstyle="round,pad=0.25",
            facecolor="white",
            edgecolor="#555555",
            linewidth=0.6,
            alpha=0.92,
        ),
        zorder=20,
    )


def _dim_h(ax, x0, x1, z, text, *, above=True, fontsize=7.5):
    y = z + (28 if above else -28)
    ax.annotate(
        "",
        xy=(x0, z),
        xytext=(x1, z),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.8),
    )
    ax.text(
        0.5 * (x0 + x1),
        y,
        text,
        ha="center",
        va="bottom" if above else "top",
        fontsize=fontsize,
        color="#111",
        bbox=dict(boxstyle="round,pad=0.15", facecolor="white", edgecolor="none", alpha=0.85),
        zorder=21,
    )


def _dim_v(ax, z0, z1, x, text, *, right=True, fontsize=7.5):
    x_t = x + (36 if right else -36)
    ax.annotate(
        "",
        xy=(x, z0),
        xytext=(x, z1),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.8),
    )
    ax.text(
        x_t,
        0.5 * (z0 + z1),
        text,
        ha="left" if right else "right",
        va="center",
        fontsize=fontsize,
        color="#111",
        rotation=90 if False else 0,
        bbox=dict(boxstyle="round,pad=0.15", facecolor="white", edgecolor="none", alpha=0.85),
        zorder=21,
    )


def _finish(fig, ax, title: str, path: Path, *, legend_items=None):
    ax.set_title(title, fontsize=11, pad=10)
    ax.set_aspect("equal")
    ax.grid(alpha=0.18, linewidth=0.4)
    ax.set_xlabel("X [mm]")
    ax.set_ylabel("Z [mm]")
    if legend_items:
        from matplotlib.patches import Patch

        ax.legend(
            handles=[Patch(facecolor=c, edgecolor="#333", label=l) for c, l in legend_items],
            loc="lower right",
            fontsize=7,
            framealpha=0.9,
        )
    fig.savefig(path, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("wrote", path.relative_to(ROOT))


def _legend_stack():
    return [
        (COL["slope_naturheld_140"], "NaturHeld 140"),
        (COL["slope_gkf"], "GKF / RF / GKB"),
        (COL["slope_foil"], "parozábrana"),
        (COL["slope_cd"], "R-CD / závěsy"),
        (COL["plenum_wool"], "minerální vata"),
        (COL["rafters"], "krokve / pozednice"),
        (COL["false_rafter"], "podkrokevnice"),
        (COL["subframe_plate"], "příložky OSB/3"),
        (COL["soffit_osb"], "OSB víko"),
    ]


def render_left_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(14, 10), dpi=130)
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
    _draw_section(ax, parts, yc, labs)

    # Mid left-slope tip anchors (along the slope normal).
    x = 0.42 * g.x_false
    tips = {
        "nh": _on(g, x, 0.5 * g.t_nh_left, right=False),
        "gkf": _on(g, x, g.t_nh_left + 0.5 * p.sdk_t, right=False),
        "cd": _on(g, x, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, right=False),
        "foil": _on(g, x, g.t_foil_outer_left - 0.5 * p.foil_t, right=False),
        "wool": _on(g, x, g.t_foil_outer_left + 0.5 * g.wool_left, right=False),
        "raf": _on(g, x, g.t_left + 0.5 * p.rafter_t, right=False),
        "hang": _on(g, x * 0.55, g.t_gkf_attic_left + p.cd_t + 25, right=False),
    }
    # Label column to the left of the eave.
    lx = -1650
    zs = [5200, 4800, 4450, 4100, 3750, 3450, 3150]
    _callout(
        ax,
        tips["raf"],
        f"Krokev KVH {_mm(p.rafter_w)}/{_mm(p.rafter_t)}\n"
        f"rozteč ≈ {_mm(p.rafter_spacing)} mm",
        (lx, zs[0]),
    )
    _callout(
        ax,
        tips["wool"],
        f"Minerální vata λ 0,039\n"
        f"{_mm(p.rafter_t)} mm mezi krokvemi\n"
        f"+ {_mm(g.wool_left)} mm pod krokví",
        (lx, zs[1]),
    )
    _callout(
        ax,
        tips["hang"],
        "Krokvový nástavec 230 mm (KB515237)\n"
        "Stavěcí třmen 65 mm (KB510144)\n"
        "Rigips 4.70.19, bok krokve",
        (lx, zs[2]),
    )
    _callout(
        ax,
        tips["foil"],
        "Parozábrana\nJutafol N AL 170 Speciál\n(~1 mm, na půdní straně CD)",
        (lx, zs[3]),
    )
    _callout(
        ax,
        tips["cd"],
        f"Profil R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}\n"
        f"rozteč {_mm(p.cd_spacing)} mm\n"
        f"1. osa {_mm(p.cd_first_inset)} mm od líce",
        (lx, zs[4]),
    )
    _callout(
        ax,
        tips["gkf"],
        f"GKF/RF {_mm(p.sdk_t, 1)} mm (1 vrstva)",
        (lx, zs[5]),
    )
    _callout(
        ax,
        tips["nh"],
        f"NaturHeld 140, {_mm(p.naturheld_left)} mm\n"
        f"StoSilent Top Basic {_mm(p.basic_t)} + Finish {_mm(p.finish_t)} mm\n"
        f"(v modelu t líce = {_mm(g.t_nh_left)})",
        (lx, zs[6]),
    )
    # Eave UD
    _callout(
        ax,
        (g.x_eave_ud_l + 20, g.z_eave_ud_l),
        "UD 28/27 na omítce\n(konec šikminy u okna)",
        (lx + 200, 2800),
    )
    _dim_v(ax, g.z_plate_top - p.plate_h, g.z_plate_top, g.poz_l0 - 80, f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}", right=False)
    ax.set_xlim(-1900, 2800)
    ax.set_ylim(2700, 5600)
    _finish(
        fig,
        ax,
        f"Levá šikmina (okna) — řez osou krokve, Y = {_mm(yc)} mm\n"
        f"Skladba místnost → půda. Bez dřevěných fošen/latí: Rigips 4.70.19.",
        OUT / "01-left-slope-section.png",
        legend_items=_legend_stack()[:6],
    )


def render_right_slope(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(15, 10), dpi=130)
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
        "joint_screw",
        "soffit_osb",
        "soffit_gkf",
        "masonry",
        "plaster",
        "eps",
        "roofing",
        "tie_rod",
    }
    _draw_section(ax, parts, yc, labs)

    x = g.x_false + 0.45 * (g.x_furn - g.x_false)
    tips = {
        "nh": _on(g, x, 0.5 * g.t_nh_right, right=True),
        "gkf": _on(g, x, g.t_nh_right + p.sdk_t, right=True),  # mid of 2×
        "cd": _on(g, x, g.t_gkf_attic_right + 0.5 * p.cd_t, right=True),
        "foil": _on(g, x, g.t_foil_outer_right - 0.5 * p.foil_t, right=True),
        "fr": _on(g, x, g.t_foil_outer_right + 0.5 * p.false_rafter_h, right=True),
        "wool": _on(g, x, g.t_foil_outer_right + 0.55 * g.wool_right, right=True),
        "raf": _on(g, x, g.t_right + 0.5 * p.rafter_t, right=True),
        "plate": _on(g, g.subframe_plate_xs()[0], g.t_foil_outer_right + p.false_rafter_h + 80, right=True),
        "hang": _on(g, x * 0.95, g.t_gkf_attic_right + 20, right=True),
        "foot": (0.5 * (g.false_rafter_foot()[0][0] + g.false_rafter_foot()[1][0]), g.z_osb_top),
    }
    rx = 6100
    zs = [5400, 5000, 4600, 4200, 3850, 3500, 3200, 2950]
    _callout(
        ax,
        tips["raf"],
        f"Krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}, rozteč ≈ {_mm(p.rafter_spacing)}",
        (rx, zs[0]),
        ha="left",
    )
    _callout(
        ax,
        tips["plate"],
        f"Příložka OSB/3 {_mm(p.plate_t)} mm\n"
        f"šířka {_mm(p.subframe_plate_w)} mm podél sklonu\n"
        f"středy s = {_mm(p.subframe_plate_s[0])} / {_mm(p.subframe_plate_s[1])}\n"
        f"(2 řady, oba boky)",
        (rx, zs[1]),
    )
    _callout(
        ax,
        tips["fr"],
        f"Podkrokevnice KVH C24 {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}\n"
        f"spodní líc na fólii (t = {_mm(g.t_foil_outer_right)})\n"
        f"délka spodní hrany ≈ {_mm(math.hypot(g.false_rafter_foot()[0][0] - g.false_rafter_quad()[0][0], g.false_rafter_foot()[0][1] - g.false_rafter_quad()[0][1]))} mm",
        (rx, zs[2]),
    )
    _callout(
        ax,
        tips["wool"],
        f"Minerální vata λ 0,039\n"
        f"dutina pod krokví {_mm(g.wool_right)} mm\n"
        f"(v dok. 160+160+120; model {_mm(g.wool_right)})",
        (rx, zs[3]),
    )
    _callout(
        ax,
        tips["hang"],
        "Závěs krokvový 150 mm (KB510181)\n"
        "Rigips 4.70.14, bok podkrokevnice",
        (rx, zs[4]),
    )
    _callout(
        ax,
        tips["foil"],
        "Parozábrana Jutafol N AL 170 Speciál",
        (rx, zs[5]),
    )
    _callout(
        ax,
        tips["cd"],
        f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} @ {_mm(p.cd_spacing)} mm\n"
        f"(mřížka od falešného hřebene)",
        (rx, zs[6]),
    )
    _callout(
        ax,
        tips["gkf"],
        f"2× GKF/RF {_mm(p.sdk_t, 1)} mm (hluk ze silnice)",
        (rx - 200, 3400),
    )
    _callout(
        ax,
        tips["nh"],
        f"NaturHeld 140 {_mm(p.naturheld_right)} mm\n"
        f"+ StoSilent {_mm(p.basic_t)}+{_mm(p.finish_t)} mm",
        (rx - 400, 3000),
    )
    _callout(
        ax,
        tips["foot"],
        f"Vodorovný řez podkrokevnice\nna horní líc OSB (Z = {_mm(g.z_osb_top)})\n"
        f"X {_mm(g.false_rafter_foot()[0][0])} … {_mm(g.false_rafter_foot()[1][0])}\n"
        "Opěrný hranol / pata: odstraněny",
        (rx - 100, 2700),
    )
    ax.set_xlim(2200, 7200)
    ax.set_ylim(2500, 5800)
    _finish(
        fig,
        ax,
        f"Pravá šikmina (skříně) — řez osou krokve a podkrokevnice, Y = {_mm(yc)} mm\n"
        f"Podkrokevnice 100/100 na příložkách OSB/3; závěsy Rigips 4.70.14. Bez latí 60/40.",
        OUT / "02-right-slope-section.png",
        legend_items=_legend_stack(),
    )


def render_right_bay(parts, p, g, yc_bay):
    """Mid-bay cut: wool, CD, hangers, plates edge-on."""
    fig, ax = plt.subplots(figsize=(14, 9), dpi=130)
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
        "soffit_osb",
        "soffit_gkf",
        "masonry",
        "plaster",
        "tie_rod",
    }
    _draw_section(ax, parts, yc_bay, labs)
    x = g.x_false + 0.55 * (g.x_furn - g.x_false)
    _callout(
        ax,
        _on(g, x, g.t_foil_outer_right + 0.5 * g.wool_right, right=True),
        f"Vata v poli mezi krokvemi\ndutina {_mm(g.wool_right)} mm\n(řez středem pole)",
        (6100, 4500),
    )
    _callout(
        ax,
        _on(g, x, g.t_gkf_attic_right + 0.5 * p.cd_t, right=True),
        f"R-CD @ {_mm(p.cd_spacing)} — příčný profil v řezu",
        (6100, 3900),
    )
    _callout(
        ax,
        _on(g, g.subframe_plate_xs()[1], g.t_foil_outer_right + 50, right=True),
        "Příložka OSB/3 z boku\n(řez mimo osu krokve → hrana desky)",
        (6100, 3400),
    )
    _dim_h(
        ax,
        g.x_false,
        g.x_furn,
        2650,
        f"od falešného hřebene k líci skříní {_mm(g.x_furn - g.x_false)} mm",
    )
    ax.set_xlim(2300, 7000)
    ax.set_ylim(2550, 5600)
    _finish(
        fig,
        ax,
        f"Pravá šikmina — řez středem pole (Y = {_mm(yc_bay)} mm)\n"
        f"Vata, CD a bok příložky; táhla v sousedních polích.",
        OUT / "03-right-slope-bay.png",
    )


def render_soffit(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(13, 11), dpi=130)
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
    _draw_section(ax, parts, yc, labs)

    _callout(
        ax,
        (0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t),
        f"OSB {_mm(p.soffit_osb_t)} mm na pozednici\n"
        f"dosah na pozednici {_mm(p.soffit_osb_bearing)} mm (ověřit)\n"
        f"Z top = {_mm(g.z_osb_top)}, bot = {_mm(g.z_osb_bot)}",
        (3600, 3700),
    )
    _callout(
        ax,
        (0.5 * (g.x_gkf_kink + g.poz_r0), 0.5 * (g.z_soffit_lid + g.z_osb_bot)),
        f"RF {_mm(p.sdk_t, 1)} mm přišroubovaná\nzespodu na OSB\n"
        f"Z líce víka = {_mm(g.z_soffit_lid)}\n"
        "open: EI 15 / systém SDK",
        (3600, 3450),
    )
    foot = g.false_rafter_foot()
    _callout(
        ax,
        (0.5 * (foot[0][0] + foot[1][0]), g.z_osb_top + 8),
        "Vodorovný řez podkrokevnice\nlícem s OSB; vruty zdola do řezu",
        (3600, 4000),
    )
    _callout(
        ax,
        (g.gkf_end_room[0], g.z_osb_top - 5),
        f"Konec šikmých desek GKF\nna horní líc OSB\n"
        f"X místnost {_mm(g.gkf_end_room[0])} / střed {_mm(g.gkf_end_mid[0])} / půda {_mm(g.gkf_end_attic[0])}",
        (3600, 4200),
    )
    _callout(
        ax,
        (g.x_nh_outer + 20, g.z_nabeh_bot + 200),
        f"NaturHeld 140 {_mm(p.soffit_naturheld_t)} mm svisle\n"
        f"ohnutí pod víko (ověřit: stlačení ~20 mm)\n"
        f"líc X = {_mm(g.x_nh_outer)}",
        (3600, 2900),
    )
    _callout(
        ax,
        (g.x_nh_inner + 80, g.z_nabeh_bot + 0.5 * p.soffit_bottom_t),
        f"GKB {_mm(p.soffit_bottom_t, 1)} mm spodní líc kastlíku\n"
        f"Z = {_mm(g.z_nabeh_bot)} (mezi nábytkem)\n"
        f"napojení na NaturHeld X = {_mm(g.x_nh_inner)}",
        (3600, 2550),
    )
    _callout(
        ax,
        (g.x_furn + 80, 3100),
        "Minerální vata v dutině kastlíku\n(končí před potrubím Ø160)",
        (3600, 3200),
    )
    _callout(
        ax,
        (g.x_furn + 120, g.z_soffit_duct_crown()),
        f"Spirály Ø160 (koruna Z = {_mm(g.z_soffit_duct_crown())})\n"
        "už kotvené do zdi; kastlík je nenesí",
        (5800, 3100),
        ha="left",
    )
    _dim_v(ax, g.z_nabeh_bot, g.z_soffit_lid, g.x_furn - 40, f"výška kastlíku\n{_mm(g.z_soffit_lid - g.z_nabeh_bot)} mm", right=False)
    _dim_h(ax, g.x_furn, p.room_width, 2350, f"hloubka pásu {_mm(p.furniture_width)} mm")
    ax.set_xlim(3500, 5750)
    ax.set_ylim(2300, 4400)
    _finish(
        fig,
        ax,
        f"Podhled / víko u okapu — Y = {_mm(yc)} mm (osa krokve)\n"
        f"OSB na pozednici + RF zespodu; vodorovný řez podkrokevnice; ohyb NaturHeld.",
        OUT / "04-soffit-lid.png",
    )


def render_overall(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(18, 10), dpi=120)
    labs = CORE - {"joint_screw", "hood_shelf_planter", "bass_anchor", "bass_angle", "bass_strut"}
    _draw_section(ax, parts, yc, labs)

    # Compact stack notes at both eaves + ridge.
    _callout(
        ax,
        _on(g, 0.35 * g.x_false, 40, right=False),
        f"LEVÁ: StoSilent + NH {_mm(p.naturheld_left)} + 1×RF {_mm(p.sdk_t, 1)}\n"
        f"+ R-CD @ {_mm(p.cd_spacing)} + fólie + vata {_mm(g.wool_left)}\n"
        f"+ nástavec/třmen 4.70.19 + krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}",
        (-2800, 4800),
        fontsize=7.5,
    )
    _callout(
        ax,
        _on(g, g.x_false + 0.4 * (g.x_furn - g.x_false), 40, right=True),
        f"PRAVÁ: StoSilent + NH {_mm(p.naturheld_right)} + 2×RF {_mm(p.sdk_t, 1)}\n"
        f"+ R-CD @ {_mm(p.cd_spacing)} + fólie + vata {_mm(g.wool_right)}\n"
        f"+ podkrokevnice {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)} + OSB příložky\n"
        f"+ závěs krokvový 4.70.14 + krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}",
        (6200, 5000),
        fontsize=7.5,
    )
    _callout(
        ax,
        (g.x_false, g.z_false),
        f"Falešný hřeben X = {_mm(g.x_false)}\nZ líce = {_mm(g.z_false)}\n"
        f"(střed světlé šířky {_mm(g.x_furn)})",
        (g.x_false - 200, 5600),
        fontsize=7.5,
        ha="center",
    )
    _callout(
        ax,
        (g.x_furn + 100, g.z_nabeh_bot + 100),
        f"Podhled: NH {_mm(p.soffit_naturheld_t)} svisle,\n"
        f"GKB {_mm(p.soffit_bottom_t, 1)} spodek,\n"
        f"víko OSB {_mm(p.soffit_osb_t)} + RF {_mm(p.sdk_t, 1)}",
        (6200, 2800),
        fontsize=7.5,
    )
    _dim_h(ax, 0, g.x_furn, 2400, f"světlá šířka k líci skříní {_mm(g.x_furn)} mm")
    _dim_h(ax, 0, p.room_width, 2250, f"světlá šířka místnosti {_mm(p.room_width)} mm", above=False)
    _dim_v(ax, g.h_start, g.z_false, -400, f"výška líce\nokap→hřeben\n{_mm(g.z_false - g.h_start)}", right=False)
    ax.set_xlim(-3200, 7800)
    ax.set_ylim(2100, 6000)
    _finish(
        fig,
        ax,
        f"Celkový příčný řez — Y = {_mm(yc)} mm\n"
        f"Obě šikminy + podhled; sklon {_mm(p.roof_angle_deg)}°.",
        OUT / "05-overall-section.png",
        legend_items=_legend_stack(),
    )


def render_ridge_joint(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(12, 10), dpi=130)
    labs = {
        "rafters",
        "plenum_wool",
        "slope_naturheld_140",
        "slope_gkf",
        "slope_foil",
        "slope_cd",
        "slope_nastavec",
        "slope_trmen",
        "slope_zaves_krokvovy",
        "false_rafter",
        "subframe_plate",
        "top_joint_plate",
        "joint_screw",
        "racking_strap",
    }
    _draw_section(ax, parts, yc, labs)
    cut = g.false_rafter_cut()
    _callout(
        ax,
        (0.5 * (cut[0][0] + cut[1][0]), 0.5 * (cut[0][1] + cut[1][1])),
        "Šikmý řez podkrokevnice\nna spodní líc levé krokve\n"
        f"X {_mm(cut[0][0])} … {_mm(cut[1][0])}",
        (1200, 5600),
    )
    _callout(
        ax,
        (g.x_stack_joint, g.z_false),
        f"Spoj líce NaturHeld\nna falešném hřebeni X = {_mm(g.x_stack_joint)}\n"
        f"CD/fólie/vata: X = {_mm(g.x_cd_joint)}\n"
        f"(+{_mm(g.x_cd_joint - g.x_stack_joint, 1)} mm kvůli 2. GKF vpravo)",
        (3200, 5600),
    )
    _callout(
        ax,
        (cut[0][0] + 40, cut[0][1] - 40),
        "Spojovací příložka OSB/3 22\n≈ 100×300, oba boky (bonus)\n2× SPAX 5×60 do každého prvku",
        (1200, 5000),
    )
    ax.set_xlim(1800, 3200)
    ax.set_ylim(4700, 5900)
    _finish(
        fig,
        ax,
        f"Falešný hřeben a napojení podkrokevnice — Y = {_mm(yc)} mm",
        OUT / "06-false-ridge-joint.png",
    )


def render_cutaway_3d(parts, p, g, y0, y1):
    """3D cutaway of one bay: timber + hangers + lining, looking from below-ish."""
    fig = plt.figure(figsize=(16, 11), dpi=110)
    ax = fig.add_subplot(projection="3d")
    show = {
        "rafters",
        "wall_plate",
        "false_rafter",
        "subframe_plate",
        "top_joint_plate",
        "slope_cd",
        "slope_zaves_krokvovy",
        "slope_nastavec",
        "slope_trmen",
        "slope_gkf",
        "slope_naturheld_140",
        "slope_foil",
        "soffit_osb",
        "soffit_gkf",
        "soffit_naturheld_140",
        "soffit_gkb",
        "plenum_wool",
        "tie_rod",
    }
    # Explode room-side layers slightly along −Z for readability? Keep true geometry;
    # use alpha instead so dimensions stay honest.
    alpha = {
        "slope_naturheld_140": 0.35,
        "slope_gkf": 0.45,
        "slope_foil": 0.55,
        "plenum_wool": 0.25,
        "soffit_naturheld_140": 0.4,
        "soffit_gkb": 0.4,
    }
    for s in parts:
        lab = getattr(s, "label", None)
        if lab not in show:
            continue
        bb = s.bounding_box()
        if bb.max.Y < y0 or bb.min.Y > y1:
            continue
        # Skip huge wool/board extents outside the bay window for speed.
        if lab in {"plenum_wool", "slope_naturheld_140", "slope_gkf", "slope_foil"}:
            if bb.max.X < -100 or bb.min.X > 5600:
                continue
        try:
            verts, tris = s.tessellate(8.0)
        except Exception:
            continue
        # Keep only triangles whose centroid Y is in the window (cheap cutaway).
        polys = []
        for t in tris:
            pts = [(verts[i].X, verts[i].Y, verts[i].Z) for i in t]
            cy = sum(p_[1] for p_ in pts) / 3.0
            if y0 <= cy <= y1:
                polys.append(pts)
        if not polys:
            continue
        ax.add_collection3d(
            Poly3DCollection(
                polys,
                facecolor=COL.get(lab, "#888"),
                edgecolor="none",
                alpha=alpha.get(lab, 0.92),
            )
        )
    ax.set_xlim(-100, 5550)
    ax.set_ylim(y0 - 50, y1 + 50)
    ax.set_zlim(2400, 6000)
    ax.set_box_aspect((5650, y1 - y0 + 100, 3600))
    ax.view_init(elev=18, azim=-70)
    ax.set_xlabel("X")
    ax.set_ylabel("Y")
    ax.set_zlabel("Z")
    ax.set_title(
        f"3D výřez jednoho pole (Y {_mm(y0)}…{_mm(y1)} mm)\n"
        f"Jak se potkávají levá šikmina, pravá podkonstrukce a víko podhledu",
        fontsize=11,
    )
    # 2D legend — 3D ax.text clips; keep the key on the figure instead.
    legend = (
        f"Hnědá: krokve {_mm(p.rafter_w)}/{_mm(p.rafter_t)} + pozednice\n"
        f"Oranžová: podkrokevnice {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}\n"
        f"Béžová: příložky OSB/3 {_mm(p.plate_t)} × {_mm(p.subframe_plate_w)}\n"
        f"Šedá: R-CD @ {_mm(p.cd_spacing)} + závěsy 4.70.14 / 4.70.19\n"
        f"Modrá: NaturHeld + GKF/RF (poloprůhledné)\n"
        f"Víko: OSB {_mm(p.soffit_osb_t)} + RF {_mm(p.sdk_t, 1)}; "
        f"podhled NH {_mm(p.soffit_naturheld_t)} / GKB {_mm(p.soffit_bottom_t, 1)}"
    )
    fig.text(
        0.02,
        0.02,
        legend,
        fontsize=8,
        va="bottom",
        ha="left",
        family="DejaVu Sans",
        bbox=dict(boxstyle="round,pad=0.4", facecolor="white", edgecolor="#555", alpha=0.92),
    )
    path = OUT / "07-cutaway-3d.png"
    fig.savefig(path, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print("wrote", path.relative_to(ROOT))


def render_left_hangers_zoom(parts, p, g, yc):
    fig, ax = plt.subplots(figsize=(12, 9), dpi=130)
    labs = {
        "rafters",
        "plenum_wool",
        "slope_naturheld_140",
        "slope_gkf",
        "slope_foil",
        "slope_cd",
        "slope_nastavec",
        "slope_trmen",
        "eave_ud",
        "wall_plate",
        "masonry",
        "plaster",
    }
    _draw_section(ax, parts, yc, labs)
    x = 900
    # This cut is on the −Y hanger face (1 mm straps), not through the rafter
    # solid — the green band is under-rafter wool, not timber.
    _callout(
        ax,
        _on(g, x, g.t_foil_outer_left + 0.55 * g.wool_left, right=False),
        f"Minerální vata pod krokví {_mm(g.wool_left)} mm\n"
        f"(řez bokem krokve — krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} je mimo řez)",
        (-200, 4800),
    )
    _callout(
        ax,
        _on(g, x, g.t_gkf_attic_left + p.cd_t + 20, right=False),
        f"Nástavec {_mm(p.nastavec_len)} mm + třmen {_mm(p.trmen_len)} mm\n"
        f"pásek na −Y líci krokve (KB515237 / KB510144)\n"
        f"x nástavce {_mm(p.nastavec_x)} mm — ověřit",
        (-200, 4300),
    )
    _callout(
        ax,
        _on(g, x, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, right=False),
        f"R-CD, hloubka mřížky k fólii {_mm(g.t_foil_outer_left - g.t_gkf_attic_left)} mm\n"
        f"(cd_t {_mm(p.cd_t)} v rezervě batten_t {_mm(p.batten_t)})",
        (-200, 3800),
    )
    _callout(
        ax,
        (g.x_eave_ud_l + 10, g.z_eave_ud_l),
        "UD na omítce — bez závěsu skrz pozednici",
        (-200, 3200),
    )
    z0 = g.plane_z(200, 0.0, right=False)
    z1 = g.plane_z(200, g.t_left, right=False)
    _dim_v(
        ax,
        z0,
        z1,
        200,
        f"od líce k spodku krokve\n≈ {_mm(g.t_left / g.cos)} mm po sklonu\n(t normal = {_mm(g.t_left)})",
        right=True,
    )
    ax.set_xlim(-800, 2200)
    ax.set_ylim(2900, 5100)
    _finish(
        fig,
        ax,
        f"Levá šikmina — detail závěsů 4.70.19, Y = {_mm(yc)} mm",
        OUT / "08-left-hangers-detail.png",
    )


def main():
    p = ObyvakParams()
    g = ObyvakLayout(p)
    print("building parts…")
    parts = _parts(p, g)
    stations = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    # Rafter solids are centred on stations. Hanger straps sit on the −Y face.
    yc = stations[6]
    yc_hang = stations[6] - p.rafter_w * 0.5 - 0.5
    yc_bay = 0.5 * (stations[6] + stations[7])
    print(f"section Y rafter={yc:.1f}, hangers={yc_hang:.1f}, bay={yc_bay:.1f}")
    print(f"n_parts={len(parts)}")

    render_left_slope(parts, p, g, yc)
    render_right_slope(parts, p, g, yc)
    render_right_bay(parts, p, g, yc_bay)
    render_soffit(parts, p, g, yc)
    render_overall(parts, p, g, yc)
    render_ridge_joint(parts, p, g, yc)
    render_left_hangers_zoom(parts, p, g, yc_hang)
    # Cutaway: one bay around the same rafter.
    half = p.rafter_w * 0.5
    render_cutaway_3d(parts, p, g, stations[6] - half - 40, stations[7] + half + 40)
    print("done →", OUT)


if __name__ == "__main__":
    main()
