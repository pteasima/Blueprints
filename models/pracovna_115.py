"""Room 1.15 (Pracovna): the west-wall Blum REVEGO wardrobe and the soffit.

Source: ``inputs/ground_floor/pracovna-1.15.yaml``, written by
``scripts/pracovna_revego_layout.py`` from the wall faces and Blum's REVEGO
rules. Facts and Petr's decisions: docs/design/pracovna.md.

Every element is a yaml-ifc box. REVEGO parts (pocket sides and backs, fixed
shelves, track cover panels, fronts) are drawn as cabinet; the soffit face
and underside as the soffit's GKB and toggle with the 1.02 soffit.

    python -m blueprints.export ground_floor
"""

from __future__ import annotations

from pathlib import Path

from yaml_ifc import validation_errors
from yaml_ifc.to_ifc import build_ifc
from yaml_ifc.yamlio import load as load_yaml_ifc

from blueprints.ifc_helpers import _LIST_CLASS, _solid_from_product

import soffit

SOURCE_PATH = Path(__file__).resolve().parents[1] / "inputs" / "ground_floor" / "pracovna-1.15.yaml"

LABEL_CABINET = "cabinet"
LISTS = ("systemFurniture", "coverings")


def load_document(path: Path | None = None) -> dict:
    source = path or SOURCE_PATH
    if not source.is_file():
        return {}
    return load_yaml_ifc(source)


def _label(key: str, element: dict | None) -> str:
    if element is not None and element.get("ObjectType") == "Soffit":
        return soffit.LABEL_UNDERSIDE
    return LABEL_CABINET


def parts(path: Path | None = None) -> list:
    """One solid per box: the REVEGO parts, the fronts closed, and the soffit."""
    doc = load_document(path)
    if not doc or not any(doc.get(key) for key in LISTS):
        return []
    by_id = {e["id"]: e for key in LISTS for e in (doc.get(key) or [])}
    model = build_ifc(doc)
    errors = validation_errors(model)
    if errors:
        raise ValueError("yaml-ifc pracovna 1.15 failed validation: " + "; ".join(errors))
    from blueprints.ifc_helpers import _yaml_id

    found = []
    for key in LISTS:
        for product in model.by_type(_LIST_CLASS[key]):
            element = by_id.get(_yaml_id(product))
            part = _solid_from_product(product, _label(key, element), key)
            if part is not None:
                found.append(part)
    return found


# --- Tap to open (Petr, 2026-11-29, t1026u: "I can't tap to open this") ----
#
# One doors.js ``linkage`` record per REVEGO system half: the duo pair (the
# front by the pocket on the carrier, the second folding against it) or the
# uno front. Blum's motion: the pair folds to 90° (the joint between the two
# fronts runs out into the room, the far front's free edge follows the
# front line back towards the pocket), then the folded package slides back
# into its pocket on the REVEGO runners. The uno front swings 90°, then
# slides. Simplified: the carrier hinge is replaced by a pivot that lands the
# folded package centred in the pocket; the runner travel leaves the fronts
# FU proud of the front line, as Blum's FU formula gives.
# docs/design/pracovna.md (Tap to open).

import math as _math

from blueprints.scenes import cad_mm_to_gltf_m

REVEGO_MS = 1600   # fold, then slide (doors.js linkage duration)
STEPS = 24         # samples per series; fold over the first half
FOLD_GAP = 0.002   # m, between the two folded fronts (guess:)
FRONT_GAP = 0.003  # m, Fsm between fronts (scripts/pracovna_revego_layout.py)


def _rot(px, py, cx, cy, theta):
    c, s = _math.cos(theta), _math.sin(theta)
    dx, dy = px - cx, py - cy
    return cx + c * dx - s * dy, cy + s * dx + c * dy


def _centre_for(p, q, theta):
    """Pivot (x, y) of the turn by ``theta`` that takes point p to q."""
    c, s = _math.cos(theta), _math.sin(theta)
    # q = cen + R (p - cen)  ->  (I - R) cen = q - R p
    rx, ry = c * p[0] - s * p[1], s * p[0] + c * p[1]
    bx, by = q[0] - rx, q[1] - ry
    a11, a12, a21, a22 = 1 - c, s, -s, 1 - c
    det = a11 * a22 - a12 * a21
    return (bx * a22 - a12 * by) / det, (a11 * by - a21 * bx) / det


