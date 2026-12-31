"""Repository root and well-known paths under it."""

from __future__ import annotations

from pathlib import Path

# This module lives at src/blueprints/repo_paths.py.
_BLUEPRINTS_DIR = Path(__file__).resolve().parent
REPO_ROOT = _BLUEPRINTS_DIR.parent.parent

EXPORTS_DIR = REPO_ROOT / "exports"
INPUTS_GROUND_FLOOR = REPO_ROOT / "inputs" / "ground_floor"
DOCS_MODELS = REPO_ROOT / "docs" / "models"