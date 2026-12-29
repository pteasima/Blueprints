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
from mpl_toolkits.mplot3d import proj3d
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


def _project_3d_pins(fig, ax, pins):
    """Project 3D pin tips to figure-pixel coords (matplotlib origin: bottom-left).

    ``pins``: ``(x, y, z, n, dx_ax, dy_ax)`` with ``dx/dy`` in axes-fraction of
    the 3D axes window (bubble offset from tip). Returns
    ``(tip_x, tip_y, bub_x, bub_y, n)`` in pixel coords for the current canvas.
    """
    fig.canvas.draw()
    renderer = fig.canvas.get_renderer()
    bbox = ax.get_window_extent(renderer)
    out = []
    for x, y, z, n, dx, dy in pins:
        x2, y2, _ = proj3d.proj_transform(x, y, z, ax.get_proj())
        tx, ty = ax.transData.transform((x2, y2))
        bx = tx + dx * bbox.width
        by = ty + dy * bbox.height
        out.append((float(tx), float(ty), float(bx), float(by), str(n)))
    return out


def _draw_png_callouts(path: Path, pins_px, *, radius: int = 16):
    """Paint number bubbles onto a PNG so they sit above any 3D composite."""
    from PIL import Image, ImageDraw, ImageFont

    im = Image.open(path).convert("RGBA")
    w, h = im.size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
    except OSError:
        font = ImageFont.load_default()
    margin = radius + 3
    for tx, ty, bx, by, n in pins_px:
        # Matplotlib y is bottom-up; PIL y is top-down.
        txi, tyi = int(round(tx)), int(round(h - ty))
        bxi, byi = int(round(bx)), int(round(h - by))
        bxi = min(max(bxi, margin), w - margin)
        byi = min(max(byi, margin), h - margin)
        draw.line([(txi, tyi), (bxi, byi)], fill=(34, 34, 34, 230), width=2)
        draw.ellipse(
            [bxi - radius, byi - radius, bxi + radius, byi + radius],
            fill=(255, 248, 200, 255),
            outline=(34, 34, 34, 255),
            width=2,
        )
        draw.text((bxi, byi), n, fill=(17, 17, 17, 255), font=font, anchor="mm")
    out = Image.alpha_composite(im, layer).convert("RGB")
    out.save(path)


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


def _figure_banner(fig, obr: str, title: str, *, y=0.975):
    """Figure number + Czech title inside the image (email attachments obr. 1–5)."""
    fig.suptitle(
        f"{obr} — {title}",
        fontsize=14,
        fontweight="bold",
        y=y,
        color="#111",
    )


def _red_callout(ax, tip, n: int, text: str, offset: tuple[float, float], *, fontsize=8.5, ha="left"):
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


def _pin(ax, tip, n: int, toward: tuple[float, float], *, fontsize=11):
    """Large number bubble on/near a part (short leader)."""
    ax.annotate(
        str(n),
        xy=tip,
        xytext=toward,
        fontsize=fontsize,
        fontweight="bold",
        ha="center",
        va="center",
        color="#111",
        arrowprops=dict(arrowstyle="-", color="#222", lw=1.0, shrinkA=0, shrinkB=1),
        bbox=dict(boxstyle="circle,pad=0.28", facecolor="#fff8c8", edgecolor="#222", lw=1.0),
        zorder=26,
    )


def _legend_below(
    fig,
    lines: list[str],
    *,
    title: str | None = None,
    fontsize=9.0,
    y: float = 0.01,
):
    """Compact legend in the bottom margin — never covers the drawing or axes."""
    text = (title + "\n" if title else "") + "\n".join(lines)
    fig.text(
        0.5,
        y,
        text,
        fontsize=fontsize,
        va="bottom",
        ha="center",
        linespacing=1.28,
        family="DejaVu Sans",
        bbox=dict(boxstyle="round,pad=0.4", facecolor="white", edgecolor="#444", lw=0.7),
        transform=fig.transFigure,
        zorder=30,
    )


def _xz_to_st(g: ObyvakLayout, x: float, z: float, *, right: bool) -> tuple[float, float]:
    """Along-slope s [mm] and room-normal t [mm].

    ``t`` is the perpendicular offset from the room face. ``s`` is measured on
    that face — so a plate that is a rectangle in (s, t) stays a rectangle here.
    Using raw ``x / cos`` alone shears the top by ``t·tan`` (the OSB looked like
    a big triangle).
    """
    if right:
        z0 = g.plane_z(x, 0.0, right=True)
        t = (z - z0) * g.cos
        s = (x - g.x_false) / g.cos - t * (g.sin / g.cos)
    else:
        z0 = g.plane_z(x, 0.0, right=False)
        t = (z - z0) * g.cos
        s = x / g.cos + t * (g.sin / g.cos)
    return s, t


def _draw_section_st(ax, parts, yc: float, g: ObyvakLayout, labels: set[str], *, right: bool):
    """Section faces transformed into (s, t) so the stack reads layer by layer."""
    n = 0
    for sld in parts:
        lab = getattr(sld, "label", None)
        if lab not in labels or lab not in COL:
            continue
        for polys in _section_faces(sld, yc):
            st = [[_xz_to_st(g, x, z, right=right) for x, z in poly] for poly in polys]
            if not st:
                continue
            ax.add_collection(
                PolyCollection(
                    st,
                    facecolor=COL[lab],
                    edgecolor="#222222",
                    linewidths=0.35 if lab in {
                        "rafters", "false_rafter", "slope_zaves_krokvovy",
                        "slope_nastavec", "slope_trmen", "subframe_plate",
                    } else 0.2,
                    alpha=0.97,
                )
            )
            n += len(st)
    return n


def _draw_section_st_cuts(
    ax,
    parts,
    cuts: list[tuple[float, set[str]]],
    g: ObyvakLayout,
    *,
    right: bool,
):
    """Composite several Y cuts. Hangers sit on the −Y face, 1 mm clear of the timber."""
    total = 0
    for yc, labels in cuts:
        total += _draw_section_st(ax, parts, yc, g, labels, right=right)
    return total


def _y_cuts_for_station(p: ObyvakParams, yc_axis: float) -> dict[str, float]:
    """Y planes that actually hit timber / hangers / −Y plates for one rafter station."""
    # Timber: [yc − w/2, yc + w/2]. The 1 mm hanger strap sits 1 mm clear of the −Y face
    # (timber face → gap → strap), so a cut on the face hits neither. Plates are outside that.
    y_minus = yc_axis - 0.5 * p.rafter_w
    return {
        "axis": yc_axis,
        "hanger": y_minus - 1.5,  # mid of strap [face−2, face−1]
        "plate": y_minus - 1.0 - 0.5 * p.plate_t,  # mid of −Y OSB plate
    }


