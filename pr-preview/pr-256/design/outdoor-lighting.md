# Outdoor and pergola lighting

Facts used by the ground-floor electrical YAML. Sources: FixturePlan.pdf symbol legend and Soupis notes (see [electrical/PlanNotes.md](../electrical/PlanNotes.md)). No private paths.

## Exterior wall lamps (~50 W)

Plan legend: exterior lights need not be CCT — 2-core cable and one dimming pin, about **50 W** each. Stored as YAML `Wattage: 50` on the outdoor lamps (and on `C156-S`).

`C198-S-1` / `C198-S-2` are outdoor-kitchen **panels** 300×1200, plan text ~100 W each on shared cable 198 — `Wattage: 100`, provisional panel RS-1.

## Bedroom west facade lamp (`LAMP-X-W`)

- Outside bedroom 1.11 on the west facade, centre height 2.20 m, 300 mm north of the south-west outdoor corner.
- Provisional panel **RS-2**, 50 W, 24 V DC single-channel, `CYKY 2×1.5`.
- Plan mark `5(012)` **conflicts** with Soupis / model cable 12 (the bedroom pendant `C12-S`).
- Plan legend also says a future E27 wall lamp + UTP will be bought later, which **conflicts** with the 2-core mark.
- Treat as provisional OutdoorLamp until the real cable number and fixture type are confirmed.
- Do **not** duplicate `LAMP-X-S`: the bedroom south-facade lamp is already `C141-S` in room 1.12.

## Cable 6 outdoor buttons

South-west corner of bedroom 1.11, UTP, panel RS-2. Modelled as `C6-V` + `C6-2V` (Soupis V,2V; plan draws 532-4U). Controls `LAMP-X-W` and `C141-S`.

## Pergola circuits `C191-S` … `C194-S`

Soupis: future pergola lighting; thick conduit for four cables from the attic above the technical room, through the kitchen pre-wall, out above the wall plate at the terrace corner. Still listed under room 1.04.

Original fixture plan: pergola has **two halves**, each with **frame lighting** and **LED strips on the fabric**, about **600 W** total → **150 W** each as an equal provisional split. 24 V CCT on 4-core (`CYKY 4x2.5`), panel **RS-1**.

Positions are lightweight `Path` strips on the terrace south of `W-023` (no pergola solid — keep the ground-floor GLB under 55,000 triangles). Confirm Paths once the pergola exists.

| Id | Role |
| --- | --- |
| `C191-S` | West half frame |
| `C192-S` | West half fabric |
| `C193-S` | East half frame |
| `C194-S` | East half fabric |

## Garage `C15-S`

Soupis: cable for the **400 W** garage lights into a box (`CYKY 4x6`, panel RS-3). YAML `Wattage: 400`. Still `PositionUnknown` (no plan position).

## Indoor exception

`C188-S` in 1.02 stays indoor (ObjectType `Lamp`); do not treat it as outdoor.
