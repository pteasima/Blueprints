#!/usr/bin/env python3
"""Export Czech material-schedule workbook for Obývák šikminy / kastlík / štíty.

Quantities from the current `models/obyvak` geometry. StoSilent masses use the
published application-guideline rates (Top Basic 2.5 kg/m², Top Finish 3.0 kg/m²).
Unit prices are retail snapshots (Kč s DPH) with source notes — Sto is quote-only.

    source .venv/bin/activate
    PYTHONPATH=models:src python scripts/export_obyvak_skladba.py
"""

from __future__ import annotations

import csv
import math
import sys
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))
sys.path.insert(0, str(ROOT / "src"))

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

from obyvak import FACE_GAP, build
from obyvak_geom import (
    LABEL_BASS_ANCHOR,
    LABEL_BASS_ANGLE,
    LABEL_BASS_CW,
    LABEL_BASS_GKB,
    LABEL_BASS_STRUT,
    LABEL_BASS_UW,
    LABEL_BASS_WOOL,
    LABEL_PLENUM_WOOL,
    LABEL_RACKING_STRAP,
    LABEL_RAFTERS,
    LABEL_FALSE_RAFTER,
    LABEL_SLOPE_CD,
    LABEL_SLOPE_NASTAVEC,
    LABEL_SLOPE_TRMEN,
    LABEL_SLOPE_ZAVES,
    LABEL_SUBFRAME_PLATE,
    LABEL_TOP_JOINT_PLATE,
    LABEL_SOFFIT_CD,
    LABEL_SOFFIT_UD,
    LABEL_SOFFIT_DUCT,
    LABEL_SOFFIT_NONIUS,
    LABEL_SOFFIT_WOOL,
    ObyvakLayout,
    ObyvakParams,
)

OUT_XLSX = ROOT / "docs" / "obyvak-skladba-materialu.xlsx"
OUT_CSV = ROOT / "docs" / "obyvak-skladba-souhrn.csv"
OUT_HTML = ROOT / "docs" / "skladba.html"

# TL / application guideline (StoSilent Distance checklist + TDS Finish):
# 1st coat Top Basic ≈ 2.5 kg/m²; 2nd coat Top Finish ≈ 3.0 kg/m².
STOSILENT_BASIC_KG_M2 = 2.5
STOSILENT_FINISH_KG_M2 = 3.0
# Rigips RF (DF) 12.5 mm catalog areal mass; R-CD 27/60/27 is 0.54 kg/m (0.6 mm).
GKF_RF_KG_M2 = 10.5
CD_KG_PER_M = 0.54
NH_KG_M3 = 140.0
# Knauf NatuRoll Pro 039. The wool sits on the foil, so the CD carries it.
NATUROLL_039_KG_M3 = 12.4
# Slope wool is the same λ 0.039 mineral wool as the soffit and the gables.
# Knauf D11: 2nd-layer screws ≤ 170 mm along the CD on a 1250 mm board.
OUTER_SCREW_PITCH_MM = 170.0
STOSILENT_PAIL_KG = 18.0

URL_STOSILENT_FINISH = "https://www.sto.cz/s/p/a1F2p00000Piv9kEAB/stosilent-top-finish"
URL_STOSILENT_BASIC = "https://www.sto.cz/s/p/a1F2p00000Piv9jEAB/stosilent-top-basic"
URL_STOSILENT_GUIDE = (
    "https://stoprod.e-spirit.cloud/cepcom/no/documents/Systemdokumentasjon/"
    "Akustikk/StoSilentDistance/Arbeidsanvisning/StoSilent-Distance-Application-guideline.pdf"
)
URL_STOSILENT_FINISH_TDS = (
    "https://www.sto.co.nz/00_common/tds/StoSilent%20TDS/StoSilent%20Top%20Finish%20TDS.PDF"
)
URL_NATURHELD_140 = "https://naturheld-izolace.cz/produkt/naturheld-140/"
URL_NATURHELD_40 = (
    "https://www.prirodnistavba.cz/drevovlaknita-deska-natur-held-140-kg-m3-"
    "1250-600-mm-tl-40-mm-15722.html"
)
URL_NATURHELD_60 = (
    "https://www.prirodnistavba.cz/drevovlaknita-deska-natur-held-140-kg-m3-"
    "1880-615-mm-tl-60-mm-pero-drazka-15724.html"
)
URL_NATURHELD_100 = (
    "https://www.prirodnistavba.cz/drevovlaknita-deska-natur-held-140-kg-m3-"
    "1880-615-mm-tl-100-mm-pero-drazka-15726.html"
)
# Kč/m² s DPH, přírodnístavba.cz, checked 2 Nov 2026.
# Slopes use P+D 1880×615. 40 mm is straight edge 1250×600 (P+D starts at 60 mm).
# 80 mm P+D on the same site is 534 Kč/m²; the model does not use 80 mm.
# 60 mm P+D is listed as an akční price (348); straight-edge 60 mm is 402 Kč/m².
NATURHELD_PRICE_DATE = "2 Nov 2026"
NATURHELD_M2: dict[int, tuple[float, str, str]] = {
    40: (266.0, URL_NATURHELD_40, "rovná hrana 1250×600"),
    60: (348.0, URL_NATURHELD_60, "P+D 1880×615, akční"),
    100: (664.0, URL_NATURHELD_100, "P+D 1880×615"),
}
URL_RF = "https://www.rigips.cz/produkty/protipozarni-deska-rf-df/"
URL_RF_DEK = (
    "https://www.dek.cz/produkty/detail/3630042500-sadrokarton-po-deska-rf-12-5mm-1250-2000mm"
)
URL_JUTAFOL = "https://www.jutadachshop.cz/122-jutafol-n-al-170-special.html"
URL_JUTAFOL_TL = "https://www.ebau.cz/user/related_files/tl-jutafol-n-170-al-cz.pdf"
URL_JUTAFOL_SHOP = (
    "https://www.izomat.cz/parozabrana-juta-jutafol-n-al-170-special.html"
)
URL_GKB = "https://www.rigips.cz/produkty/stavebni-deska-rb-a/"
URL_CD = "https://www.rigips.cz/produkty/r-cd-profil/"
URL_TN35_DEK = "https://www.dek.cz/produkty/detail/3631100059-rychlosroub-tn-35-profi-1000ks-bal-dkm"
URL_VARIO = "https://izosystems.cz/stavebni-chemie/1000-sadrovy-tmel-rigips-vario-25-kg.html"
URL_CD_DEK = "https://www.dek.cz/produkty/vypis/4167-cd-profily-na-strop/28565-rigips"
URL_DIRECT = (
    "https://www.dek.cz/produkty/detail/3631100170-primy-zaves-cd-i-drevo-200mm-dkm"
)
URL_DIRECT_DEK = URL_DIRECT
URL_NATUROLL039_160 = "https://www.nonstopstavebniny.cz/mineralni-vata-knauf-naturoll-pro-039-tepelna-izolace-160-mm-2/"
NATUROLL039_160_KC_M2 = 141.49  # 815 Kč / 5.76 m² roll
WOOL_WASTE_PCT = 5
URL_NONIUS_TOP = "https://www.rigips.cz/produkty/nonius-horni-dil/"
URL_NONIUS_TOP_SHOP = "https://www.izomat.cz/zaves-rigips-nonius-horni-340-mm-100-ks-baleni.html"
# Four-point lower part, 0.40 kN (KB510194). The plain lower part KB510193 is 0.25 kN and is not used.
URL_NONIUS_BOT = "https://www.rigips.cz/produkty/nonius-spodni-dil-pro-cd-ctyrbodovy/"
NONIUS_LOWER_CS = "Nonius spodní díl pro CD čtyřbodový KB510194 (40 kg/závěs)"
URL_NONIUS_PIN = "https://www.rigips.cz/produkty/nonius-pojistna-zavlacka/"
URL_NONIUS_PIN_SHOP = "https://www.izomat.cz/pojistna-zavlacka-nonius-dk-mont-100-ks-baleni.html"
URL_TRMEN = "https://www.rigips.cz/produkty/akusticky-trmen-se-sylomerem/"

HDR_FILL = PatternFill("solid", fgColor="1F4E79")
HDR_FONT = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
SECTION_FILL = PatternFill("solid", fgColor="D6E3F0")
SECTION_FONT = Font(bold=True, name="Calibri", size=11)
NOTE_FILL = PatternFill("solid", fgColor="FFF2CC")
OPEN_FILL = PatternFill("solid", fgColor="FCE4D6")
TOTAL_FILL = PatternFill("solid", fgColor="E2EFDA")
THIN = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
WRAP = Alignment(wrap_text=True, vertical="top")
MONEY = Alignment(wrap_text=True, vertical="top", horizontal="right")

COLS = (
    "Pořadí",
    "Vrstva / prvek",
    "Typ výrobku",
    "Zvolený výrobek (odkaz)",
    "Tloušťka / rozměr",
    "Množství netto",
    "Jednotka",
    "Doporučená rezerva",
    "Množství s rezervou",
    "Jedn. cena (Kč s DPH)",
    "Cena s rezervou (Kč)",
    "Zdroj ceny / TL",
    "Poznámka",
)


@dataclass
class Line:
    order: str | int
    layer: str
    product_type: str
    product: str  # "Name\nURL" or plain
    dimension: str
    qty_net: float
    unit: str
    reserve_pct: float | None  # None = n/a
    unit_price: float | None  # Kč s DPH per unit of qty
    price_source: str
    note: str
    open_item: bool = False

    @property
    def qty_with_reserve(self) -> float:
        if self.reserve_pct is None:
            return self.qty_net
        return self.qty_net * (1.0 + self.reserve_pct / 100.0)

    @property
    def line_total(self) -> float | None:
        if self.unit_price is None:
            return None
        return self.qty_with_reserve * self.unit_price


