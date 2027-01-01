"""Schema-validate and YAML→IFC→YAML round-trip every ground-floor input.

``inputs/ground_floor/*.yaml`` are yaml-ifc documents except ``cable-routes.yaml``,
which uses its own boards/routes schema (docs/electrical/CableRoutes.md). That
file is still checked for unique IDs and resolved ``from`` / ``to`` references.
"""

from __future__ import annotations

from collections import Counter
from pathlib import Path
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

from yaml_ifc import read_ifc, validation_errors, write_ifc  # noqa: E402
from yaml_ifc.ids import global_id  # noqa: E402
from yaml_ifc.yamlio import load as load_yaml_ifc  # noqa: E402

YAML_DIR = ROOT / "inputs" / "ground_floor"
ALL_YAML = sorted(YAML_DIR.glob("*.yaml"))
YAML_IFC_FILES = [path for path in ALL_YAML if path.name != "cable-routes.yaml"]
CABLE_ROUTES = YAML_DIR / "cable-routes.yaml"

REF_KEYS = (
    "VoidsElement",
    "ContainedInStructure",
    "RelatingElement",
    "RelatedElement",
    "FillsOpening",
    "Aggregates",
    "Assigns",
)


def _collect_ids_and_refs(doc):
    ids: list[tuple[str, str]] = []
    refs: list[tuple[str, object, str]] = []

    def walk(node, path: str) -> None:
        if isinstance(node, dict):
            if "id" in node:
                ids.append((node["id"], path))
            for key, value in node.items():
                if key in REF_KEYS:
                    items = value if isinstance(value, list) else [value]
                    for item in items:
                        refs.append((key, item, path))
                else:
                    walk(value, f"{path}.{key}" if path else key)
        elif isinstance(node, list):
            for index, item in enumerate(node):
                walk(item, f"{path}[{index}]")

    walk(doc, "")
    return ids, refs


def _assert_unique_ids_and_resolved_refs(doc, label: str) -> None:
    ids, refs = _collect_ids_and_refs(doc)
    names = [item_id for item_id, _path in ids]
    duplicates = sorted(item_id for item_id, count in Counter(names).items() if count > 1)
    assert duplicates == [], f"{label}: duplicate ids {duplicates}"
    known = set(names)
    missing = [
        (key, value, path) for key, value, path in refs if value not in known
    ]
    assert missing == [], f"{label}: unresolved references {missing}"


def _roundtrip_diffs(left, right, path: str = "") -> list[str]:
    diffs: list[str] = []
    if isinstance(left, dict) and isinstance(right, dict):
        for key in list(dict.fromkeys([*left, *right])):
            if key not in left or key not in right:
                side = "left" if key in left else "right"
                diffs.append(f"{path}.{key} only on the {side}")
                continue
            diffs.extend(_roundtrip_diffs(left[key], right[key], f"{path}.{key}"))
        return diffs
    if isinstance(left, list) and isinstance(right, list):
        if len(left) != len(right):
            diffs.append(f"{path} length {len(left)} != {len(right)}")
            return diffs
        for index, (item, other) in enumerate(zip(left, right)):
            diffs.extend(_roundtrip_diffs(item, other, f"{path}[{index}]"))
        return diffs
    if isinstance(left, bool) or isinstance(right, bool):
        if left != right:
            diffs.append(f"{path} {left!r} != {right!r}")
        return diffs
    if isinstance(left, (int, float)) and isinstance(right, (int, float)):
        if abs(float(left) - float(right)) > 1e-5:
            diffs.append(f"{path} {left} != {right}")
        return diffs
    if left != right:
        diffs.append(f"{path} {left!r} != {right!r}")
    return diffs


def test_every_ground_floor_yaml_is_picked_up():
    names = {path.name for path in ALL_YAML}
    assert "ground-floor.yaml" in names
    assert "furnishings.yaml" in names
    assert "cable-routes.yaml" in names
    assert names == {path.name for path in YAML_DIR.glob("*.yaml")}


def test_cable_routes_yaml_has_unique_ids():
    """cable-routes.yaml is not yaml-ifc; still require unique board and route ids."""
    import yaml

    doc = yaml.safe_load(CABLE_ROUTES.read_text(encoding="utf-8"))
    _assert_unique_ids_and_resolved_refs(doc, CABLE_ROUTES.name)


@pytest.mark.parametrize("path", YAML_IFC_FILES, ids=lambda p: p.name)
def test_yaml_ifc_document_validates_and_round_trips(path: Path, tmp_path: Path):
    original = load_yaml_ifc(path)
    _assert_unique_ids_and_resolved_refs(original, path.name)

    ifc_path = tmp_path / f"{path.stem}.ifc"
    model = write_ifc(original, ifc_path)
    assert validation_errors(model) == []
    restored, skipped = read_ifc(ifc_path)
    assert skipped == {}

    diffs = _roundtrip_diffs(original, restored)
    assert diffs == [], f"{path.name}: round-trip diffs: {diffs[:12]}"


def test_outlet_descriptions_survive_round_trip(tmp_path: Path):
    """Outlets preserve explicit empty, non-empty, and omitted Description without changing GlobalId."""
    source_path = YAML_DIR / "electrical-1.01.yaml"
    original = load_yaml_ifc(source_path)
    by_id = {row["id"]: row for row in original["outlets"]}
    assert by_id["SOCK-1.01-S"]["Description"] == ""
    assert by_id["SOCK-1.01-E"]["Description"] == "Under C91-V."

    # Also exercise an outlet with Description omitted altogether.
    doc = {
        **original,
        "outlets": [
            *original["outlets"],
            {
                **{k: v for k, v in by_id["SOCK-1.01-S"].items() if k != "Description"},
                "id": "SOCK-1.01-OMIT",
                "Name": "Zásuvka bez popisu",
            },
        ],
    }

    ifc_path = tmp_path / "outlets.ifc"
    model = write_ifc(doc, ifc_path)
    assert validation_errors(model) == []

    ifc_by_name = {ent.Name: ent for ent in model.by_type("IfcOutlet")}
    assert ifc_by_name["Zásuvka S"].Description == ""
    assert ifc_by_name["Zásuvka E"].Description == "Under C91-V."
    assert ifc_by_name["Zásuvka bez popisu"].Description is None
    assert ifc_by_name["Zásuvka S"].GlobalId == global_id("SOCK-1.01-S")
    assert ifc_by_name["Zásuvka E"].GlobalId == global_id("SOCK-1.01-E")

    restored, skipped = read_ifc(ifc_path)
    assert skipped == {}
    restored_by_id = {row["id"]: row for row in restored["outlets"]}
    assert restored_by_id["SOCK-1.01-S"]["Description"] == ""
    assert restored_by_id["SOCK-1.01-E"]["Description"] == "Under C91-V."
    assert "Description" not in restored_by_id["SOCK-1.01-OMIT"]
    assert _roundtrip_diffs(doc, restored) == []