def _dim_t(
    ax,
    t0,
    t1,
    s,
    text,
    *,
    right=True,
    fontsize=8.5,
    text_dx: float | None = None,
    text_t: float | None = None,
):
    """Dimension along the slope normal (vertical in an s–t plot)."""
    ax.annotate(
        "",
        xy=(s, t0),
        xytext=(s, t1),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.9),
    )
    dx = text_dx if text_dx is not None else (18 if right else -18)
    ax.text(
        s + dx,
        text_t if text_t is not None else 0.5 * (t0 + t1),
        text,
        ha="left" if right else "right",
        va="center",
        fontsize=fontsize,
        bbox=dict(boxstyle="round,pad=0.12", facecolor="white", edgecolor="none", alpha=0.92),
        zorder=21,
    )


def _dim_s(ax, s0, s1, t, text, *, above=True, fontsize=8.5):
    ax.annotate(
        "",
        xy=(s0, t),
        xytext=(s1, t),
        arrowprops=dict(arrowstyle="<->", color="#111", lw=0.9),
    )
    ax.text(
        0.5 * (s0 + s1),
        t + (14 if above else -14),
        text,
        ha="center",
        va="bottom" if above else "top",
        fontsize=fontsize,
        bbox=dict(boxstyle="round,pad=0.12", facecolor="white", edgecolor="none", alpha=0.92),
        zorder=21,
    )


def _trim_png_whitespace(path: Path, *, pad: int = 10, white: int = 248, collapse_gap: int = 0):
    """Crop empty margins; optionally collapse a tall white band between drawing and legend."""
    from PIL import Image
    import numpy as np

    im = Image.open(path).convert("RGB")
    arr = np.asarray(im)
    ink = np.any(arr < white, axis=2)
    if collapse_gap > 0:
        # Rows with almost no ink — collapse long internal white runs to ``collapse_gap``.
        # 0.025 catches near-empty rows between axis ticks and the legend box.
        sparse = ink.mean(axis=1) < 0.025
        runs: list[tuple[int, int]] = []
        i, n = 0, len(sparse)
        while i < n:
            if not sparse[i]:
                i += 1
                continue
            j = i
            while j < n and sparse[j]:
                j += 1
            # Skip edge runs (outer margins handled below).
            if i > 40 and j < n - 40 and (j - i) > collapse_gap + 6:
                runs.append((i, j))
            i = j
        if runs:
            # Prefer the gap in the lower half (axis ticks ↔ legend), not a
            # whitespace run under the title.
            lower = [ab for ab in runs if ab[0] > 0.45 * n]
            pick = lower if lower else runs
            i, j = max(pick, key=lambda ab: ab[1] - ab[0])
            keep_lo = i + collapse_gap // 2
            keep_hi = j - (collapse_gap - collapse_gap // 2)
            arr = np.concatenate([arr[:keep_lo], arr[keep_hi:]], axis=0)
            ink = np.any(arr < white, axis=2)
    rows = np.where(ink.any(axis=1))[0]
    cols = np.where(ink.any(axis=0))[0]
    if len(rows) == 0 or len(cols) == 0:
        return
    r0 = max(0, int(rows[0]) - pad)
    r1 = min(arr.shape[0], int(rows[-1]) + pad + 1)
    c0 = max(0, int(cols[0]) - pad)
    c1 = min(arr.shape[1], int(cols[-1]) + pad + 1)
    Image.fromarray(arr[r0:r1, c0:c1]).save(path)


def _rigips_save(fig, path: Path, *, trim: bool = False, collapse_gap: int = 0):
    fig.savefig(path, bbox_inches="tight", pad_inches=0.12, facecolor="white")
    plt.close(fig)
    if trim:
        _trim_png_whitespace(path, collapse_gap=collapse_gap)
    print("wrote", path.relative_to(ROOT))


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


def _keyplan_right(ax, g, p, s_mark: float):
    """Tiny key-plan of the right slope with a mark at along-slope station s_mark."""
    ax.set_aspect("equal")
    xs = [g.x_false, g.x_furn]
    zs = [g.z_false, g.plane_z(g.x_furn, 0.0, right=True)]
    ax.plot(xs, zs, color="#444", lw=1.2)
    ax.plot(
        [g.x_false, g.x_furn],
        [g.plane_z(g.x_false, g.t_right, right=True), g.plane_z(g.x_furn, g.t_right, right=True)],
        color="#8b4513",
        lw=1.0,
    )
    xm = g.x_false + s_mark * g.cos
    zm = g.plane_z(xm, 0.5 * g.t_gkf_attic_right, right=True)
    ax.plot([xm], [zm], "o", color="#c62828", ms=6)
    ax.set_xlim(g.x_false - 80, g.x_furn + 80)
    ax.set_ylim(zs[1] - 80, g.z_false + 120)
    ax.set_xticks([])
    ax.set_yticks([])
    ax.set_title("klíč — poloha detailu", fontsize=8, pad=2)
    for spine in ax.spines.values():
        spine.set_linewidth(0.6)


def _screw_marks_st(ax, s, t_fr0, *, r=40.0, low=20.0):
    """Schematic FN screw centres on the false-rafter side (Rigips V/20/R reading)."""
    for tt in (t_fr0 + low, t_fr0 + low + r):
        ax.plot(s, tt, "o", color="#111", ms=5, zorder=27)
        ax.plot(s, tt, "+", color="#fff", ms=7, mew=1.1, zorder=28)


def rigips_overall(parts, p, g, yc):
    """obr. 1 — both slopes + soffit box; which Rigips system where."""
    fig, ax = plt.subplots(figsize=(14.0, 9.6), dpi=140)
    fig.subplots_adjust(left=0.08, right=0.995, top=0.93, bottom=0.24)
    _figure_banner(fig, "obr. 1", RIGIPS_FIGURES[0][2], y=0.97)
    labs = CORE - {"joint_screw", "roofing", "eps", "racking_strap", "plenum_wool"}
    _draw_section(ax, parts, yc, labs)

    pins = [
        (_on(g, 900, 0.45 * g.t_nh_left, right=False), (-50, -35),
         f"StoSilent + NH {_mm(p.naturheld_left)} + 1× GKF"),
        (_on(g, 1200, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, right=False), (-50, -30),
         f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)}"),
        (_on(g, 1400, g.t_gkf_attic_left + p.cd_t + 20, right=False), (-45, 30),
         f"4.70.19 nástavec {_mm(p.nastavec_len)} + třmen {_mm(p.trmen_len)}"),
        (_on(g, 1600, g.t_left + 0.5 * p.rafter_t, right=False), (-35, 35),
         f"krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}"),
        (_on(g, g.x_false + 1000, 0.45 * g.t_nh_right, right=True), (45, -35),
         f"StoSilent + NH {_mm(p.naturheld_right)} + 2× GKF"),
        (_on(g, g.x_false + 1400, g.t_gkf_attic_right + 0.5 * p.cd_t, right=True), (50, -25),
         f"R-CD po {_mm(p.cd_spacing)} + závěs 4.70.14"),
        (_on(g, g.x_false + 1800, g.t_foil_outer_right + 0.5 * p.false_rafter_h, right=True), (50, 30),
         f"falešná krokev {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}"),
        # OSB side plates are off the rafter-axis cut — shown on obr. 2/3, not here.
        ((0.5 * (g.x_gkf_kink + g.poz_r0), g.z_osb_top - 0.5 * p.soffit_osb_t), (35, 50),
         f"víko OSB {_mm(p.soffit_osb_t)} (ověřit) + 1× GKF"),
    ]
    legend = []
    for i, (tip, off, txt) in enumerate(pins, start=1):
        _pin(ax, tip, i, (tip[0] + off[0], tip[1] + off[1]), fontsize=12)
        legend.append(f"{i}. {txt}")

    ax.text(
        g.x_false, g.z_false + 40,
        f"Falešný hřeben · X {_mm(g.x_false)} · Z {_mm(g.z_false)} · {_mm(p.roof_angle_deg)}°",
        ha="center", va="bottom", fontsize=9,
        bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="#555", lw=0.5),
    )
    _red_callout(
        ax, pins[5][0], 1,
        "① 4.70.14 na sklonu: ≈ 19,5 kg/m² navíc\n(NaturHeld + StoSilent) vs limit 5 kg/m²",
        (-20, 320), fontsize=9, ha="center",
    )
    _red_callout(
        ax, pins[6][0], 2,
        "② Závěsy na falešné krokvi\n(visí přes OSB na krokvi)",
        (160, 160), fontsize=9,
    )
    _red_callout(
        ax, pins[7][0], 3,
        "③ Víko: OSB na pozednici, kotvené do\nfalešných krokví; 1× GKF zespodu\nbez závěsů; GKF šikminy dosedá na víko",
        (-380, 120), fontsize=9, ha="right",
    )

    _dim_h(ax, 0, g.x_furn, 2620, f"k líci skříní {_mm(g.x_furn)} mm", fontsize=9)
    _dim_h(ax, 0, p.room_width, 2480, f"místnost {_mm(p.room_width)} mm", above=False, fontsize=9)

    ax.set_xlim(-40, 5450)
    ax.set_ylim(2420, 5600)
    ax.set_aspect("equal")
    ax.grid(alpha=0.15, linewidth=0.35)
    ax.set_xlabel("X [mm]", fontsize=10)
    ax.set_ylabel("Z [mm]", fontsize=10)
    ax.tick_params(labelsize=8)
    ax.set_title(
        f"Y = {_mm(yc)} mm · rozteč krokví ≈ {_mm(p.rafter_spacing)} mm · vata skryta",
        fontsize=10, pad=2,
    )
    _legend_below(
        fig, legend,
        title="Levá = 4.70.19 · Pravá = 4.70.14 · červená = mimo katalog",
        fontsize=9.0,
    )
    _rigips_save(fig, OUT / RIGIPS_FIGURES[0][0])


