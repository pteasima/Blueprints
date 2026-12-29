"""Viewer named scenes (camera / cuts / opacity recipes) for the WebGL shell.

build123d/OCCT writes GLBs with a root rotation that maps CAD Z-up → glTF Y-up:

  (x, y, z)_cad_mm  →  (x, z, −y)_gltf_m

So in the viewer: X = eave↔eave, Y = up, Z = −(kitchen↔living).
Scene JSON must use these glTF metres (same as mesh world space after load).
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Mapping, Sequence


_CAD_MM_TO_M = 0.001

# Meta keys from model.build() → docs/models/<id>.<suffix>.json
_MOTION_SIDECARS: tuple[tuple[str, str], ...] = (
    ("door_motions", "doors"),
    ("window_motions", "windows"),
    ("blind_motions", "blinds"),
)


def cad_mm_to_gltf_m(point: Sequence[float]) -> list[float]:
    """CAD mm (x, y_length, z_up) → glTF metres (x, y_up, −y_length)."""
    x, y, z = point
    return [x * _CAD_MM_TO_M, z * _CAD_MM_TO_M, -y * _CAD_MM_TO_M]


def _write_json(dest: Path, payload: Any) -> Path:
    dest = dest.resolve()
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    return dest


def write_scenes_json(model_id: str, scenes: list[dict[str, Any]], dest: Path) -> Path:
    """Write `docs/models/<id>.scenes.json` (empty list clears custom scenes)."""
    return _write_json(dest, scenes)


def write_doors_json(model_id: str, doors: list[dict[str, Any]], dest: Path) -> Path:
    """Write `docs/models/<id>.doors.json` (hinged-leaf pivots, glTF metres)."""
    return _write_json(dest, doors)


def write_parts_json(model_id: str, groups: list[dict[str, Any]], dest: Path) -> Path:
    """Write `docs/models/<id>.parts.json` (nested group tree; ids only)."""
    return _write_json(dest, groups)


def write_motion_sidecars(
    model_name: str,
    meta: Mapping[str, Any],
    models_dir: Path,
) -> list[Path]:
    """Write doors/windows/blinds JSON from build() metadata when lists are present.

    Same behaviour as the previous inline blocks in ``blueprints.export`` and
    ``models.ground_floor.__main__``: only write when the meta value is a list
    (including an empty list).
    """
    written: list[Path] = []
    for meta_key, suffix in _MOTION_SIDECARS:
        motions = meta.get(meta_key)
        if isinstance(motions, list):
            path = write_doors_json(
                model_name,
                motions,
                models_dir / f"{model_name}.{suffix}.json",
            )
            written.append(path)
    return written
