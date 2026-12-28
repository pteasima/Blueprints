"""Exterior Z90 blinds on the ground floor (docs/design/blinds.md).

Product: exterior Z90 venetian (90 mm Z-profile slats), anthracite like the
window frames. Petr, 2026-12-04: "these are exterior Z90 blinds in anthracite
(same as windows) color btw."

Eight facade openings: bedroom 1.11 (OP01, OP02, OP05) plus the south-bay
windows OP08 / OP13 / OP16 / OP21 / OP35. Geometry stays under the model
triangle budget: one cloth panel per window (slat look is a repeating
material), plus a head cassette and two guide rails. Individual slat meshes
are not built. Solids ship in the on-demand ``blind`` layer so the default
``ground_floor.glb`` stays under the 55,000 triangle limit
(docs/viewer/Performance.md).
"""

from __future__ import annotations

from build123d import Align, Box, Plane, Pos

from blueprints.ifc_helpers import _paint, MM, MESH_GAP_MM
from blueprints.scenes import cad_mm_to_gltf_m

LABEL_BLIND = "blind"
# Z90 cassette and guides (typical exterior venetian package).
HEAD_HEIGHT_M = 0.18
HEAD_DEPTH_M = 0.14
GUIDE_WIDTH_M = 0.022
GUIDE_DEPTH_M = 0.055
# Closed slat pack depth; one solid — Z90 face is the material map.
CLOTH_THICK_M = 0.05
SLAT_WIDTH_M = 0.09
HEAD_OVERHANG_M = 0.02