def _g(x, y, z):
    """Model metres -> glTF metres."""
    return [round(v, 6) + 0.0 for v in cad_mm_to_gltf_m((x * 1000.0, y * 1000.0, z * 1000.0))]


def _gv(x, y, z):
    o = cad_mm_to_gltf_m((0.0, 0.0, 0.0))
    t = cad_mm_to_gltf_m((x * 1000.0, y * 1000.0, z * 1000.0))
    return [round(b - a, 6) + 0.0 for a, b in zip(o, t)]


def motions(path: Path | None = None) -> list[dict]:
    doc = load_document(path)
    items = {e["id"]: e for e in (doc.get("systemFurniture") or [])}
    if "REV-F1" not in items:
        return []

    def box(i):
        e = items[i]
        x, y = e["Origin"]
        return x, y, e["Width"], e["Depth"], e["Elevation"], e["Height"]

    def pocket_centre(n):
        s = box(f"REV-P{n}-SIDE-S")
        if f"REV-P{n}-SIDE-N" in items:
            north = box(f"REV-P{n}-SIDE-N")[1]
        else:
            north = s[1] + s[3]
        return (s[1] + s[3] + north) / 2.0

    fx, _, fd, fb, fz, fh = box("REV-F1")
    zc = fz + fh / 2.0
    # Runner travel: the fronts end FU proud of the front line, where
    # FU = FB - NL + 15 and NL = POT - 100 - PORW (Blum, pracovna.md).
    pot = box("REV-P1-SIDE-S")[2]
    nl = pot - 0.100 - box("REV-P1-BACK")[2]
    fu = fb - nl + 0.015
    travel = (fx + fb) - (fx + fd + fu)
    half = STEPS // 2
    fold = [min(1.0, k / half) for k in range(STEPS + 1)]
    run = [max(0.0, (k - half) / (STEPS - half)) for k in range(STEPS + 1)]
    axis = _gv(0, 0, 1)  # CAD +z

    def element(i):
        x, y, w, d, _z, _h = box(i)
        return {"element": i, "center": _g(x + w / 2.0, y + d / 2.0, zc)}

    def joint(first, pocket_y, sgn, pair):
        """``sgn`` +1: the front runs north (+y) from its pocket edge."""
        x, y, w, d, _z, _h = box(first)
        edge = y if sgn > 0 else y + d
        theta = -sgn * _math.pi / 2.0
        # Inner (wall-side) face, pocket end: lands on the front line, its
        # face 1 mm off the package centre (duo) or the front centred (uno).
        inner = pocket_y - sgn * FOLD_GAP / 2.0 if pair else pocket_y + sgn * fd / 2.0
        cx, cy = _centre_for((x, edge), (x, inner), theta)
        return {
            "elements": [element(first)],
            "parent": None,
            "pivot": _g(cx, cy, zc),
            "axis": axis,
            "angles": [round(theta * f, 6) + 0.0 for f in fold],
            "slide": {"along": _gv(-travel, 0, 0), "amounts": [round(v, 6) + 0.0 for v in run]},
        }

    def record(rid, fronts, pocket):
        first = fronts[0]
        x, y, w, d, _z, _h = box(first)
        py = pocket_centre(pocket)
        # Pocket (behind the front's pocket end) south of the front centre ->
        # the fronts run north from it.
        sgn = 1 if py < y + d / 2.0 else -1
        joints = [joint(first, py, sgn, len(fronts) == 2)]
        if len(fronts) == 2:
            edge = y if sgn > 0 else y + d
            hinge_y = edge + sgn * (fb + FRONT_GAP / 2.0)
            joints.append({
                "elements": [element(fronts[1])],
                "parent": 0,
                # On the inner face at the joint: the pair folds inner face
                # to inner face, the joint running out into the room.
                "pivot": _g(x - FOLD_GAP / 2.0, hinge_y, zc),
                "axis": axis,
                "angles": [round(sgn * _math.pi * f, 6) + 0.0 for f in fold],
            })
        el = joints[0]["elements"][0]
        return {
            "id": rid,
            "kind": "linkage",
            "element": el["element"],
            "center": el["center"],
            "duration_ms": REVEGO_MS,
            "joints": joints,
        }

    return [
        record("REV-DD-A", ["REV-F1", "REV-F2"], 1),
        record("REV-DD-B", ["REV-F4", "REV-F3"], 2),
        record("REV-UD-DUO", ["REV-F5", "REV-F6"], 3),
        record("REV-UD-UNO", ["REV-F7"], 4),
    ]
