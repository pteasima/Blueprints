"""Batched living-room booleans remove and join the same material."""

from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "models"))

import pytest
from build123d import Box, Pos

from obyvak.solids import _cut_away, _fuse_list, _layer_color


def _block(x, y=0.0, z=0.0, size=(10.0, 10.0, 10.0)):
    return Pos(x, y, z) * Box(*size)


def test_batched_cut_overlapping_and_disjoint_tools():
    base = _block(0, size=(100, 20, 20))
    tools = [
        _block(-45, size=(20, 40, 40)),
        _block(-35, size=(20, 40, 40)),
        _block(45, size=(20, 40, 40)),
        _block(0, y=200, size=(20, 40, 40)),
    ]
    result = _cut_away(base, tools, "plenum_wool")
    # Left tools remove x=-50..-25 (overlapping); right tool removes x=35..50.
    assert result.volume == pytest.approx(60 * 20 * 20)
    bb = result.bounding_box()
    assert bb.min.X == pytest.approx(-25)
    assert bb.max.X == pytest.approx(35)
    assert len(result.solids()) == 1
    assert result.label == "plenum_wool"
    assert tuple(result.color) == tuple(_layer_color("plenum_wool"))
    assert base.volume == pytest.approx(100 * 20 * 20)


def test_cut_with_no_tools_keeps_the_solid():
    base = _block(0)
    result = _cut_away(base, [], "slope_foil")
    assert result is base
    assert result.label == "slope_foil"


def test_failed_batch_fallback_keeps_partial_material(monkeypatch):
    from build123d import Shape

    original = Shape.cut
    bad = _block(200)
    calls = []

    def cut(self, *tools):
        calls.append(len(tools))
        if any(t is bad for t in tools):
            raise RuntimeError("simulated boolean failure")
        return original(self, *tools)

    monkeypatch.setattr(Shape, "cut", cut)
    result = _cut_away(
        _block(0),
        [_block(-5, size=(2, 20, 20)), bad, _block(5, size=(2, 20, 20))],
        "slope_foil",
    )
    assert calls == [3, 1, 1, 1]
    assert result.volume == pytest.approx(800)


def test_single_tool_cut_failure_is_still_skipped(monkeypatch):
    from build123d import Shape

    calls = []

    def cut(self, *tools):
        calls.append(len(tools))
        raise RuntimeError("simulated boolean failure")

    monkeypatch.setattr(Shape, "cut", cut)
    base = _block(0)
    result = _cut_away(base, [_block(1)], "slope_foil")
    assert calls == [1]
    assert result is base


def test_batched_fuse_joins_touching_solids_and_keeps_disjoint_ones():
    result = _fuse_list([_block(0), _block(5), _block(10), _block(40)])
    solids = sorted(result.solids(), key=lambda s: s.center().X)
    assert len(solids) == 2
    assert result.volume == pytest.approx(3000)
    assert solids[0].volume == pytest.approx(2000)
    assert solids[1].volume == pytest.approx(1000)


def test_fuse_single_and_empty():
    base = _block(0)
    assert _fuse_list([base]) is base
    with pytest.raises(IndexError):
        _fuse_list([])
