#!/usr/bin/env python3
"""Section and 3D PNGs of the obývák timber subframe, cut from the model solids.

    python scripts/render_obyvak_subframe.py   (writes docs/previews/obyvak-subframe-*.png)
"""
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models")); sys.path.insert(0, str(ROOT / "src"))
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
from build123d import Plane
from obyvak.parts import _parts
from obyvak_geom import ObyvakLayout, ObyvakParams

OUT = ROOT / "docs" / "previews"; OUT.mkdir(parents=True, exist_ok=True)
COL = {"false_rafter": "#d7782a", "subframe_plate": "#c9a46b", "seat_bearer": "#8a4f1c", "side_board": "#e6963c",
       "slope_batten": "#e1aa5a", "rafters": "#a0521a", "wall_plate": "#a0521a", "tie_rod": "#333",
       "slope_gkf": "#bbbbc8", "slope_naturheld_140": "#4a78d8", "soffit_gkf": "#bbbbc8", "soffit_cd": "#777",
       "soffit_naturheld_140": "#4a78d8", "soffit_gkb": "#ccc", "masonry": "#d9c7b0", "plaster": "#eee",
       "plenum_wool": "#9be3c9", "soffit_mineral_wool": "#9be3c9", "furniture": "#f3efe6",
       "soffit_ud": "#777", "soffit_nonius": "#777", "eps": "#f7f7c8"}
p = ObyvakParams(); g = ObyvakLayout(p)
parts = _parts(p, g)
y_cut = g.rafter_y_stations(1.0, p.room_length - 1.0)[6] + 0.5   # through a rafter, its false rafter and board-side plates
y_cut2 = y_cut + 437.5   # mid-bay: tie rods, wool, battens
for tag, yc, title in (("section-rafter", y_cut, "Řez osou krokve a pomocné krokve"), ("section-plates", y_cut - 62.0, "Řez rovinou příložky a fošny"),
                       ("section-bay", yc2 if (yc2 := y_cut2) else 0, "Řez mezi krokvemi")):
    fig, ax = plt.subplots(figsize=(16, 9), dpi=110)
    for s in parts:
        bb = s.bounding_box()
        if not (bb.min.Y < yc < bb.max.Y) or s.label not in COL:
            continue
        try:
            sec = s.intersect(Plane.XZ.offset(-yc)) if False else None
            faces = s.split(Plane.XZ.offset(-yc)) if False else None
            from build123d import Box, Pos
            sl = s & Pos(2675, yc, 4000) * Box(12000, 0.2, 12000)
            for f in sl.faces():
                if abs(f.normal_at().Y) > 0.99:
                    vs, ts = f.tessellate(1.0)
                    ax.add_collection(PolyCollection([[(vs[i].X, vs[i].Z) for i in t] for t in ts], facecolor=COL[s.label], edgecolor="none"))
                    break
        except Exception:
            pass
    ax.set_xlim(-400, 5700); ax.set_ylim(2400, 6200); ax.set_aspect("equal")
    ax.set_title(f"{title}, Y = {yc:.0f} mm. Oranžová: pomocné krokve 100/120, příložky OSB 22, fošny 60/240, latě 60/40, opěrný hranol")
    ax.grid(alpha=0.2)
    fig.savefig(OUT / f"obyvak-subframe-{tag}.png", bbox_inches="tight"); plt.close(fig)
# zoom on the soffit box / seat
fig, ax = plt.subplots(figsize=(10, 9), dpi=120)
for s in parts:
    bb = s.bounding_box()
    if not (bb.min.Y < y_cut < bb.max.Y) or s.label not in COL or bb.max.X < 4400:
        continue
    from build123d import Box, Pos
    try:
        sl = s & Pos(2675, y_cut, 4000) * Box(12000, 0.2, 12000)
        for f in sl.faces():
            if abs(f.normal_at().Y) > 0.99:
                vs, ts = f.tessellate(1.0)
                ax.add_collection(PolyCollection([[(vs[i].X, vs[i].Z) for i in t] for t in ts], facecolor=COL[s.label], edgecolor="none"))
                break
    except Exception:
        pass
ax.set_xlim(4400, 5650); ax.set_ylim(2450, 3800); ax.set_aspect("equal"); ax.grid(alpha=0.3)
ax.set_title(f"Kastlík a pata pomocné krokve, Y = {y_cut:.0f} (osa krokve)")
fig.savefig(OUT / "obyvak-subframe-seat.png", bbox_inches="tight"); plt.close(fig)
# 3D of the timber subframe with rafters
show = {"false_rafter", "subframe_plate", "seat_bearer", "side_board", "slope_batten", "rafters", "wall_plate", "tie_rod"}
fig = plt.figure(figsize=(16, 10), dpi=110); ax = fig.add_subplot(projection="3d")
for s in parts:
    if s.label not in show:
        continue
    verts, tris = s.tessellate(5.0)
    polys = [[(verts[i].X, verts[i].Y, verts[i].Z) for i in t] for t in tris]
    ax.add_collection3d(Poly3DCollection(polys, facecolor=COL[s.label], edgecolor="none", alpha=0.95 if s.label != "slope_batten" else 0.6))
ax.set_xlim(-200, 5600); ax.set_ylim(0, 11100); ax.set_zlim(2600, 6000)
ax.set_box_aspect((5800, 11100, 3400)); ax.view_init(elev=-18, azim=-120)
ax.set_title("Dřevěná podkonstrukce (pohled zespodu): pomocné krokve, příložky, fošny, latě, krokve, táhla")
fig.savefig(OUT / "obyvak-subframe-3d.png", bbox_inches="tight"); plt.close(fig)
print("ok")
