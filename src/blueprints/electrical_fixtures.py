"""Electrical field-device inventory: GlobalId lock and consistency report.

Covers ``bedroom-1.11.yaml`` and every ``electrical-<room>.yaml``. Home joins
on IFC ``GlobalId`` ([docs/Home.md](../../docs/Home.md)); the checked-in
snapshot locks those ids against accidental rename or drop.

Commands::

    python -m blueprints.electrical_fixtures update   # rewrite the snapshot
    python -m blueprints.electrical_fixtures verify   # exit 1 on drop/mutate
    python -m blueprints.electrical_fixtures report   # consistency findings

Docs: ``docs/electrical/Consistency.md``.
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Iterable

from yaml_ifc.ids import derived_global_id, global_id

from blueprints.fixture_overrides import DEVICE_LISTS, load_fixture_document

REPO_ROOT = Path(__file__).resolve().parents[2]
INPUTS = REPO_ROOT / "inputs" / "ground_floor"
SNAPSHOT_PATH = INPUTS / "electrical_global_ids.json"

# Gutter heating and similar live in electricAppliances on some room files.
INVENTORY_LISTS = (*DEVICE_LISTS, "electricAppliances")

SNAPSHOT_DOC = (
    "Stable IFC GlobalIds for ground-floor electrical field devices. "
    "Home joins on these ids (docs/Home.md). Removing or changing an "
    "existing GlobalId breaks downstream consumers and needs an intentional "
    "update: python -m blueprints.electrical_fixtures update"
)


@dataclass(frozen=True)
class Fixture:
    """One electrical field device as loaded from a room YAML."""

    id: str
    list: str
    source: str
    space: str | None
    global_id: str
    controls: tuple[str, ...] = ()
    question: str | None = None
    position_unknown: bool = False
    explicit_global_id: str | None = None


@dataclass
class ConsistencyReport:
    """Non-destructive findings. Unknowns stay findings, never silent fixes."""

    fixture_count: int = 0
    unresolved_controls: list[dict[str, str]] = field(default_factory=list)
    orphan_lights: list[dict[str, str]] = field(default_factory=list)
    switches_without_controls: list[dict[str, str]] = field(default_factory=list)
    missing_tags: list[dict[str, str]] = field(default_factory=list)
    missing_rooms: list[dict[str, str]] = field(default_factory=list)
    duplicate_tags: list[dict[str, Any]] = field(default_factory=list)
    open_questions: list[dict[str, str]] = field(default_factory=list)
    position_unknown: list[dict[str, str]] = field(default_factory=list)

    def finding_counts(self) -> dict[str, int]:
        return {
            "unresolved_controls": len(self.unresolved_controls),
            "orphan_lights": len(self.orphan_lights),
            "switches_without_controls": len(self.switches_without_controls),
            "missing_tags": len(self.missing_tags),
            "missing_rooms": len(self.missing_rooms),
            "duplicate_tags": len(self.duplicate_tags),
            "open_questions": len(self.open_questions),
            "position_unknown": len(self.position_unknown),
        }

    def total_findings(self) -> int:
        return sum(self.finding_counts().values())


def device_source_paths() -> list[Path]:
    """Bedroom first, then every per-room electrical file, sorted by room."""
    bedroom = INPUTS / "bedroom-1.11.yaml"
    rooms = sorted(INPUTS.glob("electrical-*.yaml"))
    paths = ([bedroom] if bedroom.is_file() else []) + rooms
    if not paths:
        raise FileNotFoundError(f"no electrical device YAMLs under {INPUTS}")
    return paths


def _pset_props(element: dict) -> dict:
    found: dict[str, Any] = {}
    for group in element.get("PropertySets") or []:
        if group.get("Name") == "Pset_YamlIfc":
            found.update(group.get("Properties") or {})
    return found


def _parse_controls(raw: Any) -> tuple[str, ...]:
    if raw is None:
        return ()
    return tuple(part.strip() for part in str(raw).split(",") if part.strip())


def iter_fixtures(paths: Iterable[Path] | None = None) -> list[Fixture]:
    """Load every electrical field device (with edit-mode overrides applied)."""
    out: list[Fixture] = []
    for path in paths if paths is not None else device_source_paths():
        doc = load_fixture_document(path)
        for list_name in INVENTORY_LISTS:
            for element in doc.get(list_name) or []:
                props = _pset_props(element)
                yaml_id = str(element.get("id") or "").strip()
                explicit = element.get("GlobalId")
                explicit_text = str(explicit).strip() if explicit else None
                out.append(
                    Fixture(
                        id=yaml_id,
                        list=list_name,
                        source=path.name,
                        space=(str(element["ContainedInStructure"]).strip()
                               if element.get("ContainedInStructure") else None),
                        global_id=global_id(yaml_id, explicit_text) if yaml_id else "",
                        controls=_parse_controls(props.get("Controls")),
                        question=(str(props["Question"]).strip()
                                  if props.get("Question") else None),
                        position_unknown=bool(props.get("PositionUnknown")),
                        explicit_global_id=explicit_text,
                    )
                )
    return out


def current_global_ids(fixtures: list[Fixture] | None = None) -> dict[str, str]:
    """Map yaml id → GlobalId. Duplicate ids keep the first and are reported separately."""
    mapping: dict[str, str] = {}
    for fixture in fixtures if fixtures is not None else iter_fixtures():
        if not fixture.id or fixture.id in mapping:
            continue
        mapping[fixture.id] = fixture.global_id
    return mapping


def load_snapshot(path: Path | None = None) -> dict[str, str]:
    data = json.loads((path or SNAPSHOT_PATH).read_text(encoding="utf-8"))
    ids = data.get("ids")
    if not isinstance(ids, dict) or not ids:
        raise ValueError(f"{path or SNAPSHOT_PATH}: missing non-empty 'ids' map")
    return {str(key): str(value) for key, value in ids.items()}


def write_snapshot(path: Path | None = None, fixtures: list[Fixture] | None = None) -> dict[str, str]:
    mapping = current_global_ids(fixtures)
    payload = {
        "_doc": SNAPSHOT_DOC,
        "ids": {key: mapping[key] for key in sorted(mapping)},
    }
    target = path or SNAPSHOT_PATH
    target.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return mapping


@dataclass(frozen=True)
class GlobalIdDiff:
    """Diff of the locked snapshot against the current inventory."""

    dropped: dict[str, str]
    mutated: dict[str, tuple[str, str]]
    added: dict[str, str]

    def ok(self) -> bool:
        return not self.dropped and not self.mutated


def diff_global_ids(
    snapshot: dict[str, str] | None = None,
    current: dict[str, str] | None = None,
) -> GlobalIdDiff:
    locked = snapshot if snapshot is not None else load_snapshot()
    live = current if current is not None else current_global_ids()
    dropped = {key: locked[key] for key in locked if key not in live}
    mutated = {
        key: (locked[key], live[key])
        for key in locked
        if key in live and locked[key] != live[key]
    }
    added = {key: live[key] for key in live if key not in locked}
    return GlobalIdDiff(dropped=dropped, mutated=mutated, added=added)


def build_consistency_report(fixtures: list[Fixture] | None = None) -> ConsistencyReport:
    """Report inconsistencies without inventing or fixing electrical facts."""
    records = fixtures if fixtures is not None else iter_fixtures()
    report = ConsistencyReport(fixture_count=len(records))
    by_id: dict[str, list[Fixture]] = defaultdict(list)
    for fixture in records:
        by_id[fixture.id].append(fixture)

    known_ids = {fixture.id for fixture in records if fixture.id}

    for fixture_id, copies in sorted(by_id.items()):
        if not fixture_id:
            continue
        if len(copies) > 1:
            report.duplicate_tags.append(
                {
                    "id": fixture_id,
                    "count": len(copies),
                    "sources": sorted({copy.source for copy in copies}),
                }
            )

    controlled: set[str] = set()
    for fixture in records:
        if not fixture.id:
            report.missing_tags.append(
                {"source": fixture.source, "list": fixture.list, "detail": "empty yaml id"}
            )
        if not fixture.space:
            report.missing_rooms.append(
                {
                    "id": fixture.id or "(empty)",
                    "source": fixture.source,
                    "list": fixture.list,
                }
            )
        if fixture.question:
            report.open_questions.append(
                {
                    "id": fixture.id,
                    "source": fixture.source,
                    "question": fixture.question,
                }
            )
        if fixture.position_unknown:
            report.position_unknown.append(
                {"id": fixture.id, "source": fixture.source, "list": fixture.list}
            )
        if fixture.list == "switchingDevices":
            if not fixture.controls:
                report.switches_without_controls.append(
                    {"id": fixture.id, "source": fixture.source}
                )
            for target in fixture.controls:
                controlled.add(target)
                if target not in known_ids:
                    report.unresolved_controls.append(
                        {
                            "switch": fixture.id,
                            "target": target,
                            "source": fixture.source,
                        }
                    )

    for fixture in records:
        if fixture.list != "lightFixtures":
            continue
        if fixture.id in controlled:
            continue
        report.orphan_lights.append(
            {
                "id": fixture.id,
                "source": fixture.source,
                "note": (
                    "not listed in any switch Controls; "
                    "bedroom 1.11 bindings live outside Controls — see Questions.md / Home"
                    if fixture.source.startswith("bedroom")
                    else "not listed in any switch Controls"
                ),
            }
        )

    return report


def format_report(report: ConsistencyReport) -> str:
    """Concise human-readable consistency report."""
    counts = report.finding_counts()
    lines = [
        f"Electrical consistency report ({report.fixture_count} fixtures)",
        "",
        "Counts:",
    ]
    for key, value in counts.items():
        lines.append(f"  {key}: {value}")
    lines.append("")
    lines.append(
        "Findings are informational. Do not invent cable numbers, rooms, or "
        "Controls targets; open items stay in docs/electrical/Questions.md."
    )

    def section(title: str, rows: list[dict[str, Any]], render) -> None:
        if not rows:
            return
        lines.append("")
        lines.append(f"## {title} ({len(rows)})")
        for row in rows:
            lines.append(f"  - {render(row)}")

    section(
        "Unresolved Controls targets",
        report.unresolved_controls,
        lambda r: f"{r['switch']} → {r['target']} ({r['source']})",
    )
    section(
        "Orphan lights (no Controls reference)",
        report.orphan_lights,
        lambda r: f"{r['id']} ({r['source']}): {r['note']}",
    )
    section(
        "Switches without Controls",
        report.switches_without_controls,
        lambda r: f"{r['id']} ({r['source']})",
    )
    section(
        "Missing tags (empty yaml id)",
        report.missing_tags,
        lambda r: f"{r['source']} / {r['list']}: {r['detail']}",
    )
    section(
        "Missing rooms (no ContainedInStructure)",
        report.missing_rooms,
        lambda r: f"{r['id']} ({r['source']} / {r['list']})",
    )
    section(
        "Duplicate tags",
        report.duplicate_tags,
        lambda r: f"{r['id']} ×{r['count']} in {', '.join(r['sources'])}",
    )
    section(
        "Open questions (Pset_YamlIfc.Question)",
        report.open_questions,
        lambda r: f"{r['id']} ({r['source']}): {r['question']}",
    )
    section(
        "Position unknown (no body)",
        report.position_unknown,
        lambda r: f"{r['id']} ({r['source']} / {r['list']})",
    )
    if report.total_findings() == 0:
        lines.append("")
        lines.append("No consistency findings.")
    return "\n".join(lines) + "\n"


def format_verify_failure(diff: GlobalIdDiff) -> str:
    lines = [
        "Electrical GlobalId lock failed.",
        "",
        "Removing or changing an existing GlobalId breaks downstream consumers",
        "(Home joins on these ids — docs/Home.md).",
        "If the change is intentional, refresh the snapshot:",
        "  python -m blueprints.electrical_fixtures update",
        "",
    ]
    if diff.dropped:
        lines.append(f"Dropped ({len(diff.dropped)}):")
        for key in sorted(diff.dropped):
            lines.append(f"  - {key}: was {diff.dropped[key]}")
        lines.append("")
    if diff.mutated:
        lines.append(f"Mutated ({len(diff.mutated)}):")
        for key in sorted(diff.mutated):
            was, now = diff.mutated[key]
            lines.append(f"  - {key}: was {was}, now {now}")
        lines.append("")
    if diff.added:
        lines.append(
            f"Added since snapshot ({len(diff.added)}) — run update to include them:"
        )
        for key in sorted(diff.added):
            lines.append(f"  - {key}: {diff.added[key]}")
        lines.append("")
    return "\n".join(lines)


def _cmd_update(_: argparse.Namespace) -> int:
    mapping = write_snapshot()
    print(f"Wrote {SNAPSHOT_PATH.relative_to(REPO_ROOT)} ({len(mapping)} fixtures)")
    return 0


def _cmd_verify(_: argparse.Namespace) -> int:
    fixtures = iter_fixtures()
    # Sanity: every non-empty id must match the pure derived GlobalId unless
    # the YAML stored an explicit one (house files store none today).
    for fixture in fixtures:
        if not fixture.id:
            continue
        expected = (
            fixture.explicit_global_id
            if fixture.explicit_global_id
            else derived_global_id(fixture.id)
        )
        if fixture.global_id != expected:
            print(
                f"internal GlobalId mismatch for {fixture.id}: "
                f"{fixture.global_id} != {expected}",
                file=sys.stderr,
            )
            return 1
    diff = diff_global_ids(current=current_global_ids(fixtures))
    if diff.ok() and not diff.added:
        print(f"OK: {len(load_snapshot())} electrical GlobalIds match the snapshot")
        return 0
    # Additions alone still fail verify so the snapshot stays complete; the
    # pytest lock only asserts dropped/mutated (see test).
    print(format_verify_failure(diff), file=sys.stderr)
    return 1


def _cmd_report(args: argparse.Namespace) -> int:
    report = build_consistency_report()
    text = format_report(report)
    if args.json:
        payload = {
            "fixture_count": report.fixture_count,
            "counts": report.finding_counts(),
            "unresolved_controls": report.unresolved_controls,
            "orphan_lights": report.orphan_lights,
            "switches_without_controls": report.switches_without_controls,
            "missing_tags": report.missing_tags,
            "missing_rooms": report.missing_rooms,
            "duplicate_tags": report.duplicate_tags,
            "open_questions": report.open_questions,
            "position_unknown": report.position_unknown,
        }
        print(json.dumps(payload, indent=2, ensure_ascii=False))
    else:
        print(text, end="")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n", 1)[0])
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("update", help="Rewrite the checked-in GlobalId snapshot")
    sub.add_parser("verify", help="Fail if a locked GlobalId was dropped or mutated")
    report = sub.add_parser("report", help="Print the electrical consistency report")
    report.add_argument("--json", action="store_true", help="Emit JSON instead of text")
    args = parser.parse_args(argv)
    if args.command == "update":
        return _cmd_update(args)
    if args.command == "verify":
        return _cmd_verify(args)
    if args.command == "report":
        return _cmd_report(args)
    parser.error(f"unknown command {args.command}")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
