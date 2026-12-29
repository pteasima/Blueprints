# Electrical panels (rozvaděče) — DIN-rail schematics

Source: Petr, 2026-12-28 (Cody): Blueprints owns the physical / positional
arrangement of the panels; Home owns the wiring graph in yaml-ifc. Even before
a full 3D panel model, the to-scale 2D schematic must sit on the correct wall
in the ground-floor viewer, and a zoomable 2D page must show every DIN rail,
PWM amp, ESP32 pinout and terminal block.

**Everything here is provisional** until the hardware bill of materials is
final. Generated artifacts are badged `PROVISIONAL — wiring & pinout subject to
final spec`.

## Real-hardware mode — all four panels (2026-12-28)

Panels 1–4 are drawn from `docs/panels/inputs/panel-{1..4}-wiring.json` with
the same real-hardware style Petr approved on Panel 3 (PR #222): PTFIX buses,
Flex Mini, Mean Well, Waveshare ESP32-P4-ETH, individual D4184s, 24 mm SELV
barrier, bottom 230 V. **No WAGO 2002** field terminals on any panel.

**Confirmed 24 V PSU plan (Petr 2026-12-28):** independent Mean Well supplies —
**no parallel operation**, **no extra 20 % headroom**. One PTFIX RD/BK pair per
PSU. Max **2× XDR per C16 RCBO**. Outdoor `DimmableLight` fixtures are single-
channel 2-core (White, left-header D4184); CCT stays Warm left / Cool right.

| Panel | Enclosure (provisional) | 24 V PSUs (independent) | RCBO | Flex Mini | Blinds |
| --- | --- | --- | --- | --- | --- |
| 1 RS-1 | **800 mm** wide × 450 mm deep tall cabinet | **3× XDR-960E-24** (894 / 887 / 892 W of 2673 W) | **2× C16** | 2 (PoE + USB-C) | 2 → **1× Hadex M457V** |
| 2 RS-2 | **600 mm** × 300 mm wardrobe cabinet | **2× XDR-960E-24** (626 / 634 W of 1261 W) | 1× C16 | 2 | 5 → **2× Hadex M457V** |
| 3 RS-3 | **600 × ~780 × 300 mm** | **1× XDR-960E-24** (758 W) | 1× C16 | 1 | 0 |
| 4 RS-4 | **600 mm** × 300 mm class | **1× NDR-480-24** (416 W) | 1× C16 | 1 | 1 → **1× Hadex M457V** (provisional) |

Every panel has **1× Eaton Z-SD230-BS (266876)** DIN service socket on the
bottom 230 V rail, fed from the panel C16 RCBO. Mean Well 24 V / 5 V PSUs stay
hardwired to that RCBO (not via the socket). Multi-PSU Panels 1–2 fan AC through
**WAGO 221-415** lever blocks in a DIN carrier so one dead PSU can be isolated.

### Exterior-blind relays (owner-approved 2026-12-28)

Blind actuators use **Hadex M457V** only — 8-channel SPDT DIN-rail module
(Hongfa HF3FF 10 A / 250 V AC contacts, 24 V DC supply, optically isolated
inputs, 147 × 85 × 43 mm). With S/S tied to GND (−24 V / PTFIX BK) the module
is active-HIGH; logic 1 is 3–24 V on IN, so ESP32-P4 3.3 V GPIOs drive IN
directly (ESP and 24 V grounds common). Marked **pending bench test at 3.3 V**
in the schematic/BOM (manufacturer states 3 V; ~1.2 mA estimated; not yet
bench-tested). Source:
[hadex.cz/m457v…](https://hadex.cz/m457v-modul-rele-8x-high-low-spoust-napaj-24v-kontakt-230v10a-na-din/).

Hardware interlock on the contacts: MOVE NO → DIR COM; DIR NC = Down, DIR NO =
Up. Each motor takes two adjacent channels (MOVE + DIR) on the **same module**,
driven by the **same ESP32**. **GPIO2** is never a blind output. D4184 MOSFET
modules stay for lighting PWM only — not for blind coils. Earlier PLC-RSC /
other slim-relay options are removed.

| Panel | Modules | Blinds |
| --- | --- | --- |
| RS-1 | 1× M457V | C92-B, C95-B |
| RS-2 | 2× M457V | C16-B, C18-B, C46-B, C61-B, C66-B |
| RS-4 | 1× M457V | C130-B (provisional) |

RS-2: ~287 mm free on the primary mains rail after RCBO / inlet / socket /
WAGO 221 mid-rail, but 2× M457V pack to **302 mm** (147 + 8 mm gap + 147).
Deferring the WAGO 221 AC-feed carrier to the rail tail (still in the 230 V
mains zone below the SELV barrier, after both M457Vs) frees enough for both
modules on one DIN row; enclosure stays **1267.9 mm** at elev. **1.200 m**.
Firmware blind dead time between direction changes is **500 ms** (was 150 ms).

## Panel 3 real-hardware mode (2026-12-28)

Panel 3 (`RS-3`) is drawn from `docs/panels/inputs/panel-3-wiring.json` (Home
export) with **verified market parts** at true millimetre scale — not abstract
coloured rectangles. `panels.html` uses **native SVG `viewBox` pan/zoom** (not
CSS `transform: scale()`) so WebKit/Safari keeps paths and fonts crisp to
**60×**. Labels use ASCII-safe glyphs for headless PNG export. Light `+24 V`
cores land on the top red **PTFIX**; `Warm−`/`Cool−` drop straight to each
D4184 `OUT−`. Field UTP and rack ETH enter from the top.

### Hardware bill of materials (sources)

| Part | Model | Size (mm) | Source |
| --- | --- | --- | --- |
| ESP32-P4 + ETH | Waveshare ESP32-P4-ETH | datasheet **78 × 21**; drawn **21 × 78** vertical | [wiki](https://www.waveshare.com/wiki/ESP32-P4-ETH), [docs](https://docs.waveshare.com/ESP32-P4-ETH), [pinout](https://chiptron.eu/pinouts/waveshare-esp32-p4-eth-pinout/) |
| DIN carrier | Compact P4 screw-terminal (provisional) | **42 × 92 × 18** · terminals on both long sides | Sized for the vertical 21×78 board; see catalogue note |
| 24 V PSU (RS-1..3) | Mean Well XDR-960E-24 | 96 × 125.2 × 132 · 40 A / 960 W · independent load groups | [XDR-960E-SPEC](https://www.meanwell.com/Upload/PDF/XDR-960E/XDR-960E-SPEC.pdf) |
| 24 V PSU (RS-4) | Mean Well NDR-480-24 | 85.5 × 125.2 × 128.5 · 20 A / 480 W | [NDR-480-SPEC](https://www.meanwell.com/Upload/PDF/NDR-480/NDR-480-SPEC.PDF) |
| 5 V PSU | Mean Well HDR-30-5 | 35 × 90 × 54.5 | [HDR-30-SPEC](https://www.meanwell.com/Upload/PDF/HDR-30/HDR-30-SPEC.PDF) |
| 1-ch PWM amp | D4184 / AOD4184 MOSFET | PCB **34 × 17**; DIN holder **24 × 48** · terminals PWM/TRIG, GND, 24V+/DC+, 24V−/DC−, OUT−/LOAD− · **lighting only** | [ProtoSupplies](https://protosupplies.com/product/high-power-dual-mosfet-switch-module/), [Mokxi](https://mokxi.com/docs/parts/d4184module) |
| Blind relay | Hadex M457V | **147 × 85 × 43** · 8× SPDT 10 A / 250 V AC · 24 V supply · pending bench test @ 3.3 V | [Hadex M457V](https://hadex.cz/m457v-modul-rele-8x-high-low-spoust-napaj-24v-kontakt-230v10a-na-din/) |
| Network switch | UniFi Flex Mini (`USW-Flex-Mini`) | **107.2 × 70.2 × 21.2** · 5× GbE · PoE-*powered* on Port 1 · **no PoE out** | [datasheet](https://dl.ui.com/ds/usw-flex-mini.pdf), [techspecs](https://techspecs.ui.com/unifi/switching/usw-flex-mini) |
| RCBO | ABB DS201 B16 A30 | 35 × 85 × 69 | [ABB DS201](https://library.e.abb.com/public/ee672d02f9644080bc5a5aa802532118/9AKK107492A1718_Tech%20Datasheet_DS201_rev2.pdf) |
| +24 V / −24 V bus | Phoenix Contact PTFIX | **PTFIX 6/18X2,5-NS35A** (56.5 × 45.7) + **PTFIX 6X2,5-NS35A** (16 × 45.7) snapped = **72.5 × 45.7**, 24 ports · RD / BK | [PTFIX 6/18 RD](https://www.phoenixcontact.com/en-pc/products/distribution-block-ptfix-6-18x25-ns35a-rd-3273246) |

**GPIO remap:** Home’s provisional map used GPIOs that are not on the
ESP32-P4-ETH 2×20 Pico-compatible header (and onboard audio 9–13 / 53). The
generator remaps every signal onto a real header pin, keeps `GPIO7/8/24/25`
for **inputs only**, balances the 20 `D4184` PWM channels across three ESPs on
glitch-free pins, and lists every change under the SVG and in `panel-3.yaml`.

**Hybrid terminations (Petr 2026-12-28, revised):** **No WAGO.** Top =
Phoenix Contact **PTFIX** red (+24 V) and black (−24 V) busbars (24 ports
each). Light `+24 V` CYKY cores land on the red PTFIX only (never through
D4184). `Warm−` / `Cool−` go from top entry **directly** to each D4184
`OUT−`. Field UTP lands on ESP screw terminals. Rack Cat6A → Flex Mini
**Port 1 (PoE IN)**; **P2–P4 → ESPs**. Bottom = 230 V mains only (`ABB DS201`
+ inlet). Enclosure outer width **600 mm** (Schrack 600 × 800 × 300 class).

**ESP orientation:** Waveshare datasheet is 78 × 21 mm (Pico-compatible
header). The schematic seats it vertically (21 × 78 face) in a compact
~42 × 92 mm DIN screw-terminal carrier so the module reads as a true narrow
rectangle with terminals on both long sides — not a near-square Pico carrier
with ~170 mm dead gutters.

**PWM:** 10 CCT lights → **20× D4184** (Warm + Cool each). No `HSF08P-P`
8-channel boxes.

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
| `docs/panels-app.js` | Viewer UI: tabs, search, pointer pan / pinch, viewBox zoom maxScale 60 |
| `docs/panels-transform.mjs` | Pure pan / zoom + viewBox projection (pinch focal lock); unit-tested |
| `src/blueprints/viewer/panelSchematics.js` | Enclosure box + textured plane on RS-1 / RS-2 |

Regenerate after fixture or board changes:

```bash
node scripts/generate_panels.mjs
node src/blueprints/panels/hardware/hardware.test.mjs
node src/blueprints/panels/panels.test.mjs
node src/blueprints/panels/panels-transform.test.mjs
```

## Vertical zoning

| Zone | Contents |
| --- | --- |
| **TOP · Upper** | PTFIX +24 V / −24 V busbars (1 pair per PSU) + UniFi Flex Mini + Mean Well XDR-960E-24 / NDR-480-24 + HDR-30-5 |
| **Electronics** | **Stacked DIN-rail rows** — one centered `ESP32-P4-ETH` carrier per row; left-header `D4184`s (Warm / White) on the **left**, right-header `D4184`s (Cool) on the **right** |
| **Barrier** | Explicit insulation strip between SELV and mains |
| **BOTTOM · Mains** | 230 V inlet + ABB DS201 + Hadex M457V (blind relays) + Eaton Z-SD230-BS service socket (+ WAGO 221-415 on multi-PSU panels) |

### Glitch-free GPIO rule (ESP32-P4-ETH)

`GPIO7` / `GPIO8` (onboard I2C pull-ups to 3.3 V) and `GPIO24` / `GPIO25`
(default USB-JTAG) are **inputs only** — never `D4184` PWM or blind outs.
Never GPIO45, GPIO9–13, GPIO53. Lighting PWM may use `GPIO2–6`, `14–23`,
`26–27`, `32–33`, `46–48`, `54`. **Blind M457V drive never uses GPIO2.**

## Scale

- 1M / 1TE = **18 mm**
- TH35 DIN rail, row pitch **140 mm**
- Component widths from `src/blueprints/panels/constants.mjs` (MCB 18, RCD 36, 24 V PSU 125, PWM 4ch 72 / 8ch 108, ESP32-P4 carrier 90, TB pitch 5.2)
- Enclosure **outer width** is commercial Schrack sizing (`PANEL_ENCLOSURE_OUTER_WIDTH_MM`): Panel 1 **800 mm** (documented target; abstract packer may still grow until RS-1 is rebuilt), Panels 2–4 **fixed 600 mm**. Height is still computed from the DIN stack; pinout cards are drawn *outside* the box on the SVG

### Enclosure depth (commercial, provisional)

The old **120 mm** depth cannot fit Mean Well DIN-rail 24 V PSUs
(SDR-480-24 / NDR-480-24 ≈ **128.5 mm**, TDR-960-24 ≈ **150 mm**) plus mounting
plate, DIN rail, door clearance and passive cooling. Depths are now taken from
real market cabinet families (still provisional until Petr buys the boxes):

| Panel | Outer W × H (class) | Depth | Series (provisional) |
| --- | --- | --- | --- |
| 1 (RS-1) | **800 mm** wide (target) | **450 mm** | Schrack / Rittal-class tall cabinet (smart-home + mains footprint) |
| 2, 3, 4 | **600 × 800** mm class | **300 mm** | Schrack Technik wall-mount steel enclosure |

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

Panels 2–4 are fixed at **600 mm** outer width; Panel 1 documents an **800 mm**
tall-cabinet target. Board `Width` / `Height` / `Depth` in
`inputs/ground_floor/cable-routes.yaml` are synced to the generator millimetres
and marked provisional.

## Panel map

| Panel | Board | Room / wall | Origin (provisional) | 3D placement |
| --- | --- | --- | --- | --- |
| 1 | RS-1 | 1.04 Technická místnost, north face of W-024 | `[16.077, 11.475]` · centred west of OP23 (~452 mm to corner & door) | Yes |
| 2 | RS-2 | 1.05 Chodba, south face of W-022 | `[6.702, 10.025]` · elev. **1.200 m** · ~100 mm clear of W-033 / west end | Yes |
| 3 | — | East wing (~x 34.8 / y 9.9) | — | **open:** no wall coordinates yet |
| 4 | — | East wing (~x 34.7 / y 5.4) | — | **open:** no wall coordinates yet |

`panels.test.mjs` checks every placed board fits its host wall and does not
overlap door/window openings on that wall (`wallFit.mjs`).

Fixture → panel assignment is Soupis `Rozvaděč` stored as `Pset_YamlIfc.Panel`
([electrical/PlanNotes.md](../electrical/PlanNotes.md)). Indoor lights are CCT
on 4-core cable (Warm + Cool PWM); 2-core rows are exterior / single channel.

## GPIO / pinout

ESP32-P4 carriers use the Waveshare 2×20 header map in
`hardware/catalogue.mjs` (Home GPIOs remapped onto real header pins). Panel 3
Flex Mini: **P1** = PoE-powered uplink from RS-1; **P2–P4 → ESPs** (no PoE
out). Search in `panels.html` by `CableNumber` or fixture id (e.g. `C180`)
highlights the D4184 and ESP pin.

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
