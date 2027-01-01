"""Structural mesh digests and export timestamp normalization."""

from __future__ import annotations

from pathlib import Path

import pytest
from build123d import Box, export_step, export_stl

from blueprints.mesh_digest import digest_glb, digest_step, digest_stl, digest_usdz

ROOT = Path(__file__).resolve().parents[1]


def test_committed_glb_digest_matches_golden():
    live = digest_glb(ROOT / "docs/models/ground_floor.blind.glb")
    golden = (ROOT / "tests/goldens/meshes/ground_floor.blind.glb.digest.json").read_text(
        encoding="utf-8"
    )
    import json

    assert live == json.loads(golden)
    assert live["totals"]["triangles"] > 0
    assert live["materials"]


def test_step_digest_ignores_timestamp(tmp_path):
    box = Box(50, 40, 20)
    first = tmp_path / "a.step"
    second = tmp_path / "b.step"
    export_step(box, first)
    export_step(box, second)
    assert digest_step(first)["normalizedSha256"] == digest_step(second)["normalizedSha256"]
    assert digest_step(first)["cartesianPoints"] > 0


def test_stl_digest_counts_box_triangles(tmp_path):
    path = tmp_path / "box.stl"
    export_stl(Box(50, 40, 20), path)
    digest = digest_stl(path)
    assert digest["triangles"] == 12
    assert digest["bbox"] == [[-25.0, -20.0, -10.0], [25.0, 20.0, 10.0]]


def test_usdz_digest_reads_mesh_stats(tmp_path):
    pytest.importorskip("pxr")
    from pxr import Usd, UsdGeom, UsdUtils

    stage_path = tmp_path / "box.usda"
    stage = Usd.Stage.CreateNew(str(stage_path))
    UsdGeom.SetStageMetersPerUnit(stage, 1.0)
    mesh = UsdGeom.Mesh.Define(stage, "/box")
    mesh.CreatePointsAttr(
        [
            (0, 0, 0),
            (0.05, 0, 0),
            (0.05, 0, 0.04),
            (0, 0, 0.04),
            (0, 0.02, 0),
            (0.05, 0.02, 0),
            (0.05, 0.02, 0.04),
            (0, 0.02, 0.04),
        ]
    )
    mesh.CreateFaceVertexCountsAttr([4, 4, 4, 4, 4, 4])
    mesh.CreateFaceVertexIndicesAttr(
        [0, 1, 2, 3, 4, 7, 6, 5, 0, 4, 5, 1, 1, 5, 6, 2, 2, 6, 7, 3, 3, 7, 4, 0]
    )
    stage.SetDefaultPrim(mesh.GetPrim())
    stage.GetRootLayer().Save()
    usdz = tmp_path / "box.usdz"
    assert UsdUtils.CreateNewUsdzPackage(str(stage_path), str(usdz))
    digest = digest_usdz(usdz)
    assert digest["metersPerUnit"] == 1.0
    assert digest["totals"] == {"meshes": 1, "points": 8, "faces": 6}
    assert digest["meshes"][0]["bbox"] == [[0.0, 0.0, 0.0], [0.05, 0.02, 0.04]]
