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
