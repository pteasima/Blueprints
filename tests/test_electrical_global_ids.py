"""Lock electrical IFC GlobalIds against accidental churn (docs/Home.md)."""

from __future__ import annotations

import json
from pathlib import Path

from blueprints.electrical_fixtures import (
    SNAPSHOT_PATH,
    current_global_ids,
    diff_global_ids,
    iter_fixtures,
    load_snapshot,
    write_snapshot,
)
from yaml_ifc.ids import derived_global_id

ROOT = Path(__file__).resolve().parents[1]


def test_snapshot_file_is_checked_in_and_non_empty():
    assert SNAPSHOT_PATH.is_file(), (
        f"missing {SNAPSHOT_PATH.relative_to(ROOT)}; "
        "run: python -m blueprints.electrical_fixtures update"
    )
    locked = load_snapshot()
    assert locked
    # Snapshot keys stay sorted for stable diffs.
    data = json.loads(SNAPSHOT_PATH.read_text(encoding="utf-8"))
    assert list(data["ids"]) == sorted(data["ids"])
    assert "GlobalId" in data["_doc"] and "update" in data["_doc"]


def test_electrical_global_ids_match_snapshot():
    """Existing electrical GlobalIds must not be dropped or mutated.

    Home joins on these ids. Renaming or deleting a YAML id changes the
    derived GlobalId and breaks downstream consumers with no error. New
    fixtures may be added; refresh the snapshot with::

        python -m blueprints.electrical_fixtures update
    """
    fixtures = iter_fixtures()
    assert fixtures
    live = current_global_ids(fixtures)
    locked = load_snapshot()
    diff = diff_global_ids(snapshot=locked, current=live)
    assert not diff.dropped, (
        "electrical GlobalIds dropped (breaks Home). "
        "If intentional: python -m blueprints.electrical_fixtures update\n"
        + "\n".join(f"  {k}: was {v}" for k, v in sorted(diff.dropped.items()))
    )
    assert not diff.mutated, (
        "electrical GlobalIds mutated (breaks Home). "
        "If intentional: python -m blueprints.electrical_fixtures update\n"
        + "\n".join(
            f"  {k}: was {was}, now {now}"
            for k, (was, now) in sorted(diff.mutated.items())
        )
    )
    # Every locked id still derives the same GUID from its yaml id (house
    # files store no explicit GlobalId).
    by_id = {f.id: f for f in fixtures if f.id}
    for yaml_id, gid in locked.items():
        assert yaml_id in by_id, yaml_id
        assert by_id[yaml_id].explicit_global_id is None
        assert gid == derived_global_id(yaml_id) == live[yaml_id]


def test_global_id_lock_fails_when_id_dropped_or_mutated(tmp_path):
    live = current_global_ids()
    assert len(live) >= 2
    first, second = sorted(live)[:2]

    dropped = dict(live)
    dropped.pop(first)
    diff = diff_global_ids(snapshot=live, current=dropped)
    assert first in diff.dropped and not diff.mutated

    mutated = dict(live)
    mutated[second] = "0" * 22
    diff = diff_global_ids(snapshot=live, current=mutated)
    assert second in diff.mutated and not diff.dropped
    assert diff.mutated[second] == (live[second], "0" * 22)

    # Round-trip write/load of a temp snapshot stays stable.
    path = tmp_path / "electrical_global_ids.json"
    write_snapshot(path=path)
    assert load_snapshot(path) == live