def rigips_right_slope(parts, p, g, yc, yc_plate):
    """obr. 2 — close-up of one 4.70.14 hanger (s–t) + plate-row panel."""
    v = g.t_foil_outer_right - g.t_gkf_attic_right
    gap_fr = g.t_right - (g.t_foil_outer_right + p.false_rafter_h)
    # CD row between the two plate centres (s = 1090).
    s0 = p.cd_first_inset + 2 * p.cd_spacing
    t_z0, t_z1 = g.right_zaves_span()
    t_fr0 = g.t_foil_outer_right
    cuts = _y_cuts_for_station(p, yc)

    fig = plt.figure(figsize=(15.0, 9.4), dpi=140)
    gs = fig.add_gridspec(1, 2, width_ratios=[1.35, 1.0], wspace=0.16)
    ax = fig.add_subplot(gs[0, 0])
    axp = fig.add_subplot(gs[0, 1])
    fig.subplots_adjust(left=0.06, right=0.995, top=0.92, bottom=0.23)
    _figure_banner(fig, "obr. 2", RIGIPS_FIGURES[1][2], y=0.97)

    # Composite: continuous boards + timber on the rafter axis; hanger on its −Y strap.
    labs_board = {"slope_naturheld_140", "slope_gkf", "slope_foil", "slope_cd"}
    labs_timber = {"rafters", "false_rafter"}
    labs_hang = {"slope_zaves_krokvovy"}
    n_a = _draw_section_st_cuts(
        ax,
        parts,
        [
            (cuts["axis"], labs_board | labs_timber),
            (cuts["hanger"], labs_hang),
        ],
        g,
        right=True,
    )
    print(f"  obr.2 A polys={n_a} axis={cuts['axis']:.1f} hang={cuts['hanger']:.1f}")

    pins = [
        (s0 - 40, 0.45 * g.t_nh_right, -55, -20, f"StoSilent {_mm(p.basic_t)}+{_mm(p.finish_t)} + NH {_mm(p.naturheld_right)}"),
        (s0 - 20, g.t_nh_right + p.sdk_t, -55, -5, f"2× GKF {_mm(p.sdk_t, 1)}"),
        (s0 + 15, g.t_gkf_attic_right + 0.5 * p.cd_t, 55, -15, f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}"),
        (s0 + 35, g.t_foil_outer_right - 0.5, 55, 10, "parozábrana"),
        (s0 - 10, t_z0 + 0.45 * (t_z1 - t_z0), -70, 25, f"závěs {_mm(p.zaves_len)} KB510181"),
        (s0 + 45, t_fr0 + 0.5 * p.false_rafter_h, 60, 25, f"falešná krokev {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}"),
        (s0 + 20, g.t_right + 0.5 * p.rafter_t, 50, 35, f"krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}"),
    ]
    legend = []
    for i, (ss, tt, dx, dz, txt) in enumerate(pins, start=1):
        _pin(ax, (ss, tt), i, (ss + dx, tt + dz), fontsize=11)
        legend.append(f"{i}. {txt}")

    _screw_marks_st(ax, s0, t_fr0)
    ax.text(s0 + 28, t_fr0 + 20, "2× FN\n(20 / R 40)", fontsize=8, color="#111",
            bbox=dict(boxstyle="round,pad=0.15", facecolor="white", edgecolor="#555", lw=0.5))

    _dim_t(ax, g.t_gkf_attic_right, t_fr0, s0 - 95, f"V ≈ {_mm(v)} mm", right=False, fontsize=9)
    _dim_t(ax, t_fr0 + p.false_rafter_h, g.t_right, s0 + 110,
           f"mezera ≈ {_mm(gap_fr)} mm", right=True, fontsize=9)
    _dim_t(ax, 0, g.t_nh_right, s0 + 130, f"NH+Sto {_mm(g.t_nh_right)}", right=True, fontsize=8.5)
    _dim_t(ax, g.t_nh_right, g.t_gkf_attic_right, s0 + 130, f"2×GKF {_mm(g.t_gkf_right)}", right=True, fontsize=8.5)

    _red_callout(
        ax, (s0, t_z0 + 20), 1,
        "① ≈ 19,5 kg/m² navíc vs limit 5 kg/m²",
        (-120, 180), fontsize=8.5, ha="center",
    )
    _red_callout(
        ax, (s0, t_fr0 + 50), 2,
        "② závěs na falešné krokvi, ne na krokvi",
        (100, 140), fontsize=8.5,
    )

    ax.set_xlim(s0 - 210, s0 + 210)
    ax.set_ylim(-20, g.t_right + p.rafter_t + 40)
    ax.set_aspect("equal")
    ax.grid(alpha=0.18, linewidth=0.35)
    ax.set_xlabel("s po sklonu od falešného hřebene [mm]", fontsize=9)
    ax.set_ylabel("t kolmo na sklon (místnost → půda) [mm]", fontsize=9)
    ax.set_title(
        f"Detail závěsu 4.70.14 · s = {_mm(s0)} · dřevo Y={_mm(cuts['axis'])} / závěs Y={_mm(cuts['hanger'])}",
        fontsize=9.5, pad=3,
    )

    # Panel B: timber on axis, then the −Y plate on top (semi-transparent) so the
    # 400×(FR→rafter) rectangle reads while both members stay visible underneath.
    n_b = _draw_section_st(axp, parts, cuts["axis"], g, labs_timber, right=True)
    # Draw plate with its own alpha so it does not hide the timber bands.
    for sld in parts:
        if getattr(sld, "label", None) != "subframe_plate":
            continue
        for polys in _section_faces(sld, cuts["plate"]):
            st = [[_xz_to_st(g, x, z, right=True) for x, z in poly] for poly in polys]
            if not st:
                continue
            axp.add_collection(
                PolyCollection(
                    st,
                    facecolor=COL["subframe_plate"],
                    edgecolor="#5a3a10",
                    linewidths=0.9,
                    alpha=0.55,
                    zorder=15,
                )
            )
            n_b += len(st)
    print(f"  obr.2 B polys={n_b} plate={cuts['plate']:.1f}")
    s_pl = p.subframe_plate_s[0]
    half = 0.5 * p.subframe_plate_w
    t_pl_bot = t_fr0
    t_pl_top = g.t_right + p.rafter_t - 10.0  # matches subframe_plate_quad
    pins_p = [
        (s_pl + 30, t_fr0 + 0.55 * p.false_rafter_h, 70, 20, f"falešná krokev {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}"),
        (s_pl - 50, 0.5 * (t_pl_bot + t_pl_top), -70, 0, f"OSB/3 {_mm(p.plate_t)} š. {_mm(p.subframe_plate_w)}"),
        (s_pl + 35, g.t_right + 0.45 * p.rafter_t, 55, 25, f"krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}"),
        (s_pl, t_fr0 + 55, 0, -50, "řada SPAX 5×60 (schematicky)"),
    ]
    for i, (ss, tt, dx, dz, txt) in enumerate(pins_p, start=1):
        _pin(axp, (ss, tt), i, (ss + dx, tt + dz), fontsize=11)
    _dim_s(axp, s_pl - half, s_pl + half, t_pl_top + 25,
           f"šířka desky {_mm(p.subframe_plate_w)} mm", fontsize=9)
    _dim_t(axp, t_pl_bot, t_pl_top, s_pl + half + 40,
           f"výška ≈ {_mm(t_pl_top - t_pl_bot)} mm", right=True, fontsize=8.5)
    # Screw row along the plate centreline into FR and into the rafter.
    for ds in (-150, -90, -30, 30, 90, 150):
        axp.plot(s_pl + ds, t_fr0 + 0.5 * p.false_rafter_h, "x", color="#222", ms=5, mew=1.0, zorder=27)
        axp.plot(s_pl + ds, g.t_right + 30, "x", color="#222", ms=5, mew=1.0, zorder=27)
    axp.text(
        s_pl, -12,
        f"řez příložkou (−Y) · s = {_mm(s_pl)} · +Y zrcadlově",
        ha="center", va="top", fontsize=8.5,
        bbox=dict(boxstyle="round,pad=0.2", facecolor="white", edgecolor="#555", lw=0.5),
    )
    axp.set_xlim(s_pl - 280, s_pl + 280)
    axp.set_ylim(-45, g.t_right + p.rafter_t + 55)
    axp.set_aspect("equal")
    axp.grid(alpha=0.18, linewidth=0.35)
    axp.set_xlabel("s po sklonu [mm]", fontsize=9)
    axp.set_ylabel("t [mm]", fontsize=9)
    axp.set_title(f"Řada příložek OSB · deska Y={_mm(cuts['plate'])} + dřevo Y={_mm(cuts['axis'])}", fontsize=9.5, pad=3)

    inset = ax.inset_axes([0.02, 0.72, 0.28, 0.24])
    _keyplan_right(inset, g, p, s0)

    _legend_below(
        fig,
        [
            "A — detail závěsu: " + " · ".join(legend[:7]),
            "B — příložky: " + " · ".join(f"B{i}. {pins_p[i-1][4]}" for i in range(1, 5)),
            "① přitížení šikminy · ② nosič = falešná krokev na OSB · FN / SPAX schematicky",
        ],
        fontsize=8.3,
    )
    _rigips_save(fig, OUT / RIGIPS_FIGURES[1][0])