def _fmt(value: float, digits: int = 1) -> float | int:
    if isinstance(value, (int, float)) and abs(value - round(value)) < 1e-9:
        return int(round(value))
    return round(float(value), digits)


def _ceil_pack(qty: float, pack: float) -> int:
    return int(math.ceil(qty / pack - 1e-12))


def _outer_screws_per_m2(cd_spacing_mm: float) -> float:
    """Outer-layer screws per m². 170 mm along the CD, one row per CD.

    Rounded up, which is how CD @ 625 mm became the old 10 pcs/m².
    """
    raw = (1000.0 / OUTER_SCREW_PITCH_MM) * (1000.0 / cd_spacing_mm)
    return float(math.ceil(raw - 1e-9))


def _slope_buildup_kg_m2(p: ObyvakParams, *, right: bool) -> tuple[float, float]:
    """(boards + CD, same plus wool on the foil) in kg/m².

    Wool between the rafters stays in the roof and is not on the hangers.
    """
    render = STOSILENT_BASIC_KG_M2 + STOSILENT_FINISH_KG_M2
    if right:
        nh = (p.naturheld_right / 1000.0) * NH_KG_M3
        gkf = p.sdk_layers_right * GKF_RF_KG_M2
        # 160 + 160 + 120 mm into the ~437 mm cavity. The few mm over is loft.
        wool = (0.160 + 0.160 + 0.120) * NATUROLL_039_KG_M3
    else:
        nh = (p.naturheld_left / 1000.0) * NH_KG_M3
        gkf = GKF_RF_KG_M2
        wool = (p.wool_below_left / 1000.0) * NATUROLL_039_KG_M3
    cd = CD_KG_PER_M * (1000.0 / p.cd_spacing)
    bare = render + nh + gkf + cd
    return bare, bare + wool


def _longest(part) -> float:
    bb = part.bounding_box()
    return max(bb.size.X, bb.size.Y, bb.size.Z)


def _volume_m3(parts) -> float:
    return sum(float(p.volume) for p in parts) / 1e9


def _length_m(parts) -> float:
    return sum(_longest(p) for p in parts) / 1000.0


def _product(name: str, url: str = "") -> str:
    return f"{name}\n{url}" if url else name


def _polygon_area_mm2(pts: list[tuple[float, float]]) -> float:
    area = 0.0
    for (x0, z0), (x1, z1) in zip(pts, pts[1:] + pts[:1]):
        area += x0 * z1 - x1 * z0
    return abs(area) * 0.5


def _bay_wool_m3(p: ObyvakParams, g: ObyvakLayout) -> float:
    """Volume of the 160 mm bays, with the same 1 mm cheek clearance as the solid."""
    gap = FACE_GAP
    area = _polygon_area_mm2(g.vata_rafter_bay_pts(gap))
    half = p.rafter_w * 0.5
    cursor = gap
    y1 = p.room_length - gap
    length = 0.0
    for yc in g.rafter_y_stations(gap, y1):
        ya = yc - half - gap
        yb = yc + half + gap
        if ya - cursor > gap:
            length += ya - cursor
        cursor = max(cursor, yb)
    if y1 - cursor > gap:
        length += y1 - cursor
    return area * length / 1e9


def _top_plate_size(g: ObyvakLayout) -> str:
    """Along-slope length by the across size, both measured on the plate quad."""
    quad = g.top_joint_plate_quad()
    def dist(a, b):
        return math.hypot(quad[a][0] - quad[b][0], quad[a][1] - quad[b][1])
    return f"{dist(0, 1):.0f} × {dist(0, 3):.0f} mm"


def collect_quantities():
    p = ObyvakParams()
    g = ObyvakLayout(p)
    shape, _meta = build(p)
    by = defaultdict(list)
    for child in shape.children:
        by[child.label].append(child)

    slope_face = (g.x_ridge / g.cos + (g.x_furn - g.x_ridge) / g.cos) * p.room_length / 1e6
    # The trap stops at the soffit face, so the order does not include the cabinet bay.
    trap_zs = [g.z_ceil(x) for x in range(0, int(g.x_furn) + 1, 50)]
    trap_h = sum(z - p.predstena_bottom_z for z in trap_zs) / len(trap_zs)
    trap_face = trap_h * g.x_furn / 1e6
    soffit_y = g.y_furn1 - g.y_furn0
    nh_pts = g.soffit_nh_pts()
    # NH + StoSilent on the side face only; the underside is plain GKB.
    vert = max(z for _x, z in nh_pts) - min(z for _x, z in nh_pts)
    soffit_face = vert * soffit_y / 1e6
    gkb_pts = g.soffit_gkb_pts()
    soffit_gkb = abs(gkb_pts[1][0] - gkb_pts[0][0]) * soffit_y / 1e6
    lid_area = max(g.poz_r0 - g.x_gkf_kink, 0.0) * soffit_y / 1e6
    osb_lid_area = max(g.poz_r0 + p.soffit_osb_bearing - g.x_gkf_kink, 0.0) * soffit_y / 1e6

    nonius_hang = []
    drops = []
    wall_brackets = []
    joint_angles = []
    cleats = []
    for part in by[LABEL_SOFFIT_NONIUS]:
        bb = part.bounding_box()
        sx, sy, sz = bb.size.X, bb.size.Y, bb.size.Z
        long = max(sx, sy, sz)
        if abs(sx - 20) < 1 and abs(sy - 20) < 1 and sz > 50:
            nonius_hang.append(part)
        elif abs(sx - 20) < 1 and abs(sy - 2) < 1 and sz < 30:
            drops.append(part)
        elif long > 2000 and min(sx, sy, sz) < 5:
            if sz < 10 and sx > 30:
                cleats.append(part)
            elif sy > 2000:
                joint_angles.append(part)
            else:
                cleats.append(part)
        elif max(sx, sz) < 100 and sy < 100:
            wall_brackets.append(part)
        else:
            joint_angles.append(part)

    return {
        "p": p,
        "g": g,
        "by": by,
        "slope_face": slope_face,
        "soffit_face": soffit_face,
        "soffit_gkb_m2": soffit_gkb,
        "trap_face": trap_face,
        "lid_area": lid_area,
        "osb_lid_area": osb_lid_area,
        "slope_cd_lm": _length_m(by[LABEL_SLOPE_CD]),
        "soffit_cd_lm": _length_m(
            [c for c in by[LABEL_SOFFIT_CD] if c.bounding_box().size.Y > 1000.0]
        ),
        "soffit_rost_cd_lm": _length_m(
            [c for c in by[LABEL_SOFFIT_CD] if c.bounding_box().size.Y <= 1000.0]
        ),
        "soffit_ud_lm": _length_m(by[LABEL_SOFFIT_UD]),
        "soffit_rail_lm": _length_m(by["soffit_rail"]),
        "soffit_rib_lm": _length_m(by["soffit_rib"]),
        "n_soffit_rib": len(by["soffit_rib"]),
        "soffit_sill_lm": _length_m(by["soffit_sill"]),
        "n_soffit_rost_cd": len([c for c in by[LABEL_SOFFIT_CD] if c.bounding_box().size.Y <= 1000.0]),
        "bass_cw_lm": _length_m(by[LABEL_BASS_CW]),
        "bass_uw_lm": _length_m(by[LABEL_BASS_UW]),
        "bass_strut_lm": _length_m(by[LABEL_BASS_STRUT]),
        "n_bass_strut": len(by[LABEL_BASS_STRUT]),
        "n_bass_angle": len(by[LABEL_BASS_ANGLE]),
        "n_bass_anchor": len(by[LABEL_BASS_ANCHOR]),
        "strap_lm": _length_m(by[LABEL_RACKING_STRAP]),
        "duct_lm": _length_m(by[LABEL_SOFFIT_DUCT]),
        "n_zaves": len(by[LABEL_SLOPE_ZAVES]),
        "n_nastavec": len(by[LABEL_SLOPE_NASTAVEC]),
        "n_trmen": len(by[LABEL_SLOPE_TRMEN]),
        "n_false_rafter": len(by[LABEL_FALSE_RAFTER]),
        "false_rafter_lm": len(by[LABEL_FALSE_RAFTER]) * g.false_rafter_length() / 1000.0,
        "n_plates": len(by[LABEL_SUBFRAME_PLATE]),
        # Two ends, six SPAX 5×60 each. 52 plates → 624 screws.
        "n_plate_screws": 12 * len(by[LABEL_SUBFRAME_PLATE]),
        "plate_osb_m2": (
            len(by[LABEL_SUBFRAME_PLATE])
            * p.subframe_plate_w
            * (g.t_right + p.rafter_t - 10.0 - g.t_foil_outer_right)
            / 1.0e6
        ),
        "n_top_plates": len(by[LABEL_TOP_JOINT_PLATE]),
        # 2 × FN 4.8×35 per závěs, into the false-rafter side. guess: that screw.
        "n_fn_zaves": 2 * len(by[LABEL_SLOPE_ZAVES]),
        "n_soffit_nonius": len(nonius_hang),
        "n_drops": len(drops),
        "n_wall_brackets": len(wall_brackets),
        "joint_angle_lm": _length_m(joint_angles) if joint_angles else soffit_y / 1000.0,
        "cleat_lm": _length_m(cleats) if cleats else soffit_y / 1000.0,
        "n_bass_hanger": 0,
        "n_bass_stud": len(by[LABEL_BASS_CW]) // 2,
        "n_rafters": len(by[LABEL_RAFTERS]),
        "n_ties": len(g.tie_y_stations(FACE_GAP, p.room_length - FACE_GAP)),
        "tie_each_mm": g.tie_x_ends(FACE_GAP)[1] - g.tie_x_ends(FACE_GAP)[0],
        "tie_lm": (
            len(g.tie_y_stations(FACE_GAP, p.room_length - FACE_GAP))
            * (g.tie_x_ends(FACE_GAP)[1] - g.tie_x_ends(FACE_GAP)[0])
            / 1000.0
        ),
        "tie_z": g.tie_axis_z(FACE_GAP),
        "n_soffit_ud": len(by[LABEL_SOFFIT_UD]),
        "n_ducts": len(by[LABEL_SOFFIT_DUCT]),
        "plenum_wool_m3": _volume_m3(by[LABEL_PLENUM_WOOL]),
        "bay_wool_m3": _bay_wool_m3(p, g),
        "soffit_wool_m3": _volume_m3(by[LABEL_SOFFIT_WOOL]),
        "bass_wool_m3": _volume_m3(by[LABEL_BASS_WOOL]),
        "bass_gkb_m2": _volume_m3(by[LABEL_BASS_GKB]) / (p.bass_k_gkb / 1000.0),
    }


