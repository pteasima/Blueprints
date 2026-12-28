# Electrical panels (rozvaděče) — DIN-rail schematics

Source: Petr, 2026-12-28 (Cody): Blueprints owns the physical / positional
arrangement of the panels; Home owns the wiring graph in yaml-ifc. Even before
a full 3D panel model, the to-scale 2D schematic must sit on the correct wall
in the ground-floor viewer, and a zoomable 2D page must show every DIN rail,
PWM amp, ESP32 pinout and terminal block.

**Everything here is provisional** until the hardware bill of materials is
final. Generated artifacts are badged `PROVISIONAL — wiring & pinout subject to
final spec`.

## Files

| Path | Role |
| --- | --- |
| `scripts/generate_panels.mjs` | Reads IFC fixtures + cable boards; writes YAML/SVG/manifest |
| `src/blueprints/panels/` | Layout math, SVG renderer, unit tests |
| `docs/panels/panel-{1..4}.yaml` | Generated panel specs (do not hand-edit) |
| `docs/panels/panel-{1..4}.svg` | True-scale SVG (1 user unit = 1 mm) |
| `docs/panels/manifest.json` | Hub + 3D viewer placement metadata |
| `docs/panels.html` | Zoomable 2D viewer (pinch / wheel / search) |
| `docs/panels-app.js` | Viewer UI: tabs, search, pointer pan / pinch |
| `docs/panels-transform.mjs` | Pure pan / zoom math (pinch focal lock); unit-tested |
| `src/blueprints/viewer/panelSchematics.js` | Enclosure box + textured plane on RS-1 / RS-2 |

Regenerate after fixture or board changes:

```bash
node scripts/generate_panels.mjs
node src/blueprints/panels/panels.test.mjs
node src/blueprints/panels/panels-transform.test.mjs
```

## Vertical zoning

| Zone | Contents |
| --- | --- |
| **Upper** | PoE UniFi switch (UTP in → `P1..Pn` to ESP boards), 24 V lighting PSUs, 5 V logic PSU |
| **Electronics** | Interleaved wiring groups: each ESP32-P4 sits beside the PWM amps and numbered terminal blocks (`TB`) it drives — never clumped in a separate corner |
| **Barrier** | Explicit insulation strip between SELV and mains |
| **Mains** | 230 V inlet, RCD, MCBs, PE/N busbars, blind / gutter MCBs |

## Scale

- 1M / 1TE = **18 mm**
- TH35 DIN rail, row pitch **140 mm**
- Component widths from `src/blueprints/panels/constants.mjs` (MCB 18, RCD 36, 24 V PSU 125, PWM 4ch 72 / 8ch 108, ESP32-P4 carrier 90, TB pitch 5.2)
- Enclosure W × H is **computed** so the DIN hardware fits; pinout cards are drawn *outside* the box on the SVG so they do not inflate the physical size

### Enclosure depth (commercial, provisional)

The old **120 mm** depth cannot fit Mean Well DIN-rail 24 V PSUs
(SDR-480-24 / NDR-480-24 ≈ **128.5 mm**, TDR-960-24 ≈ **150 mm**) plus mounting
plate, DIN rail, door clearance and passive cooling. Depths are now taken from
real market cabinet families (still provisional until Petr buys the boxes):

| Panel | Depth | Series (provisional) |
| --- | --- | --- |
| 1 (RS-1) | **450 mm** | Schrack / Rittal-class tall cabinet (smart-home + needed mains footprint) |
| 2, 3, 4 | **300 mm** | Schrack Technik wall-mount steel enclosure |

Side-profile clearance check on every SVG (and in `panels.test.mjs`):

```text
enclosureDepthMm ≥ mountingPlate (2) + DIN rail (7.5) + deepest PSU (150)
                 + front door clearance (30)  →  ≥ 189.5 mm
```

### Corridor 1.05 clearance (RS-2)

W-022 south face is at **y = 10.025**. The corridor's south spur line sits at
**y ≈ 9.475**, so the clear north–south width is about **550 mm**. A **300 mm**
deep RS-2 leaves about **250 mm** of remaining corridor — tight for passage;
raise in review if Petr wants a shallower wall-mount or a different wall.

The old board assumption in `ground_floor.cables.json` was **550 × 900 × 120 mm**.
Generated layouts for panels 1 and 2 exceed that (see `manifest.json` →
`sizeNote` / `provisionalSize`). Board `Width` / `Height` / `Depth` in
`inputs/ground_floor/cable-routes.yaml` are synced to the computed millimetres
and marked provisional.

## Panel map

| Panel | Board | Room / wall | Origin (provisional) | 3D placement |
| --- | --- | --- | --- | --- |
| 1 | RS-1 | 1.04 Technická místnost, north face of W-024 | `[16.077, 11.475]` · centred west of OP23 (~452 mm to corner & door) | Yes |
| 2 | RS-2 | 1.05 Chodba, south face of W-022 | `[6.702, 10.025]` · ~100 mm clear of W-033 / west end | Yes |
| 3 | — | East wing (~x 34.8 / y 9.9) | — | **open:** no wall coordinates yet |
| 4 | — | East wing (~x 34.7 / y 5.4) | — | **open:** no wall coordinates yet |

`panels.test.mjs` checks every placed board fits its host wall and does not
overlap door/window openings on that wall (`wallFit.mjs`).

Fixture → panel assignment is Soupis `Rozvaděč` stored as `Pset_YamlIfc.Panel`
([electrical/PlanNotes.md](../electrical/PlanNotes.md)). Indoor lights are CCT
on 4-core cable (Warm + Cool PWM); 2-core rows are exterior / single channel.

## GPIO / pinout

ESP32-P4 carriers use a **provisional** header map in `constants.mjs`
(`pwmGpios` 1–16, `inputGpios` 17–40; ETH / boot reserved). Each ESP is PoE-fed
from the upper UniFi switch port `P1..Pn`. Search in `panels.html` by
`CableNumber` or fixture id (e.g. `C180`) highlights the TB, amp channel and
ESP pin.

## Viewer

Layer **Electrical › panel-schematics** (off by default; `?panel-schematics=1`).
Each placed panel draws a **3D enclosure box** at the board origin (commercial
depth) plus a to-scale SVG plane on the front face, in the main scene with
normal depth testing (not an x-ray overlay). Tap a plane for dimensions and a
link to `panels.html#panel-N`.

`panels.html` **Open in 3D viewer** links use
`?m=ground_floor&panel-schematics=1&panel=panel-N#panel-N` so the camera aims
straight at RS-1 / RS-2.

No GLB / triangle budget impact — SVG textures load only when the layer is on.

### 3D visibility bug (2026-12-28)

`roundSvgNumbers` in `svg.mjs` rewrote every `1.0` float, including
`<?xml version="1.0"?>` → `version="1"`. Chromium then refused to decode the
SVG as an image texture, so the schematic planes stayed blank. Fixed by
preserving the XML declaration (and a defensive rewrite in the viewer loader).