def rigips_right_bay_3d(parts, p, g, stations):
    """obr. 3 — one bay: plate pairs at both rows, ridge splice, hangers, CD."""
    fig = plt.figure(figsize=(12.4, 8.6), dpi=140)
    ax = fig.add_subplot(111, projection="3d")
    # Room for axis labels and legend; inset sits top-left.
    fig.subplots_adjust(left=0.04, right=0.90, top=0.90, bottom=0.30)
    _figure_banner(fig, "obr. 3", RIGIPS_FIGURES[2][2], y=0.97)

    y_a, y_b = stations[6], stations[7]
    # Include hanger straps (−Y) and +Y plates on both rafters.
    y0 = y_a - p.rafter_w * 0.5 - p.plate_t - 4
    y1 = y_b + p.rafter_w * 0.5 + p.plate_t + 4
    # Past the false ridge: FR cut on the left-rafter underside + splice plates.
    joint_quad = g.top_joint_plate_quad()
    joint_xs = [pt[0] for pt in joint_quad]
    s_hi = max(p.subframe_plate_s) + 0.5 * p.subframe_plate_w + 20
    x0 = min(joint_xs) - 40
    x1 = g.x_false + s_hi * g.cos
    z0 = g.plane_z(x1, g.t_gkf_attic_right + 5, right=True)
    z1 = max(pt[1] for pt in joint_quad) + 80
    clip_box = Pos(0.5 * (x0 + x1), 0.5 * (y0 + y1), 0.5 * (z0 + z1)) * Box(
        (x1 - x0) + 8, (y1 - y0) + 8, (z1 - z0) + 8
    )

    # Splice plates: distinct teal so they read against timber + OSB příložky.
    show = {
        "rafters": "#8b4513",
        "false_rafter": "#d7782a",
        "subframe_plate": "#c9a46b",
        "top_joint_plate": "#00bcd4",
        "slope_zaves_krokvovy": "#222222",
        "slope_cd": "#4a4a4a",
    }
    tess = {
        "slope_cd": 5.0,
        "slope_zaves_krokvovy": 2.5,
        "false_rafter": 5.0,
        "subframe_plate": 5.0,
        "top_joint_plate": 3.0,
        "rafters": 8.0,
    }
    # Draw order: timber first, then plates on top so both side faces read.
    draw_order = (
        "rafters", "false_rafter", "slope_cd", "slope_zaves_krokvovy",
        "subframe_plate", "top_joint_plate",
    )
    drawn = {lab: 0 for lab in show}
    by_label: dict[str, list] = {lab: [] for lab in show}
    for sld in parts:
        lab = getattr(sld, "label", None)
        if lab not in show:
            continue
        bb = sld.bounding_box()
        if bb.max.X < x0 or bb.min.X > x1 or bb.max.Y < y0 or bb.min.Y > y1:
            continue
        if bb.max.Z < z0 or bb.min.Z > z1:
            continue
        by_label[lab].append(sld)

    for lab in draw_order:
        for sld in by_label[lab]:
            try:
                solid = sld & clip_box
            except Exception:
                solid = sld
            try:
                verts, tris = solid.tessellate(tess.get(lab, 6.0))
            except Exception:
                continue
            polys = []
            for tri in tris:
                pts = [(verts[i].X, verts[i].Y, verts[i].Z) for i in tri]
                cx = sum(pt[0] for pt in pts) / 3.0
                cy = sum(pt[1] for pt in pts) / 3.0
                cz = sum(pt[2] for pt in pts) / 3.0
                if x0 - 5 <= cx <= x1 + 5 and y0 - 5 <= cy <= y1 + 5 and z0 - 5 <= cz <= z1 + 5:
                    polys.append(pts)
            if not polys:
                continue
            drawn[lab] += len(polys)
            if lab == "slope_zaves_krokvovy":
                lw, ec, alpha = 0.6, "#c62828", 0.96
            elif lab == "top_joint_plate":
                lw, ec, alpha = 0.7, "#006064", 0.98
            elif lab == "subframe_plate":
                # Slight transparency so the far-side plate of a pair stays readable.
                lw, ec, alpha = 0.35, "#5a3a10", 0.82
            else:
                lw, ec, alpha = 0.08, "#333", 0.96
            ax.add_collection3d(
                Poly3DCollection(
                    polys, facecolors=show[lab], edgecolors=ec,
                    linewidths=lw, alpha=alpha,
                )
            )
    print("  obr.3 polys", drawn)

    ax.set_xlim(x0, x1)
    ax.set_ylim(y0, y1)
    ax.set_zlim(z0, z1)
    ax.set_box_aspect((x1 - x0, y1 - y0, z1 - z0))
    # Look into the bay from below/−Y so both side-face plates of each row read.
    ax.view_init(elev=28, azim=-38)
    # Axis titles as figure text — Axes3D Y-label sits at the near corner and
    # was clipped by tight bbox / PNG trim.
    ax.set_xlabel("")
    ax.set_ylabel("")
    ax.set_zlabel("")
    ax.tick_params(labelsize=6, pad=1)
    fig.text(0.22, 0.31, "X [mm]", fontsize=7, ha="center", va="top")
    fig.text(0.80, 0.48, "Y [mm]", fontsize=7, ha="left", va="center")
    fig.text(0.90, 0.66, "Z [mm]", fontsize=7, ha="left", va="center", rotation=90)
    ax.xaxis.pane.fill = False
    ax.yaxis.pane.fill = False
    ax.zaxis.pane.fill = False

    s_pl0, s_pl1 = p.subframe_plate_s
    x_pl0 = g.x_false + s_pl0 * g.cos
    x_pl1 = g.x_false + s_pl1 * g.cos
    s_fr_lab = s_pl0 + 0.55 * (s_pl1 - s_pl0)
    x_fr = g.x_false + s_fr_lab * g.cos
    z_fr = g.plane_z(x_fr, g.t_foil_outer_right + 0.6 * p.false_rafter_h, right=True)
    z_pl0 = g.plane_z(x_pl0, g.t_foil_outer_right + p.false_rafter_h + 90, right=True)
    z_pl1 = g.plane_z(x_pl1, g.t_foil_outer_right + p.false_rafter_h + 40, right=True)
    x_hz = g.x_false + (p.cd_first_inset + 2 * p.cd_spacing) * g.cos
    z_hz = g.plane_z(x_hz, g.t_gkf_attic_right + 20, right=True)
    x_cd = g.x_false + (p.cd_first_inset + 4 * p.cd_spacing) * g.cos
    z_cd = g.plane_z(x_cd, g.t_gkf_attic_right + 0.5 * p.cd_t, right=True)
    x_rf = g.x_false + (s_fr_lab + 120) * g.cos
    z_rf = g.plane_z(x_rf, g.t_right + 0.7 * p.rafter_t, right=True)
    y_hang = y_a - p.rafter_w * 0.5 - 1.0
    y_mid = 0.5 * (y_a + y_b)
    y_pl_plus = y_a + p.rafter_w * 0.5 + 0.5 * p.plate_t
    # Splice plate centroid on the −Y face of the near rafter station.
    (x_cut0, z_cut0), (x_cut1, z_cut1) = g.false_rafter_cut()
    x_sp = sum(pt[0] for pt in joint_quad) / 4.0
    z_sp = sum(pt[1] for pt in joint_quad) / 4.0
    y_sp = y_a - p.rafter_w * 0.5 - 0.5 * p.plate_t

    legend_items = [
        (1, f"falešná krokev {_mm(p.false_rafter_b)}/{_mm(p.false_rafter_h)}"),
        (2, f"OSB/3 {_mm(p.plate_t)} š. {_mm(p.subframe_plate_w)} (s {_mm(s_pl0)}/{_mm(s_pl1)}, oba boky)"),
        (3, f"závěs {_mm(p.zaves_len)} KB510181"),
        (4, f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)} po {_mm(p.cd_spacing)}"),
        (5, f"krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)}"),
        (6, "spojovací pásek OSB k levé krokvi"),
    ]
    legend = [f"{n}. {txt.split('(')[0].strip()}" for n, txt in legend_items]

    plate_h = g.t_right + p.rafter_t - 10.0 - g.t_foil_outer_right
    ax.set_title(
        f"Jedno pole Y {_mm(y_a)}…{_mm(y_b)} · příložky oboustranně · spoj u falešného hřebene",
        fontsize=10, pad=2,
    )

    # Ridge-joint inset (XZ): FR end cut on left-rafter underside + splice plate.
    ax_in = fig.add_axes([0.015, 0.58, 0.26, 0.28])
    fr_poly = g.false_rafter_quad()
    # Clip FR outline to the ridge neighbourhood for the zoom.
    fr_xs = [pt[0] for pt in fr_poly]
    fr_zs = [pt[1] for pt in fr_poly]
    ax_in.fill(
        [pt[0] for pt in joint_quad],
        [pt[1] for pt in joint_quad],
        facecolor=show["top_joint_plate"],
        edgecolor="#004d40",
        linewidth=1.1,
        alpha=0.92,
        zorder=3,
        label="pásek",
    )
    ax_in.fill(
        fr_xs,
        fr_zs,
        facecolor="#d7782a",
        edgecolor="#8a4a10",
        linewidth=0.8,
        alpha=0.55,
        zorder=2,
    )
    # Left-rafter underside (meeting plane) through the cut.
    x_line = [x_cut0 - 80, x_cut1 + 120]
    z_line = [g.z_raf(xx) for xx in x_line]
    ax_in.plot(x_line, z_line, color="#5d4037", lw=1.6, zorder=4)
    ax_in.plot(
        [x_cut0, x_cut1],
        [z_cut0, z_cut1],
        color="#bf360c",
        lw=1.8,
        zorder=5,
    )
    ax_in.set_xlim(min(joint_xs) - 60, max(joint_xs) + 80)
    ax_in.set_ylim(min(pt[1] for pt in joint_quad) - 60, max(pt[1] for pt in joint_quad) + 60)
    ax_in.set_aspect("equal")
    ax_in.set_xticks([])
    ax_in.set_yticks([])
    ax_in.set_title("spoj u hřebene — pásek na obou bocích", fontsize=7.5, pad=2)
    ax_in.set_facecolor("#f7faf8")
    for spine in ax_in.spines.values():
        spine.set_color("#555")
        spine.set_linewidth(0.7)
    ax_in.text(
        0.02,
        0.04,
        "6",
        transform=ax_in.transAxes,
        fontsize=11,
        fontweight="bold",
        bbox=dict(boxstyle="circle,pad=0.18", facecolor="#fff8c8", edgecolor="#222", lw=0.8),
    )

    _legend_below(
        fig,
        [
            f"OSB/3 příložky: š. {_mm(p.subframe_plate_w)} mm · výška ≈ {_mm(plate_h)} mm · "
            f"řady s = {_mm(s_pl0)} / {_mm(s_pl1)} · na obou bocích krokve a falešné krokve · "
            f"závěsy (červený obrys) na −Y líci falešné krokve · CD oříznuté na pole · "
            f"spojovací pásek (tyrkys) u falešného hřebene",
        ]
        + legend
        + [
            "Obklad skryt — viz obr. 2",
            "Mimo katalog: ① přitížení ≈ 19,5 kg/m² vs 5  ·  ② závěsy na falešné krokvi (OSB → krokev)",
        ],
        fontsize=8.0,
        y=0.012,
    )

    # Project tips while the figure is live, save without tight-bbox (so pixel
    # coords match), then paint bubbles onto the PNG above the 3D composite.
    pin_spec = [
        # Tips on the named parts; bubbles in clear sky/grid with leaders.
        (x_fr, y_a - 25, z_fr + 35, "1", -0.08, 0.15),
        (x_pl0, y_hang - 8, z_pl0, "2", -0.09, 0.07),
        (x_pl1, y_pl_plus, z_pl1, "2", 0.14, 0.00),
        (x_hz, y_hang - 20, z_hz, "3", -0.13, 0.02),
        (x_cd, y_mid, z_cd - 15, "4", -0.02, -0.13),
        (x_rf, y_b - 15, z_rf, "5", 0.09, 0.07),
        (x_sp, y_sp, z_sp, "6", -0.07, 0.12),
    ]
    pins_px = _project_3d_pins(fig, ax, pin_spec)
    path = OUT / RIGIPS_FIGURES[2][0]
    fig.savefig(path, dpi=fig.dpi, facecolor="white", bbox_inches=None, pad_inches=0.0)
    plt.close(fig)
    _draw_png_callouts(path, pins_px, radius=17)
    _trim_png_whitespace(path, collapse_gap=10)
    print("wrote", path.relative_to(ROOT))