def _naturheld_price(thickness_mm: float) -> tuple[float, str]:
    """Unit price (Kč/m² s DPH) for a NaturHeld 140 thickness the model uses."""
    key = int(round(thickness_mm))
    spec = NATURHELD_M2.get(key)
    if spec is None:
        known = ", ".join(f"{k} mm" for k in sorted(NATURHELD_M2))
        raise KeyError(
            f"NaturHeld 140 at {thickness_mm:g} mm has no přírodnístavba.cz price "
            f"(priced thicknesses: {known})."
        )
    kc, url, kind = spec
    source = (
        f"přírodnístavba.cz, {kc:.0f} Kč/m² s DPH, {kind}, {NATURHELD_PRICE_DATE} · {url}"
    )
    return kc, source


# Retail snapshots (Kč s DPH), Sep 2026 web checks — update as quotes arrive.
PRICE = {
    "rf_m2": (115.88, f"DEK · {URL_RF_DEK}"),
    "jutafol_m2": (35.73, f"IZOMAT JUTAFOL N AL 170 Speciál · {URL_JUTAFOL_SHOP}"),
    "gkb_m2": (96.0, "NonstopStavebniny / DEK RB~GKB orientačně"),
    "tn35_ks": (0.22, f"DEK DK Mont TN 35, 220,78 Kč / 1000 ks s DPH · {URL_TN35_DEK}"),
    "vario_kg": (39.32, f"izosystems.cz Rigips Vario, 983 Kč / 25 kg s DPH · {URL_VARIO}"),
    "cd_bm": (29.21, f"DEK R-CD · {URL_CD_DEK}"),
    "direct_ks": (
        12.52,
        f"DEK DK Mont 200 mm, balení 100 ks / 1 252,30 Kč s DPH · {URL_DIRECT_DEK}",
    ),
    "nonius_top_ks": (
        15.68,
        f"IZOMAT Rigips Nonius horní 440 mm, 1 568,16 Kč/100 ks s DPH · {URL_NONIUS_TOP_SHOP}",
    ),
    "nonius_bot_ks": (10.43, f"Rigips {NONIUS_LOWER_CS} · {URL_NONIUS_BOT}"),
    "nonius_pin_ks": (2.98, f"IZOMAT závlačka · {URL_NONIUS_PIN_SHOP}"),
    "trmen_ks": (477.0, "ceník Rigips KB517112 (sci-data / distributor) — ověřit nabídkou"),
    "strap_bm": (25.0, "orientační ocelová páska 40×2"),
    "duct_bm": (180.0, "orientační spirála Ø160 pozink"),
    "angle_bm": (55.0, "orientační L-profil / tenký úhelník"),
    "drop_ks": (8.0, "orientační krátký pásek"),
    "bracket_ks": (35.0, "orientační nástěnný úhelník"),
}


def _wool039_kc_m2(mm: float) -> float:
    """160 mm NatuRoll Pro 039 shelf price scaled by thickness. Kč/m² s DPH."""
    return round(NATUROLL039_160_KC_M2 * (mm / 160.0), 2)


def _wool039_src(mm: float) -> str:
    return (
        f"NonstopStavebniny Knauf NatuRoll Pro 039, 160 mm, "
        f"{NATUROLL039_160_KC_M2:.2f} Kč/m² s DPH, "
        f"přepočet {mm:.0f}/160 → {_wool039_kc_m2(mm):.2f} Kč/m² · {URL_NATUROLL039_160}"
    )


def _nonius_set_price() -> tuple[float, str]:
    # 1 horní + 1 spodní + 2 závlačky (požární / vzpěr)
    top, st = PRICE["nonius_top_ks"]
    bot, sb = PRICE["nonius_bot_ks"]
    pin, sp = PRICE["nonius_pin_ks"]
    return top + bot + 2 * pin, f"sada: {st}; {sb}; 2× {sp}"


