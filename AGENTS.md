# Agent notes

Parametric 2D/3D models in Python ([build123d](https://github.com/gumyr/build123d)).
Humans review geometry on the live Pages preview, from a link sent right after
the push (it may still be deploying). Images in chat are optional follow-up, not the review path.

All process for this repo lives in this file. Humans are agents too. Do not add a `CONTRIBUTING.md`; a second process file would drift from this one.

Treat developer-experience friction (especially setting up a local or agent environment) as part of the work. If setup, docs, or the export loop wastes time, fix it in-repo or propose the environment change — do not only work around it for one session. A one-off workaround leaves the next session with the same break.

Petr's long-term plans (layers and IFC groups, edit mode and the inspector, cleanup) are in [docs/Roadmap.md](docs/Roadmap.md). Check it before a refactor, and link the PR there when one of them starts.

## Pull requests

Open every pull request as a draft. A draft means agents are still working. Ready for review means it is the repo owner's turn. Mark a pull request ready only when you have reviewed the diff yourself and the fast checks that ran (`viewer-js`, `model-budget`) are green. The pytest lane is asynchronous and is not a gate (see Tests); do not wait for it before sending the preview link or reporting that the work is done. If another agent launched you, leave the pull request as a draft and report back to that agent instead.

When a pull request branch is behind `main`, rebase that feature branch onto `main` and force-push the feature branch. Do not merge `main` into the feature branch. Pull requests merge to `main` only by squash, so a merge from `main` would fold upstream history into that squash; a rebase keeps the branch a linear stack of its own work. Force-push only the feature branch. The ruleset on `main` blocks force-pushes and deletion. The only exception is a branch that someone else is also committing to, because a rebase would rewrite commits they still have locally.

Model and content pull requests stay open for Petr's review unless he says to merge; do not merge them on your own. Changes to the yaml-ifc schema and to tooling may be merged without waiting for his review. A small docs-only note (for example recording a product Petr chose) may be committed straight to `main` without a pull request.

## One source of truth

The 3D model is the source: 2D drawings and any derived outputs (exports, quantities, labels, tests) are cut, projected or computed from it, and get updated in the same PR when the model changes.
Updating those drawings must not delay the preview link; they can land in a later commit on the same PR. Do not add separate 2D-only geometry to a drawing; only labels and dimensions may be overlaid. Detail drawings match the 3D model exactly, and the house model is exact down to construction details (joints, vapour-brake connections, insulation fill), not just approximately right.

## Document the real world

Model code hides reasons. Every real-world fact the model uses (dimensions, clearances, product specs, design intent such as "the room's visual centre is the false ridge") lives in `docs/` in words, with its source, and code that uses it links to it. Read the relevant docs before building. If the prompt contradicts a documented fact, raise it in bold in the PR and stop rather than follow the prompt. When you notice stale or duplicated docs, or code that should be refactored, propose it in the PR.

Design facts, one file per area: [docs/design/README.md](docs/design/README.md).

Petr's Blueprints 3D house model is built with yaml-ifc.

The house model and the ifc-yaml documents stay in this repo. Home loads the IFC from here; this repo talks to Home's API only as a client. The one exception to "no code import in either direction" is the switch-logic WebAssembly artefact vendored at `vendor/home-core/` — only Cody bumps the pin, after the Home artefact changes, and CI verifies the hashes. The split, that exception, the stable-GlobalId rule, and what does not exist yet: [docs/Home.md](docs/Home.md).

## Modelling rules

- Write repo content in English: code, commits, pull request titles and descriptions, and prompts to other agents, even when Petr and the assistant talk in Czech. Drawings and images for contractors are the exception and are in Czech.
- Do Blueprints model tasks with the egm process, not as direct executor edits (Petr, 2026-12-02): a design doc, then a fresh agent implements it, then a fresh reviewer checks it.
- Model only what Petr agreed. When an agreed design leaves a detail unresolved (for example where an outlet goes), leave it out and mark it `open:` in the docs; do not change other finished elements, such as Silestone cladding, to solve it.
- Model kitchen cabinets and living-room furniture parametrically, so that changing a dimension automatically updates drawers, fronts and similar details.
- For tiling models and drawings, a quick and efficient result is enough: a floor plan plus one elevation per wall, without many extra views.
- List every change to living-room furniture dimensions or module orientations explicitly in the report to Petr, not only in the pull request notes.

## Measure first

Prefer building the model and measuring it over hand calculation. Use code and tests to get numbers, and use reasoning to decide what to try next. Do not derive millimetre values by hand when the model can report them. Example: start tiling from the reference corner at level zero, build, measure the far corner, then shift.

## Sanity bounds

When a task builds something and reports resulting values, compare them against the plausible range the prompt gives, or an obvious physical range. Flag anything outside that range as a question in the pull request. Do not accept it silently.

## Plan first

If the prompt asks for a plan first, post the plan on the draft pull request and stop. Otherwise build.

## Over the estimate

If the work clearly exceeds the estimate given in the prompt, push what you have and summarise where you are stuck instead of continuing.

## Environment

Any local or agent environment on Ubuntu/Debian with Python 3.12 and Node 24 can use the bootstrap below. It creates `.venv`, installs the Python development dependencies, enables Git LFS, and builds the viewer. The script keeps its original filename, but it is not specific to hosted agents.

```bash
bash scripts/cloud-agent-install.sh
```

Then:

```bash
source .venv/bin/activate
```

Install also enables **Git LFS** (`docs/models/*.glb`). Pull with LFS available so mesh pointers resolve.

## Export and the preview link

After creating or changing a model, export, push, and send the preview link right away, even while `pages-content` is still deploying (optionally say it is still deploying). Do not wait for 2D plans, renders, viewer drawings or other images before that message.

```bash
source .venv/bin/activate
python -m blueprints.export <model>
```

Example: `python -m blueprints.export ground_floor`

Re-exporting unchanged sources reuses `.cache/export/` (gitignored): the previous STEP, STL, GLB, HTML and viewer sidecars are copied back, so the CAD build and tessellation are skipped. The key is a hash of `models/`, `src/blueprints/`, `vendor/yaml-ifc/`, `inputs/`, `scripts/` and `pyproject.toml`. Bypass with `--no-cache` or `BLUEPRINTS_NO_CACHE=1`. `--profile` prints wall-clock time for the main stages.

Solids land in `exports/<model>/` as STEP/STL plus USDZ/GLB/HTML for the viewer. 2D modules (`obyvak_section`, `obyvak_elevation`) still write layered SVG/DXF/PNG. The HTML viewer is a self-contained offline WebGL page (embedded GLB + custom Three.js shell) with part toggles, camera presets, and scene drawings; USDZ remains for Quick Look/AR. Contractor plates — labels, dimensions, a named orthographic scene — come from the viewer **Drawing** button (PNG and PDF of that view).

The first reply after the push is a plain explanation of what was done, plus the preview URL. If that explanation would benefit from extra images (2D plans, renders, a viewer drawing), say you are continuing to work on those. Unless he asks to cancel that work, send the images later. Images must never block the preview link. For a model change, a rendered image is a standard follow-up: send it after the preview link, not instead of it. If you do later send a drawing, capture the viewer drawing, not a hidden-line dump of the solid.

The viewer **Measure** tool (top bar, next to AR) is **experimental** and will be developed further — do not treat its current UX/snap behavior as a stable contract when changing the viewer. See `src/blueprints/viewer/README.md`.

A failed optional PNG or render does not block the preview link or the first reply. If a 2D module's own export fails, fix the export so the model is published, then send the link.

### Viewer performance budget (required after changing the ground floor)

The viewer must stay fast on an iPhone. Before you add or change furniture, fixtures or other elements, read the modeling rules in [docs/viewer/Performance.md](docs/viewer/Performance.md#modeling-rules-and-budget): triangles and faces per element, few shared materials, no needless tiny elements, moving parts as their own nodes, heavy repeated detail in its own on-demand layer. After an export, run `node scripts/model_budget.mjs`; the `model-budget` workflow runs it on pull requests too and fails when the GLB is over budget. Raise a limit only on purpose and say why in the pull request.

### Preview site from chat (required after every 3D change)

A chat conversation may not be able to open a USDZ tile or an artifact path. Export updates the Pages **inputs** (not the live site by itself):

- `docs/models/<id>.glb` (+ `.usdz`) — Git LFS (overwrite in place; do not version-stack copies)
- `docs/models/manifest.json` — hub labels / order
- `docs/index.html` — **generated locally and by CI; gitignored** — do not commit it

**Production** (pushes to `main` only):

```text
preview_url: https://pteasima.github.io/Blueprints/
```

**PR / agent previews** (one URL per open PR; does not overwrite other agents):

```text
https://pteasima.github.io/Blueprints/pr-preview/pr-<N>/
```

Publishing is automatic. Pushing the PR branch, or opening or closing the PR, runs `pages-content`. That workflow writes `pr-preview/pr-<N>/` and deploys GitHub Pages. A push to `main` updates the production site. Closing or merging the PR deletes that preview; every publish also prunes any leftover closed-PR folders so the Pages artifact cannot grow without bound (Pages has no incremental deploys — see [docs/Pages.md](docs/Pages.md#pruning-closed-pr-previews)). `pages-content` and `pages` share the `pages-site` concurrency group with `cancel-in-progress: false` and `queue: max` so a PR close cannot cancel a pending `main` deploy (the default `queue: single` used to). Production root publishes rebuild from live `origin/main` (or refuse to overwrite a newer stamped tip) — see [docs/Pages.md](docs/Pages.md#concurrency-pages-site-group). Export’s printed `preview_url` is still the production root (no PR context locally).

Do not wait for `pages-content` to finish: right after the push, send the explanation of what was done with the PR preview URL, even if it is not serving the change yet (optionally say it is still deploying). Do not hold that message for images.

```text
https://pteasima.github.io/Blueprints/pr-preview/pr-<N>/
```

Do not ask the user to open Actions, compare file URLs, hard-refresh, or look at a second pull request. They only wait to be told it is ready.

A feature-branch push publishes the open PR even when GitHub does not deliver `pull_request` for that commit. Some agent tokens cannot `workflow_dispatch` this workflow (API 403). Do not open another PR to force a deploy. If no `pages-content` run appears, the branch is missing the feature-branch push trigger in `.github/workflows/pages-content.yml` — get that trigger onto the branch and push again.

Hub links open **web viewers** (`viewer/?m=<id>`). In Safari, use the viewer’s **AR** control for Quick Look.

One-time enable:

1. https://github.com/pteasima/Blueprints/settings/pages → Source = **GitHub Actions** → Save.
2. **Settings → Actions → General → Workflow permissions** → **Read and write** (so `pages-content` can update the `pages-site` branch).
3. **Settings → Environments → github-pages → Deployment branches** → **All branches** (PR preview deploys run from `pull_request` jobs; a `main`-only allowlist blocks them).

Agent tokens without repository administration rights cannot change those settings (API 403). Override the printed production URL with `BLUEPRINTS_PAGES_URL` if needed. Skip site file updates with `BLUEPRINTS_SKIP_PREVIEW_SITE=1`.

Add more models later via more GLBs (+ USDZs) and manifest rows — one hub page. Hub entries are web-viewer links only.

USDZ is a zip **container** of a binary `.usdc` crate (`UsdUtils.CreateNewARKitUsdzPackage`). Quick Look opens the `.usdz` file itself — never unzip it. The **viewer** can generate a view-matched USDZ in-browser for Safari AR; the hub does not embed USDZ.

Author USDZ in **metres** (`metersPerUnit = 1`) with the mesh sitting on Y=0. RealityKit often ignores `metersPerUnit`, so millimetre CAD numbers look like kilometres in AR (Object mode still auto-fits). Models whose real span exceeds 2 m are uniformly scaled to a ~0.45 m tabletop so iPad AR can find a plane; add Apple's `Preliminary_AnchoringAPI` (horizontal plane).

## Tests

How to run and update the suite and goldens: [docs/Testing.md](docs/Testing.md).
Design history: [docs/TestSuitePlan.md](docs/TestSuitePlan.md).

```bash
source .venv/bin/activate
python -m pytest
python -m blueprints.goldens check          # regenerate committed sidecars and compare
python -m blueprints.goldens update         # intentional snapshot refresh
node scripts/visual_goldens.mjs             # Pages screenshot goldens
```

GitHub Actions runs the pytest suite on pull requests, on pushes to `main`, and on `workflow_dispatch`, with a read-only token (`permissions: contents: read`). The workflow (`.github/workflows/tests.yml`) has its own concurrency group (`tests-${{ github.ref }}`) and never shares the `pages-site` group, so it cannot block or cancel PR previews or production deploys.

This pytest lane is asynchronous and non-blocking. A pull request is done once it is pushed, the preview link has been sent (see [Export and the preview link](#export-and-the-preview-link)), and the fast path-filtered checks that apply (`viewer-js`, `model-budget`) have been considered. Do not wait for the pytest lane. It writes JUnit XML and a short failing-test list to the job summary so a failure listener can read the names without watching the log.

The suite was paused on 2026-11-11 (`gh workflow disable tests.yml`) after Ubuntu apt mirrors failed the Cairo install. `cairosvg` is lazy-imported; the Cairo/GLU apt step is now retried and cached so those flakes do not fail the run. The workflow file is on `main` again as this non-blocking lane; if GitHub still has it disabled, enable it with `gh workflow enable tests.yml`.

The viewer's JS tests (`src/blueprints/viewer/*.test.mjs`) run in the separate `viewer-js` workflow, which needs only Node. It also builds the viewer bundle, checks its size budget (`scripts/bundle_budget.mjs`, [docs/viewer/Performance.md](docs/viewer/Performance.md#bundle-size-and-code-splitting)), verifies the vendored Home core pin (`scripts/home_core_pin.mjs verify`, [docs/Home.md](docs/Home.md)), checks panel goldens (`scripts/check_panel_goldens.mjs`), and smokes the hub / panels / switch-lab pages. That workflow, and `model-budget`, are the fast checks; they are not the pytest lane.

The viewer bundle is built, never committed: `npm ci && npm run build` in `src/blueprints/viewer` (the install script does it) writes `dist/` for the Pages site and `viewer.iife.js` for the offline HTML export, and `pages-content` builds it in CI. Rebuild after editing viewer JS before a local preview or export.

Default to **asking the human to test UI changes manually** (especially phone / Safari / Quick Look). Do **not** start `computerUse` / GUI walkthroughs unless the human asks for that, or a non-UI bug needs interactive reproduction after automated checks fail. Prefer `pytest`, export smoke, and the live Pages URL for verification. The agent desktop cannot stand in for a phone, Safari, or Quick Look.

