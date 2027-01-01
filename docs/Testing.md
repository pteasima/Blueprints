# Testing and goldens

Regression safety net for generated artifacts, the Python suite, and the viewer.
Design history and the invariant-vs-copy plan: [TestSuitePlan.md](TestSuitePlan.md).

## Quick commands

```bash
source .venv/bin/activate

# Python suite (async non-blocking CI lane — see AGENTS.md)
python -m pytest
python -m pytest -m 'not slow'          # skip gmsh / full-build goldens

# Fast goldens: regenerate committed JSON/YAML/SVG and compare
python -m blueprints.goldens check
python -m blueprints.goldens list

# Intentional update after an inputs/ or generator change
python -m blueprints.goldens update
python -m blueprints.goldens update --all   # also doors/windows/blinds and joint 2D

# Visual goldens (Playwright + Pillow). Needs the viewer build and hub HTML.
python3 scripts/build-preview-hub.py
node scripts/visual_goldens.mjs
node scripts/visual_goldens.mjs --update

# Panels only (same code path as scripts/generate_panels.mjs)
node scripts/check_panel_goldens.mjs
node scripts/check_panel_goldens.mjs --update

# Electrical GlobalId lock (Home join key)
python -m blueprints.electrical_fixtures update

# Viewer JS unit tests + Playwright smokes (viewer-js workflow)
cd src/blueprints/viewer && npm ci && npm run build
for f in *.test.mjs; do node "$f" || exit 1; done
cd ../../..
python3 scripts/build-preview-hub.py
node scripts/smoke-pages-hub.mjs
node scripts/smoke-panels.mjs
node scripts/smoke-switch-lab.mjs
node scripts/smoke-viewer-framing.mjs
```

## What is covered

| Area | How | CI |
| --- | --- | --- |
| `docs/models/*.cables.json`, scenes, parts, IFC index, hub manifest, layers roster | `python -m blueprints.goldens check` | `tests` (pytest) + can run standalone |
| `docs/models/ground_floor.{doors,windows,blinds}.json` | goldens `--all` / `@pytest.mark.slow` via `build()` meta | `tests` (slow) |
| `docs/panels/*.{svg,yaml}`, `docs/panels/manifest.json` | `scripts/check_panel_goldens.mjs` | `viewer-js` |
| Electrical GlobalIds | `tests/test_electrical_global_ids.py` | `tests` |
| Model geometry / YAML invariants | `tests/*.py` | `tests` (async) |
| Viewer core logic | `src/blueprints/viewer/*.test.mjs` | `viewer-js` |
| Panel hardware generator | `src/blueprints/panels/**/*.test.mjs` | `viewer-js` |
| Pages hub + panels + switch-lab smoke | `scripts/smoke-pages-hub.mjs` (+ existing smokes) | `viewer-js` |
| Committed GLB structural digests | `tests/goldens/meshes/*.digest.json` | `tests` |
| Generated hub HTML | `tests/goldens/preview-hub.html` | `tests` |
| Joint SVG/DXF regenerate | `tests/goldens/obyvak_joint.*` | `tests` (`--all` / slow) |
| Camera framing, phone toolbar and safe areas | \`scripts/smoke-viewer-framing.mjs\` (\`VIEWER_OUT\` saves screenshots; \`VIEWER_BASE_URL\` checks a preview) | \`viewer-js\` |
| Pages screenshots | `tests/goldens/visual/*.png` | `viewer-js` |
| GLB triangle budget | `scripts/model_budget.mjs` | `model-budget` |
| Viewer bundle size | `scripts/bundle_budget.mjs` | `viewer-js` |

## Mesh digests

GLB / USDZ / STEP / STL are not compared as raw bytes. STEP embeds a timestamp;
ezdxf writes GUIDs and Julian dates; sibling section paths can swap order.
`python -m blueprints.mesh_digest <file>` prints a normalized digest: node tree,
vertex and triangle counts, bounds rounded to 0.1 mm in glTF metres, materials,
and a position hash. USDZ is digested from the crate (mesh points, faces, bounds),
not the zip bytes. House USDZ files are not committed; the digest is covered by
`tests/test_mesh_digest.py`.

## What is not byte-compared

- **`exports/**` STEP/STL/GLB** — gitignored. Digest helpers cover the formats;
  committed Pages GLBs are the mesh goldens.
- **`docs/index.html`** — gitignored. The golden is `tests/goldens/preview-hub.html`.
- **Stale 2D sheets** — `exports/obyvak_elevation`, `obyvak_eave_left`, and
  `obyvak_section` currently differ from a fresh regenerate (the model gained
  layers the committed SVG does not have). They are not regenerate-goldens until
  those drawings are exported again. Joint SVG/DXF do match after order and
  timestamp normalization.

## Visual goldens

`scripts/visual_goldens.mjs` screenshots the hub, `panels.html` at phone
(390×844) and desktop (1280×800), Switch Lab, and the obyvak viewer. Compare
allows a 12-level channel delta and at most 0.4% mismatched pixels (2% for the
WebGL viewer). The viewer shot waits until the GLB has parsed, so
`docs/models/obyvak.glb` must be a real LFS object, not a pointer. Update with
`--update` after an intentional UI change.

## Updating goldens

1. Change inputs or the generator.
2. Review the live vs committed diff (`goldens check` prints paths).
3. Run `python -m blueprints.goldens update` (add `--all` if door/window/blind
   motions changed after a model edit that you already exported).
4. Commit the regenerated files in the same PR as the cause.

Do not hand-edit generated panel SVG/YAML or the IFC/cables JSON. Normalize only
true nondeterminism at the source (today the generators are deterministic; there
are no timestamp fields in these goldens).

## Inventory notes (2026-12-29)

Already strong before this net: session fixtures in `tests/conftest.py`, YAML
round-trip, electrical GlobalId lock, door/window equality against committed
JSON in `test_ground_floor.py`, ~35 viewer `*.test.mjs` files, Playwright smokes
for switch inspector / Home mock / switch lab / panels, bundle and model budgets.

Gaps this net closes: one command to regenerate-and-compare every committed
JSON/SVG sidecar; panel byte goldens; hub pages smoke; i18n and outboxDrain
unit tests; docs for update workflow.
