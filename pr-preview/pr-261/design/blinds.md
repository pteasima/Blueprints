# Exterior blinds (ground floor)

Motorised exterior blinds on the ground-floor facade windows. Bedroom
1.11 is driven by the Home C switch machine (`C10-V`, `C32-V-1`, and the
room halves of the bedside doubles) for actuators `C16-B`, `C18-B`,
`C46-B` ([SwitchBindings.json](../../vendor/home-core/SwitchBindings.json),
[docs/Home.md](../Home.md)). The other five motors (`C61-B`, `C66-B`,
`C92-B`, `C95-B`, `C130-B`) share the same Z90 product and viewer
plumbing. Since 2027-01-01 Home binds each of them to every indoor light
rocker of its room (`C61-B` in 1.12: `C33-V`, `C35-V`; `C66-B` at the
1.13 window: `C38-V`, `C39-V`; `C92-B` in 1.14: `C44-V`, `C45-V`;
`C95-B` at the 1.15 window: `C77-V`, `C78-V`, `NC-1.15-V`; `C130-B` in
1.23: `C118-V`, `C122-V-1`), so every modelled blind can be driven from
the 3D model. Source: Petr, 2027-01-01, "merge the switch behavior and
apply it to the blueprints model (so I can actually controll blinds etc.)".

## Sources

| Id | Fact |
| --- | --- |
| P-t917u | Petr, 2026-12-04: "these are exterior Z90 blinds in anthracite (same as windows) color btw." Product = exterior **Z90** venetian (90 mm Z-profile slats); colour = the window-frame anthracite (`aluminium-anthracite` / `#383e42`). |
| Plan | Motors sit on the outer face beside each window (`facade` in [electrical/PlanNotes.md](../electrical/PlanNotes.md)). Bedroom: cable 16 → OP02, cable 18 → OP01, cable 46 → OP05 ([bedroom-1.11.yaml](../../inputs/ground_floor/bedroom-1.11.yaml), [1.11-geometry.md](../electrical/rooms/1.11-geometry.md)). South bay: cable 61 → OP08 (1.12), cable 66 → OP13 (1.13, Soupis under 1.12), cable 92 → OP16 (1.14), cable 95 → OP21 (1.15, Soupis under 1.14), cable 130 → OP35 (1.23). |
| Windows | Opening sizes and sill 0 / head 2.45 m from [ground-floor.yaml](../../inputs/ground_floor/ground-floor.yaml) wall axes + `AlongAxis`/`Width` (W-030 west, W-002 / W-001 south): [ground-floor.md](ground-floor.md), [OpeningsSpec.md](../OpeningsSpec.md). |
| Behaviour | 0 % = fully up / open, 100 % = fully down / closed; travel estimate 60 s; starts at 50 % estimated (Home `SwitchBehaviorDesign.md` A5). |
| Interlock dead time | **500 ms** between direction changes (owner-approved 2026-12-28; was 150 ms). Firmware / Home; panel contacts also interlock MOVE NO → DIR COM. |
| Panel relays | Hadex **M457V** only — see [panels.md](panels.md) (pending bench test at 3.3 V). |

## Model

Each blind is two `IfcCovering` elements (head + cloth). Bedroom rows live
in `bedroom-1.11.yaml`; the others sit next to their actuators in the
per-room electrical YAMLs.

| Id | Role | Window | Actuator | Space |
| --- | --- | --- | --- | --- |
| `BL-OP01-H` / `BL-OP01` | Head + cloth | WIN-OP01 | C18-B | SP-1.11 |
| `BL-OP02-H` / `BL-OP02` | Head + cloth | WIN-OP02 | C16-B | SP-1.11 |
| `BL-OP05-H` / `BL-OP05` | Head + cloth | WIN-OP05 | C46-B | SP-1.11 |
| `BL-OP08-H` / `BL-OP08` | Head + cloth | WIN-OP08 | C61-B | SP-1.12 |
| `BL-OP13-H` / `BL-OP13` | Head + cloth | WIN-OP13 | C66-B | SP-1.13 |
| `BL-OP16-H` / `BL-OP16` | Head + cloth | WIN-OP16 | C92-B | SP-1.14 |
| `BL-OP21-H` / `BL-OP21` | Head + cloth | WIN-OP21 | C95-B | SP-1.15 |
| `BL-OP35-H` / `BL-OP35` | Head + cloth | WIN-OP35 | C130-B | SP-1.23 |

The motors stay the existing `IfcActuator` boxes. Home and the switch
bindings still address the actuator GlobalIds; the viewer maps those to
the cloth meshes via `docs/models/ground_floor.blinds.json`.

### Geometry vs budget

A real Z90 run has ~27 slats over a 2.45 m opening. Modelling each slat as
a solid would add thousands of triangles and faces
([viewer/Performance.md](../viewer/Performance.md); `ground_floor.glb` is
already near the triangle ceiling). The model therefore builds:

- one head cassette (180 × 140 mm) and two guide rails per window
- **one** cloth panel (50 mm thick) for the closed slat pack

The Z-profile / 90 mm pitch is a repeating material on the cloth
(`blind-z90-slats`: colour + normal, `tile_size_m` V = 0.09 m). Head,
guides and motors use the plain anthracite finish (`blind-anthracite`),
the same `#383e42` as `aluminium-anthracite`.

All eight packs ship in the on-demand layer `ground_floor.blind.glb`
(Parts leaf **Blinds** / **Žaluzie**), fetched after the main model like
Gridfinity. That keeps the default `ground_floor.glb` under the 55,000
triangle limit. Solids: `models/bedroom_blinds.py`.

## Viewer

Offline and live: the C machine's `blind_pos_pct` / `blind_motion` drive
the cloth (same frame as lights). The cloth pivot is **world-aligned** at
`record.top` (glTF world metres) so `scale.y` is height under the GLB's
Rx(−90°) root. Live Home `WindowCovering` state
(`currentPositionLiftPercent100ths`) overwrites once the outbox
generation is delivered, the same gate as lights. After the lazy layer
loads, `blinds.resync()` attaches pivots to the new cloth meshes.
