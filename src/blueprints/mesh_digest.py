"""Normalized structural digests for mesh exports.

Raw GLB / USDZ / STEP / STL bytes are not a regression contract: STEP embeds a
timestamp, and tessellation can reorder sibling faces. A digest records the
node tree, vertex and triangle counts, rounded bounds, and materials so a
silent geometry change still fails the golden check.

    python -m blueprints.mesh_digest docs/models/obyvak.glb
"""

from __future__ import annotations

import hashlib
import json
import math
import re
import struct
import zipfile
from pathlib import Path
from typing import Any

# glTF stores metres. 0.1 mm is below modelling tolerance and above float noise.
_POS_DECIMALS = 4
_COLOR_DECIMALS = 4
_STEP_POINT = re.compile(
    r"CARTESIAN_POINT\s*\(\s*'[^']*'\s*,\s*\(\s*([^)]+)\)\s*\)",
    re.IGNORECASE,
)
_STEP_TIME = re.compile(
    r"(FILE_NAME\s*\(\s*'[^']*'\s*,\s*')[^']*(')",
    re.IGNORECASE,
)


def _round_list(values: list[float], decimals: int) -> list[float]:
    return [round(float(v), decimals) for v in values]


def _sha256_f32(values: list[float], decimals: int) -> str:
    rounded = ",".join(f"{v:.{decimals}f}" for v in values)
    return hashlib.sha256(rounded.encode("ascii")).hexdigest()[:16]


def digest_glb(path: Path) -> dict[str, Any]:
    """Structural digest of a binary glTF."""
    data = path.read_bytes()
    if data[:4] != b"glTF":
        raise ValueError(f"{path} is not a GLB")
    json_len, json_type = struct.unpack_from("<II", data, 12)
    if json_type != 0x4E4F534A:
        raise ValueError(f"{path} JSON chunk is missing")
    doc = json.loads(data[20 : 20 + json_len])
    bin_at = 20 + json_len
    blob = b""
    if bin_at + 8 <= len(data):
        bin_len, bin_type = struct.unpack_from("<II", data, bin_at)
        if bin_type == 0x004E4942:
            blob = data[bin_at + 8 : bin_at + 8 + bin_len]

    accessors = doc.get("accessors") or []
    views = doc.get("bufferViews") or []
    nodes_in = doc.get("nodes") or []
    meshes_in = doc.get("meshes") or []
    materials_in = doc.get("materials") or []

    def accessor_floats(index: int) -> list[float]:
        acc = accessors[index]
        if acc.get("componentType") != 5126:
            return []
        view = views[acc["bufferView"]]
        start = int(view.get("byteOffset") or 0) + int(acc.get("byteOffset") or 0)
        count = int(acc["count"])
        comps = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[acc["type"]]
        raw = blob[start : start + count * comps * 4]
        return list(struct.unpack("<" + "f" * (count * comps), raw))

    def accessor_count(index: int | None) -> int:
        if index is None:
            return 0
        return int(accessors[index]["count"])

    materials = []
    for mat in materials_in:
        pbr = mat.get("pbrMetallicRoughness") or {}
        color = pbr.get("baseColorFactor")
        materials.append(
            {
                "name": mat.get("name"),
                "baseColor": _round_list(color, _COLOR_DECIMALS) if color else None,
                "metallic": round(float(pbr["metallicFactor"]), _COLOR_DECIMALS)
                if "metallicFactor" in pbr
                else None,
                "roughness": round(float(pbr["roughnessFactor"]), _COLOR_DECIMALS)
                if "roughnessFactor" in pbr
                else None,
                "doubleSided": bool(mat.get("doubleSided")),
            }
        )

    meshes = []
    total_vertices = 0
    total_triangles = 0
    for mesh in meshes_in:
        vertices = 0
        triangles = 0
        materials_used: list[int] = []
        positions: list[float] = []
        mins = [float("inf")] * 3
        maxs = [float("-inf")] * 3
        for prim in mesh.get("primitives") or []:
            attrs = prim.get("attributes") or {}
            pos_i = attrs.get("POSITION")
            prim_vertices = accessor_count(pos_i)
            indices = accessor_count(prim.get("indices"))
            mode = int(prim.get("mode", 4))
            vertices += prim_vertices
            if mode == 4:
                triangles += (indices or prim_vertices) // 3
            if prim.get("material") is not None:
                materials_used.append(int(prim["material"]))
            if pos_i is None:
                continue
            floats = accessor_floats(pos_i)
            positions.extend(floats)
            for i in range(0, len(floats), 3):
                for axis in range(3):
                    mins[axis] = min(mins[axis], floats[i + axis])
                    maxs[axis] = max(maxs[axis], floats[i + axis])
        bbox = None
        if positions:
            bbox = [_round_list(mins, _POS_DECIMALS), _round_list(maxs, _POS_DECIMALS)]
        total_vertices += vertices
        total_triangles += triangles
        meshes.append(
            {
                "name": mesh.get("name"),
                "primitives": len(mesh.get("primitives") or []),
                "vertices": vertices,
                "triangles": triangles,
                "materials": materials_used,
                "bbox": bbox,
                "positionHash": _sha256_f32(positions, _POS_DECIMALS) if positions else None,
            }
        )

    nodes = []
    for node in nodes_in:
        entry: dict[str, Any] = {"name": node.get("name")}
        if "mesh" in node:
            entry["mesh"] = node["mesh"]
        if node.get("children"):
            entry["children"] = list(node["children"])
        if "translation" in node:
            entry["translation"] = _round_list(node["translation"], _POS_DECIMALS)
        if "rotation" in node:
            entry["rotation"] = _round_list(node["rotation"], 6)
        if "scale" in node:
            entry["scale"] = _round_list(node["scale"], 6)
        if "matrix" in node:
            entry["matrix"] = _round_list(node["matrix"], 6)
        nodes.append(entry)

    return {
        "format": "glb",
        "nodes": nodes,
        "meshes": meshes,
        "materials": materials,
        "totals": {
            "nodes": len(nodes),
            "meshes": len(meshes),
            "materials": len(materials),
            "vertices": total_vertices,
            "triangles": total_triangles,
        },
    }


