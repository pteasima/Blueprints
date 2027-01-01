# Home

Source: Petr, 2026-11-11, in Nerd's chat. This note records that decision. It supersedes the unmerged 2026-11-07 intent in pull request #91, which planned a later one-time move of the house model and the IFC spec into [Home](https://github.com/pteasima/Home). Do not merge #91 as written. The model stays here.

Petr: "blueprints is the right place for the house model, including the ifc spec, even though it includes the ifc spec." Electrical panels will also be modelled here with the IFC spec. Physical things belong in this repo.

[Home](https://github.com/pteasima/Home) only cares about the IFC, not the CAD model, and loads the ifc-yaml documents and the generated IFC from this repo as a data dependency. It should pin a Blueprints version (a tag or a commit), not track `main`.

Home's side of the split is in that private repo's `Spec.md`.

## Two-way relationship, not a code cycle

Data (the IFC) flows from this repo to Home at build time. Control and live state flow the other way at runtime, through Home's API. There is no code import in either direction, with one recorded exception below.

This repo consumes the Home API only as a client, to render and control home state in the viewer. Home owns the API schema and contract (for example OpenAPI or JSON Schema). Codegen here is optional. Petr: "Home happens to have the API component, but Blueprints is just a client connecting to it." The person implementing the client can read the Home API docs; there does not have to be a code dependency.

The viewer must keep working when no Home instance is running.

### Switch logic pin (`vendor/home-core/`)

Petr, 2026-12-04, in Cody's chat (t916u): "Blueprints imports the C from Home to run locally in the website." That is a deliberate exception to the no-code-import rule, so the viewer's switch controls can run the same state machine as the firmware, even when Home is unreachable.

The imported artefact is the committed WebAssembly build in Home's `core/wasm/artifact/` (`HomeCore.wasm`, `HomeCore.mjs`, `HomeCore.d.mts`, `SwitchBindings.json`, `SwitchGraph.json`). It is vendored here at `vendor/home-core/`, hashed in `vendor/home-core/pin.json` (`repo`, full-commit `ref`, and a SHA-256 per file), the same idea as Home's Blueprints IFC pin.

- `node scripts/home_core_pin.mjs verify` recomputes the SHA-256 of each vendored file and fails on a hash mismatch, a missing file, or an extra file. The `viewer-js` workflow runs this. Verify is local-only: Blueprints is public and must not store a Home token, so CI does not fetch from the private Home repo.
- `node scripts/home_core_pin.mjs bump <ref>` fetches those artefact files from Home at `<ref>` (`gh api repos/pteasima/Home/contents/core/wasm/artifact/<file>?ref=<ref>`) and rewrites `pin.json`. Only Cody bumps the pin, and only after the Home artefact changes. Do not edit the vendored files by hand.

## Stable GlobalIds

Home's state will point at IFC elements by `GlobalId`, at least for everything electrical. Those ids must stay the same when the IFC is regenerated. If they change, Home's references break with no error.

This is a requirement. Nerd recommended it and Petr accepted it on 2026-11-11, when he asked for this split to be documented.

Current behaviour, read from `vendor/yaml-ifc/yaml_ifc/ids.py`: a `GlobalId` is a UUID5 of `yaml-ifc:` plus the yaml-ifc element `id`, compressed to an IFC GUID, unless the document stores an explicit `GlobalId`. The house YAML files store none, so today's ids are a pure function of the YAML `id`. They are deterministic across regenerations for as long as those YAML ids stay unchanged. Renaming a YAML `id` would change the `GlobalId`. The scheme in [electrical/Naming.md](electrical/Naming.md) is only a proposal and is not accepted. Do not change a YAML `id` of an element Home might reference without preserving the `GlobalId`.

Electrical field-device GlobalIds are locked by the checked-in snapshot `inputs/ground_floor/electrical_global_ids.json` and `tests/test_electrical_global_ids.py`. Removing or changing an existing id there breaks downstream consumers and needs an intentional refresh: `python -m blueprints.electrical_fixtures update`. Consistency findings (unresolved `Controls`, orphan lights, missing tags/rooms, duplicates): [electrical/Consistency.md](electrical/Consistency.md).

## What exists, and what does not

Checked in this repo on 2026-11-11. Only items found here are marked existing.

| Item | Status |
| --- | --- |
| House model (solids, furnishings, rooms) | Exists: `models/`, `inputs/`. |
| ifc-yaml house documents | Exists: `inputs/ground_floor/*.yaml`. The format library is vendored from [pteasima/yaml-ifc](https://github.com/pteasima/yaml-ifc) at `0f96c26` (`vendor/yaml-ifc/`). The schema text is that repo's `docs/spec.md`; it is not copied into this tree. |
| Generated IFC index | Exists: `docs/models/ground_floor.ifc.json`, including room 1.11 devices. Export builds it from the yaml-ifc documents. |
| Electrical field devices in IFC | Room 1.11 only (`inputs/ground_floor/bedroom-1.11.yaml`): lights, buttons, sensors, outlets, blinds. Exterior blind cloth/head boxes are `IfcCovering` on the facade ([design/blinds.md](design/blinds.md)). No back boxes, wall hosts, or cable routes. |
| Electrical panels in IFC | The schema supports `IfcElectricDistributionBoard`. No `distributionBoards` in the house files. |
| Circuits in IFC | The schema supports `IfcDistributionCircuit`. No `circuits` in the house files. Room 1.11 devices have `CableNumber` and `Panel` properties only. |
| Client for the Home API | Exists since 2026-11-12: the viewer's live mode, `src/blueprints/viewer/homeLive.js` (see the viewer README, "Live Home"). Home Plan.md step 7. |
| Home API schema | Does not belong in this repo. Home owns it: `api/openapi.yaml` and `api/schemas/` in Home. The client was written against Home `81f5b6a` (2026-11-11). |
| Offline viewer | Exists. It must stay usable with no Home running. |
| Switch state-machine wasm | Exists: `vendor/home-core/`, pinned to Home `5185449aa07929eb0bc54b633b848c52cc4a7434` (128-node WASM, whole-house `SwitchBindings`, sync/dim/CCT/interlock). Bump with `scripts/home_core_pin.mjs`; only Cody bumps. |

## Live client

Added 2026-11-12 for Home Plan.md step 7 ("Live mode: lights and other devices show real state, pushed over the WebSocket. Tapping a rocker calls the simulation press. Without a reachable Home server the viewer keeps today's offline behaviour").

- Server: the Home test environment, `https://home-test.tail9f879b.ts.net`, a Tailscale Funnel on Petr's VM (Home `deploy/`). No auth, by Petr's decision in Home Plan.md. CORS and the WebSocket origin check allow `https://pteasima.github.io` only, so PR previews and production work, while a local `file://` export or a localhost server falls back to offline. The server is down whenever Petr's Mac sleeps.
- Mapping: by IFC `GlobalId` only. `blueprintsId` in Home's records is the yaml `id` and is not used for matching. This is why the stable-GlobalId rule above matters.
- Default: Live, with offline fallback. The viewer tries Home on every load of a model with Home-capable elements and silently stays offline if it is not reachable. Off in the sheet (or `?home=off`) stops all requests. Tapping in live mode changes the shared test environment for every viewer.
- Double rockers (`C1-2V`, `C4-2V`): Home names their halves `rocker-1` and `rocker-2`. The viewer treats the left half, seen facing the switch, as `rocker-1` (`homeLive.js` `pressTarget`). Profiles come from `vendor/home-core/SwitchBindings.json`: on `C1-2V` the closer half (`rocker-1`) is **lamp** (lamp `C2-S`); on `C4-2V` the closer half (`rocker-2`) is **lamp** (lamp `C5-S`); the other half of each is **full** (room lights and blinds). Single rockers that control the room (`C10-V`, …) are **full**.
- Offline (and whenever Live is not connected) each rocker runs Home’s C state machine from the vendored wasm (`switchMachine.js`): tap = press+release, a held pointer presses until pointerup/cancel, bound lights update in the same frame, and the inspector shows a live state diagram. Reveal of an `IfcSwitchingDevice` flies the camera in along the wall normal (switch focus); Back restores the previous pose.
- Switch Playground behaviour (2027-01-01): the vendored Home core now runs Petr's wall-switch spec of 2026-12-28 as built in the Switch Playground ([design/switch-lab.md](design/switch-lab.md), [switch-lab.html](switch-lab.html)). Petr asked on 2027-01-01 to "merge the switch behavior and apply it to the blueprints model (so I can actually controll blinds etc.)". Short Up steps OFF, AMBIENT, TASK; hold Up goes to FULL; short Down turns lights off (while off and autonomous it marks the room manual-off with a subtle flash); long Down resets the room to autonomous with a double flash; Down then quick Up enters blinds mode (car-window: short press auto-runs or stops, hold jogs, exit after 10 s idle or another Down-Up); Double Down enters brightness mode (short press +/-10 %, hold ramps, exit after 10 s or another Double Down). Lights fade fast up (150 ms) and slowly down (1400 ms), and feedback flashes are relative to the current level. `switchMachine.js` applies light looks whenever the displayed channels change, so fades, flashes and brightness ramps show on animation ticks, not only on named actions. Inspector Up/Down buttons track the release on the window, because the panel re-renders on those ticks and would otherwise drop the release and leave the rocker held. `scripts/smoke-switch-blinds.mjs` presses switches in the production viewer and checks that a bedroom light changes and that the bedroom blinds and the 1.12 blind `C61-B` move. Behaviour details and the Home-side resolutions are in Home `docs/SwitchBehaviorDesign.md`, "Switch Playground behaviour".
- Multi-way peers: rockers that share the same light and blind GlobalId sets in `SwitchBindings.json` call wasm `node.sync` after a local output change so sibling FSMs match without enqueueing outbox posts (no feedback loop). Provisional A7 dimming (`LIGHTS_LEVEL`) refreshes light looks from `level_pct` / warm / cool; live WS state also syncs owning rockers via `channelsFromMatter`.
- Live async outbox drain (PR E, Home `SwitchBehaviorDesign.md`): the same C machine runs while live; local light looks are optimistic in the same frame. Wasm outbox items are harvested once into a JS delivery book (acked in wasm at harvest — never re-put, so a TICK/tap cannot race an in-flight POST with a stale seq). The book collapses per target device with a generation counter; the drain POSTs the latest generation and marks it delivered only if that generation is still current after 2xx. Partial fan-out failures retry only devices/parts not yet acknowledged. Commands: lights `on`/`off` and `channels` (warm, cool); blinds `coverOpen` / `coverClose` / `coverStop` from CoverOp. Failures retry with the existing Home client backoff. A burst of taps therefore sends only the latest state, and that state drains on reconnect if Home was unreachable. FSM-driven taps do **not** call `/simulate/.../press` (presses during machine mount are queued), so the Home server rule does not act a second time. When Home pushes `state` over the WebSocket, the viewer applies it once the local generation has been sent (stale echoes cannot overwrite a newer tap). The inspector outbox list reads the JS book (pending, sent, failed, or offline kept-local). `drain.stop()` runs when Home is set to Off or the runtime is destroyed. The `viewer-js` suite includes a mock Home HTTP/WebSocket server (`homeMockServer.mjs`) and a Playwright smoke (`scripts/smoke-home-live.mjs`).
