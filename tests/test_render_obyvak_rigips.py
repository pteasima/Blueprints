"""Smoke for the Rigips technical-support figure catalog.

Does not build solids or write PNGs — only checks the figure list, paths and
that the Czech catalogue notes stay free of other manufacturers' system names.
"""
from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "render_obyvak_contractor.py"


def _load():
    spec = importlib.util.spec_from_file_location("render_obyvak_contractor", SCRIPT)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(mod)
    return mod


def test_rigips_figure_catalog():
    mod = _load()
    assert mod.OUT_RIGIPS == ROOT / "docs" / "previews" / "obyvak-rigips"
    assert len(mod.RIGIPS_FIGURES) == 5
    for i, (fname, obr, title) in enumerate(mod.RIGIPS_FIGURES, start=1):
        assert obr == f"obr. {i}"
        assert fname.endswith(".png")
        assert title
        assert "Knauf" not in title
        assert "knauf" not in title.lower()


def test_rigips_readme_mentions_catalogue_departures():
    mod = _load()
    from obyvak_geom import ObyvakLayout, ObyvakParams

    p = ObyvakParams()
    g = ObyvakLayout(p)
    out = mod.OUT_RIGIPS
    out.mkdir(parents=True, exist_ok=True)
    # Temporarily point OUT at the Rigips folder for write_rigips_readme.
    old = mod.OUT
    try:
        mod.OUT = out
        mod.write_rigips_readme(p, g)
    finally:
        mod.OUT = old
    text = (out / "README.md").read_text(encoding="utf-8")
    assert "obr. 1" in text and "obr. 5" in text
    assert "4.70.14" in text and "4.70.19" in text
    assert "19,5" in text or "19.5" in text
    assert "falešn" in text.lower()  # falešná / falešné krokve…
    assert "ověřit" in text
    assert "Knauf" not in text
    assert "Příručka" not in text  # no unquoted handbook claim on the figures
    assert "katalogový detail" in text or "mimo katalog" in text.lower()
    for fname, _obr, _title in mod.RIGIPS_FIGURES:
        assert fname in text