def digest_stl(path: Path) -> dict[str, Any]:
    """Structural digest of a binary STL (triangle count + rounded bounds)."""
    data = path.read_bytes()
    if len(data) < 84:
        raise ValueError(f"{path} is too small to be an STL")
    # ASCII STL starts with 'solid' and is not what build123d writes.
    if data[:5] == b"solid" and b"facet" in data[:200]:
        raise ValueError(f"{path} is ASCII STL; expected binary")
    count = struct.unpack_from("<I", data, 80)[0]
    expected = 84 + count * 50
    if len(data) < expected:
        raise ValueError(f"{path} truncated: {len(data)} < {expected}")
    mins = [math.inf, math.inf, math.inf]
    maxs = [-math.inf, -math.inf, -math.inf]
    coords: list[float] = []
    offset = 84
    for _ in range(count):
        # normal (3) + 3 vertices (9) floats, then attribute uint16
        floats = struct.unpack_from("<12f", data, offset)
        offset += 50
        for i in range(3):
            x, y, z = floats[3 + i * 3 : 6 + i * 3]
            coords.extend((x, y, z))
            mins[0], mins[1], mins[2] = min(mins[0], x), min(mins[1], y), min(mins[2], z)
            maxs[0], maxs[1], maxs[2] = max(maxs[0], x), max(maxs[1], y), max(maxs[2], z)
    # STL from this repo is millimetres. Round to 0.01 mm.
    decimals = 2
    return {
        "format": "stl",
        "triangles": count,
        "bbox": [_round_list(mins, decimals), _round_list(maxs, decimals)],
        "vertexHash": _sha256_f32(coords, decimals),
    }


def normalize_step_text(text: str) -> str:
    """Drop the OCCT FILE_NAME timestamp; leave the rest of the STEP text."""
    return _STEP_TIME.sub(r"\1TIMESTAMP\2", text)


def digest_step(path: Path) -> dict[str, Any]:
    """Structural digest of a STEP file with the timestamp normalized away."""
    raw = path.read_text(encoding="utf-8", errors="replace")
    normalized = normalize_step_text(raw)
    points: list[tuple[float, float, float]] = []
    for match in _STEP_POINT.finditer(normalized):
        parts = [p.strip() for p in match.group(1).split(",")]
        if len(parts) < 3:
            continue
        points.append((float(parts[0]), float(parts[1]), float(parts[2])))
    bbox = None
    if points:
        xs, ys, zs = zip(*points)
        bbox = [
            _round_list([min(xs), min(ys), min(zs)], 3),
            _round_list([max(xs), max(ys), max(zs)], 3),
        ]
    products = sorted(set(re.findall(r"PRODUCT\s*\(\s*'([^']*)'", normalized)))
    return {
        "format": "step",
        "entities": normalized.count("\n#") + (1 if normalized.lstrip().startswith("#") else 0),
        "cartesianPoints": len(points),
        "products": products,
        "bbox": bbox,
        "normalizedSha256": hashlib.sha256(normalized.encode("utf-8")).hexdigest(),
    }


