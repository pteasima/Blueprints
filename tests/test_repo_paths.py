"""Smoke tests for shared repository path constants."""

from __future__ import annotations

from blueprints.repo_paths import (
    DOCS_MODELS,
    EXPORTS_DIR,
    INPUTS_GROUND_FLOOR,
    REPO_ROOT,
)


def test_repo_root_layout() -> None:
    assert (REPO_ROOT / "pyproject.toml").is_file()
    assert INPUTS_GROUND_FLOOR.is_dir()
    assert INPUTS_GROUND_FLOOR == REPO_ROOT / "inputs" / "ground_floor"
    assert DOCS_MODELS == REPO_ROOT / "docs" / "models"
    assert EXPORTS_DIR == REPO_ROOT / "exports"
