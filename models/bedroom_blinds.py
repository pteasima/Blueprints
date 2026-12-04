"""Exterior blinds for room 1.11 (docs/design/blinds.md).

Cloth and head-box solids sit on the outer face of each bedroom window.
The IFC rows live in ``bedroom-1.11.yaml`` (PositionOnly); this module
builds the viewer solids and the ``blinds.json`` motion records.
"""

from __future__ import annotations

from build123d import Align, Box, Plane, Pos

from blueprints.ifc_helpers import _paint, MM, MESH_GAP_MM
from blueprints.scenes import cad_mm_to_gltf_m

# Product assumptions (docs/design/blinds.md): simplified external roller.
LABEL_BLIND = "blind"
HEAD_HEIGHT_M = 0.18
HEAD_DEPTH_M = 0.12
CLOTH_THICK_M = 0.04
# Small overhang past the clear opening so the box reads as a cover.
HEAD_OVERHANG_M = 0.02

# Opening clear rectangles (metres): (x0, x1, y0, y1, z0, z1, facade).
# facade: "west" = outer face x = x0; "south" = outer face y = y0.
# Sources: docs/electrical/rooms/1.11-geometry.md, OpeningsSpec head 2.45.
_OPENINGS = {
    "OP01": {
        "x0": 0.0,
        "x1": 0.45,
        "y0": 4.425,
        "y1": 6.825,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "west",
        "actuator": "C18-B",
        "window": "WIN-OP01",
        "cloth_id": "BL-OP01",
        "head_id": "BL-OP01-H",
    },
    "OP02": {
        "x0": 0.0,
        "x1": 0.45,
        "y0": 8.45,
        "y1": 9.35,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "west",
        "actuator": "C16-B",
        "window": "WIN-OP02",
        "cloth_id": "BL-OP02",
        "head_id": "BL-OP02-H",
    },
    "OP05": {
        "x0": 1.45,
        "x1": 3.70,
        "y0": 2.90,
        "y1": 3.275,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C46-B",
        "window": "WIN-OP05",
        "cloth_id": "BL-OP05",
        "head_id": "BL-OP05-H",
    },
}

BLIND_CLOTH_IDS = frozenset(row["cloth_id"] for row in _OPENINGS.values())
BLIND_HEAD_IDS = frozenset(row["head_id"] for row in _OPENINGS.values())
BLIND_COVERING_IDS = BLIND_CLOTH_IDS | BLIND_HEAD_IDS


def _tag(painted, element_id: str):
    painted.device_id = element_id
    painted.device_list = "coverings"
    painted.element_id = element_id
    return painted


def _box_m(origin_xyz, size_xyz, element_id: str):
    """Axis-aligned box from its minimum corner, metres → mm solids."""
    ox, oy, oz = (float(v) for v in origin_xyz)
    sx, sy, sz = (float(v) for v in size_xyz)
    gap = min(MESH_GAP_MM, sx * MM * 0.25, sy * MM * 0.25, sz * MM * 0.25)
    plane = Plane(
        origin=(ox * MM, oy * MM, oz * MM),
        x_dir=(1.0, 0.0, 0.0),
        z_dir=(0.0, 0.0, 1.0),
    )
    solid = Pos(gap / 2.0, gap / 2.0, gap / 2.0) * Box(
        sx * MM - gap,
        sy * MM - gap,
        sz * MM - gap,
        align=(Align.MIN, Align.MIN, Align.MIN),
    )
    return _tag(_paint(plane * solid, LABEL_BLIND), element_id)


def _parts_for_opening(row: dict) -> list:
    z0, z1 = row["z0"], row["z1"]
    height = z1 - z0
    if row["facade"] == "west":
        # Outer face at x = x0; cloth and head project further west (−X).
        x_face = row["x0"]
        y0, y1 = row["y0"], row["y1"]
        width = y1 - y0
        cloth = _box_m(
            (x_face - CLOTH_THICK_M - 0.02, y0, z0),
            (CLOTH_THICK_M, width, height),
            row["cloth_id"],
        )
        head = _box_m(
            (
                x_face - HEAD_DEPTH_M,
                y0 - HEAD_OVERHANG_M,
                z1,
            ),
            (
                HEAD_DEPTH_M,
                width + 2.0 * HEAD_OVERHANG_M,
                HEAD_HEIGHT_M,
            ),
            row["head_id"],
        )
        return [head, cloth]
    if row["facade"] == "south":
        y_face = row["y0"]
        x0, x1 = row["x0"], row["x1"]
        width = x1 - x0
        cloth = _box_m(
            (x0, y_face - CLOTH_THICK_M - 0.02, z0),
            (width, CLOTH_THICK_M, height),
            row["cloth_id"],
        )
        head = _box_m(
            (
                x0 - HEAD_OVERHANG_M,
                y_face - HEAD_DEPTH_M,
                z1,
            ),
            (
                width + 2.0 * HEAD_OVERHANG_M,
                HEAD_DEPTH_M,
                HEAD_HEIGHT_M,
            ),
            row["head_id"],
        )
        return [head, cloth]
    raise ValueError(row["facade"])


def blind_parts() -> list:
    """Head boxes and cloth panels for the three bedroom exterior blinds."""
    found = []
    for row in _OPENINGS.values():
        found.extend(_parts_for_opening(row))
    return found


def blind_motions() -> list[dict]:
    """Viewer records: cloth element id, actuator yaml id, closed height.

    Centres are glTF metres (top of the closed cloth) so blinds.js can put
    a scale pivot on the head line without reading the mesh bounds twice.
    """
    records = []
    for opening, row in _OPENINGS.items():
        z1 = row["z1"]
        if row["facade"] == "west":
            y_mid = 0.5 * (row["y0"] + row["y1"])
            x_cloth = row["x0"] - CLOTH_THICK_M / 2.0 - 0.02
            top = cad_mm_to_gltf_m((x_cloth * MM, y_mid * MM, z1 * MM))
        else:
            x_mid = 0.5 * (row["x0"] + row["x1"])
            y_cloth = row["y0"] - CLOTH_THICK_M / 2.0 - 0.02
            top = cad_mm_to_gltf_m((x_mid * MM, y_cloth * MM, z1 * MM))
        records.append(
            {
                "id": row["cloth_id"],
                "kind": "blind",
                "actuator": row["actuator"],
                "window": row["window"],
                "opening": opening,
                "head": row["head_id"],
                "closed_height_m": round(row["z1"] - row["z0"], 6),
                "top": [round(v, 6) for v in top],
            }
        )
    return records
