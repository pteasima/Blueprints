#!/usr/bin/env python3
"""Export Czech material-schedule workbook for Obývák šikminy / kastlík / štíty.

Quantities from the current `models/obyvak` geometry (Rigips 4.70.14 / 4.70.19
on false rafters + timber soffit with OSB/RF lid). StoSilent masses use the
published application-guideline rates (Top Basic 2.5 kg/m², Top Finish 3.0 kg/m²).
Unit prices are retail / list snapshots (Kč s DPH) with source notes — Sto is
quote-only. Never invent a price.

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
    LABEL_EAVE_UD,
    LABEL_FALSE_RAFTER,
    LABEL_PLENUM_WOOL,
    LABEL_RAFTERS,
    LABEL_RACKING_STRAP,
    LABEL_SLOPE_CD,
    LABEL_SLOPE_NASTAVEC,
    LABEL_SLOPE_NH,
    LABEL_SLOPE_TRMEN,
    LABEL_SLOPE_ZAVES,
    LABEL_SOFFIT_DUCT,
    LABEL_SOFFIT_WOOL,
    LABEL_SUBFRAME_PLATE,
    LABEL_TOP_JOINT_PLATE,
    ObyvakLayout,
    ObyvakParams,
)

OUT_XLSX = ROOT / "docs" / "obyvak-skladba-materialu.xlsx"
OUT_CSV = ROOT / "docs" / "obyvak-skladba-souhrn.csv"
OUT_HTML = ROOT / "docs" / "skladba.html"

STOSILENT_BASIC_KG_M2 = 2.5
STOSILENT_FINISH_KG_M2 = 3.0
GKF_RF_KG_M2 = 10.5
CD_KG_PER_M = 0.54
NH_KG_M3 = 140.0
NATUROLL_039_KG_M3 = 12.4
OUTER_SCREW_PITCH_MM = 170.0
GKB_SCREW_PITCH_MM = 200.0
STOSILENT_PAIL_KG = 18.0
CD_STOCK_MM = 4000.0
VAT = 1.21
PRICE_DATE = "17 Dec 2026"
RIGIPS_LIST = "ceník Rigips srpen 2026"
RIGIPS_LIST_URL = (
    "https://api.profikalkulator.rigips.cz/documentation-access/"
    "62b2300a-5468-45cd-aa16-8ad6a4b8e644"
)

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
URL_NATURHELD_100 = (
    "https://www.prirodnistavba.cz/drevovlaknita-deska-natur-held-140-kg-m3-"
    "1880-615-mm-tl-100-mm-pero-drazka-15726.html"
)
NATURHELD_PRICE_DATE = "2 Nov 2026"
NATURHELD_M2: dict[int, tuple[float, str, str]] = {
    40: (266.0, URL_NATURHELD_40, "rovná hrana 1250×600"),
    100: (664.0, URL_NATURHELD_100, "P+D 1880×615"),
}
URL_RF = "https://www.rigips.cz/produkty/protipozarni-deska-rf-df/"
URL_RF_DEK = (
    "https://www.dek.cz/produkty/detail/3630042500-sadrokarton-po-deska-rf-12-5mm-1250-2000mm"
)
URL_JUTAFOL = "https://www.jutadachshop.cz/122-jutafol-n-al-170-special.html"
URL_JUTAFOL_TL = "https://www.ebau.cz/user/related_files/tl-jutafol-n-170-al-cz.pdf"
URL_JUTAFOL_SHOP = "https://www.izomat.cz/parozabrana-juta-jutafol-n-al-170-special.html"
URL_GKB = "https://www.rigips.cz/produkty/stavebni-deska-rb-a/"
URL_CD = "https://www.rigips.cz/produkty/r-cd-profil/"
URL_CD_DEK = "https://www.dek.cz/produkty/vypis/4167-cd-profily-na-strop/28565-rigips"
URL_UD = "https://www.rigips.cz/produkty/r-ud-profil/"
URL_UD_DEK = (
    "https://www.dek.cz/produkty/detail/3630351000-rigips-profil-ud-28-27-0-6-3m-192ks-bal/4166"
)
URL_TN25_DEK = (
    "https://www.dek.cz/produkty/detail/3631100056-rychlosroub-tn-25-profi-1000ks-bal-dkm/3369"
)
URL_TN35_DEK = (
    "https://www.dek.cz/produkty/detail/3631100059-rychlosroub-tn-35-profi-1000ks-bal-dkm"
)
URL_VARIO = "https://izosystems.cz/stavebni-chemie/1000-sadrovy-tmel-rigips-vario-25-kg.html"
URL_NATUROLL039_160 = (
    "https://www.nonstopstavebniny.cz/mineralni-vata-knauf-naturoll-pro-039-tepelna-izolace-160-mm-2/"
)
NATUROLL039_160_KC_M2 = 141.49
WOOL_WASTE_PCT = 5
URL_ZAVES = "https://www.rigips.cz/produkty/krokvovy-zaves-t/"
URL_NASTAVEC = "https://www.rigips.cz/produkty/krokvovy-nastavec/"
URL_TRMEN = "https://www.rigips.cz/produkty/staveci-trmen/"
URL_FN = "https://www.rigips.cz/produkty/sroub-do-svislych-zavesu-fn/"
URL_LB = "https://www.rigips.cz/produkty/samovrtne-srouby-421-lb/"
URL_CD_CONN = (
    "https://www.rezac.cz/stavebniny/sucha-vystavba/prislusenstvi-a-spojovaci-material/"
    "spojovaci-kus-pro-cd/"
)
URL_OSB22 = (
    "https://www.dek.cz/produkty/detail/3010488220-osb-krono-3-22x2500x625-n-4pd-32ks-p/11040"
)
URL_OSB18 = (
    "https://www.dek.cz/produkty/detail/3010301680-osb-egger-3-tl-18mm-2500x1250-n-sv-56ks/11040"
)
URL_KVH100 = "https://www.dek.cz/produkty/detail/3025121850-kvh-nsi-100x100x5m-44ks-pak"
URL_KVH4060 = "https://www.dek.cz/produkty/detail/3025120120-kvh-nsi-40x60x5m-180ks-pak"
URL_SPAX60 = (
    "https://www.gripmetalk.com/produkt/akce-vrut-zapustna-hlava-txs-w-4c-mh-5-x-60-mm-500-ks-66118"
)
URL_SPAX90 = "https://www.harv.cz/spax/"
URL_SPAX50 = (
    "https://www.gripmetalk.com/produkt/vrut-zapustna-hlava-txs-w-4c-mh-5-x-50-mm-500-ks-overeny-66124"
)
URL_GB8 = "https://www.fischer-cz.cz/cs-cz/"
URL_SMRK4570 = "https://eshop.maph.cz/rezivo/"
URL_CW50 = "https://www.dek.cz/produkty/vypis/493-profily"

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
    product: str
    dimension: str
    qty_net: float
    unit: str
    reserve_pct: float | None
    unit_price: float | None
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
    raw = (1000.0 / OUTER_SCREW_PITCH_MM) * (1000.0 / cd_spacing_mm)
    return float(math.ceil(raw - 1e-9))


def _gkb_screws_per_m2(pitch_mm: float = GKB_SCREW_PITCH_MM) -> float:
    return float(math.ceil((1000.0 / pitch_mm) * (1000.0 / pitch_mm) - 1e-9))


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
    quad = g.top_joint_plate_quad()

    def dist(a, b):
        return math.hypot(quad[a][0] - quad[b][0], quad[a][1] - quad[b][1])

    return f"{dist(0, 1):.0f} × {dist(0, 3):.0f} mm"


def _vat(list_bez_dph: float) -> float:
    return round(list_bez_dph * VAT, 2)


def collect_quantities():
    p = ObyvakParams()
    g = ObyvakLayout(p)
    shape, _meta = build(p)
    by = defaultdict(list)
    for child in shape.children:
        by[child.label].append(child)

    # Analytical room-face to the soffit line (full room length). GKF / wool /
    # vapour still use this; they end on the lid, not under the NH overhang.
    slope_face = (g.x_ridge / g.cos + (g.x_furn - g.x_ridge) / g.cos) * p.room_length / 1e6
    # NaturHeld 100 mm from solids: wall-to-wall core + soffit-bay overhang past
    # the lid joint (PR #208: straight board, no 20 mm folded leaf).
    slope_nh_m2 = _volume_m3(by[LABEL_SLOPE_NH]) / (p.naturheld_left / 1000.0)
    trap_zs = [g.z_ceil(x) for x in range(0, int(g.x_furn) + 1, 50)]
    trap_h = sum(z - p.predstena_bottom_z for z in trap_zs) / len(trap_zs)
    trap_face = trap_h * g.x_furn / 1e6
    soffit_y = g.y_furn1 - g.y_furn0
    nh_pts = g.soffit_nh_pts()
    vert = max(z for _x, z in nh_pts) - min(z for _x, z in nh_pts)
    soffit_face = vert * soffit_y / 1e6
    gkb_pts = g.soffit_gkb_pts()
    soffit_gkb = abs(gkb_pts[1][0] - gkb_pts[0][0]) * soffit_y / 1e6
    lid_area = max(g.poz_r0 - g.x_gkf_kink, 0.0) * soffit_y / 1e6
    osb_lid_area = max(g.poz_r0 + p.soffit_osb_bearing - g.x_gkf_kink, 0.0) * soffit_y / 1e6

    n_slope_cd = len(by[LABEL_SLOPE_CD])
    pieces_per_cd = max(1, int(math.ceil(p.room_length / CD_STOCK_MM - 1e-12)))
    n_cd_connectors = n_slope_cd * max(0, pieces_per_cd - 1)

    n_zaves = len(by[LABEL_SLOPE_ZAVES])
    n_nastavec = len(by[LABEL_SLOPE_NASTAVEC])
    n_trmen = len(by[LABEL_SLOPE_TRMEN])
    n_false = len(by[LABEL_FALSE_RAFTER])
    n_plates = len(by[LABEL_SUBFRAME_PLATE])
    n_top = len(by[LABEL_TOP_JOINT_PLATE])

    # Bass CW/UW: equal face lengths on both gables in the current model.
    bass_cw_lm = _length_m(by[LABEL_BASS_CW])
    bass_uw_lm = _length_m(by[LABEL_BASS_UW])

    return {
        "p": p,
        "g": g,
        "by": by,
        "slope_face": slope_face,
        "slope_nh_m2": slope_nh_m2,
        "soffit_face": soffit_face,
        "soffit_gkb_m2": soffit_gkb,
        "trap_face": trap_face,
        "lid_area": lid_area,
        "osb_lid_area": osb_lid_area,
        "slope_cd_lm": _length_m(by[LABEL_SLOPE_CD]),
        "n_slope_cd": n_slope_cd,
        "n_cd_connectors": n_cd_connectors,
        "eave_ud_lm": _length_m(by[LABEL_EAVE_UD]),
        "soffit_rail_lm": _length_m(by["soffit_rail"]),
        "soffit_rib_lm": _length_m(by["soffit_rib"]),
        "n_soffit_rib": len(by["soffit_rib"]),
        "soffit_sill_lm": _length_m(by["soffit_sill"]),
        "bass_cw_lm": bass_cw_lm,
        "bass_cw_k_lm": bass_cw_lm * 0.5,
        "bass_cw_l_lm": bass_cw_lm * 0.5,
        "bass_uw_lm": bass_uw_lm,
        "bass_uw_k_lm": bass_uw_lm * 0.5,
        "bass_uw_l_lm": bass_uw_lm * 0.5,
        "bass_strut_lm": _length_m(by[LABEL_BASS_STRUT]),
        "n_bass_strut": len(by[LABEL_BASS_STRUT]),
        "n_bass_angle": len(by[LABEL_BASS_ANGLE]),
        "n_bass_anchor": len(by[LABEL_BASS_ANCHOR]),
        "strap_lm": _length_m(by[LABEL_RACKING_STRAP]),
        "duct_lm": _length_m(by[LABEL_SOFFIT_DUCT]),
        "n_zaves": n_zaves,
        "n_nastavec": n_nastavec,
        "n_trmen": n_trmen,
        "n_fn": 2 * n_zaves + 2 * n_nastavec,
        "n_lb_nastavec": 2 * n_nastavec,
        "n_lb_cd": 2 * n_zaves + 2 * n_trmen,
        "n_false_rafter": n_false,
        "false_rafter_lm": n_false * g.false_rafter_length() / 1000.0,
        "n_plates": n_plates,
        "n_plate_screws": 12 * n_plates,
        "n_splice_screws": 4 * n_top,
        "plate_osb_m2": (
            n_plates
            * p.subframe_plate_w
            * (g.t_right + p.rafter_t - 10.0 - g.t_foil_outer_right)
            / 1.0e6
        ),
        "n_top_plates": n_top,
        "n_spax_rail_rafter": 2 * n_false,
        "n_spax_rail_osb": int(math.ceil(_length_m(by["soffit_rail"]) / 0.3 - 1e-12)),
        "n_spax_lid_foot": 2 * n_false,
        "n_rafters": len(by[LABEL_RAFTERS]),
        "n_ducts": len(by[LABEL_SOFFIT_DUCT]),
        "plenum_wool_m3": _volume_m3(by[LABEL_PLENUM_WOOL]),
        "bay_wool_m3": _bay_wool_m3(p, g),
        "soffit_wool_m3": _volume_m3(by[LABEL_SOFFIT_WOOL]),
        "bass_wool_m3": _volume_m3(by[LABEL_BASS_WOOL]),
        "bass_gkb_m2": _volume_m3(by[LABEL_BASS_GKB]) / (p.bass_k_gkb / 1000.0),
        "n_bass_stud": len(by[LABEL_BASS_CW]) // 2,
    }


def _naturheld_price(thickness_mm: float) -> tuple[float, str]:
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


# Retail / list snapshots (Kč s DPH).
PRICE = {
    "rf_m2": (115.88, f"DEK · {URL_RF_DEK}"),
    "jutafol_m2": (35.73, f"IZOMAT JUTAFOL N AL 170 Speciál · {URL_JUTAFOL_SHOP}"),
    "gkb_m2": (96.0, "NonstopStavebniny / DEK RB~GKB orientačně"),
    "tn25_ks": (0.17, f"DEK DK Mont TN 25, 166,08 Kč / 1000 ks s DPH, {PRICE_DATE} · {URL_TN25_DEK}"),
    "tn35_ks": (0.22, f"DEK DK Mont TN 35, 220,78 Kč / 1000 ks s DPH · {URL_TN35_DEK}"),
    "vario_kg": (39.32, f"izosystems.cz Rigips Vario, 983 Kč / 25 kg s DPH · {URL_VARIO}"),
    "cd_bm": (29.21, f"DEK R-CD · {URL_CD_DEK}"),
    "ud_bm": (22.25, f"DEK Rigips R-UD 28/27, {PRICE_DATE} · {URL_UD_DEK}"),
    "zaves_ks": (
        _vat(5.35),
        f"{RIGIPS_LIST}, 5,35 Kč bez DPH → {_vat(5.35)} Kč s DPH, {PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "nastavec_ks": (
        _vat(49.99),
        f"{RIGIPS_LIST}, 49,99 Kč bez DPH → {_vat(49.99)} Kč s DPH, {PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "trmen_ks": (
        _vat(6.22),
        f"{RIGIPS_LIST}, 6,22 Kč bez DPH → {_vat(6.22)} Kč s DPH, {PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "fn_ks": (
        _vat(395.29 / 500.0),
        f"{RIGIPS_LIST}, 395,29 Kč/500 ks bez DPH → {_vat(395.29 / 500.0)} Kč/ks s DPH, "
        f"{PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "lb42_ks": (
        _vat(432.80 / 1000.0),
        f"{RIGIPS_LIST}, 432,80 Kč/1000 ks bez DPH → {_vat(432.80 / 1000.0)} Kč/ks s DPH, "
        f"{PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "lb35_ks": (
        _vat(248.26 / 1000.0),
        f"{RIGIPS_LIST}, 248,26 Kč/1000 ks bez DPH → {_vat(248.26 / 1000.0)} Kč/ks s DPH, "
        f"{PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "cd_conn_ks": (
        _vat(5.90),
        f"{RIGIPS_LIST}, 5,90 Kč bez DPH → {_vat(5.90)} Kč s DPH, {PRICE_DATE} · {RIGIPS_LIST_URL}",
    ),
    "osb22_m2": (433.91, f"DEK Kronospan OSB/3 22 P+D, {PRICE_DATE} · {URL_OSB22}"),
    "osb18_m2": (337.54, f"DEK EGGER OSB 3 18, {PRICE_DATE} · {URL_OSB18}"),
    "kvh100_bm": (212.53, f"DEK KVH NSi 100×100×5 m, 1 062,66 Kč/ks, {PRICE_DATE} · {URL_KVH100}"),
    "timber4060_bm": (53.49, f"DEK KVH NSi 40×60×5 m, 267,47 Kč/ks, {PRICE_DATE} · {URL_KVH4060}"),
    "timber4570_bm": (66.55, f"maph.cz smrk 45×70 C24, {PRICE_DATE} · {URL_SMRK4570}"),
    "spax60_ks": (0.82, f"gripmetalk SPAX 5×60 Wirox, 408 Kč/500 ks, {PRICE_DATE} · {URL_SPAX60}"),
    "spax90_ks": (3.93, f"harv.cz SPAX 5×90 Wirox, 786 Kč/200 ks, {PRICE_DATE} · {URL_SPAX90}"),
    "spax50_ks": (0.62, f"gripmetalk SPAX 5×50 Wirox, 308 Kč/500 ks, {PRICE_DATE} · {URL_SPAX50}"),
    "gb8_ks": (22.51, f"Fischer ceník 02/2026 GB 8, 22,51 Kč s DPH · {URL_GB8}"),
    "cw50_bm": (42.23, f"DEK CW 50×50, {PRICE_DATE} · {URL_CW50}"),
    "uw50_bm": (33.70, f"DEK UW 50×40, {PRICE_DATE} · {URL_CW50}"),
}


def _wool039_kc_m2(mm: float) -> float:
    return round(NATUROLL039_160_KC_M2 * (mm / 160.0), 2)


def _wool039_src(mm: float) -> str:
    return (
        f"NonstopStavebniny Knauf NatuRoll Pro 039, 160 mm, "
        f"{NATUROLL039_160_KC_M2:.2f} Kč/m² s DPH, "
        f"přepočet {mm:.0f}/160 → {_wool039_kc_m2(mm):.2f} Kč/m² · {URL_NATUROLL039_160}"
    )


def build_lines(q) -> dict[str, list[Line]]:
    p = q["p"]
    g = q["g"]
    face_s = q["slope_face"]
    # NaturHeld + StoSilent on slopes: measured solids (core + soffit-bay overhang).
    face_nh = q["slope_nh_m2"]
    face_k = q["soffit_face"]
    face_t = q["trap_face"]
    bay_clear = p.rafter_spacing - p.rafter_w
    roof_slope_m2 = (p.room_width / g.cos) * p.room_length / 1e6
    between_m2 = roof_slope_m2 * (bay_clear / p.rafter_spacing)
    half_s = face_s * 0.5
    joint_m = (g.y_furn1 - g.y_furn0) / 1000.0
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
    basic_kg_s = face_nh * STOSILENT_BASIC_KG_M2
    finish_kg_s = face_nh * STOSILENT_FINISH_KG_M2
    basic_kg_k = face_k * STOSILENT_BASIC_KG_M2
    finish_kg_k = face_k * STOSILENT_FINISH_KG_M2
    nh_left_kc, nh_left_src = _naturheld_price(p.naturheld_left)
    nh_soffit_kc, nh_soffit_src = _naturheld_price(p.soffit_naturheld_t)
    nh_same = abs(p.naturheld_left - p.naturheld_right) < 0.5
    naturoll_m3 = NATUROLL039_160_KC_M2 / 0.160
    naturoll_src = (
        f"NonstopStavebniny Knauf NatuRoll Pro 039, 160 mm, "
        f"{NATUROLL039_160_KC_M2:.2f} Kč/m² s DPH, přepočet / 0,16 m · {URL_NATUROLL039_160}"
    )
    domo160_m2 = between_m2 + half_s + 2 * half_s
    screws_m2 = _outer_screws_per_m2(p.cd_spacing)
    tn25_slope = face_s * screws_m2
    tn35_right2 = half_s * (p.sdk_layers_right - 1) * screws_m2
    tn35_lid = q["lid_area"] * _gkb_screws_per_m2()
    tn35_gkb = q["soffit_gkb_m2"] * _gkb_screws_per_m2()
    guess = "návrh, ověřit"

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
            f"TL Finish ≈3,0 kg/m² · {URL_STOSILENT_FINISH_TDS}",
            f"Bílá, přibližně RAL 9016. Plocha {face_nh:.2f} m². Cenu sdělí Sto.",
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
            f"Checklist 2,5 kg/m² · {URL_STOSILENT_GUIDE}",
            f"Plocha {face_nh:.2f} m². Cenu sdělí Sto.",
            True,
        ),
        Line(
            3,
            "Akustická deska šikmin",
            "Dřevovláknitá deska ρ 140",
            _product(f"NaturHeld 140, {p.naturheld_left:.0f} mm", URL_NATURHELD_140),
            f"{p.naturheld_left:.0f} mm",
            face_nh if nh_same else face_nh * 0.5,
            "m²",
            12,
            nh_left_kc,
            nh_left_src,
            f"Obě šikminy včetně přesahu pravé desky nad kastlíkem, {face_nh:.2f} m² "
            f"(měřeno z modelu). Šroubovat přes GKF do R-CD po {p.cd_spacing:.0f} mm. "
            "Spáry vyplnit StoSilent Filler. Bez ohnutého listu 20 mm.",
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
            f"Na půdní straně CD, pod vatou. Šikminy {face_s:.2f} m², okapy {vb_eave_m2:.2f} m². "
            "Spoje páskou JUTAFOL SP AL, na omítku tmel JUTAFOL MASTIC.",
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
            "Jen šikmina ke skříním (hluk ze silnice). Spáry prostřídat.",
        ),
        Line(
            6,
            "Profil R-CD 60/27, rozteč 500 mm",
            "Profil R-CD 60/27",
            _product("Rigips R-CD profil 27/60/27", URL_CD),
            f"60/27 mm, rozteč {p.cd_spacing:.0f} mm, tyče {CD_STOCK_MM/1000:.0f} m",
            q["slope_cd_lm"],
            "bm",
            10,
            PRICE["cd_bm"][0],
            PRICE["cd_bm"][1],
            f"{q['n_slope_cd']} profilů × {p.room_length/1000:.2f} m. Jen šikminy.",
        ),
        Line(
            "6b",
            "Spojovací kus pro CD (KB510159)",
            "Spojovací kus CD",
            _product("Rigips spojovací kus pro CD KB510159", URL_CD_CONN),
            "pro podélné napojení",
            q["n_cd_connectors"],
            "ks",
            10,
            PRICE["cd_conn_ks"][0],
            PRICE["cd_conn_ks"][1],
            f"guess: tyče R-CD {CD_STOCK_MM/1000:.0f} m; "
            f"{max(0, int(math.ceil(p.room_length/CD_STOCK_MM))-1)} spoje na profil × "
            f"{q['n_slope_cd']} profilů. {guess}.",
            True,
        ),
        Line(
            7,
            "Krokvový nástavec 230 mm (KB515237)",
            "Krokvový nástavec",
            _product("Rigips krokvový nástavec KB515237", URL_NASTAVEC),
            "230 mm",
            q["n_nastavec"],
            "ks",
            8,
            PRICE["nastavec_ks"][0],
            PRICE["nastavec_ks"][1],
            "Levá šikmina, Rigips 4.70.19. Bok krokve, strana k obytnému štítu. "
            f"Ke každému 2× FN 4,8×35 a jeden stavěcí třmen 65 mm ({q['n_trmen']} ks).",
        ),
        Line(
            "7b",
            "Stavěcí třmen 65 mm (KB510144)",
            "Stavěcí třmen",
            _product("Rigips stavěcí třmen KB510144", URL_TRMEN),
            "65 mm",
            q["n_trmen"],
            "ks",
            8,
            PRICE["trmen_ks"][0],
            PRICE["trmen_ks"][1],
            "Levá šikmina, k nástavci. Na šikmině jen 35 nebo 65 mm; zde 65 mm.",
        ),
        Line(
            "7c",
            "Šroub 421 LB 4,2×13 (nástavec ↔ třmen)",
            "Samovrtný šroub LB",
            _product("Rigips 421 LB 4,2×13 KB512571", URL_LB),
            "4,2×13 mm",
            q["n_lb_nastavec"],
            "ks",
            10,
            PRICE["lb42_ks"][0],
            PRICE["lb42_ks"][1],
            f"Výrobce: nástavec a třmen spojit 421 LB 4,2×13. "
            f"guess: 2 ks na spoj × {q['n_nastavec']} spoje. {guess}.",
            True,
        ),
        Line(
            8,
            "Závěs krokvový 150 mm (KB510181)",
            "Závěs krokvový T",
            _product("Rigips krokvový závěs T KB510181", URL_ZAVES),
            "150 mm, plech 1 mm",
            q["n_zaves"],
            "ks",
            8,
            PRICE["zaves_ks"][0],
            PRICE["zaves_ks"][1],
            "Pravá šikmina, Rigips 4.70.14. Bok podkrokevnice (strana k obytnému štítu). "
            "Spojení je nad tabulkou Rigips pro sklon a čeká na písemný souhlas Rigips.",
        ),
        Line(
            "8b",
            "Vrut FN 4,8×35 (závěs / nástavec → dřevo)",
            "Vrut FN",
            _product("Rigips FN 4,8×35 KB515707", URL_FN),
            "4,8×35 mm",
            q["n_fn"],
            "ks",
            10,
            PRICE["fn_ks"][0],
            PRICE["fn_ks"][1],
            f"2 ks na závěs krokvový + 2 ks na nástavec "
            f"({2*q['n_zaves']} + {2*q['n_nastavec']}). "
            f"guess: FN 4,8×35 je vrut z katalogu Rigips. {guess}.",
            True,
        ),
        Line(
            "8c",
            "Šroub 421 LB 3,5×9,5 (CD ↔ závěs / třmen)",
            "Samovrtný šroub LB",
            _product("Rigips 421 LB 3,5×9,5 KB512569", URL_LB),
            "3,5×9,5 mm",
            q["n_lb_cd"],
            "ks",
            10,
            PRICE["lb35_ks"][0],
            PRICE["lb35_ks"][1],
            f"guess: 2 ks na každý závěs a třmen (CD k závěsu). {guess}.",
            True,
        ),
        Line(
            "8d",
            "Podkrokevnice KVH C24 100/100",
            "KVH C24 NSi",
            _product("KVH C24 NSi 100×100 (DEKWOOD)", URL_KVH100),
            "100×100 mm",
            q["false_rafter_lm"],
            "bm",
            8,
            PRICE["kvh100_bm"][0],
            PRICE["kvh100_bm"][1],
            f"{q['n_false_rafter']} podkrokevnic, spodek na fólii, pata vodorovně v líci OSB víka, "
            "horní konec seříznutý na spodní líc levé krokve.",
        ),
        Line(
            "8e",
            "Desky OSB/3 22 na podkrokevnici (400 mm)",
            "OSB/3 22",
            _product("Kronospan OSB/3 22 P+D", URL_OSB22),
            f"22 mm × {p.subframe_plate_w:.0f} mm šířka",
            q["plate_osb_m2"],
            "m²",
            10,
            PRICE["osb22_m2"][0],
            PRICE["osb22_m2"][1],
            f"{q['n_plates']} desek ve dvou párech (s 350 a 2350). "
            f"{q['n_plate_screws']}× SPAX 5×60 (6 na každý konec desky).",
        ),
        Line(
            "8f",
            "SPAX 5×60 (desky OSB ↔ krokev / podkrokevnice)",
            "Konstrukční vrut",
            _product("SPAX 5×60 Wirox T-STAR TX20", URL_SPAX60),
            "5×60 mm",
            q["n_plate_screws"],
            "ks",
            10,
            PRICE["spax60_ks"][0],
            PRICE["spax60_ks"][1],
            "6 vrutů na každý konec desky OSB/3 22. Wirox (korozní ochrana).",
        ),
        Line(
            "8g",
            "Spojovací příložka OSB/3 22 na seříznutí",
            "OSB/3 22",
            _product("Kronospan OSB/3 22 (přířez)", URL_OSB22),
            _top_plate_size(g),
            q["n_top_plates"],
            "ks",
            10,
            None,
            "cenu sdělí dodavatel (přířez z desky OSB/3 22)",
            f"Dvě desky na podkrokevnici, oba boky, přes seříznutí na levou krokev. "
            f"{q['n_splice_screws']}× SPAX 5×60 (2+2 na desku). guess: rozměr. {guess}.",
            True,
        ),
        Line(
            "8h",
            "SPAX 5×60 (spojovací příložky)",
            "Konstrukční vrut",
            _product("SPAX 5×60 Wirox T-STAR TX20", URL_SPAX60),
            "5×60 mm",
            q["n_splice_screws"],
            "ks",
            10,
            PRICE["spax60_ks"][0],
            PRICE["spax60_ks"][1],
            "2× do podkrokevnice a 2× do levé krokve na každé příložce.",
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
            f"Mezi krokvemi ({between_m2:.2f} m²). Pod krokvemi: 1× u oken ({half_s:.2f} m²), "
            f"2× u skříní ({2*half_s:.2f} m²).",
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
            f"Třetí vrstva jen pod šikminou u skříní. Skladba 160+160+120 mm do dutiny "
            f"{g.wool_right:.0f} mm.",
        ),
        Line(
            10,
            "UD 28×27 na omítce (levý okap)",
            "UD profil",
            _product("Rigips R-UD 28/27", URL_UD),
            f"{p.ud_w:.0f}×{p.cd_t:.0f} · kotva @ 625 mm",
            q["eave_ud_lm"] or eave_m,
            "bm",
            10,
            PRICE["ud_bm"][0],
            PRICE["ud_bm"][1],
            "Konec šikminy u okna. CD v něm sedí. Závěs skrz pozednici nedělat.",
        ),
    ]

    kastlik = [
        Line(
            1,
            "Povrchová úprava (bok)",
            "Akustický finální nátěr",
            _product("StoSilent Top Finish", URL_STOSILENT_FINISH),
            "3,0 kg/m² · 18 kg",
            finish_kg_k,
            "kg",
            10,
            None,
            f"TL Finish 3,0 kg/m² · {URL_STOSILENT_FINISH_TDS}",
            f"{face_k:.2f} m². Cenu sdělí Sto.",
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
            f"{face_k:.2f} m². Cenu sdělí Sto.",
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
            "Jen svislý líc podhledu. Spodní líc je sádrokarton GKB.",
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
            "Výplň podhledu. Skončit před potrubím.",
        ),
        Line(
            5,
            "Hranol smrk 45×70 – horní práh podhledu",
            "Hoblovaný smrk / C24",
            _product("Smrk 45×70 C24 hoblovaný", URL_SMRK4570),
            "45×70 mm",
            q["soffit_rail_lm"],
            "bm",
            10,
            PRICE["timber4570_bm"][0],
            PRICE["timber4570_bm"][1],
            f"Pod OSB, v dutině za NaturHeld. "
            f"guess: 2× SPAX 5×90 na každou podkrokevnici ({q['n_spax_rail_rafter']} ks) "
            f"a SPAX 5×50 do OSB po ~300 mm ({q['n_spax_rail_osb']} ks). {guess}.",
            True,
        ),
        Line(
            "5b",
            "SPAX 5×90 (práh → podkrokevnice přes RF+OSB)",
            "Konstrukční vrut",
            _product("SPAX 5×90 Wirox T-STAR TX20", URL_SPAX90),
            "5×90 mm",
            q["n_spax_rail_rafter"],
            "ks",
            10,
            PRICE["spax90_ks"][0],
            PRICE["spax90_ks"][1],
            f"guess: 2 ks na podkrokevnici skrz práh, RF a OSB. {guess}.",
            True,
        ),
        Line(
            "5c",
            "SPAX 5×50 (práh → OSB mezi podkrokevnicemi)",
            "Konstrukční vrut",
            _product("SPAX 5×50 Wirox T-STAR TX20", URL_SPAX50),
            "5×50 mm",
            q["n_spax_rail_osb"],
            "ks",
            10,
            PRICE["spax50_ks"][0],
            PRICE["spax50_ks"][1],
            f"guess: po ~300 mm jen do OSB. {guess}.",
            True,
        ),
        Line(
            6,
            "OSB 18 – záklop podhledu",
            "OSB 3",
            _product("EGGER OSB 3 18 mm", URL_OSB18),
            "18 mm",
            q["osb_lid_area"],
            "m²",
            10,
            PRICE["osb18_m2"][0],
            PRICE["osb18_m2"][1],
            f"guess: tloušťka 18 mm. Leží na pozednici (open: kluzná vrstva). "
            f"Podkrokevnice přišroubované zdola ({q['n_spax_lid_foot']}× SPAX 5×50). "
            f"open: požární skladba. {guess}.",
            True,
        ),
        Line(
            "6b",
            "SDK RF 12,5 pod OSB záklopem",
            "Sádrokarton RF",
            _product("Rigips RF (DF) 12,5 mm", URL_RF),
            f"{p.sdk_t} mm",
            q["lid_area"],
            "m²",
            12,
            PRICE["rf_m2"][0],
            PRICE["rf_m2"][1],
            "Jedna vrstva zespodu do OSB. open: není deklarovaný systém Rigips (Příručka 2022 s.35).",
        ),
        Line(
            "6c",
            "SPAX 5×50 (OSB víko → řez podkrokevnice)",
            "Konstrukční vrut",
            _product("SPAX 5×50 Wirox T-STAR TX20", URL_SPAX50),
            "5×50 mm",
            q["n_spax_lid_foot"],
            "ks",
            10,
            PRICE["spax50_ks"][0],
            PRICE["spax50_ks"][1],
            f"guess: 2 ks na podkrokevnici zdola do vodorovného řezu. {guess}.",
            True,
        ),
        Line(
            7,
            "Hranol smrk 40×60 – žebro podhledu",
            "KVH / hoblovaný smrk",
            _product("KVH NSi 40×60", URL_KVH4060),
            f"40×60 @ {p.soffit_rib_spacing:.0f}",
            q["soffit_rib_lm"],
            "bm",
            10,
            PRICE["timber4060_bm"][0],
            PRICE["timber4060_bm"][1],
            f"{q['n_soffit_rib']} žeber. guess: rozteč 600 mm. {guess}.",
            True,
        ),
        Line(
            8,
            "Hranol smrk 40×60 – spodní práh podhledu",
            "KVH / hoblovaný smrk",
            _product("KVH NSi 40×60", URL_KVH4060),
            "40×60, u NaturHeld a u zdi",
            q["soffit_sill_lm"],
            "bm",
            10,
            PRICE["timber4060_bm"][0],
            PRICE["timber4060_bm"][1],
            "Dva podélné prahy. GKB se šroubuje zdola.",
        ),
        Line(
            9,
            "GKB 12,5 spodní líc kastlíku",
            "Sádrokarton GKB",
            _product("Rigips RB (A) 12,5 mm", URL_GKB),
            "12,5 mm",
            q["soffit_gkb_m2"],
            "m²",
            12,
            PRICE["gkb_m2"][0],
            PRICE["gkb_m2"][1],
            f"Spodní líc nad skříněmi. guess: TN 35 po ~{GKB_SCREW_PITCH_MM:.0f} mm. {guess}.",
            True,
        ),
        Line(
            10,
            "Spirála Ø160",
            "VZT potrubí",
            "Pozinkovaná spirála Ø160 (výrobce VZT)",
            "Ø160",
            q["duct_lm"],
            "bm",
            8,
            None,
            "cenu sdělí dodavatel",
            f"{q['n_ducts']} trubky už jsou osazené; podhled je jen obklopuje.",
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
            "Plná deska. Obvod tmelit Knauf Trennwandkitt. Nekotvit do šikminy ani podhledu.",
        ),
        Line(
            "A2",
            "Stojky CW 50 (kuchyňský štít)",
            "CW 50",
            _product("Knauf / Rigips CW 50", URL_CW50),
            f"CW {p.bass_k_cw:g}",
            q["bass_cw_k_lm"],
            "bm",
            10,
            PRICE["cw50_bm"][0],
            PRICE["cw50_bm"][1],
            "Kuchyňský štít, svisle @ 625 mm.",
        ),
        Line(
            "A2b",
            "Stojky CW 125 (obývací štít)",
            "CW 125",
            _product("Knauf / Rigips CW 125", ""),
            f"CW {p.bass_l_cw:g}",
            q["bass_cw_l_lm"],
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Obývací štít, nejhlubší standardní profil do 137,5 mm vzduchu.",
            True,
        ),
        Line(
            "A3",
            "UW 50 (kuchyňský štít)",
            "UW 50",
            _product("Knauf / Rigips UW 50", URL_CW50),
            f"příruba {p.bass_uw_flange:g} mm",
            q["bass_uw_k_lm"],
            "bm",
            10,
            PRICE["uw50_bm"][0],
            PRICE["uw50_bm"][1],
            "Dole v 2450 a šikmé UW na štítu.",
        ),
        Line(
            "A3b",
            "UW 125 (obývací štít)",
            "UW 125",
            _product("Knauf / Rigips UW 125", ""),
            f"příruba {p.bass_uw_flange:g} mm",
            q["bass_uw_l_lm"],
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Dole v 2450 a šikmé UW na štítu. Šikmé UW do zdi, ne do šikminy.",
            True,
        ),
        Line(
            "A4",
            "Vzpěry do zdi",
            "Odstřižek CW/UA",
            _product("CW/UA offcut", ""),
            f"max {p.bass_strut_max_step:g} mm",
            q["n_bass_strut"],
            "ks",
            None,
            None,
            "cenu sdělí dodavatel",
            f"{q['bass_strut_lm']:.2f} bm. Vzpěra k líci zdi.",
            True,
        ),
        Line(
            "A5",
            "Úhelník na zdi",
            "Ohnutý plech",
            _product("Úhelník 2 mm, rameno 20 mm", ""),
            "2 mm",
            q["n_bass_angle"],
            "ks",
            None,
            None,
            "cenu sdělí dodavatel",
            "Jeden na vzpěru u zdi.",
            True,
        ),
        Line(
            "A6",
            "Kotva do pórobetonu",
            "Hmoždinka do Ytongu",
            _product("Fischer GB 8 (Ø8, pórobeton)", URL_GB8),
            "GB 8 · Ø8 × 50 mm",
            q["n_bass_anchor"],
            "ks",
            10,
            PRICE["gb8_ks"][0],
            PRICE["gb8_ks"][1],
            f"guess: GB 8 místo obecného Ø8×60 mm — speciál pro pórobeton. "
            f"S fischer bezpečnostním šroubem. {guess}.",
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
            f"Kuchyňský štít, tl. {p.bass_k_wool:g} mm.",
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
            f"Štít obýváku, tl. {p.bass_l_wool:g} mm.",
        ),
    ]

    basic_kg = basic_kg_s + basic_kg_k
    finish_kg = finish_kg_s + finish_kg_k
    other_wool = q["soffit_wool_m3"] + q["bass_wool_m3"]
    gkf = face_s + q["lid_area"]
    cd = q["slope_cd_lm"]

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
            f"Šikminy a podhled {(face_nh+face_k):.2f} m² → {finish_kg:.1f} kg. "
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
            f"{basic_kg:.1f} kg. Objednat {_ceil_pack(basic_kg * 1.1, STOSILENT_PAIL_KG)}× 18 kg. "
            "Cenu sdělí Sto.",
            True,
        ),
        Line(
            3,
            f"NaturHeld 140 — {p.naturheld_left:.0f} mm",
            "Dřevovláknitá deska",
            _product(f"NaturHeld 140 / {p.naturheld_left:.0f} mm", URL_NATURHELD_140),
            f"{p.naturheld_left:.0f} mm",
            face_nh if nh_same else face_nh * 0.5,
            "m²",
            12,
            nh_left_kc,
            nh_left_src,
            f"Obě šikminy včetně přesahu, {face_nh:.2f} m² (z modelu). Bez listu 20 mm.",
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
            "Svislý líc podhledu.",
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
            f"Šikminy {face_s:.2f} m² a okapy {vb_eave_m2:.2f} m².",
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
            "Jen šikmina ke skříním.",
        ),
        Line(
            "6c",
            "Rychlošroub TN 25, první vrstva GKF",
            "Šroub do sádrokartonu",
            _product("DK Mont TN 25", URL_TN25_DEK),
            "3,5×25",
            tn25_slope,
            "ks",
            10,
            PRICE["tn25_ks"][0],
            PRICE["tn25_ks"][1],
            f"První vrstva šikmin: po ≤ {OUTER_SCREW_PITCH_MM:.0f} mm na CD á {p.cd_spacing:.0f} mm "
            f"({screws_m2:.0f} ks/m²).",
        ),
        Line(
            "6d",
            "Rychlošroub TN 35, druhá vrstva GKF + víko + GKB",
            "Šroub do sádrokartonu",
            _product("DK Mont TN 35", URL_TN35_DEK),
            "3,5×35",
            tn35_right2 + tn35_lid + tn35_gkb,
            "ks",
            10,
            PRICE["tn35_ks"][0],
            PRICE["tn35_ks"][1],
            f"2. vrstva šikminy {tn35_right2:.0f} + RF víko {tn35_lid:.0f} + GKB kastlíku "
            f"{tn35_gkb:.0f}. guess: víko a GKB po ~{GKB_SCREW_PITCH_MM:.0f} mm. {guess}.",
            True,
        ),
        Line(
            "6e",
            "Tmel spár první vrstvy GKF",
            "Sádrový tmel",
            _product("Rigips Vario 25 kg", URL_VARIO),
            "25 kg",
            half_s * (p.sdk_layers_right - 1) * 0.3,
            "kg",
            10,
            PRICE["vario_kg"][0],
            PRICE["vario_kg"][1],
            "Spáry první vrstvy GKF bez pásky, 0,3 kg/m².",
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
            f"Štíty {q['bass_gkb_m2']:.2f} m² + podhled kastlíku {q['soffit_gkb_m2']:.2f} m².",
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
            "Jen šikminy. Kastlík je smrkový rám.",
        ),
        Line(
            "8b",
            "Spojovací kus pro CD (KB510159)",
            "Spojovací kus CD",
            _product("Rigips KB510159", URL_CD_CONN),
            "napojení tyčí",
            q["n_cd_connectors"],
            "ks",
            10,
            PRICE["cd_conn_ks"][0],
            PRICE["cd_conn_ks"][1],
            f"guess: tyče {CD_STOCK_MM/1000:.0f} m. {guess}.",
            True,
        ),
        Line(
            9,
            "Závěs krokvový 150 mm (KB510181)",
            "Závěs krokvový T",
            _product("Rigips KB510181", URL_ZAVES),
            "150 mm",
            q["n_zaves"],
            "ks",
            8,
            PRICE["zaves_ks"][0],
            PRICE["zaves_ks"][1],
            "Pravá šikmina, Rigips 4.70.14.",
        ),
        Line(
            "9b",
            "Krokvový nástavec 230 mm (KB515237)",
            "Krokvový nástavec",
            _product("Rigips KB515237", URL_NASTAVEC),
            "230 mm",
            q["n_nastavec"],
            "ks",
            8,
            PRICE["nastavec_ks"][0],
            PRICE["nastavec_ks"][1],
            "Levá šikmina, Rigips 4.70.19.",
        ),
        Line(
            "9c",
            "Stavěcí třmen 65 mm (KB510144)",
            "Stavěcí třmen",
            _product("Rigips KB510144", URL_TRMEN),
            "65 mm",
            q["n_trmen"],
            "ks",
            8,
            PRICE["trmen_ks"][0],
            PRICE["trmen_ks"][1],
            "Levá šikmina, k nástavci.",
        ),
        Line(
            "9d",
            "Vrut FN 4,8×35 (KB515707)",
            "Vrut FN",
            _product("Rigips FN 4,8×35 KB515707", URL_FN),
            "4,8×35 mm",
            q["n_fn"],
            "ks",
            10,
            PRICE["fn_ks"][0],
            PRICE["fn_ks"][1],
            f"2 na závěs + 2 na nástavec. {guess}.",
            True,
        ),
        Line(
            "9e",
            "Šroub 421 LB 4,2×13 (nástavec ↔ třmen)",
            "Samovrtný šroub LB",
            _product("Rigips 421 LB 4,2×13 KB512571", URL_LB),
            "4,2×13 mm",
            q["n_lb_nastavec"],
            "ks",
            10,
            PRICE["lb42_ks"][0],
            PRICE["lb42_ks"][1],
            f"guess: 2 ks na spoj. {guess}.",
            True,
        ),
        Line(
            "9f",
            "Šroub 421 LB 3,5×9,5 (CD ↔ závěs / třmen)",
            "Samovrtný šroub LB",
            _product("Rigips 421 LB 3,5×9,5 KB512569", URL_LB),
            "3,5×9,5 mm",
            q["n_lb_cd"],
            "ks",
            10,
            PRICE["lb35_ks"][0],
            PRICE["lb35_ks"][1],
            f"guess: 2 ks na závěs/třmen. {guess}.",
            True,
        ),
        Line(
            "9g",
            "Podkrokevnice KVH C24 100/100",
            "KVH C24 NSi",
            _product("KVH C24 NSi 100×100", URL_KVH100),
            "100×100 mm",
            q["false_rafter_lm"],
            "bm",
            8,
            PRICE["kvh100_bm"][0],
            PRICE["kvh100_bm"][1],
            f"{q['n_false_rafter']} ks, pata v líci OSB víka.",
        ),
        Line(
            "9h",
            "OSB/3 22 desky na podkrokevnici",
            "OSB/3 22",
            _product("Kronospan OSB/3 22", URL_OSB22),
            "22 mm",
            q["plate_osb_m2"],
            "m²",
            10,
            PRICE["osb22_m2"][0],
            PRICE["osb22_m2"][1],
            f"{q['n_plates']} desek + {q['n_plate_screws']}× SPAX 5×60.",
        ),
        Line(
            "9i",
            "SPAX 5×60 (desky a příložky)",
            "Konstrukční vrut",
            _product("SPAX 5×60 Wirox", URL_SPAX60),
            "5×60 mm",
            q["n_plate_screws"] + q["n_splice_screws"],
            "ks",
            10,
            PRICE["spax60_ks"][0],
            PRICE["spax60_ks"][1],
            f"Desky {q['n_plate_screws']} + příložky {q['n_splice_screws']}.",
        ),
        Line(
            "9j",
            "Spojovací příložka OSB/3 22",
            "OSB/3 22 přířez",
            _product("OSB/3 22 přířez", URL_OSB22),
            _top_plate_size(g),
            q["n_top_plates"],
            "ks",
            10,
            None,
            "cenu sdělí dodavatel",
            f"guess: rozměr. {guess}.",
            True,
        ),
        Line(
            "9k",
            "OSB 18 – záklop podhledu",
            "OSB 3",
            _product("EGGER OSB 3 18", URL_OSB18),
            "18 mm",
            q["osb_lid_area"],
            "m²",
            10,
            PRICE["osb18_m2"][0],
            PRICE["osb18_m2"][1],
            f"guess: 18 mm. {guess}.",
            True,
        ),
        Line(
            10,
            "Minerální vata 160 mm, šikminy",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 160 mm", URL_NATUROLL039_160),
            "160 mm",
            domo160_m2,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(160),
            _wool039_src(160),
            f"Celkem {domo160_m2:.2f} m².",
        ),
        Line(
            "10b",
            "Minerální vata 120 mm, šikmina u skříní",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039, 120 mm", URL_NATUROLL039_160),
            "120 mm",
            half_s,
            "m²",
            WOOL_WASTE_PCT,
            _wool039_kc_m2(120),
            _wool039_src(120),
            f"Skladba 160+160+120 mm do dutiny {g.wool_right:.0f} mm.",
        ),
        Line(
            11,
            "Spoj šikminy a víka podhledu",
            "Otevřený spoj",
            "Bez úhelníku a bez UD",
            "délka spoje",
            joint_m,
            "bm",
            None,
            None,
            "—",
            "Nespojovat úhelníkem ani UD. Spáru nechat otevřenou.",
            True,
        ),
        Line(
            12,
            "Minerální vata podhled a štíty",
            "Minerální vata, λ 0,039",
            _product("Knauf NatuRoll Pro 039", URL_NATUROLL039_160),
            f"podhled · štíty {p.bass_k_wool:g} a {p.bass_l_wool:g} mm",
            other_wool,
            "m³",
            10,
            naturoll_m3,
            naturoll_src,
            f"Podhled {q['soffit_wool_m3']:.2f} m³, štíty {q['bass_wool_m3']:.2f} m³.",
        ),
        Line(
            13,
            "Hranol smrk 45×70 – horní práh podhledu",
            "Hoblovaný smrk",
            _product("Smrk 45×70 C24", URL_SMRK4570),
            "45×70",
            q["soffit_rail_lm"],
            "bm",
            10,
            PRICE["timber4570_bm"][0],
            PRICE["timber4570_bm"][1],
            f"guess: SPAX 5×90 a 5×50. {guess}.",
            True,
        ),
        Line(
            "13a",
            "Hranol 40×60 – žebro a spodní práh podhledu",
            "KVH NSi",
            _product("KVH NSi 40×60", URL_KVH4060),
            "40×60",
            q["soffit_rib_lm"] + q["soffit_sill_lm"],
            "bm",
            10,
            PRICE["timber4060_bm"][0],
            PRICE["timber4060_bm"][1],
            "Žebra a dva spodní prahy.",
        ),
        Line(
            "13b",
            "SPAX 5×90 (práh → podkrokevnice)",
            "Konstrukční vrut",
            _product("SPAX 5×90 Wirox", URL_SPAX90),
            "5×90 mm",
            q["n_spax_rail_rafter"],
            "ks",
            10,
            PRICE["spax90_ks"][0],
            PRICE["spax90_ks"][1],
            f"guess. {guess}.",
            True,
        ),
        Line(
            "13c",
            "SPAX 5×50 (práh → OSB + víko → podkrokevnice)",
            "Konstrukční vrut",
            _product("SPAX 5×50 Wirox", URL_SPAX50),
            "5×50 mm",
            q["n_spax_rail_osb"] + q["n_spax_lid_foot"],
            "ks",
            10,
            PRICE["spax50_ks"][0],
            PRICE["spax50_ks"][1],
            f"Práh–OSB {q['n_spax_rail_osb']} + víko–řez {q['n_spax_lid_foot']}. {guess}.",
            True,
        ),
        Line(
            "13d",
            "UD 28×27 na omítce (levý okap)",
            "UD profil",
            _product("Rigips R-UD 28/27", URL_UD),
            "28×27",
            q["eave_ud_lm"] or eave_m,
            "bm",
            10,
            PRICE["ud_bm"][0],
            PRICE["ud_bm"][1],
            "Konec šikminy u okna.",
        ),
        Line(
            "13e",
            "Páska spojů parozábrany",
            "Hliníková lepicí páska",
            "JUTAFOL SP AL",
            "spoje rolí a okapy",
            vb_tape_m,
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Cenu sdělí dodavatel Juty.",
            True,
        ),
        Line(
            "13f",
            "Tmel parozábrany na omítku",
            "Tmel na omítku",
            "JUTAFOL MASTIC",
            "oba okapy",
            vb_tape_m,
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Cenu sdělí dodavatel Juty.",
            True,
        ),
        Line(
            "13g",
            "Akryl v koutě u okna",
            "Akrylový tmel",
            "Přetíratelný akryl",
            "kout omítka / šikmina",
            eave_m,
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Konkrétní výrobek zvolí štukatér.",
            True,
        ),
        Line(
            "13h",
            "Tmel spár NaturHeld",
            "StoSilent Filler",
            "StoSilent Filler",
            "spáry desek před omítkou",
            face_nh + face_k,
            "m²",
            10,
            None,
            "cenu sdělí Sto",
            "Spotřebu v kg a cenu sdělí Sto.",
            True,
        ),
        Line(
            "13i",
            "Páska koutů StoSilent",
            "Dělící páska",
            "Sto-Stuckband",
            "hřeben, štíty, podhled",
            (p.room_length + 2.0 * p.room_width / g.cos + (g.y_furn1 - g.y_furn0)) / 1000.0,
            "bm",
            10,
            None,
            "cenu sdělí Sto",
            "U štítu alternativa StoSilent AP 210.",
            True,
        ),
        Line(
            "13j",
            "Akustický tmel obvodu",
            "Tmel na sádrokarton",
            "Knauf Trennwandkitt",
            "pod UW a prostupy",
            q["bass_uw_lm"],
            "bm",
            10,
            None,
            "cenu sdělí Knauf",
            "Housenka pod UW štítů.",
            True,
        ),
        Line(
            "13k",
            "Latě pod svítidla",
            "Dřevěná lať",
            "Lať 30×50 mm",
            "30×50 mm",
            10,
            "ks",
            None,
            None,
            "cenu sdělí dodavatel",
            "Deset latí napříč přes dva CD, pod parozábranu. Do modelu se nekreslí.",
            True,
        ),
        Line(
            14,
            "CW 50 + UW 50 (kuchyňský štít)",
            "CW/UW 50",
            _product("Knauf/Rigips CW 50 a UW 50", URL_CW50),
            "CW 50 / UW 50",
            q["bass_cw_k_lm"] + q["bass_uw_k_lm"],
            "bm",
            10,
            None,
            f"CW {PRICE['cw50_bm'][0]} Kč/bm; UW {PRICE['uw50_bm'][0]} Kč/bm — viz listy Štíty",
            "Součet bm; jednotková cena na listech Štíty A2/A3.",
            True,
        ),
        Line(
            "14b",
            "CW 125 + UW 125 (obývací štít)",
            "CW/UW 125",
            _product("Knauf/Rigips CW 125 a UW 125", ""),
            "CW 125 / UW 125",
            q["bass_cw_l_lm"] + q["bass_uw_l_lm"],
            "bm",
            10,
            None,
            "cenu sdělí dodavatel",
            "Veřejná cena CW/UW 125 u DEK nenalezena.",
            True,
        ),
        Line(
            "14c",
            "Kotva Fischer GB 8 (štíty)",
            "Hmoždinka do pórobetonu",
            _product("Fischer GB 8", URL_GB8),
            "Ø8",
            q["n_bass_anchor"],
            "ks",
            10,
            PRICE["gb8_ks"][0],
            PRICE["gb8_ks"][1],
            f"guess. {guess}.",
            True,
        ),
        Line(
            15,
            "Spirála Ø160",
            "VZT potrubí",
            "Pozinkovaná spirála Ø160",
            "Ø160",
            q["duct_lm"],
            "bm",
            8,
            None,
            "cenu sdělí dodavatel",
            f"{q['n_ducts']} trubky už osazené.",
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
        cell = ws.cell(row, 1, "Neoceněno (chybí v součtu): " + "; ".join(missing))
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
        (
            "Systém šikmin",
            "Rigips 4.70.14 (pravá, závěs krokvový na podkrokevnici) / 4.70.19 (levá, nástavec+třmen). "
            "Podkrokevnice KVH C24 100/100 na OSB/3 22. Víko kastlíku OSB 18 + RF. Bez Nonius.",
        ),
        ("StoSilent Basic", f"{STOSILENT_BASIC_KG_M2} kg/m² (StoSilent Distance checklist / TL)"),
        ("StoSilent Finish", f"{STOSILENT_FINISH_KG_M2} kg/m² (TL Top Finish + checklist)"),
        (
            "StoSilent kouty",
            "Vnitřní kouty: dělící spára řezem pásky dle StoSilent Direct. "
            "U štítů alternativa StoSilent Profile AP 210. Potvrdit se štukatérem a Sto.",
        ),
        ("StoSilent balení", f"{STOSILENT_PAIL_KG:.0f} kg / kbelík"),
        ("Ceny", f"Kč s DPH, snapshot {PRICE_DATE}; Sto jen na poptávku; nikdy nevymýšlet cenu"),
        ("Rezerva desky/SDK", "12 % (prořez)"),
        ("Rezerva CD / závěsy", "8–10 %"),
        ("Rezerva nátěry / vlna", "10 %"),
        ("Plocha šikmin (GKF)", f"{q['slope_face']:.2f} m²"),
        ("Plocha šikmin NaturHeld", f"{q['slope_nh_m2']:.2f} m² (z modelu, vč. přesahu)"),
        ("Plocha kastlíku L", f"{q['soffit_face']:.2f} m²"),
        ("Plocha jednoho štítu", f"{q['trap_face']:.2f} m²"),
        ("Místnost", f"{p.room_width:.0f} × {p.room_length:.0f} mm, sklon {p.roof_angle_deg:.0f}°"),
        (
            "Rozsah",
            "Jen práce na šikminách, podhledu a štítech. Krov, pozednice, krytina a táhla v tabulce nejsou.",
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
        w.writerow(
            ["", "SOUČET OCENĚNÝCH (s rezervou)", "", "", "", "", "", "", "", "", round(priced, 0)]
        )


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
    p.back { margin: -0.5rem 0 0.25rem; font-size: 0.95rem; }
    p.back a {{ display: inline-flex; align-items: center; min-height: 2.75rem; padding: 0 0.5rem; margin-left: -0.5rem; }}
  </style>
</head>
<body>
  <main>
    <p class="back"><a href="./">← Blueprints</a></p>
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
        "Skladba interiér → půda. Rigips 4.70.14 / 4.70.19. StoSilent kg = plocha × TL.",
        0,
    )
    write_assembly_sheet(
        wb,
        "Kastlík",
        groups["Kastlík"],
        "Kastlík nad skříněmi — smrkový rám, víko OSB 18 + RF. StoSilent kg z TL.",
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
        f"Areas m²: slopes_gkf={q['slope_face']:.2f} slopes_nh={q['slope_nh_m2']:.2f} "
        f"soffit={q['soffit_face']:.2f} "
        f"trap={q['trap_face']:.2f}"
    )
    print(
        f"Hangers: zaves={q['n_zaves']} nastavec={q['n_nastavec']} trmen={q['n_trmen']} "
        f"cd_conn={q['n_cd_connectors']}"
    )
    print(f"Priced subtotal (with reserve): {priced:,.0f} Kč")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