def rigips_soffit(parts, p, g, yc):
    """obr. 4 — soffit lid detail; catalogue note without unquoted Příručka claim."""
    fig, ax = plt.subplots(figsize=(11.5, 9.6), dpi=140)
    fig.subplots_adjust(left=0.09, right=0.995, top=0.93, bottom=0.22)
    _figure_banner(fig, "obr. 4", RIGIPS_FIGURES[3][2], y=0.97)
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
         (45, 70),
         f"OSB {_mm(p.soffit_osb_t)} mm na pozednici — ověřit\n"
         f"dosah {_mm(p.soffit_osb_bearing)} mm — ověřit; kotvené do falešných krokví"),
        ((0.5 * (g.x_gkf_kink + g.poz_r0), 0.5 * (g.z_soffit_lid + g.z_osb_bot)),
         (45, -55),
         f"1× GKF {_mm(p.sdk_t, 1)} mm zespodu na OSB (bez závěsů / CD)"),
        ((0.5 * (g.false_rafter_foot()[0][0] + g.false_rafter_foot()[1][0]), g.z_osb_top + 4),
         (-35, 85),
         "vodorovný řez falešné krokve lícem s OSB; vruty zdola"),
        ((g.gkf_end_room[0], g.z_osb_top - 4),
         (-160, 45),
         f"konec GKF šikminy na OSB (X {_mm(g.gkf_end_room[0])})"),
        ((0.5 * (x_nh_joint + g.x_nh_outer),
          g.plane_z(0.5 * (x_nh_joint + g.x_nh_outer), 0.45 * g.t_nh_right, right=True)),
         (-40, -75),
         f"NaturHeld {_mm(p.naturheld_right)} rovně k svislé stěně;\n"
         f"V-drážka {_mm(groove['depth_perp'], 1)}×{_mm(groove['width_along'], 1)} mm"),
        ((g.x_nh_outer + 12, g.z_nabeh_bot + 160),
         (-25, 0),
         f"NaturHeld {_mm(p.soffit_naturheld_t)} mm svisle"),
        ((g.x_nh_inner + 50, g.z_nabeh_bot + 0.5 * p.soffit_bottom_t),
         (-15, -55),
         f"GKB {_mm(p.soffit_bottom_t, 1)} mm spodek"),
        ((g.poz_r0 + 0.5 * p.plate_w, g.z_plate_top - 0.5 * p.plate_h),
         (55, 30),
         f"pozednice {_mm(p.plate_w)}/{_mm(p.plate_h)}"),
    ]
    legend = []
    for i, (tip, off, txt) in enumerate(items, start=1):
        _pin(ax, tip, i, (tip[0] + off[0] * 0.4, tip[1] + off[1] * 0.4), fontsize=11)
        legend.append(f"{i}. {txt.splitlines()[0]}")

    _red_callout(
        ax, items[0][0], 3,
        "③ Není katalogový detail Rigips:\n"
        "OSB na pozednici, kotvené do falešných krokví;\n"
        "1× GKF šroubované přímo zespodu (bez závěsů);\n"
        "GKF šikminy dosedá na víko. OSB tl. — ověřit.",
        (-480, -260), fontsize=8.5, ha="right",
    )

    _dim_v(ax, g.z_nabeh_bot, g.z_soffit_lid, g.x_furn - 30,
           f"{_mm(g.z_soffit_lid - g.z_nabeh_bot)} mm", right=False, fontsize=9)
    _dim_h(ax, g.x_furn, p.room_width, 2390, f"{_mm(p.furniture_width)} mm", fontsize=9)
    _dim_v(ax, g.z_soffit_lid, g.z_osb_top, g.x_gkf_kink - 30,
           f"víko {_mm(p.soffit_osb_t + p.sdk_t, 1)}", right=False, fontsize=9)

    ax.set_xlim(4420, 5580)
    ax.set_ylim(2380, 3780)
    ax.set_aspect("equal")
    ax.grid(alpha=0.15, linewidth=0.35)
    ax.set_xlabel("X [mm]", fontsize=9)
    ax.set_ylabel("Z [mm]", fontsize=9)
    ax.set_title(f"Detail víka u okapu — Y = {_mm(yc)} mm", fontsize=10, pad=3)
    _legend_below(fig, legend, fontsize=8.8)
    _rigips_save(fig, OUT / RIGIPS_FIGURES[3][0])