# Opening clear rectangles (metres). Sources: ground-floor.yaml wall axes +
# opening AlongAxis/Width (W-002 / W-001 / W-030), OpeningsSpec head 2.45,
# docs/design/blinds.md, electrical room notes for the actuator beside each
# jamb. AlongAxis is the distance from the wall axis Start to the near jamb.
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
        "space": "SP-1.11",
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
        "space": "SP-1.11",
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
        "space": "SP-1.11",
    },
    # W-002 south bay: rooms 1.12 / 1.13 / 1.14 / 1.15.
    "OP08": {
        "x0": 4.65,
        "x1": 6.80,
        "y0": 2.90,
        "y1": 3.275,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C61-B",
        "window": "WIN-OP08",
        "cloth_id": "BL-OP08",
        "head_id": "BL-OP08-H",
        "space": "SP-1.12",
    },
    "OP13": {
        "x0": 7.75,
        "x1": 9.90,
        "y0": 2.90,
        "y1": 3.275,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C66-B",
        "window": "WIN-OP13",
        "cloth_id": "BL-OP13",
        "head_id": "BL-OP13-H",
        "space": "SP-1.13",
    },
    "OP16": {
        "x0": 10.85,
        "x1": 13.00,
        "y0": 2.90,
        "y1": 3.275,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C92-B",
        "window": "WIN-OP16",
        "cloth_id": "BL-OP16",
        "head_id": "BL-OP16-H",
        "space": "SP-1.14",
    },
    "OP21": {
        "x0": 13.965,
        "x1": 17.5,
        "y0": 2.90,
        "y1": 3.275,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C95-B",
        "window": "WIN-OP21",
        "cloth_id": "BL-OP21",
        "head_id": "BL-OP21-H",
        "space": "SP-1.15",
    },
    # W-001 south, room 1.23 garzonka.
    "OP35": {
        "x0": 30.9,
        "x1": 34.0,
        "y0": 0.0,
        "y1": 0.45,
        "z0": 0.0,
        "z1": 2.45,
        "facade": "south",
        "actuator": "C130-B",
        "window": "WIN-OP35",
        "cloth_id": "BL-OP35",
        "head_id": "BL-OP35-H",
        "space": "SP-1.23",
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
    head_id = row["head_id"]
    cloth_id = row["cloth_id"]
    # Guides sit on the reveal (inside the clear opening), not out on the
    # facade beside the jamb — that strip is where the blind motors sit.
    if row["facade"] == "west":
        x_face = row["x0"]
        y0, y1 = row["y0"], row["y1"]
        width = y1 - y0
        cloth_y0 = y0 + GUIDE_WIDTH_M
        cloth_width = width - 2.0 * GUIDE_WIDTH_M
        cloth = _box_m(
            (x_face - CLOTH_THICK_M - 0.015, cloth_y0, z0),
            (CLOTH_THICK_M, cloth_width, height),
            cloth_id,
        )
        head = _box_m(
            (x_face - HEAD_DEPTH_M, y0 - HEAD_OVERHANG_M, z1),
            (HEAD_DEPTH_M, width + 2.0 * HEAD_OVERHANG_M, HEAD_HEIGHT_M),
            head_id,
        )
        guide_l = _box_m(
            (x_face - GUIDE_DEPTH_M, y0, z0),
            (GUIDE_DEPTH_M, GUIDE_WIDTH_M, height),
            head_id,
        )
        guide_r = _box_m(
            (x_face - GUIDE_DEPTH_M, y1 - GUIDE_WIDTH_M, z0),
            (GUIDE_DEPTH_M, GUIDE_WIDTH_M, height),
            head_id,
        )
        return [head, guide_l, guide_r, cloth]
    if row["facade"] == "south":
        y_face = row["y0"]
        x0, x1 = row["x0"], row["x1"]
        width = x1 - x0
        cloth_x0 = x0 + GUIDE_WIDTH_M
        cloth_width = width - 2.0 * GUIDE_WIDTH_M
        cloth = _box_m(
            (cloth_x0, y_face - CLOTH_THICK_M - 0.015, z0),
            (cloth_width, CLOTH_THICK_M, height),
            cloth_id,
        )
        head = _box_m(
            (x0 - HEAD_OVERHANG_M, y_face - HEAD_DEPTH_M, z1),
            (width + 2.0 * HEAD_OVERHANG_M, HEAD_DEPTH_M, HEAD_HEIGHT_M),
            head_id,
        )
        guide_l = _box_m(
            (x0, y_face - GUIDE_DEPTH_M, z0),
            (GUIDE_WIDTH_M, GUIDE_DEPTH_M, height),
            head_id,
        )
        guide_r = _box_m(
            (x1 - GUIDE_WIDTH_M, y_face - GUIDE_DEPTH_M, z0),
            (GUIDE_WIDTH_M, GUIDE_DEPTH_M, height),
            head_id,
        )
        return [head, guide_l, guide_r, cloth]
    raise ValueError(row["facade"])


def blind_parts() -> list:
    """Head cassette, guide rails, and cloth pack for each ground-floor Z90 blind."""
    found = []
    for row in _OPENINGS.values():
        found.extend(_parts_for_opening(row))
    return found


def blind_motions() -> list[dict]:
    """Viewer records: cloth element id, actuator yaml id, closed height.

    ``top`` is glTF **world** metres at the head of the closed cloth.
    """
    records = []
    for opening, row in _OPENINGS.items():
        z1 = row["z1"]
        if row["facade"] == "west":
            y_mid = 0.5 * (row["y0"] + row["y1"])
            x_cloth = row["x0"] - CLOTH_THICK_M / 2.0 - 0.015
            top = cad_mm_to_gltf_m((x_cloth * MM, y_mid * MM, z1 * MM))
        else:
            x_mid = 0.5 * (row["x0"] + row["x1"])
            y_cloth = row["y0"] - CLOTH_THICK_M / 2.0 - 0.015
            top = cad_mm_to_gltf_m((x_mid * MM, y_cloth * MM, z1 * MM))
        records.append(
            {
                "id": row["cloth_id"],
                "kind": "blind",
                "product": "Z90",
                "slat_width_m": SLAT_WIDTH_M,
                "actuator": row["actuator"],
                "window": row["window"],
                "opening": opening,
                "head": row["head_id"],
                "closed_height_m": round(row["z1"] - row["z0"], 6),
                "top": [round(v, 6) for v in top],
            }
        )
    return records