def build_lines(q) -> dict[str, list[Line]]:
    p = q["p"]
    g = q["g"]
    face_s = q["slope_face"]
    face_k = q["soffit_face"]
    face_t = q["trap_face"]
    nonius_unit, nonius_src = _nonius_set_price()
    bay_clear = p.rafter_spacing - p.rafter_w
    roof_slope_m2 = (p.room_width / g.cos) * p.room_length / 1e6
    between_m2 = roof_slope_m2 * (bay_clear / p.rafter_spacing)
    # Solid is plenum void + bays. The bay piece is the analytical 160 mm fill.
    plenum_void_m3 = max(0.0, q["plenum_wool_m3"] - q["bay_wool_m3"])
    soffit_drop = 0.0
    if g.horiz_cd_x_stations():
        xc = g.horiz_cd_x_stations()[0]
        soffit_drop = g.horiz_hanger_top_z(xc) - g.horiz_hanger_bot_z()
    wool_tl = "Soffit and gable wool product still to confirm (slope wool is decided)."
    half_s = face_s * 0.5
    roof_half = roof_slope_m2 * 0.5
    between_half = between_m2 * 0.5
    joint_m = (g.y_furn1 - g.y_furn0) / 1000.0
    # Vapour brake eave runs past the slopes: left down the plate to the wall
    # plaster (with the slack loop), right over the lid and down to the cabinet plaster.
    vb_eave_mm = 0.0
    vb_path = g.vapour_brake_path()
    for (xa, za), (xb, zb) in zip(vb_path, vb_path[1:]):
        xm = 0.5 * (xa + xb)
        if xm < g.x_gkf_end_l or xm > g.x_gkf_kink:
            vb_eave_mm += math.hypot(xb - xa, zb - za)
    eave_m = p.room_length / 1000.0
    vb_eave_m2 = vb_eave_mm / 1000.0 * eave_m
    vb_m2 = face_s + vb_eave_m2
    vb_tape_m = 2.0 * eave_m

    raf_ys = g.rafter_y_stations(FACE_GAP, p.room_length - FACE_GAP)
    hanger_pitch = max((b - a for a, b in zip(raf_ys, raf_ys[1:])), default=p.rafter_spacing)
    top_cd = g.right_top_cd_station()
    _heavy_bare, heavy_kg = _slope_buildup_kg_m2(p, right=True)
    # Hanger pitch on the rafters is 875 mm at CD @ 500. Above 50 kg/m² the
    # tighter 750 mm figure still applies.
    hanger_limit = 750.0 if heavy_kg > 50.0 else 875.0
    hanger_point_kg = heavy_kg * (p.cd_spacing / 1000.0) * (hanger_pitch / 1000.0)
    basic_kg_s = face_s * STOSILENT_BASIC_KG_M2
    finish_kg_s = face_s * STOSILENT_FINISH_KG_M2
    basic_kg_k = face_k * STOSILENT_BASIC_KG_M2
    finish_kg_k = face_k * STOSILENT_FINISH_KG_M2
    nh_left_kc, nh_left_src = _naturheld_price(p.naturheld_left)
    nh_right_kc, nh_right_src = _naturheld_price(p.naturheld_right)
    nh_soffit_kc, nh_soffit_src = _naturheld_price(p.soffit_naturheld_t)
    # Same board on both slopes: one order line. Split only if the thicknesses diverge.
    nh_same = abs(p.naturheld_left - p.naturheld_right) < 0.5
    naturoll_m3 = NATUROLL039_160_KC_M2 / 0.160
    naturoll_src = (
        f"NonstopStavebniny Knauf NatuRoll Pro 039, 160 mm, "
        f"{NATUROLL039_160_KC_M2:.2f} Kč/m² s DPH, přepočet / 0,16 m · {URL_NATUROLL039_160}"
    )
    domo160_m2 = between_m2 + half_s + 2 * half_s

    sikminy = [
        Line(
            1,
            "Povrchová úprava",
            "Akustický finální nátěr",
            _product("StoSilent Top Finish", URL_STOSILENT_FINISH),
            "spotřeba TL 3,0 kg/m² · balení 18 kg",
            finish_kg_s,
            "kg",
            10,
            None,
            f"TL Finish ≈3,0 kg/m² · {URL_STOSILENT_FINISH_TDS} · checklist {URL_STOSILENT_GUIDE}",
            f"Bílá, přibližně RAL 9016. Plocha {face_s:.2f} m² × 3,0 = {finish_kg_s:.1f} kg. "
            f"S rezervou ≈ {_fmt(finish_kg_s * 1.1, 1)} kg ≈ "
            f"{_ceil_pack(finish_kg_s * 1.1, STOSILENT_PAIL_KG)}× kbelík 18 kg. "
            "Cenu sdělí Sto.",
            True,
        ),
        Line(
            2,
            "Podkladní nátěr",
            "Akustický základní nátěr",
            _product("StoSilent Top Basic", URL_STOSILENT_BASIC),
            "spotřeba TL 2,5 kg/m² · balení 18 kg",
            basic_kg_s,
            "kg",
            10,
            None,
            f"Checklist StoSilent Distance: Basic 2,5 kg/m² · {URL_STOSILENT_GUIDE}",
            f"Plocha {face_s:.2f} m² × 2,5 = {basic_kg_s:.1f} kg. "
            f"S rezervou ≈ {_fmt(basic_kg_s * 1.1, 1)} kg ≈ "
            f"{_ceil_pack(basic_kg_s * 1.1, STOSILENT_PAIL_KG)}× kbelík 18 kg. "
            "Cena u Sto CZ jen na poptávku.",
            True,
        ),
        Line(
            3,
            "Akustická deska šikmin",
            "Dřevovláknitá deska ρ 140",
            _product(f"NaturHeld 140, {p.naturheld_left:.0f} mm", URL_NATURHELD_140),
            f"{p.naturheld_left:.0f} mm",
            face_s if nh_same else half_s,
            "m²",
            12,
            nh_left_kc,
            nh_left_src,
            f"Obě šikminy, {face_s:.2f} m², {p.naturheld_left:.0f} mm. "
            f"Šroubovat přes GKF do CD po {p.cd_spacing:.0f} mm. Spáry desek vyplnit StoSilent Filler.",
        ),
        Line(
            4,
            "Parozábrana",
            "Reflexní parozábrana Al",
            _product("Jutafol N AL 170 Speciál", URL_JUTAFOL),
            "sd > 300 m · role 1,5×50 m = 75 m²",
            vb_m2,
            "m²",
            10,
            PRICE["jutafol_m2"][0],
            f"{PRICE['jutafol_m2'][1]} · TL {URL_JUTAFOL_TL}",
            f"Na půdní straně CD, pod minerální vatou. Šikminy {face_s:.2f} m², "
            f"okapy {vb_eave_m2:.2f} m². U okna stáhnout fólii na omítku se smyčkou, "
            f"u skříní přes víko podhledu na omítku. Spoje páskou JUTAFOL SP AL, "
            f"na omítku tmel JUTAFOL MASTIC. S rezervou ≈ {_ceil_pack(vb_m2 * 1.1, 75.0)}× role 75 m².",
        ),
        Line(
            5,
            "Podkladní deska",
            "Sádrokarton GKF / RF",
            _product("Rigips RF (DF) 12,5 mm", URL_RF),
            f"{p.sdk_t} mm",
            face_s,
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            "Končí u zlomu na víko kastlíku.",
        ),
        Line(
            "5b",
            "Podkladní deska, 2. vrstva (pravá šikmina)",
            "Sádrokarton GKF / RF",
            _product("Rigips RF (DF) 12,5 mm", URL_RF),
            f"{p.sdk_t} mm",
            half_s * (p.sdk_layers_right - 1),
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            "Jen šikmina ke skříním, kvůli hluku ze silnice. Spáry prostřídat vůči první vrstvě. "
            "Obě vrstvy dosedají na víko podhledu.",
        ),
        Line(
            6,
            "Profil R-CD 60/27, rozteč 500 mm",
            "Profil R-CD 60/27",
            _product("Rigips R-CD profil 27/60/27", URL_CD),
            f"60/27 mm, rozteč {p.cd_spacing:.0f} mm",
            q["slope_cd_lm"],
            "bm",
            10,
            PRICE["cd_bm"][0],
            PRICE["cd_bm"][1],
            f"{len(q['by'][LABEL_SLOPE_CD])} profilů × {p.room_length/1000:.2f} m.",
        ),
        Line(
            7,
            "Krokvový nástavec 230 mm (KB515237)",
            "Krokvový nástavec",
            "Rigips KB515237",
            "230 mm",
            q["n_nastavec"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Levá šikmina, Rigips 4.70.19. Jeden nástavec na řadu CD a krokev, "
            "kromě první řady u okapu (ta sedí v UD). Bok krokve, strana k obytnému štítu. "
            f"Ke každému 2× FN 4,8×35 do boku krokve a jeden stavěcí třmen 65 mm "
            f"({q['n_trmen']} ks, KB510144). Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "7b",
            "Stavěcí třmen 65 mm (KB510144)",
            "Stavěcí třmen",
            "Rigips KB510144",
            "65 mm",
            q["n_trmen"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Levá šikmina, k nástavci. Na šikmině jen 35 nebo 65 mm; zde 65 mm. "
            "Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            8,
            "Závěs krokvový 150 mm (KB510181)",
            "Závěs krokvový",
            "Rigips KB510181",
            "150 mm",
            q["n_zaves"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Pravá šikmina, Rigips 4.70.14. Jeden závěs na řadu CD a podkrokevnici, "
            "na bok podkrokevnice (strana k obytnému štítu). "
            f"K tomu {q['n_fn_zaves']}× vrut FN 4,8×35 (závěs → bok podkrokevnice). "
            "Spojení je nad tabulkou Rigips pro sklon a čeká na písemný souhlas Rigips. "
            "Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "8b",
            "Vrut FN 4,8×35 (závěs → bok podkrokevnice)",
            "Vrut FN",
            "Rigips FN 4,8×35 (KB515707)",
            "4,8×35 mm",
            q["n_fn_zaves"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "guess: FN 4,8×35 je vrut z katalogu. Dva na každý závěs krokvový 150 mm. "
            "Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "8c",
            "Podkrokevnice KVH C24 100/100 (zavěšená přes OSB/3 22 desky 400 mm)",
            "KVH C24",
            "Podkrokevnice 100/100",
            "100/100 mm",
            q["false_rafter_lm"],
            "bm",
            None,
            None,
            "ověřit nabídkou",
            f"{q['n_false_rafter']} podkrokevnic, spodek na fólii, pata v rovině OSB víka, "
            f"horní konec seříznutý na spodní líc levé krokve. "
            f"Dva páry desek OSB/3 22 × 400 mm na podkrokevnici (s 350 a 2350 od zalomení): "
            f"{q['n_plates']} desek, {q['plate_osb_m2']:.1f} m², "
            f"{q['n_plate_screws']}× SPAX 5×60 (6 na každý konec desky). "
            "Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "8d",
            "Spojovací příložka OSB/3 22, cca 100×300, 2 ks na podkrokevnici",
            "OSB/3 22",
            "Spojovací příložka",
            _top_plate_size(g),
            q["n_top_plates"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Dvě desky na podkrokevnici, jedna na každý bok, přes seříznutí na levou krokev. "
            "Dlouhá osa podél podkrokevnice, 150 mm na každou stranu řezu. "
            "2× SPAX 5×60 do podkrokevnice a 2× SPAX 5×60 do levé krokve na každé desce. "
            "guess: rozměr a počet vrutů. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            9,
            "Minerální vata 160 mm",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 160 mm", URL_NATUROLL039_160),
            "160 mm",
            domo160_m2,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(160),
            _wool039_src(160),
            f"Mezi krokvemi obě šikminy ({between_m2:.2f} m², čistá plocha polí). "
            f"Pod krokvemi: jedna vrstva na okenní šikmině ({half_s:.2f} m², dutina {g.wool_left:.0f} mm) "
            f"a dvě vrstvy na šikmině u skříní ({2 * half_s:.2f} m²). "
            f"Celkem {domo160_m2:.2f} m².",
        ),
        Line(
            "9b",
            "Minerální vata 120 mm",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 120 mm", URL_NATUROLL039_160),
            "120 mm",
            half_s,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(120),
            _wool039_src(120),
            f"Třetí vrstva jen pod šikminou u skříní. Skladba 160+160+120 mm do dutiny {g.wool_right:.0f} mm.",
        ),
    ]

    kastlik = [
        Line(
            1,
            "Povrchová úprava (bok + spodní líce)",
            "Akustický finální nátěr",
            _product("StoSilent Top Finish", URL_STOSILENT_FINISH),
            "3,0 kg/m² · 18 kg",
            finish_kg_k,
            "kg",
            10,
            None,
            f"TL Finish 3,0 kg/m² · {URL_STOSILENT_FINISH_TDS}",
            f"{face_k:.2f} m² × 3,0 = {finish_kg_k:.1f} kg; "
            f"s rezervou ≈ {_ceil_pack(finish_kg_k * 1.1, STOSILENT_PAIL_KG)}× 18 kg. Cena na poptávku.",
            True,
        ),
        Line(
            2,
            "Podkladní nátěr",
            "Akustický základní nátěr",
            _product("StoSilent Top Basic", URL_STOSILENT_BASIC),
            "2,5 kg/m² · 18 kg",
            basic_kg_k,
            "kg",
            10,
            None,
            f"Checklist 2,5 kg/m² · {URL_STOSILENT_GUIDE}",
            f"{face_k:.2f} m² × 2,5 = {basic_kg_k:.1f} kg; "
            f"s rezervou ≈ {_ceil_pack(basic_kg_k * 1.1, STOSILENT_PAIL_KG)}× 18 kg. Cena na poptávku.",
            True,
        ),
        Line(
            3,
            "Akustická deska L",
            "Dřevovláknitá deska ρ 140",
            _product(f"NaturHeld 140, tl. {p.soffit_naturheld_t:.0f} mm", URL_NATURHELD_140),
            f"{p.soffit_naturheld_t:.0f} mm",
            face_k,
            "m²",
            12,
            nh_soffit_kc,
            nh_soffit_src,
            "Jen svislý líc podhledu. Spodní líc je sádrokarton. Mezera ke skříním 20 mm.",
        ),
        Line(
            4,
            "Výplň akustické dutiny",
            "Minerální vata λ 0,039",
            _product("Knauf NatuRoll Pro 039", URL_NATUROLL039_160),
            "tloušťka dle dutiny, před potrubím",
            q["soffit_wool_m3"],
            "m³",
            10,
            naturoll_m3,
            naturoll_src,
            "Výplň podhledu. Skončit před potrubím, potrubí neobalovat.",
        ),
        Line(
            5,
            "Hranol smrk 45×70 – horní práh podhledu",
            "Hranol smrk",
            "Hoblovaný smrk 45×70",
            "45 mm výška × 70 mm k líci zdi",
            q["soffit_rail_lm"],
            "bm",
            10,
            None,
            "ověřit nabídkou",
            "Pod OSB, v dutině za NaturHeld (X od 4945). "
            "guess: 2× SPAX 5×90 na každou podkrokevnici, osa vrutu X 4949 "
            "(do tenkého konce podkrokevnice, ~14 mm dřeva). "
            "guess: SPAX 5×50 jen do OSB po ~300 mm mezi podkrokevnicemi. "
            "CD 60/27 rošt byl zbytek plechového víka.",
            True,
        ),
        Line(
            6,
            "SDK RF 12,5 pod OSB záklopem",
            "Sádrokarton RF",
            _product("Rigips RF (DF) 12,5 mm", URL_RF),
            f"{p.sdk_t} mm",
            q["lid_area"],
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            f"Jedna vrstva přišroubovaná zespodu do OSB. Plocha {q['lid_area']:.2f} m². "
            "open: není to deklarovaný systém Rigips (Příručka 2022 s.35).",
        ),
        Line(
            "6b",
            "OSB 18 – záklop podhledu",
            "OSB",
            "OSB 18",
            "18 mm",
            q["osb_lid_area"],
            "m²",
            None,
            None,
            "ověřit nabídkou",
            "guess: tloušťka 18 mm, Petr ji ještě nevybral. Leží na pozednici, bez vrutů "
            "(open: kluzná vrstva). Podkrokevnice jsou seříznuté vodorovně na horní líc "
            "a přišroubované zdola. open: požární skladba, Příručka 2022 s.35.",
            True,
        ),
        Line(
            7,
            "Hranol smrk 40×60 – žebro podhledu",
            "Hranol smrk",
            "Hoblovaný smrk 40×60",
            f"40×60 @ {p.soffit_rib_spacing:.0f}",
            q["soffit_rib_lm"],
            "bm",
            10,
            None,
            "ověřit nabídkou",
            f"{q['n_soffit_rib']} žeber na plnou výšku dutiny, líc k NaturHeld. "
            "guess: rozteč 600 mm, tabulka kotvení NaturHeld chybí. "
            "NaturHeld se šroubuje do líce žebra.",
            True,
        ),
        Line(
            8,
            "Závěs CD → krokve",
            "Nonius sada",
            _product(
                f"Rigips Nonius horní 440 + {NONIUS_LOWER_CS} + 2× závlačka",
                URL_NONIUS_TOP,
            ),
            "horní 440 mm",
            q["n_soffit_nonius"],
            "ks",
            8,
            nonius_unit,
            nonius_src,
            f"1 závěs na krokev na rostovém CD. Svěšení {soffit_drop:.0f} mm.",
        ),
        Line(
            9,
            "Drop CD → svislý CD",
            "Krátký ocelový závěs",
            "Výrobek dosud nezvolen",
            f"{p.soffit_drop_w:.0f}×{p.soffit_drop_t:.0f} mm",
            q["n_drops"],
            "ks",
            10,
            PRICE["drop_ks"][0],
            PRICE["drop_ks"][1],
            "Krátký závěs mezi vodorovným a svislým CD. Přesný katalogový kus zvolí montážník SDK.",
            True,
        ),
        Line(
            10,
            "Úhelník skrytého spoje",
            "Tenkostěnný L-profil",
            "Výrobek dosud nezvolen",
            "podél spoje šikmina/víko",
            q["joint_angle_lm"],
            "bm",
            10,
            PRICE["angle_bm"][0],
            PRICE["angle_bm"][1],
            "Úhelník na skrytém spoji. Přesný profil zvolí montážník SDK.",
            True,
        ),
        Line(
            11,
            "Hranol smrk 40×60 – spodní práh podhledu",
            "Hranol smrk",
            "Hoblovaný smrk 40×60",
            "40×60, u NaturHeld a u zdi",
            q["soffit_sill_lm"],
            "bm",
            10,
            None,
            "ověřit nabídkou",
            "Dva podélné prahy, bez příček. GKB 406 mm se šroubuje zdola. "
            "guess: vrut do sádrokartonu 3,5×35 po ~200 mm. "
            "Práh u zdi je dělený sloupy.",
            True,
        ),
        Line(
            12,
            "Cleat víka na pozednici",
            "Tenkostěnný úhelník",
            "Výrobek dosud nezvolen",
            "podél líce pozednice",
            q["cleat_lm"],
            "bm",
            10,
            PRICE["angle_bm"][0],
            PRICE["angle_bm"][1],
            "Přichytí hranu víka k pozednici. Podhled na pozednici nevisí.",
            True,
        ),
    ]

    stity = [
        Line(
            "A1",
            "Lícová deska (membrána)",
            "Sádrokarton GKB / RF plná",
            _product("Rigips RB (A) / RF 12,5 — plná, NE perforovaná", URL_GKB),
            f"{p.bass_k_gkb} mm",
            q["bass_gkb_m2"],
            "m²",
            12,
            PRICE["gkb_m2"][0],
            PRICE["gkb_m2"][1],
            "Plná deska, ne děrovaná. Obvod a prostupy tmelit Knauf Trennwandkitt. Konstrukci nekotvit do šikminy ani do podhledu.",
        ),
        Line(
            "A2",
            "Stojky CW",
            "CW 50 kuchyň / CW 125 obývák",
            _product("Knauf CW, svisle @ 625, oba štíty", ""),
            f"CW {p.bass_k_cw:g} / CW {p.bass_l_cw:g}",
            q["bass_cw_lm"],
            "bm",
            10,
            None,
            "—",
            f"{q['n_bass_stud']} stojek na štít, mříž končí u kastlíku. CW 50 je o 3 mm hlubší než 47 mm vzduch, zářez do vlny. CW 125 je nejhlubší profil do 137,5 mm.",
            True,
        ),
        Line(
            "A3",
            "UW profil",
            "UW dole v 2450 a šikmé UW na štítu",
            _product("Knauf UW, páska pod profilem", ""),
            f"příruba {p.bass_uw_flange:g} mm",
            q["bass_uw_lm"],
            "bm",
            10,
            None,
            "—",
            "Šikmé UW je přišroubované do štítové zdi, ne do šikminy ani do kastlíku.",
            True,
        ),
        Line(
            "A4",
            "Vzpěry do zdi",
            "Odstřižek CW/UA",
            _product("CW/UA offcut, cca 1/3 a 2/3 výšky", ""),
            f"max {p.bass_strut_max_step:g} mm",
            q["n_bass_strut"],
            "ks",
            None,
            None,
            "—",
            f"{q['bass_strut_lm']:.2f} bm. Vzpěra jde k líci zdi, ne jen k přírubě UW.",
            True,
        ),
        Line(
            "A5",
            "Úhelník na zdi",
            "Ohnutý plech na konci vzpěry",
            _product("Úhelník 2 mm, rameno 20 mm", ""),
            "2 mm",
            q["n_bass_angle"],
            "ks",
            None,
            None,
            "—",
            "Jeden na vzpěru, která dojde ke zdi. Hlava u šikmého UW sedí na profilu.",
            True,
        ),
        Line(
            "A6",
            "Kotva do zdiva",
            "Hmoždinka do Ytongu",
            _product("Průměr 8 mm, kotevní délka 60 mm ve zdivu", ""),
            "Ø8 × 60 mm",
            q["n_bass_anchor"],
            "ks",
            None,
            None,
            "—",
            "Přes omítku do zdiva štítu. Bez ceny, dokud není zvolený výrobek.",
            True,
        ),
        Line(
            "B1",
            "MW kuchyně u zdi",
            "Minerální vata λ 0,039",
            _product("Knauf NatuRoll Pro 039", URL_NATUROLL039_160),
            f"{p.bass_k_wool:g} mm",
            face_t * p.bass_k_wool / 1000.0,
            "m³",
            10,
            naturoll_m3,
            naturoll_src,
            f"Kuchyňský štít, tloušťka {p.bass_k_wool:g} mm. Skladba vata + vzduch {p.bass_k_air:g} mm + deska {p.bass_k_gkb:g} mm.",
        ),
        Line(
            "C2",
            "MW obývák u zdi",
            "Minerální vata λ 0,039",
            _product("Knauf NatuRoll Pro 039", URL_NATUROLL039_160),
            f"{p.bass_l_wool:g} mm",
            face_t * p.bass_l_wool / 1000.0,
            "m³",
            10,
            naturoll_m3,
            naturoll_src,
            f"Štít obýváku, tloušťka {p.bass_l_wool:g} mm. Skladba deska {p.bass_l_gkb:g} mm + vzduch {p.bass_l_air:g} mm + vata.",
        ),
    ]

    # Rolled-up souhrn (unique materials)
    basic_kg = basic_kg_s + basic_kg_k
    finish_kg = finish_kg_s + finish_kg_k
    nonius_ks = q["n_soffit_nonius"]
    other_wool = q["soffit_wool_m3"] + q["bass_wool_m3"]
    gkf = face_s + q["lid_area"]
    cd = q["slope_cd_lm"] + q["soffit_cd_lm"] + q["soffit_rost_cd_lm"]

    souhrn = [
        Line(
            1,
            "StoSilent Top Finish",
            "Akustický finál",
            _product("StoSilent Top Finish", URL_STOSILENT_FINISH),
            "3,0 kg/m² · 18 kg",
            finish_kg,
            "kg",
            10,
            None,
            f"TL 3,0 kg/m² · {URL_STOSILENT_FINISH_TDS}",
            f"Bílá, přibližně RAL 9016. Šikminy a podhled {(face_s+face_k):.2f} m² → {finish_kg:.1f} kg. "
            f"Objednat {_ceil_pack(finish_kg * 1.1, STOSILENT_PAIL_KG)}× 18 kg. Cenu sdělí Sto.",
            True,
        ),
        Line(
            2,
            "StoSilent Top Basic",
            "Akustický základ",
            _product("StoSilent Top Basic", URL_STOSILENT_BASIC),
            "2,5 kg/m² · 18 kg",
            basic_kg,
            "kg",
            10,
            None,
            f"Checklist 2,5 kg/m² · {URL_STOSILENT_GUIDE}",
            f"{basic_kg:.1f} kg. Objednat {_ceil_pack(basic_kg * 1.1, STOSILENT_PAIL_KG)}× 18 kg. Cenu sdělí Sto.",
            True,
        ),
        Line(
            3,
            f"NaturHeld 140 — {p.naturheld_left:.0f} mm",
            "Dřevovláknitá deska",
            _product(f"NaturHeld 140 / {p.naturheld_left:.0f} mm", URL_NATURHELD_140),
            f"{p.naturheld_left:.0f} mm",
            face_s if nh_same else half_s,
            "m²",
            12,
            nh_left_kc,
            nh_left_src,
            f"Obě šikminy, {face_s:.2f} m². Šroubovat přes sádrokarton do CD. Spáry vyplnit StoSilent Filler.",
        ),
        Line(
            4,
            f"NaturHeld 140 — {p.soffit_naturheld_t:.0f} mm",
            "Dřevovláknitá deska",
            _product(f"NaturHeld 140 / {p.soffit_naturheld_t:.0f} mm", URL_NATURHELD_140),
            f"{p.soffit_naturheld_t:.0f} mm",
            face_k,
            "m²",
            12,
            nh_soffit_kc,
            nh_soffit_src,
            "Svislý líc podhledu. Spodní líc je sádrokarton GKB.",
        ),
        Line(
            5,
            "Parozábrana",
            "Jutafol N AL 170 Speciál",
            _product("Jutafol N AL 170 Speciál", URL_JUTAFOL),
            "role 75 m²",
            vb_m2,
            "m²",
            10,
            PRICE["jutafol_m2"][0],
            f"{PRICE['jutafol_m2'][1]} · TL {URL_JUTAFOL_TL}",
            f"Šikminy {face_s:.2f} m² a okapy {vb_eave_m2:.2f} m². "
            "Fólie leží na půdní straně CD, pod vatou. Na obou okapech ji stáhnout na omítku se smyčkou. "
            "Spoje páskou JUTAFOL SP AL, na omítku tmel JUTAFOL MASTIC.",
        ),
        Line(
            6,
            "Sádrokarton RF 12,5",
            "GKF/RF",
            _product("Rigips RF 12,5", URL_RF),
            "12,5 mm",
            gkf,
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            "Šikminy + jedna vrstva RF na záklopu.",
        ),
        Line(
            "6b",
            "Sádrokarton RF 12,5, druhá vrstva",
            "GKF/RF",
            _product("Rigips RF 12,5", URL_RF),
            "12,5 mm",
            half_s * (p.sdk_layers_right - 1),
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            "Jen šikmina ke skříním, druhá deska kvůli hluku ze silnice. Spáry prostřídat.",
        ),
        Line(
            "6c",
            "Rychlošroub TN 35, druhá vrstva GKF",
            "Šroub do sádrokartonu",
            _product("DK Mont TN 35", URL_TN35_DEK),
            "3,5×35",
            half_s * (p.sdk_layers_right - 1) * _outer_screws_per_m2(p.cd_spacing),
            "ks",
            10,
            PRICE["tn35_ks"][0],
            PRICE["tn35_ks"][1],
            f"Druhá vrstva: po ≤ {OUTER_SCREW_PITCH_MM:.0f} mm na CD á {p.cd_spacing:.0f} mm "
            f"({_outer_screws_per_m2(p.cd_spacing):.0f} ks/m²). První vrstva je TN 25, v této tabulce bez ceny.",
        ),
        Line(
            "6d",
            "Tmel spár první vrstvy GKF",
            "Sádrový tmel",
            _product("Rigips Vario 25 kg", URL_VARIO),
            "25 kg",
            half_s * (p.sdk_layers_right - 1) * 0.3,
            "kg",
            10,
            PRICE["vario_kg"][0],
            PRICE["vario_kg"][1],
            "Spáry první, zakryté vrstvy GKF vytmelit bez pásky, 0,3 kg/m². "
            "Lícové spáry sádrokartonu tmelit a bandážovat jako u jedné desky.",
        ),
        Line(
            7,
            "Sádrokarton GKB/RF 12,5 (basstrapy + podhled kastlíku)",
            "GKB plná",
            _product("Rigips RB/RF 12,5", URL_GKB),
            "12,5 mm",
            q["bass_gkb_m2"] + q["soffit_gkb_m2"],
            "m²",
            12,
            PRICE["gkb_m2"][0],
            PRICE["gkb_m2"][1],
            f"Štíty {q['bass_gkb_m2']:.2f} m² + podhled kastlíku nad skříněmi "
            f"{q['soffit_gkb_m2']:.2f} m².",
        ),
        Line(
            8,
            "Profil R-CD 60×27",
            "CD profil",
            _product("Rigips R-CD", URL_CD),
            "60×27",
            cd,
            "bm",
            10,
            PRICE["cd_bm"][0],
            PRICE["cd_bm"][1],
            "Jen šikminy. Kastlík je smrkový rám, ne CD. Štíty jsou CW/UW.",
        ),
        Line(
            9,
            "Závěs krokvový 150 mm (KB510181)",
            "Závěs krokvový",
            "Rigips KB510181",
            "150 mm",
            q["n_zaves"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Pravá šikmina, Rigips 4.70.14, bok podkrokevnice. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "9b",
            "Krokvový nástavec 230 mm (KB515237)",
            "Krokvový nástavec",
            "Rigips KB515237",
            "230 mm",
            q["n_nastavec"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Levá šikmina, Rigips 4.70.19. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "9c",
            "Stavěcí třmen 65 mm (KB510144)",
            "Stavěcí třmen",
            "Rigips KB510144",
            "65 mm",
            q["n_trmen"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "Levá šikmina, k nástavci. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "9d",
            "Vrut FN 4,8×35 (závěs → bok podkrokevnice)",
            "Vrut FN",
            "Rigips FN 4,8×35 (KB515707)",
            "4,8×35 mm",
            q["n_fn_zaves"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "guess: dva vruty na každý závěs krokvový. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "9e",
            "Podkrokevnice KVH C24 100/100 (zavěšená přes OSB/3 22 desky 400 mm)",
            "KVH C24",
            "Podkrokevnice 100/100",
            "100/100 mm",
            q["false_rafter_lm"],
            "bm",
            None,
            None,
            "ověřit nabídkou",
            f"{q['n_false_rafter']} ks, dva páry desek (s 350 a 2350): "
            f"{q['n_plates']} desek OSB/3 22 × 400 mm, {q['plate_osb_m2']:.1f} m², "
            f"{q['n_plate_screws']}× SPAX 5×60. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "9f",
            "Spojovací příložka OSB/3 22, cca 100×300, 2 ks na podkrokevnici",
            "OSB/3 22",
            "Spojovací příložka",
            _top_plate_size(g),
            q["n_top_plates"],
            "ks",
            None,
            None,
            "ověřit nabídkou",
            "guess: dvě desky na podkrokevnici, oba boky. Cena: ověřit nabídkou.",
            True,
        ),
        Line(
            "6b",
            "OSB 18 – záklop podhledu",
            "OSB",
            "OSB 18",
            "18 mm",
            q["osb_lid_area"],
            "m²",
            None,
            None,
            "ověřit nabídkou",
            "guess: 18 mm. open: kluzná vrstva na pozednici; požární souhlas EI 15.",
            True,
        ),
        Line(
            "16b",
            "Spirála Ø160",
            "VZT potrubí",
            "Výrobce VZT dosud nezvolen",
            "Ø160",
            q["duct_lm"],
            "bm",
            8,
            PRICE["duct_bm"][0],
            PRICE["duct_bm"][1],
            f"{q['n_ducts']} trubky: přívod a odtah VZT přes celý kastlík, klimatizace jen po sloupec. "
            "Už jsou osazené; podkrokevnice končí u víka.",
        ),
        Line(
            10,
            "Nonius sada",
            "H+S+2× závlačka",
            _product(
                f"Rigips Nonius horní 440 + {NONIUS_LOWER_CS} + 2× závlačka",
                URL_NONIUS_TOP,
            ),
            "440 mm",
            nonius_ks,
            "ks",
            8,
            nonius_unit,
            nonius_src,
            f"Jen podhled nad skříněmi, horní díl 440 mm, svěšení {soffit_drop:.0f} mm. "
            f"Model jich teď kreslí {nonius_ks:.0f}: tyče Nonius v podhledu jsou otevřená otázka a zůstávají, jak jsou. "
            "Šikminy už Nonius nemají.",
        ),
        Line(
            12,
            "Minerální vata 160 mm, šikminy",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 160 mm", URL_NATUROLL039_160),
            "160 mm",
            domo160_m2,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(160),
            _wool039_src(160),
            f"Mezi krokvemi obě šikminy a pod nimi: jedna vrstva u oken, dvě vrstvy u skříní. "
            f"Celkem {domo160_m2:.2f} m².",
        ),
        Line(
            "12b",
            "Minerální vata 120 mm, šikmina u skříní",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 120 mm", URL_NATUROLL039_160),
            "120 mm",
            half_s,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(120),
            _wool039_src(120),
            f"Třetí vrstva pod šikminou u skříní. Skladba 160+160+120 mm do dutiny {g.wool_right:.0f} mm.",
        ),
        Line(
            13,
            "Spoj šikminy a víka podhledu",
            "Otevřený spoj",
            "Bez úhelníku a bez UD",
            "délka spoje",
            joint_m,
            "bm",
            None,
            None,
            "—",
            "Šikmou desku a víko podhledu nespojovat úhelníkem ani UD. Spáru nechat otevřenou.",
            True,
        ),
        Line(
            14,
            "Minerální vata podhled a štíty",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039", URL_NATUROLL039_160),
            f"podhled dle dutiny · štíty {p.bass_k_wool:g} a {p.bass_l_wool:g} mm",
            other_wool,
            "m³",
            10,
            naturoll_m3,
            naturoll_src,
            f"Podhled {q['soffit_wool_m3']:.2f} m³, skončit před potrubím. "
            f"Štíty {q['bass_wool_m3']:.2f} m³. Cena je přepočet z role 160 mm.",
        ),
        Line(
            15,
            "Hranol smrk 45×70 – horní práh podhledu",
            "Hranol smrk",
            "Hoblovaný smrk 45×70",
            "45×70",
            q["soffit_rail_lm"],
            "bm",
            None,
            None,
            "ověřit nabídkou",
            "Horní práh kastlíku pod OSB. guess: SPAX 5×90 a 5×50.",
            True,
        ),
        Line(
            "15a",
            "Hranol smrk 40×60 – žebro a spodní práh podhledu",
            "Hranol smrk",
            "Hoblovaný smrk 40×60",
            "40×60",
            q["soffit_rib_lm"] + q["soffit_sill_lm"],
            "bm",
            None,
            None,
            "ověřit nabídkou",
            "Žebra a dva spodní prahy. guess: rozteč žeber 600 mm, GKB vrut 3,5×35.",
            True,
        ),
        Line(
            "15b",
            "UD 28×27 na omítce (levý okap)",
            "UD profil",
            "Rigips UD 28/27, hmoždinka do omítky",
            f"{p.ud_w:.0f}×{p.cd_t:.0f} · kotva do zdi @ 625 mm",
            eave_m,
            "bm",
            10,
            PRICE["cd_bm"][0],
            PRICE["cd_bm"][1],
            "Konec šikminy u okna. UD kotvit do omítky po 625 mm. CD v něm sedí, hranu GKF do něj šroubovat. "
            "Závěs skrz pozednici nedělat. V tabulce je cena R-CD. Cenu UD sdělí dodavatel.",
            True,
        ),
        Line(
            "15c",
            "Páska spojů parozábrany",
            "Hliníková lepicí páska",
            "JUTAFOL SP AL",
            "spoje rolí a okapy",
            vb_tape_m,
            "bm",
            10,
            None,
            "—",
            "Spoje rolí Jutafol N AL 170 a přelepení okapů. Délka v tabulce je napojení na obou okapech; "
            "spoje rolí přidat podle kladečského plánu. Cenu sdělí dodavatel Juty.",
            True,
        ),
        Line(
            "15d",
            "Tmel parozábrany na omítku",
            "Tmel na omítku",
            "JUTAFOL MASTIC",
            "oba okapy",
            vb_tape_m,
            "bm",
            10,
            None,
            "—",
            "U okna stáhnout fólii na omítku se smyčkou a přilepit. U skříní stejně, přes víko podhledu. "
            "Cenu sdělí dodavatel Juty.",
            True,
        ),
        Line(
            "15e",
            "Akryl v koutě u okna",
            "Akrylový tmel",
            "Přetíratelný akryl",
            "kout omítka / šikmina",
            eave_m,
            "bm",
            10,
            None,
            "—",
            "Kout omítky a GKF u okna uzavřít přetíratelným akrylem. Konkrétní výrobek zvolí štukatér.",
            True,
        ),
        Line(
            "15f",
            "Tmel spár NaturHeld",
            "StoSilent Filler",
            "StoSilent Filler",
            "spáry desek před omítkou",
            face_s + face_k,
            "m²",
            10,
            None,
            "—",
            "Vyplnit spáry desek NaturHeld před StoSilent Top Basic. Množství je plocha desek. "
            "Spotřebu v kg a cenu sdělí Sto.",
            True,
        ),
        Line(
            "15g",
            "Páska koutů StoSilent",
            "Dělící páska",
            "Sto-Stuckband",
            "hřeben, štíty, podhled",
            (p.room_length + 2.0 * p.room_width / g.cos + (g.y_furn1 - g.y_furn0)) / 1000.0,
            "bm",
            10,
            None,
            "—",
            "Dělící spára v koutech omítky: hřeben, štít a napojení na podhled. "
            "Postup je na listu Meta. U štítu lze místo pásky stínový profil StoSilent AP 210. "
            "Volbu a cenu potvrdí štukatér se Sto.",
            True,
        ),
        Line(
            "15h",
            "Akustický tmel obvodu",
            "Tmel na sádrokarton",
            "Knauf Trennwandkitt",
            "pod UW a prostupy",
            q["bass_uw_lm"],
            "bm",
            10,
            None,
            "—",
            "Housenka pod UW štítových předstěn a kolem prostupů. Délka je délka UW. "
            "Počet kartuší podle spotřeby na obalu. Cenu sdělí Knauf.",
            True,
        ),
        Line(
            "15i",
            "Latě pod svítidla",
            "Dřevěná lať",
            "Lať 30×50 mm",
            "30×50 mm",
            10,
            "ks",
            None,
            None,
            "—",
            "Deset latí, jedna na každé místo světel. Šroubovat napříč přes dva sousední CD, pod parozábranu. "
            "Do modelu se nekreslí.",
            True,
        ),
        Line(
            18,
            "Krátké závěsy podhledu",
            "Krátký závěs",
            "Pásek nebo katalogový závěs 20×2 mm",
            "20×2 mm",
            q["n_drops"],
            "ks",
            10,
            PRICE["drop_ks"][0],
            PRICE["drop_ks"][1],
            "Spoj vodorovného a svislého CD v podhledu. Katalogový kus zvolí montážník SDK.",
            True,
        ),
        Line(
            19,
            "Úhelníky podhledu",
            "L-profil",
            "Tenký úhelník",
            "spoj a hrana víka",
            q["joint_angle_lm"] + q["cleat_lm"],
            "bm",
            10,
            PRICE["angle_bm"][0],
            PRICE["angle_bm"][1],
            "Skrytý spoj a přichycení hrany víka k pozednici. Přesný profil zvolí montážník SDK. "
            "Podhled na pozednici nevisí.",
            True,
        ),
        Line(
            20,
            "Nástěnné úhelníky podhledu",
            "Úhelník",
            "Nástěnný úhelník",
            "vzpěra u zdi",
            q["n_wall_brackets"],
            "ks",
            10,
            PRICE["bracket_ks"][0],
            PRICE["bracket_ks"][1],
            "Vzpěra roštu do obvodové zdi. Není to závěs podhledu.",
            True,
        ),
    ]

    return {"Šikminy": sikminy, "Kastlík": kastlik, "Štíty": stity, "Souhrn materiálu": souhrn}


def _style_header(ws):
    for col, title in enumerate(COLS, 1):
        cell = ws.cell(1, col, title)
        cell.fill = HDR_FILL
        cell.font = HDR_FONT
        cell.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
        cell.border = THIN
    ws.row_dimensions[1].height = 36
    ws.freeze_panes = "A2"
    widths = [8, 26, 22, 42, 22, 12, 9, 12, 14, 14, 14, 36, 40]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w


def _section(ws, row: int, title: str) -> int:
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=len(COLS))
    for col in range(1, len(COLS) + 1):
        cell = ws.cell(row, col)
        cell.fill = SECTION_FILL
        cell.border = THIN
    cell = ws.cell(row, 1, title)
    cell.font = SECTION_FONT
    cell.alignment = WRAP
    ws.row_dimensions[row].height = 22
    return row + 1


def _write_line(ws, row: int, line: Line) -> int:
    reserve = "" if line.reserve_pct is None else f"{_fmt(line.reserve_pct)} %"
    qty_r = _fmt(line.qty_with_reserve, 2 if line.unit in {"kg", "m³", "m²"} else 1)
    price = "" if line.unit_price is None else round(line.unit_price, 2)
    total = "" if line.line_total is None else round(line.line_total, 0)
    values = [
        line.order,
        line.layer,
        line.product_type,
        line.product,
        line.dimension,
        _fmt(line.qty_net, 2 if line.unit in {"kg", "m³", "m²"} else 1),
        line.unit,
        reserve,
        qty_r,
        price,
        total,
        line.price_source,
        line.note,
    ]
    for col, val in enumerate(values, 1):
        cell = ws.cell(row, col, val if val != "" else None)
        cell.alignment = MONEY if col in (6, 8, 9, 10, 11) else WRAP
        cell.border = THIN
        if line.open_item:
            cell.fill = OPEN_FILL
        if col == 4 and isinstance(val, str) and "\n" in val:
            name, url = val.split("\n", 1)
            cell.value = name
            if url.startswith("http"):
                cell.hyperlink = url
                cell.font = Font(color="0563C1", underline="single", name="Calibri", size=11)
        if col in (10, 11) and isinstance(cell.value, (int, float)):
            cell.number_format = "#,##0.00" if col == 10 else "#,##0"
    ws.row_dimensions[row].height = 52 if line.open_item else 44
    return row + 1


def _write_totals(ws, row: int, lines: list[Line]) -> int:
    priced = [ln.line_total for ln in lines if ln.line_total is not None]
    missing = [ln.layer for ln in lines if ln.unit_price is None and ln.qty_net]
    total = sum(priced)
    row = _section(ws, row, "")
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=10)
    cell = ws.cell(row, 1, "SOUČET OCENĚNÝCH POLOŽEK (s rezervou, Kč s DPH)")
    cell.fill = TOTAL_FILL
    cell.font = Font(bold=True, name="Calibri", size=11)
    for col in range(1, len(COLS) + 1):
        ws.cell(row, col).fill = TOTAL_FILL
        ws.cell(row, col).border = THIN
    tot_cell = ws.cell(row, 11, round(total, 0))
    tot_cell.number_format = "#,##0"
    tot_cell.font = Font(bold=True, name="Calibri", size=12)
    tot_cell.fill = TOTAL_FILL
    tot_cell.alignment = MONEY
    ws.row_dimensions[row].height = 24
    row += 1
    if missing:
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=len(COLS))
        cell = ws.cell(
            row,
            1,
            "Neoceněno (chybí v součtu): " + "; ".join(missing),
        )
        cell.fill = NOTE_FILL
        cell.alignment = WRAP
        for col in range(1, len(COLS) + 1):
            ws.cell(row, col).border = THIN
            ws.cell(row, col).fill = NOTE_FILL
        ws.row_dimensions[row].height = 36
        row += 1
    return row


def write_assembly_sheet(wb, title: str, lines: list[Line], intro: str, index: int):
    ws = wb.create_sheet(title, index)
    _style_header(ws)
    row = 2
    row = _section(ws, row, intro)
    for line in lines:
        row = _write_line(ws, row, line)
    _write_totals(ws, row, lines)
    return ws


def write_meta(wb, q, index: int):
    ws = wb.create_sheet("Meta", index)
    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 100
    ws["A1"] = "Položka"
    ws["B1"] = "Hodnota"
    for col in (1, 2):
        ws.cell(1, col).fill = HDR_FILL
        ws.cell(1, col).font = HDR_FONT
    p = q["p"]
    rows = [
        ("Model", "obyvak (Obývák 1.02)"),
        ("Regenerace", "PYTHONPATH=models:src python scripts/export_obyvak_skladba.py"),
        ("StoSilent Basic", f"{STOSILENT_BASIC_KG_M2} kg/m² (StoSilent Distance checklist / TL)"),
        ("StoSilent Finish", f"{STOSILENT_FINISH_KG_M2} kg/m² (TL Top Finish + checklist)"),
        (
            "StoSilent kouty",
            "Vnitřní kouty (hřeben šikmina–šikmina, šikmina–štít, šikmina–podhled kde je omítka): "
            "dělící spára řezem pásky dle StoSilent Direct. 1) první stranu omítnout do koutu a nechat zaschnout; "
            "2) na hotový povrch nalepit Sto-Stuckband nebo malířskou pásku podél koutu s přesahem pár mm do koutu; "
            "3) druhou stranu omítnout do koutu přes přesah; 4) dokud je čerstvá, nejpozději před finální vrstvou, "
            "řezat podél koutu naplocho a pásku i s přichycenou omítkou stáhnout. Tenká přímá spára, bez akrylu na povrchu. "
            "U štítů alternativa: stínová spára StoSilent Profile AP 210. Potvrdit se štukatérem a technickou podporou Sto "
            "pro podklad NaturHeld.",
        ),
        ("StoSilent balení", f"{STOSILENT_PAIL_KG:.0f} kg / kbelík"),
        ("Ceny", "Kč s DPH, webové snapshoty — ověřit aktuální nabídkou; Sto jen na poptávku"),
        ("Rezerva desky/SDK", "12 % (prořez)"),
        ("Rezerva CD / závěsy", "8–10 %"),
        ("Rezerva nátěry / vlna", "10 %"),
        ("Plocha šikmin", f"{q['slope_face']:.2f} m²"),
        ("Plocha kastlíku L", f"{q['soffit_face']:.2f} m²"),
        ("Plocha jednoho štítu", f"{q['trap_face']:.2f} m²"),
        ("Místnost", f"{p.room_width:.0f} × {p.room_length:.0f} mm, sklon {p.roof_angle_deg:.0f}°"),
        (
            "Rozsah",
            "Jen práce na šikminách, podhledu a štítech: desky, vata, profily, závěsy, "
            "sádrokarton, omítka StoSilent, parozábrana. Krov, pozednice, krytina a táhla v tabulce nejsou.",
        ),
    ]
    for i, (a, b) in enumerate(rows, 2):
        ws.cell(i, 1, a).border = THIN
        ws.cell(i, 2, b).border = THIN
        ws.cell(i, 2).alignment = WRAP
        ws.row_dimensions[i].height = 36 if len(b) < 180 else 96
    return ws


def write_csv(lines: list[Line]) -> None:
    with OUT_CSV.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh, delimiter=";")
        w.writerow(COLS)
        for line in lines:
            reserve = "" if line.reserve_pct is None else f"{_fmt(line.reserve_pct)} %"
            prod = line.product.replace("\n", " | ")
            w.writerow(
                [
                    line.order,
                    line.layer,
                    line.product_type,
                    prod,
                    line.dimension,
                    _fmt(line.qty_net, 2),
                    line.unit,
                    reserve,
                    _fmt(line.qty_with_reserve, 2),
                    "" if line.unit_price is None else round(line.unit_price, 2),
                    "" if line.line_total is None else round(line.line_total, 0),
                    line.price_source,
                    line.note,
                ]
            )
        priced = sum(ln.line_total for ln in lines if ln.line_total is not None)
        w.writerow([])
        w.writerow(["", "SOUČET OCENĚNÝCH (s rezervou)", "", "", "", "", "", "", "", "", round(priced, 0)])


def write_html() -> None:
    OUT_HTML.write_text(
        """<!DOCTYPE html>
<html lang="cs">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Obývák — skladba materiálu</title>
  <style>
    :root { color-scheme: light; }
    body {
      margin: 0; font-family: "Avenir Next", "Segoe UI", sans-serif;
      background: linear-gradient(160deg, #e8eef5 0%, #f7f3ea 55%, #f0e6d8 100%);
      color: #1a2433; min-height: 100vh;
    }
    main { max-width: 34rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    h1 { font-size: 1.75rem; letter-spacing: -0.02em; margin: 0 0 0.35rem; }
    p { line-height: 1.45; margin: 0 0 1rem; color: #334155; }
    .actions { display: grid; gap: 0.75rem; margin: 1.5rem 0; }
    a.btn {
      display: block; text-align: center; text-decoration: none;
      padding: 0.95rem 1.1rem; border-radius: 0.65rem;
      background: #1f4e79; color: #fff; font-weight: 600;
    }
    a.btn.secondary { background: #0f766e; }
    .hint {
      font-size: 0.92rem; background: rgba(255,255,255,0.7);
      border: 1px solid #d5dde8; border-radius: 0.65rem; padding: 0.9rem 1rem;
    }
  </style>
</head>
<body>
  <main>
    <h1>Obývák — skladba</h1>
    <p>Šikminy, kastlík a štíty. Pro Numbers na iPhonu/iPadu stačí klepnout — Safari nabídne otevření v Numbers.</p>
    <div class="actions">
      <a class="btn" href="obyvak-skladba-materialu.xlsx">Stáhnout Excel (.xlsx)</a>
      <a class="btn secondary" href="obyvak-skladba-souhrn.csv">Stáhnout souhrn CSV (Numbers)</a>
    </div>
    <p class="hint">CSV je nejjednodušší cesta do Numbers. XLSX otevře Numbers přímo z prohlížeče. Soubory jsou na GitHub Pages u tohoto PR / na produkci po merge.</p>
  </main>
</body>
</html>
""",
        encoding="utf-8",
    )


def main() -> int:
    print("Counting solids from obyvak build…")
    q = collect_quantities()
    groups = build_lines(q)

    wb = Workbook()
    wb.remove(wb.active)
    write_assembly_sheet(
        wb,
        "Šikminy",
        groups["Šikminy"],
        "Skladba interiér → půda. StoSilent kg = plocha × TL (Basic 2,5 / Finish 3,0 kg/m²).",
        0,
    )
    write_assembly_sheet(
        wb,
        "Kastlík",
        groups["Kastlík"],
        "Kastlík nad skříněmi — závěs z CD, ne z nábytku. StoSilent kg z TL.",
        1,
    )
    write_assembly_sheet(
        wb,
        "Štíty",
        groups["Štíty"],
        "Basstrapy kuchyně 190 / obývák 450 pod kontinuální šikminou.",
        2,
    )
    write_assembly_sheet(
        wb,
        "Souhrn materiálu",
        groups["Souhrn materiálu"],
        "Srolované množství napříč sestavami · součty cen s rezervou (Kč s DPH).",
        3,
    )
    write_meta(wb, q, 4)

    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_XLSX)
    write_csv(groups["Souhrn materiálu"])
    write_html()

    priced = sum(ln.line_total for ln in groups["Souhrn materiálu"] if ln.line_total is not None)
    print(f"Wrote {OUT_XLSX}")
    print(f"Wrote {OUT_CSV}")
    print(f"Wrote {OUT_HTML}")
    print(
        f"Areas m²: slopes={q['slope_face']:.2f} soffit={q['soffit_face']:.2f} "
        f"trap={q['trap_face']:.2f}"
    )
    print(f"StoSilent Basic {q['slope_face']*STOSILENT_BASIC_KG_M2 + q['soffit_face']*STOSILENT_BASIC_KG_M2:.1f} kg")
    print(f"StoSilent Finish {q['slope_face']*STOSILENT_FINISH_KG_M2 + q['soffit_face']*STOSILENT_FINISH_KG_M2:.1f} kg")
    print(f"Priced subtotal (with reserve): {priced:,.0f} Kč")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
