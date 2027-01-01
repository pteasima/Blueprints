# Electrical consistency and GlobalId lock

Home joins on IFC `GlobalId` for electrical devices ([Home.md](../Home.md)). This repo keeps a checked-in snapshot of those ids and a non-destructive consistency report over the room device YAMLs.

## GlobalId lock

Snapshot: [`inputs/ground_floor/electrical_global_ids.json`](../../inputs/ground_floor/electrical_global_ids.json).

Each entry is `yaml id → GlobalId`. Today every id is the pure derived GUID from `yaml-ifc:` + the YAML `id` (`vendor/yaml-ifc/yaml_ifc/ids.py`). The house files store no explicit `GlobalId`.

**Removing or changing an existing GlobalId breaks downstream consumers** (Home’s bindings and live state). Do not rename a YAML `id` of an element Home might reference without preserving the `GlobalId`. The scheme in [Naming.md](Naming.md) is still only a proposal.

```bash
# Refresh the snapshot after an intentional add/rename/delete
python -m blueprints.electrical_fixtures update

# Fail if a locked id was dropped or its GlobalId mutated (also fails on
# new ids not yet in the snapshot, so the file stays complete)
python -m blueprints.electrical_fixtures verify
```

Pytest: `tests/test_electrical_global_ids.py` asserts every locked id is still present with the same GlobalId. New fixtures are allowed by that test; run `update` so verify and the snapshot stay in sync.

## Consistency report

```bash
python -m blueprints.electrical_fixtures report
python -m blueprints.electrical_fixtures report --json
```

Covers `bedroom-1.11.yaml` and every `electrical-<room>.yaml` (with edit-mode overrides applied). Findings only — the report does **not** invent cable numbers, rooms, or Controls targets. Open design questions stay in [Questions.md](Questions.md).

| Finding | Meaning |
| --- | --- |
| `unresolved_controls` | A switch `Controls` entry names an id that is not in the inventory. |
| `orphan_lights` | A light is not listed in any switch’s `Controls`. Bedroom 1.11 has no `Controls` lists yet (bindings live elsewhere); those lights show up here on purpose. |
| `switches_without_controls` | A `switchingDevices` row has an empty or missing `Controls` property. |
| `missing_tags` | Empty YAML `id` (the findable tag — see [Naming.md](Naming.md)). |
| `missing_rooms` | No `ContainedInStructure`. |
| `duplicate_tags` | The same YAML `id` appears more than once across the device files. |
| `open_questions` | `Pset_YamlIfc.Question` is set (same items as [Questions.md](Questions.md)). |
| `position_unknown` | Soupis row with no plan position (`PositionUnknown`); no body. |

Pytest: `tests/test_electrical_consistency.py` checks the report runs and that hard structural errors (missing tags/rooms, duplicate ids, unresolved Controls) stay empty on current `main`. Soft findings (orphans, open questions) are allowed and printed by the script.