def rigips_left_slope(parts, p, g, yc):
    """obr. 5 — close-up of one 4.70.19 nástavec + třmen point (s–t)."""
    hf = g.hanger_fit()
    # Second CD row with a hanger (first at eave has no hanger).
    s0 = p.cd_first_inset + p.cd_spacing
    t_na0, t_na1 = g.left_nastavec_span()
    t_tr0, t_tr1 = g.left_trmen_span()
    cuts = _y_cuts_for_station(p, yc)

    fig, ax = plt.subplots(figsize=(12.4, 9.2), dpi=140)
    # Right margin reserved for the key-plan (outside the axes).
    fig.subplots_adjust(left=0.10, right=0.80, top=0.92, bottom=0.22)
    _figure_banner(fig, "obr. 5", RIGIPS_FIGURES[4][2], y=0.97)

    labs_board = {"slope_naturheld_140", "slope_gkf", "slope_foil", "slope_cd"}
    labs_timber = {"rafters"}
    labs_hang = {"slope_nastavec", "slope_trmen"}
    n = _draw_section_st_cuts(
        ax,
        parts,
        [
            (cuts["axis"], labs_board | labs_timber),
            (cuts["hanger"], labs_hang),
        ],
        g,
        right=False,
    )
    print(f"  obr.5 polys={n} axis={cuts['axis']:.1f} hang={cuts['hanger']:.1f}")

    # Nástavec section is only s∈[580,600]; tip must sit in that strip, below the rafter.
    s_na = 0.5 * (580.0 + 600.0)  # centre of the grey bar at this CD station
    t_na_tip = 0.5 * (t_na0 + g.t_left)  # free length below rafter underside
    pins = [
        (s0 - 35, 0.40 * g.t_nh_left, -60, -25,
         f"StoSilent {_mm(p.basic_t)}+{_mm(p.finish_t)} + NH {_mm(p.naturheld_left)}"),
        (s0 - 20, g.t_nh_left + 0.5 * p.sdk_t, -60, -10, f"1× GKF {_mm(p.sdk_t, 1)}"),
        (s0 + 22, g.t_nh_left + p.sdk_t + 0.5 * p.cd_t, 58, -16, f"R-CD {_mm(p.cd_w)}/{_mm(p.cd_t)}"),
        (s0 + 40, g.t_foil_outer_left - 0.5, 58, 12, "parozábrana"),
        # Pin 5 on the right of the strip so it does not collide with the x dim on the left.
        (s_na + 2, 0.5 * (t_tr0 + t_tr1), 55, -30,
         f"stavěcí třmen {_mm(p.trmen_len)} KB510144"),
        (s_na, t_na_tip, 80, 15,
         f"nástavec {_mm(p.nastavec_len)} KB515237"),
        (s0 + 40, g.t_left + 0.45 * p.rafter_t, 50, 28,
         f"krokev {_mm(p.rafter_w)}/{_mm(p.rafter_t)} C24"),
    ]
    legend = []
    for i, (ss, tt, dx, dz, txt) in enumerate(pins, start=1):
        _pin(ax, (ss, tt), i, (ss + dx, tt + dz), fontsize=11)
        legend.append(f"{i}. {txt}")

    # Dims on disjoint t spans. No separate "třmen" dim — pin 5 already names it.
    # x text below the foil so neither the foil nor pin 5 crosses it.
    _dim_t(
        ax, g.t_gkf_attic_left, t_na0, s0 - 160,
        f"x = {_mm(p.nastavec_x)} — ověřit", right=True, fontsize=9, text_dx=14,
        text_t=g.t_gkf_attic_left + 22,
    )
    _dim_t(
        ax, t_na0, g.t_left, s0 + 155,
        f"p ≈ {_mm(hf['p'])} mm", right=True, fontsize=9, text_dx=18,
    )
    _dim_t(
        ax, g.t_left, t_na1, s0 + 215,
        f"překrytí ≈ {_mm(hf['overlap'])}", right=True, fontsize=8.5, text_dx=18,
    )

    ax.text(
        s0 - 40, g.t_left + p.rafter_t + 12,
        f"Rigips 4.70.19 · D ≈ {_mm(hf['d_left'])} mm · "
        f"x {_mm(p.nastavec_x)} — ověřit · p ≈ {_mm(hf['p'])} · překrytí ≈ {_mm(hf['overlap'])}",
        ha="center", va="bottom", fontsize=9.5,
        bbox=dict(boxstyle="round,pad=0.25", facecolor="#fff8c8", edgecolor="#555", lw=0.6),
    )
    ax.text(
        s0 - 90, g.t_foil_outer_left + 45,
        f"vata ≈ {_mm(g.wool_left)} mm (skryta)",
        fontsize=8.5, color="#2a6a4a",
        bbox=dict(boxstyle="round,pad=0.15", facecolor="#e8f8f0", edgecolor="#6aaa8a", lw=0.5),
    )

    # Key-plan outside the axes (figure coords), top-right — never covers NH/GKF/dims.
    inset = fig.add_axes([0.82, 0.55, 0.16, 0.30])
    inset.set_aspect("equal")
    inset.plot([0, g.x_false], [g.h_start, g.z_false], color="#444", lw=1.2)
    xm = s0 * g.cos
    inset.plot([xm], [g.plane_z(xm, 40, right=False)], "o", color="#c62828", ms=6)
    inset.set_xticks([])
    inset.set_yticks([])
    inset.set_title("klíč — poloha detailu", fontsize=8, pad=3)
    inset.set_facecolor("#fafafa")
    for spine in inset.spines.values():
        spine.set_color("#888")

    ax.set_xlim(s0 - 270, s0 + 250)
    ax.set_ylim(-30, g.t_left + p.rafter_t + 55)
    ax.set_aspect("equal")
    ax.grid(alpha=0.18, linewidth=0.35)
    ax.set_xlabel("s po sklonu od okna [mm]", fontsize=10)
    ax.set_ylabel("t kolmo na sklon (místnost → půda) [mm]", fontsize=10)
    ax.tick_params(labelsize=8)
    ax.set_title(
        f"Detail nástavce + třmenu 4.70.19 · s = {_mm(s0)} · "
        f"dřevo Y={_mm(cuts['axis'])} / závěs Y={_mm(cuts['hanger'])}",
        fontsize=9.5, pad=2,
    )
    _legend_below(fig, legend, fontsize=9.0)
    _rigips_save(fig, OUT / RIGIPS_FIGURES[4][0])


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
            "   Není katalogový detail Rigips. Tloušťka OSB 18 mm — ověřit.",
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
    cuts = _y_cuts_for_station(p, yc)
    print(f"Y cuts axis={cuts['axis']:.1f} hanger={cuts['hanger']:.1f} plate={cuts['plate']:.1f}")
    rigips_overall(parts, p, g, yc)
    rigips_right_slope(parts, p, g, yc, cuts["plate"])
    rigips_right_bay_3d(parts, p, g, stations)
    rigips_soffit(parts, p, g, yc)
    rigips_left_slope(parts, p, g, yc)
    write_rigips_readme(p, g)


