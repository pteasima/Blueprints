# Electrical panels (rozvaděče) — DIN-rail schematics

Source: Petr, 2026-12-28 (Cody): Blueprints owns the physical / positional
arrangement of the panels; Home owns the wiring graph in yaml-ifc. Even before
a full 3D panel model, the to-scale 2D schematic must sit on the correct wall
in the ground-floor viewer, and a zoomable 2D page must show every DIN rail,
PWM amp, ESP32 pinout and terminal block.

**Everything here is provisional** until the hardware bill of materials is
final. Generated artifacts are badged `PROVISIONAL — wiring & pinout subject to
final spec`.

## Panel 3 real-hardware mode (2026-12-28)

Panel 3 (`RS-3`) is drawn from `docs/panels/inputs/panel-3-wiring.json` (Home
export) with **verified market parts** at true millimetre scale — not abstract
coloured rectangles. `panels.html` allows **vector zoom to 40×** so a single
5.2 mm WAGO slice or ESP screw terminal stays crisp. Labels are never truncated
with `…`; full cable / room / fixture / conductor text hangs as rotated vector
type under each WAGO slice (one column per 5.2 mm).

### Hardware bill of materials (sources)

| Part | Model | Size (mm) | Source |
| --- | --- | --- | --- |
| ESP32-P4 + ETH | Waveshare ESP32-P4-ETH | board 78 × 21 | [wiki](https://www.waveshare.com/wiki/ESP32-P4-ETH), [pinout](https://chiptron.eu/pinouts/waveshare-esp32-p4-eth-pinout/) |
| DIN carrier | CZH-LABS / OONO D-1414T | 90 × 72.5 × 17.4 | [sargineer drawing](https://sargineer.com/p/ada-5096-pico-terminal), [CZH-LABS](https://czh-labs.com/products/din-rail-mount-screw-terminal-block-breakout-module-for-raspberry-pi-pico) |
| 24 V PSU | Mean Well NDR-240-24 | 63 × 125.2 × 113.5 · TB1 L→R FG / AC/N / AC/L · TB2 L→R −V / −V / +V / +V | [NDR-240-SPEC](https://www.meanwell.com/Upload/PDF/NDR-240/NDR-240-SPEC.pdf) |
| 5 V PSU | Mean Well HDR-30-5 | 35 × 90 × 54.5 | [HDR-30-SPEC](https://www.meanwell.com/Upload/PDF/HDR-30/HDR-30-SPEC.PDF) |
| 8-ch PWM amp | HSF08P-P opto MOSFET | 80 × 90 × 50 | [Plexishop](https://plexishop.it/en/mosfet-boards/6921-8ch-power-module-opto-isolated-mosfet-hsf08p-p-in-pnp-out-pnp.html) |
| PoE switch | UniFi Switch Lite 8 PoE | 163.7 × 99.6 × 31.7 | [datasheet](https://dl.ui.com/ds/usw-lite-8-poe.pdf) |
| RCBO | ABB DS201 B16 A30 | 35 × 85 × 69 | [ABB DS201](https://library.e.abb.com/public/ee672d02f9644080bc5a5aa802532118/9AKK107492A1718_Tech%20Datasheet_DS201_rev2.pdf) |
| Field TB | WAGO 2002-1201 | 5.2 × 48.5 × 39.5 | [WAGO](https://www.wago.com/global/rail-mount-terminal-blocks/2-conductor-through-terminal-block/p/2002-1201) |

**GPIO remap:** Home’s provisional map used GPIOs that are not on the
ESP32-P4-ETH 2×20 Pico-compatible header (and onboard audio 9–13 / 53). The
generator remaps every signal onto a real header pin and overflows full boards
onto `P3-ESP3` / `P3-ESP4`. Every change is listed under the SVG and in
`panel-3.yaml`.

**Carrier fit note:** ESP32-P4-ETH (78 mm) is longer than a Pico (51 mm) and
overhangs the D-1414T socket toward the RJ45 / USB-C end — provisional until a
P4-specific DIN carrier is selected.

## Files

| Path | Role |
| --- | --- |
| `scripts/generate_panels.mjs` | Reads IFC fixtures + cable boards (+ Panel 3 wiring JSON); writes YAML/SVG/manifest |
| `src/blueprints/panels/` | Layout math, SVG renderer, unit tests |
| `src/blueprints/panels/hardware/` | Panel 3 real-hardware catalogue, layout, SVG, tests |
| `docs/panels/inputs/panel-3-wiring.json` | Home provisional wiring export for Panel 3 |
| `docs/panels/panel-{1..4}.yaml` | Generated panel specs (do not hand-edit) |
| `docs/panels/panel-{1..4}.svg` | True-scale SVG (1 user unit = 1 mm) |
| `docs/panels/manifest.json` | Hub + 3D viewer placement metadata |
| `docs/panels.html` | Zoomable 2D viewer (pinch / wheel / search / circuit trace) |
| `docs/panels-app.js` | Viewer UI: tabs, search, pointer pan / pinch, maxScale 40 |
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
