"""Golden / snapshot checks for committed generated artifacts.

Regenerate from inputs (and cheap model helpers) and compare with the files
under ``docs/`` and ``tests/goldens/``. Committed GLBs are checked with a
structural digest (``blueprints.mesh_digest``), not raw bytes. Panel SVG/YAML
goldens live in ``scripts/check_panel_goldens.mjs``.

Commands::

    python -m blueprints.goldens list
    python -m blueprints.goldens check          # fast set (default)
    python -m blueprints.goldens check --all    # include build()-derived sidecars
    python -m blueprints.goldens update         # rewrite committed files
    python -m blueprints.goldens update --all

``update`` also runs the panel golden updater. Intentional diffs only — do not
hand-edit generated files.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable

REPO_ROOT = Path(__file__).resolve().parents[2]
MODELS_DIR = REPO_ROOT / "docs" / "models"
GOLDENS_DIR = REPO_ROOT / "tests" / "goldens"
MESH_GOLDENS = GOLDENS_DIR / "meshes"

COMMITTED_GLBS = (
    "obyvak.glb",
    "ground_floor.glb",
    "ground_floor.blind.glb",
    "ground_floor.gridfinity.glb",
)


def _ensure_models_on_path() -> None:
    models = str(REPO_ROOT / "models")
    if models not in sys.path:
        sys.path.insert(0, models)


def _json_text(data: Any, *, indent: int | None = 2, compact: bool = False) -> str:
    if compact:
        return json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return json.dumps(data, indent=indent, ensure_ascii=False) + "\n"


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


@dataclass(frozen=True)
class Golden:
    """One regenerable artifact and how to rebuild its expected bytes."""

    id: str
    path: Path
    produce: Callable[[], str]
    group: str  # "fast" | "build"
    note: str = ""


def _cables_text() -> str:
    from blueprints.cable_routes import viewer_json

    return _json_text(viewer_json(), indent=1)


def _ground_floor_scenes_text() -> str:
    _ensure_models_on_path()
    from ground_floor import scenes

    return _json_text(scenes())


def _ground_floor_parts_text() -> str:
    _ensure_models_on_path()
    from ground_floor import part_groups

    return _json_text(part_groups())


def _ground_floor_ifc_text() -> str:
    _ensure_models_on_path()
    from ground_floor import ifc_index

    return _json_text(ifc_index(), compact=True)


def _obyvak_scenes_text() -> str:
    _ensure_models_on_path()
    from obyvak import scenes

    return _json_text(scenes())


def _obyvak_parts_text() -> str:
    _ensure_models_on_path()
    from obyvak import part_groups

    return _json_text(part_groups())


# Locked hub roster. Export upserts labels; ids and order are the contract.
# Formatting matches ``preview_hub.save_manifest`` (ensure_ascii=True).
HUB_MANIFEST = [
    {"id": "obyvak", "label": "Obyvak"},
    {"id": "ground_floor", "label": "RD Šíma 1.NP"},
]


def _manifest_text() -> str:
    """Hub roster lock — same JSON style as ``preview_hub.save_manifest``."""
    return json.dumps(HUB_MANIFEST, indent=2) + "\n"


def _layers_text() -> str:
    """Lock the on-demand layer roster (ids + urls), not the GLB bytes."""
    expected = [
        {"id": "blind", "url": "ground_floor.blind.glb"},
        {"id": "gridfinity", "url": "ground_floor.gridfinity.glb"},
    ]
    return _json_text(expected)


def _build_ground_floor_meta() -> dict[str, Any]:
    _ensure_models_on_path()
    from ground_floor import build

    _shape, meta = build()
    return meta


_BUILD_META: dict[str, Any] | None = None


def _meta() -> dict[str, Any]:
    global _BUILD_META
    if _BUILD_META is None:
        _BUILD_META = _build_ground_floor_meta()
    return _BUILD_META


def _doors_text() -> str:
    return _json_text(_meta().get("door_motions") or [])


def _windows_text() -> str:
    return _json_text(_meta().get("window_motions") or [])


def _blinds_text() -> str:
    return _json_text(_meta().get("blind_motions") or [])


def _require_glb(path: Path) -> None:
    head = path.read_bytes()[:64]
    if head.startswith(b"version https://git-lfs"):
        raise RuntimeError(
            f"{path.relative_to(REPO_ROOT)} is a Git LFS pointer; "
            "run: git lfs pull --include='docs/models/*.glb'"
        )
    if not head.startswith(b"glTF"):
        raise RuntimeError(f"{path.relative_to(REPO_ROOT)} is not a GLB")


def _mesh_digest_producer(filename: str) -> Callable[[], str]:
    def produce() -> str:
        from blueprints.mesh_digest import digest_text

        path = MODELS_DIR / filename
        _require_glb(path)
        return digest_text(path)

    return produce


def _hub_html_text() -> str:
    """Regenerate the Pages hub HTML without rewriting committed docs pages.

    ``docs/index.html`` stays gitignored. The golden is the generated markup.
    Model links depend on GLB *files* existing (LFS pointers count).
    """
    import blueprints.preview_hub as ph

    # write_preview_hub writes docs/index.html. Snapshot and restore so a
    # golden check does not leave a generated hub in the working tree... the
    # file is gitignored, so leaving it is fine. Compare the generated text.
    path = ph.write_preview_hub()
    return path.read_text(encoding="utf-8")


def _joint_svg_text() -> str:
    return _export_2d("obyvak_joint", "svg")


def _joint_dxf_digest_text() -> str:
    return _export_2d("obyvak_joint", "dxf")


_EXPORT_2D_CACHE: dict[tuple[str, str], str] = {}


def _export_2d(module_name: str, kind: str) -> str:
    """Regenerate one 2D export into a temp dir and normalize it."""
    cached = _EXPORT_2D_CACHE.get((module_name, kind))
    if cached is not None:
        return cached
    import importlib
    import tempfile

    import blueprints.export_utils as eu
    from blueprints.export_goldens import normalize_dxf, normalize_svg
    from blueprints.export_utils import export_section

    _ensure_models_on_path()
    mod = importlib.import_module(module_name)
    shape, _meta_ignored = mod.build()
    with tempfile.TemporaryDirectory() as tmp:
        previous = eu.EXPORTS_DIR
        eu.EXPORTS_DIR = Path(tmp)
        try:
            # Annotate needs the SVG even when the golden under test is the DXF.
            paths = export_section(shape, module_name, formats=("svg", "dxf"))
            annot = getattr(mod, "annotate", None)
            if callable(annot):
                annot(paths.get("svg"), paths.get("dxf"), None)
            svg_raw = paths["svg"].read_text(encoding="utf-8")
            dxf_raw = paths["dxf"].read_text(encoding="utf-8")
        finally:
            eu.EXPORTS_DIR = previous
    _EXPORT_2D_CACHE[(module_name, "svg")] = normalize_svg(svg_raw)
    _EXPORT_2D_CACHE[(module_name, "dxf")] = _dxf_geometry_text(normalize_dxf(dxf_raw))
    return _EXPORT_2D_CACHE[(module_name, kind)]


def _dxf_geometry_text(text: str) -> str:
    """Stable DXF contract: layer names plus rounded coordinate multiset."""
    from collections import Counter

    lines = text.splitlines()
    coords: list[tuple[str, float]] = []
    layers: list[str] = []
    i = 0
    while i < len(lines) - 1:
        code = lines[i].strip()
        value = lines[i + 1]
        if code in {"10", "20", "30", "11", "21", "31"}:
            try:
                coords.append((code, round(float(value), 4)))
            except ValueError:
                pass
            i += 2
            continue
        if code == "8":
            layers.append(value.strip())
        i += 1
    payload = {
        "layers": dict(sorted(Counter(layers).items())),
        "coords": [
            {"code": code, "value": value, "count": count}
            for (code, value), count in sorted(Counter(coords).items())
        ],
    }
    return _json_text(payload)


def catalog() -> list[Golden]:
    return [
        Golden(
            "cables",
            MODELS_DIR / "ground_floor.cables.json",
            _cables_text,
            "fast",
            "from inputs/ground_floor/cable-routes.yaml + overrides",
        ),
        Golden(
            "ground_floor.scenes",
            MODELS_DIR / "ground_floor.scenes.json",
            _ground_floor_scenes_text,
            "fast",
        ),
        Golden(
            "ground_floor.parts",
            MODELS_DIR / "ground_floor.parts.json",
            _ground_floor_parts_text,
            "fast",
        ),
        Golden(
            "ground_floor.ifc",
            MODELS_DIR / "ground_floor.ifc.json",
            _ground_floor_ifc_text,
            "fast",
            "yaml-ifc index; ~5s",
        ),
        Golden(
            "obyvak.scenes",
            MODELS_DIR / "obyvak.scenes.json",
            _obyvak_scenes_text,
            "fast",
        ),
        Golden(
            "obyvak.parts",
            MODELS_DIR / "obyvak.parts.json",
            _obyvak_parts_text,
            "fast",
        ),
        Golden(
            "manifest",
            MODELS_DIR / "manifest.json",
            _manifest_text,
            "fast",
            "hub roster lock",
        ),
        Golden(
            "layers",
            MODELS_DIR / "ground_floor.layers.json",
            _layers_text,
            "fast",
            "on-demand layer ids; GLB bytes not compared",
        ),
        Golden(
            "doors",
            MODELS_DIR / "ground_floor.doors.json",
            _doors_text,
            "build",
            "requires ground_floor.build()",
        ),
        Golden(
            "windows",
            MODELS_DIR / "ground_floor.windows.json",
            _windows_text,
            "build",
            "requires ground_floor.build()",
        ),
        Golden(
            "blinds",
            MODELS_DIR / "ground_floor.blinds.json",
            _blinds_text,
            "build",
            "requires ground_floor.build()",
        ),
        Golden(
            "preview-hub",
            GOLDENS_DIR / "preview-hub.html",
            _hub_html_text,
            "fast",
            "generated docs/index.html (gitignored)",
        ),
        Golden(
            "joint.svg",
            GOLDENS_DIR / "obyvak_joint.model.svg",
            _joint_svg_text,
            "build",
            "normalized regenerate of exports/obyvak_joint/model.svg",
        ),
        Golden(
            "joint.dxf",
            GOLDENS_DIR / "obyvak_joint.model.dxf.json",
            _joint_dxf_digest_text,
            "build",
            "DXF geometry digest; timestamps and GUIDs ignored",
        ),
        *[
            Golden(
                f"mesh.{name}",
                MESH_GOLDENS / f"{name}.digest.json",
                _mesh_digest_producer(name),
                "fast",
                "structural GLB digest of the committed Pages mesh",
            )
            for name in COMMITTED_GLBS
        ],
    ]


@dataclass
class Diff:
    golden: Golden
    status: str  # "ok" | "missing" | "diff" | "error"
    detail: str = ""


def check_one(golden: Golden) -> Diff:
    if not golden.path.is_file():
        return Diff(golden, "missing", f"missing {golden.path.relative_to(REPO_ROOT)}")
    try:
        expected = golden.produce()
    except Exception as exc:  # noqa: BLE001 — surface in the report
        return Diff(golden, "error", f"{type(exc).__name__}: {exc}")
    committed = _read_text(golden.path)
    if committed == expected:
        return Diff(golden, "ok")
    return Diff(
        golden,
        "diff",
        f"{golden.path.relative_to(REPO_ROOT)} differs from regenerate "
        f"(committed {len(committed)} B, live {len(expected)} B)",
    )


def check_groups(*, include_build: bool) -> list[Diff]:
    results = []
    for golden in catalog():
        if golden.group == "build" and not include_build:
            continue
        results.append(check_one(golden))
    return results


def update_groups(*, include_build: bool) -> list[Path]:
    written: list[Path] = []
    for golden in catalog():
        if golden.group == "build" and not include_build:
            continue
        text = golden.produce()
        _write_text(golden.path, text)
        written.append(golden.path)
    return written


def run_panel_goldens(*, update: bool) -> int:
    script = REPO_ROOT / "scripts" / "check_panel_goldens.mjs"
    cmd = ["node", str(script)]
    if update:
        cmd.append("--update")
    print(f"+ {' '.join(cmd)}")
    return subprocess.call(cmd, cwd=REPO_ROOT)


def _print_diffs(diffs: list[Diff]) -> int:
    failed = 0
    for diff in diffs:
        rel = diff.golden.path.relative_to(REPO_ROOT)
        if diff.status == "ok":
            print(f"ok   {diff.golden.id:24} {rel}")
        else:
            failed += 1
            print(f"{diff.status:4} {diff.golden.id:24} {diff.detail or rel}")
    return failed


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Check or update committed generated artifacts (goldens)."
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("list", help="List golden artifacts")

    check_p = sub.add_parser("check", help="Regenerate and compare (default: fast set)")
    check_p.add_argument(
        "--all",
        action="store_true",
        help="Also rebuild ground_floor for doors/windows/blinds goldens",
    )
    check_p.add_argument(
        "--skip-panels",
        action="store_true",
        help="Do not run scripts/check_panel_goldens.mjs",
    )

    update_p = sub.add_parser("update", help="Rewrite committed goldens from live regenerate")
    update_p.add_argument(
        "--all",
        action="store_true",
        help="Also rewrite doors/windows/blinds (runs ground_floor.build())",
    )
    update_p.add_argument(
        "--skip-panels",
        action="store_true",
        help="Do not update panel SVG/YAML/manifest",
    )

    args = parser.parse_args(argv)

    if args.cmd == "list":
        for golden in catalog():
            rel = golden.path.relative_to(REPO_ROOT)
            note = f" — {golden.note}" if golden.note else ""
            print(f"{golden.group:5}  {golden.id:24}  {rel}{note}")
        print("node   panels                   docs/panels/*  (scripts/check_panel_goldens.mjs)")
        print(
            "other  electrical_global_ids    "
            "inputs/ground_floor/electrical_global_ids.json  "
            "(python -m blueprints.electrical_fixtures update)"
        )
        return 0

    if args.cmd == "check":
        panel_status = 0
        if not args.skip_panels:
            panel_status = run_panel_goldens(update=False)
        diffs = check_groups(include_build=args.all)
        failed = _print_diffs(diffs)
        if failed or panel_status:
            print(
                "\nGoldens out of date. If the change is intentional:\n"
                "  python -m blueprints.goldens update"
                + (" --all" if args.all else "")
            )
            return 1
        print("all goldens ok")
        return 0

    if args.cmd == "update":
        written = update_groups(include_build=args.all)
        for path in written:
            print(f"wrote {path.relative_to(REPO_ROOT)}")
        panel_status = 0
        if not args.skip_panels:
            panel_status = run_panel_goldens(update=True)
        if panel_status:
            return panel_status
        print(f"updated {len(written)} python goldens" + (" + panels" if not args.skip_panels else ""))
        return 0

    return 2


if __name__ == "__main__":
    raise SystemExit(main())
