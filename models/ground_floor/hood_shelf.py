"""Rough hood shelf in the ground-floor model, from the obývák shelf.

Same solids as ``obyvak.hood_shelf.hood_shelf_parts``. The near edge is the
yaml element's X, linked to the island's west face plus 250 mm. The LED
panel is not copied: ``C183-S`` is that panel. Petr, t1119u.
"""
from __future__ import annotations

from build123d import Pos, Rot

from obyvak.hood_shelf import (
    HOOD_SHELF_DEPTH,
    HOOD_SHELF_HEIGHT,
    HOOD_SHELF_LENGTH,
    HOOD_SHELF_X0,
    HOOD_SHELF_Z,
    STOREY_KITCHEN_GABLE_X,
    STOREY_WINDOW_Y,
    hood_shelf_parts,
)
from obyvak_geom import LABEL_HOOD_SHELF_LED, ObyvakLayout, ObyvakParams

from .paint import _paint

HOOD_SHELF_TYPE = "HoodShelf"


def hood_shelf_element(doc: dict) -> dict | None:
    for key in ("furniture", "systemFurniture"):
        for element in doc.get(key) or []:
            if element.get("ObjectType") == HOOD_SHELF_TYPE:
                return element
    return None


def _to_storey(solid, room_length: float):
    """Obývák (X, Y, Z) mm → ground floor. x = 18.80 + (room_length − Y)."""
    ox = STOREY_KITCHEN_GABLE_X * 1000.0 + room_length
    oy = STOREY_WINDOW_Y * 1000.0
    return Pos(ox, oy, 0.0) * Rot(0, 0, 90) * solid


def hood_shelf_solids(furnishings: dict) -> list:
    """The shelf, or nothing when the element is absent."""
    element = hood_shelf_element(furnishings)
    if element is None or element.get("Origin") is None:
        return []
    near_mm = (float(element["Origin"][0]) - STOREY_KITCHEN_GABLE_X) * 1000.0
    params = ObyvakParams()
    parts = hood_shelf_parts(params, ObyvakLayout(params), near_mm)
    out = []
    for part in parts:
        if part.label == LABEL_HOOD_SHELF_LED:
            continue
        moved = _to_storey(part, params.room_length)
        painted = _paint(moved, part.label)
        painted.element_id = element["id"]
        out.append(painted)
    return out


def shelf_box_metres() -> dict:
    """The yaml box, from the obývák constants. Origin Y is section X."""
    return {
        "width": HOOD_SHELF_DEPTH / 1000.0,
        "depth": HOOD_SHELF_LENGTH / 1000.0,
        "height": HOOD_SHELF_HEIGHT / 1000.0,
        "elevation": HOOD_SHELF_Z / 1000.0,
        "y": STOREY_WINDOW_Y + HOOD_SHELF_X0 / 1000.0,
    }