def main(argv: list[str] | None = None):
    global OUT
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rigips",
        action="store_true",
        help="Write the five Rigips technical-support figures to docs/previews/obyvak-rigips/",
    )
    parser.add_argument(
        "--only",
        type=int,
        choices=(1, 2, 3, 4, 5),
        help="With --rigips, render only this figure number (obr. N).",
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
        if args.only is None:
            main_rigips(parts, p, g, yc, stations)
        else:
            global OUT
            OUT = OUT_RIGIPS
            OUT.mkdir(parents=True, exist_ok=True)
            cuts = _y_cuts_for_station(p, yc)
            print(f"Y cuts axis={cuts['axis']:.1f} hanger={cuts['hanger']:.1f} plate={cuts['plate']:.1f}")
            {
                1: lambda: rigips_overall(parts, p, g, yc),
                2: lambda: rigips_right_slope(parts, p, g, yc, cuts["plate"]),
                3: lambda: rigips_right_bay_3d(parts, p, g, stations),
                4: lambda: rigips_soffit(parts, p, g, yc),
                5: lambda: rigips_left_slope(parts, p, g, yc),
            }[args.only]()
        print("done →", OUT_RIGIPS)
    else:
        OUT = OUT_CONTRACTOR
        OUT.mkdir(parents=True, exist_ok=True)
        main_contractor(parts, p, g, yc, yc_hang, yc_bay)
        print("done →", OUT_CONTRACTOR)


if __name__ == "__main__":
    main()
