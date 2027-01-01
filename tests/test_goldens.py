"""Golden / snapshot regression for committed generated artifacts.

See ``python -m blueprints.goldens --help`` and docs/Testing.md.
"""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

import pytest

from blueprints.goldens import (
    REPO_ROOT,
    catalog,
    check_groups,
    check_one,
)

ROOT = Path(__file__).resolve().parents[1]


def test_golden_catalog_paths_are_committed():
    for golden in catalog():
        assert golden.path.is_relative_to(REPO_ROOT)
        assert golden.path.is_file(), f"missing golden {golden.path}"
        assert golden.group in {"fast", "build"}


def test_fast_goldens_match_regenerate():
    """Cables, scenes, parts, IFC index, hub manifest, layers — no mesh build."""
    diffs = check_groups(include_build=False)
    bad = [d for d in diffs if d.status != "ok"]
    assert not bad, "\n".join(f"{d.status}: {d.detail or d.golden.id}" for d in bad)


@pytest.mark.slow
def test_build_goldens_match_regenerate(ground_floor_model):
    """doors / windows / blinds JSON must match ``ground_floor.build()`` meta.

    Uses the session fixture so the suite does not pay for a second build when
    other ground-floor tests already ran. The golden producer still calls
    ``build()`` on a cold ``python -m blueprints.goldens check --all``; here we
    compare the fixture meta directly to the committed files (same contract).
    """
    _shape, meta = ground_floor_model
    cases = [
        ("door_motions", ROOT / "docs/models/ground_floor.doors.json"),
        ("window_motions", ROOT / "docs/models/ground_floor.windows.json"),
        ("blind_motions", ROOT / "docs/models/ground_floor.blinds.json"),
    ]
    for key, path in cases:
        committed = json.loads(path.read_text(encoding="utf-8"))
        live = meta.get(key) or []
        assert live == committed, f"{path.name} drifted from build()[{key!r}]"


def test_each_fast_golden_has_stable_producer():
    """Sanity: producers return non-empty text and round-trip through check_one."""
    for golden in catalog():
        if golden.group != "fast":
            continue
        diff = check_one(golden)
        assert diff.status == "ok", f"{golden.id}: {diff.detail}"


def test_committed_joint_svg_matches_normalized_golden():
    """Published joint drawing stays aligned with the normalized golden."""
    from blueprints.export_goldens import normalize_svg

    committed = normalize_svg((ROOT / "exports/obyvak_joint/model.svg").read_text(encoding="utf-8"))
    golden = (ROOT / "tests/goldens/obyvak_joint.model.svg").read_text(encoding="utf-8")
    assert committed == golden


@pytest.mark.slow
def test_joint_export_goldens_match_regenerate():
    from blueprints.goldens import check_one

    for golden in catalog():
        if golden.id not in {"joint.svg", "joint.dxf"}:
            continue
        diff = check_one(golden)
        assert diff.status == "ok", diff.detail


def test_panel_goldens_match_regenerate():
    """docs/panels SVG/YAML/manifest match scripts/generate_panels.mjs output."""
    if shutil.which("node") is None:
        pytest.skip("node not available")
    script = ROOT / "scripts" / "check_panel_goldens.mjs"
    # js-yaml is resolved from the viewer package (same as generate_panels.mjs).
    result = subprocess.run(
        ["node", str(script)],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stdout + result.stderr
