# Exterior blinds (room 1.11)

Motorised exterior blinds on the bedroom windows, driven by the Home C
switch machine (`C10-V`, `C32-V-1`, and the room halves of the bedside
doubles). Bound actuators: `C16-B`, `C18-B`, `C46-B`
([SwitchBindings.json](../../vendor/home-core/SwitchBindings.json),
[docs/Home.md](../Home.md)).

## Sources

| Id | Fact |
| --- | --- |
| P-t917u | Petr, 2026-12-04: "these are exterior Z90 blinds in anthracite (same as windows) color btw." Product = exterior **Z90** venetian (90 mm Z-profile slats); colour = the window-frame anthracite (`aluminium-anthracite` / `#383e42`). |
| Plan | Motors sit on the outer face beside each window (`facade` in [electrical/PlanNotes.md](../electrical/PlanNotes.md)). Cable 16 → OP02, cable 18 → OP01, cable 46 → OP05 ([bedroom-1.11.yaml](../../inputs/ground_floor/bedroom-1.11.yaml), [1.11-geometry.md](../electrical/rooms/1.11-geometry.md)). |
| Windows | Opening sizes and sill 0 / head 2.45 m: [ground-floor.md](ground-floor.md), [OpeningsSpec.md](../OpeningsSpec.md). |
| Behaviour | 0 % = fully up / open, 100 % = fully down / closed; travel estimate 60 s; starts at 50 % estimated (Home `SwitchBehaviorDesign.md` A5). |

## Model

Each blind is two `IfcCovering` elements contained in `SP-1.11`:

| Id | Role | Window | Actuator |
| --- | --- | --- | --- |
| `BL-OP01-H` | Head cassette + two guide rails (fixed) | WIN-OP01 | C18-B |
| `BL-OP01` | Slat pack / cloth (moves) | WIN-OP01 | C18-B |
| `BL-OP02-H` | Head + guides | WIN-OP02 | C16-B |
| `BL-OP02` | Slat pack | WIN-OP02 | C16-B |
| `BL-OP05-H` | Head + guides | WIN-OP05 | C46-B |
| `BL-OP05` | Slat pack | WIN-OP05 | C46-B |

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

## Viewer

Offline and live: the C machine's `blind_pos_pct` / `blind_motion` drive
the cloth (same frame as lights). The cloth pivot is **world-aligned** at
`record.top` (glTF world metres) so `scale.y` is height under the GLB's
Rx(−90°) root. Live Home `WindowCovering` state
(`currentPositionLiftPercent100ths`) overwrites once the outbox
generation is delivered, the same gate as lights.