def digest_usdz(path: Path) -> dict[str, Any]:
    """Structural digest of a USDZ package (crate contents, not zip bytes)."""
    if not zipfile.is_zipfile(path):
        raise ValueError(f"{path} is not a USDZ zip")
    with zipfile.ZipFile(path) as zf:
        names = sorted(zf.namelist())
    try:
        from pxr import Usd, UsdGeom
    except ImportError as exc:  # pragma: no cover
        raise RuntimeError("USDZ digest needs pxr (usd-core)") from exc

    stage = Usd.Stage.Open(str(path))
    if stage is None:
        raise ValueError(f"could not open USD stage {path}")
    meshes = []
    total_points = 0
    total_faces = 0
    for prim in stage.Traverse():
        if not prim.IsA(UsdGeom.Mesh):
            continue
        mesh = UsdGeom.Mesh(prim)
        points = mesh.GetPointsAttr().Get() or []
        counts = mesh.GetFaceVertexCountsAttr().Get() or []
        xs = [float(p[0]) for p in points]
        ys = [float(p[1]) for p in points]
        zs = [float(p[2]) for p in points]
        bbox = None
        if points:
            bbox = [
                _round_list([min(xs), min(ys), min(zs)], _POS_DECIMALS),
                _round_list([max(xs), max(ys), max(zs)], _POS_DECIMALS),
            ]
        total_points += len(points)
        total_faces += len(counts)
        meshes.append(
            {
                "path": str(prim.GetPath()),
                "points": len(points),
                "faces": len(counts),
                "bbox": bbox,
            }
        )
    meshes.sort(key=lambda row: row["path"])
    meters = None
    try:
        meters = float(UsdGeom.GetStageMetersPerUnit(stage))
    except Exception:  # noqa: BLE001
        meters = None
    return {
        "format": "usdz",
        "members": names,
        "metersPerUnit": meters,
        "meshes": meshes,
        "totals": {"meshes": len(meshes), "points": total_points, "faces": total_faces},
    }


def digest_path(path: Path) -> dict[str, Any]:
    suffix = path.suffix.lower()
    if suffix == ".glb":
        return digest_glb(path)
    if suffix == ".stl":
        return digest_stl(path)
    if suffix in {".step", ".stp"}:
        return digest_step(path)
    if suffix == ".usdz":
        return digest_usdz(path)
    raise ValueError(f"unsupported mesh format: {path}")


def format_digest(data: dict[str, Any]) -> str:
    """Format a digest as valid JSON with one compact line per node/mesh/material.

    Keeps committed mesh goldens ~20x fewer lines and ~55% fewer bytes than
    full ``indent=2`` while staying 1-line-per-part diffable in git.
    """
    lines = ["{"]
    items = list(data.items())
    for i, (key, val) in enumerate(items):
        comma = "," if i < len(items) - 1 else ""
        k = json.dumps(key, ensure_ascii=False)
        if isinstance(val, list) and val and all(isinstance(x, dict) for x in val):
            lines.append(f"  {k}: [")
            for j, elem in enumerate(val):
                ecomma = "," if j < len(val) - 1 else ""
                lines.append(f"    {json.dumps(elem, separators=(',', ':'), ensure_ascii=False)}{ecomma}")
            lines.append(f"  ]{comma}")
        else:
            lines.append(f"  {k}: {json.dumps(val, separators=(',', ':'), ensure_ascii=False)}{comma}")
    lines.append("}")
    return "\n".join(lines) + "\n"


def digest_text(path: Path) -> str:
    return format_digest(digest_path(path))


def main(argv: list[str] | None = None) -> int:
    import sys

    args = list(sys.argv[1:] if argv is None else argv)
    if not args:
        print("usage: python -m blueprints.mesh_digest <file>...", file=sys.stderr)
        return 2
    for raw in args:
        path = Path(raw)
        print(f"# {path}")
        print(digest_text(path), end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
