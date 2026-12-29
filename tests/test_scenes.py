"""Characterization for blueprints.scenes JSON writers."""

from __future__ import annotations

import json
from pathlib import Path

from blueprints.scenes import (
    cad_mm_to_gltf_m,
    write_doors_json,
    write_motion_sidecars,
    write_parts_json,
    write_scenes_json,
)


def test_cad_mm_to_gltf_m_maps_z_up() -> None:
    assert cad_mm_to_gltf_m((1000.0, 2000.0, 3000.0)) == [1.0, 3.0, -2.0]


def test_write_json_helpers_match_indent_and_trailing_newline(tmp_path: Path) -> None:
    scenes = [{"id": "a", "label": "A"}]
    doors = [{"id": "d1"}]
    parts = [{"id": "p", "children": []}]

    scenes_path = write_scenes_json("m", scenes, tmp_path / "m.scenes.json")
    doors_path = write_doors_json("m", doors, tmp_path / "m.doors.json")
    parts_path = write_parts_json("m", parts, tmp_path / "m.parts.json")

    for path, payload in (
        (scenes_path, scenes),
        (doors_path, doors),
        (parts_path, parts),
    ):
        text = path.read_text(encoding="utf-8")
        assert text.endswith("\n")
        assert text == json.dumps(payload, indent=2, ensure_ascii=False) + "\n"


def test_write_motion_sidecars_writes_only_list_keys(tmp_path: Path) -> None:
    meta = {
        "door_motions": [{"id": "door"}],
        "window_motions": [],
        # absent blind_motions → no blinds file
        "other": [{"id": "ignored"}],
    }
    written = write_motion_sidecars("house", meta, tmp_path)
    names = sorted(p.name for p in written)
    assert names == ["house.doors.json", "house.windows.json"]
    assert not (tmp_path / "house.blinds.json").exists()
    assert json.loads((tmp_path / "house.doors.json").read_text(encoding="utf-8")) == [
        {"id": "door"}
    ]
    assert json.loads((tmp_path / "house.windows.json").read_text(encoding="utf-8")) == []


def test_write_motion_sidecars_skips_non_list(tmp_path: Path) -> None:
    written = write_motion_sidecars(
        "house",
        {"door_motions": "not-a-list", "window_motions": None},
        tmp_path,
    )
    assert written == []
    assert list(tmp_path.iterdir()) == []
