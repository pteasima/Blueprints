# Exterior blinds (room 1.11)

Motorised exterior blinds on the bedroom windows, driven by the Home C
switch machine (`C10-V`, `C32-V-1`, and the room halves of the bedside
doubles). Bound actuators: `C16-B`, `C18-B`, `C46-B`
([SwitchBindings.json](../../vendor/home-core/SwitchBindings.json),
[docs/Home.md](../Home.md)).

## Sources

| Id | Fact |
| --- | --- |
| Plan | Motors sit on the outer face beside each window (`facade` in [electrical/PlanNotes.md](../electrical/PlanNotes.md)). Cable 16 → OP02, cable 18 → OP01, cable 46 → OP05 ([bedroom-1.11.yaml](../../inputs/ground_floor/bedroom-1.11.yaml), [1.11-geometry.md](../electrical/rooms/1.11-geometry.md)). |
| Windows | Opening sizes and sill 0 / head 2.45 m: [ground-floor.md](ground-floor.md), [OpeningsSpec.md](../OpeningsSpec.md). |
| Finish | Assumed anthracite RAL 7016 to match the frames ([materials/README.md](../materials/README.md), `blind-anthracite`). |
| Behaviour | 0 % = fully up / open, 100 % = fully down / closed; travel estimate 60 s; starts at 50 % estimated (Home `SwitchBehaviorDesign.md` A5). |

## Model

Each blind is two `IfcCovering` elements contained in `SP-1.11`:

| Id | Role | Window | Actuator |
| --- | --- | --- | --- |
| `BL-OP01-H` | Head box (fixed) | WIN-OP01 | C18-B |
| `BL-OP01` | Cloth (moves) | WIN-OP01 | C18-B |
| `BL-OP02-H` | Head box | WIN-OP02 | C16-B |
| `BL-OP02` | Cloth | WIN-OP02 | C16-B |
| `BL-OP05-H` | Head box | WIN-OP05 | C46-B |
| `BL-OP05` | Cloth | WIN-OP05 | C46-B |

The motors stay the existing `IfcActuator` boxes. Home and the switch
bindings still address the actuator GlobalIds; the viewer maps those to
the cloth meshes via `docs/models/ground_floor.blinds.json`.

**Assumption (product):** no product was chosen. The model is a simplified
**external roller blind**: a fixed head box on the facade and one solid
cloth panel that scales down from the head. A real venetian (žaluzie) with
individual slats would blow the triangle budget
([viewer/Performance.md](../viewer/Performance.md)); the materials note
still calls them venetian for finish intent. Head box 180 × 120 mm,
cloth 40 mm thick, anthracite.

## Viewer

Offline and live: the C machine's `blind_pos_pct` / `blind_motion` drive
the cloth (same frame as lights). Live Home `WindowCovering` state
(`currentPositionLiftPercent100ths`) overwrites once the outbox
generation is delivered, the same gate as lights.
