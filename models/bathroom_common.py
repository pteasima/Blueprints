"""Helpers shared by bathroom 1.07 and bathroom 1.20.

Only logic that is the same in both rooms lives here. Each room keeps its own
parameters (source path, room id, labels, tile thickness) and passes them in.
"""

from __future__ import annotations

from pathlib import Path

from yaml_ifc.to_ifc import build_ifc, validation_errors
from yaml_ifc.yamlio import load as load_yaml_ifc


def load_document(path: Path | None, default: Path) -> dict:
    return load_yaml_ifc(path or default)


def by_id(rows) -> dict:
    return {row["id"]: row for row in rows or []}


def paint(shape, label: str, room_id: str, color, element_id: str | None = None):
    """Colour and label a solid. ``element_id`` is the yaml-ifc product it
    belongs to, so the viewer maps the mesh to its IFC element
    (docs/design/bathrooms.md, "IFC elements")."""
    shape.label = label
    shape.color = color
    shape.room_id = room_id
    if element_id:
        shape.element_id = element_id
    return shape


def validate(doc: dict | None, load) -> list[str]:
    model = build_ifc(doc if doc is not None else load())
    return validation_errors(model)


def plate(shown: dict, labels: tuple[str, ...], annotation_color: str) -> dict:
    opacity = {label: 0 for label in labels}
    opacity.update(shown)
    return {
        "opacityDefault": 0,
        "opacity": opacity,
        "edges": "none",
        "annotationColor": annotation_color,
    }


def wall_cuts(frame, tile_thickness_mm: float) -> list[dict]:
    nx, ny = (float(v) for v in frame["normal"])
    length = float(frame["length"])
    mx = (frame["start"][0] + frame["dx"] * length / 2.0) * 1000.0
    my = (frame["start"][1] + frame["dy"] * length / 2.0) * 1000.0
    room = tile_thickness_mm + 1.0
    return [
        {"normal": [-nx, 0.0, ny], "anchor": [mx + nx * room, my + ny * room, 1200.0]},
        {"normal": [nx, 0.0, -ny], "anchor": [mx - nx * 1.0, my - ny * 1.0, 1200.0]},
    ]


def station(frame, s_m: float, z_mm: float, mm: float = 1000.0) -> tuple[float, float, float]:
    return (
        (frame["start"][0] + frame["dx"] * s_m) * mm,
        (frame["start"][1] + frame["dy"] * s_m) * mm,
        z_mm,
    )


def append_wall_tiles(solids, wall, paint_fn, wall_solid, label_wall: str, label_grout: str, recess: float) -> None:
    frame = wall["result"]["frame"]
    thick = float(wall["layout"]["Thickness"])
    for piece in wall["result"]["tiles"]:
        solids.append(paint_fn(wall_solid(piece["polygon"], frame, thick), label_wall, wall["id"]))
    for piece in wall["result"]["grout"]:
        solids.append(
            paint_fn(
                wall_solid(piece["polygon"], frame, thick - recess),
                label_grout,
                wall["id"],
            )
        )
