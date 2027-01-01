# Obývák slopes: timber subframe (false rafters, side boards, timber battens)

> **Superseded in part (2026-12-11):** Petr chose Rigips metal hangers instead of timber battens and side boards: left 4.70.19, right 4.70.14 on the false rafters (t1180u). The battens, the left side boards, the across-slope top-joint plates and the false-rafter size in this doc are replaced by [obyvak-rigips-hangers.md](obyvak-rigips-hangers.md). Later the same day the foot seat and the bearers were removed: the false rafter stops at the soffit lid and the three Ø160 ducts stay. **2026-12-15:** the three OSB plate rows become two, at s 350 and 2350. Kept as the record of the all-timber study.


Status: draft for Petr's review (PR "Obývák: timber subframe for the slopes"). Author: Bob, 2026-12-11.
Calculations: `scripts/obyvak_subframe_calc.py`, output in [obyvak-timber-subframe-calc.txt](obyvak-timber-subframe-calc.txt).
Renders: `scripts/render_obyvak_subframe.py` → `docs/previews/obyvak-subframe-*.png`.

![Section through a rafter](../previews/obyvak-subframe-section-rafter.png)
![Soffit box and seat](../previews/obyvak-subframe-seat.png)
![Section through the plates and side boards](../previews/obyvak-subframe-section-plates.png)
![Timber subframe in 3D, from below](../previews/obyvak-subframe-3d.png)

Tags: **S:** manufacturer, standard or project source. **calc:** my calculation. **guess:** assumption without a source. **open:** needs a decision or a check.

## Decisions this is built on (Petr, 2026-12-11, Bob's chat)

- The original designer confirmed by phone that the rafters are **C24** and that he did not detail the right-slope support ("He straight up ignored this detail"). A wooden subframe "seems reasonable to him".
- Right slope: timber false rafters at today's lining height, hung from plates on the rafter sides; top end fixed to the left rafter but **designed as if that joint did not exist**; foot seated (not clamped) on a bearer at the north wall.
- Right false rafters continue diagonally **through the soffit box to the wall**. The ventilation ducts may be removed from the model; Petr reroutes them on site.
- **Everything in wood**: no CD grid and no steel hangers on the slopes. Timber battens (Traglatte) are screwed straight across the false rafters (right) and side boards (left); the GKF is screwed to the battens (Knauf D611, Rigips příručka VI).
- Hood shelf stays on rafters 3 and 4; no extra rafters or crossbeams.
- Fire: NaturHeld and StoSilent on the room side are **accepted by the fire engineer Ing. Peřina** (per Petr, 2026-12-11). He requires the GKF plus its supporting structure to be a manufacturer-declared EI15 system (PBŘ D.1.3, Ing. Miroslav Peřina, DSP 16.10.2023, ch. 4 "Nosné konstrukce střech": "Požární odolnost bude zajištěna zavěšeným SDK podhledem s výrobcem deklarovanou odolností EI15 – odolnost doloží zhotovitel.").

## What it is, in plain terms

**Right (road) slope.** Under each of the 13 rafters runs a KVH 100/120 C24 "false rafter", parallel to the slope, 304 mm below the rafter. It hangs from three pairs of OSB/3 22 plates (300 × ~540 mm), one plate on each side of the rafter, each screwed to the rafter side and the false-rafter side with 6 SPAX 5×60. Nothing is screwed into the rafter underside, so the wind-bracing tapes and the tie rods are not touched and nothing is notched. The false rafter is the same width as the rafter, so the plates lie flat on both.

Battens 60/40 C24 (graded S10, kiln dried, planed) run along the room across the false rafters at 400 mm, one SPAX 5×90 at each crossing, with the vapour foil between batten and false rafter. The two GKF layers are screwed to the battens, then the NaturHeld and StoSilent as before.

- **Top end.** The right lining runs past the roof ridge under the first ~220 mm of the left rafters. The false rafter's top end stops there (X 2455, about 10 mm under the left rafter) and gets one more plate pair onto the left rafter. calc: if that joint is tight it attracts about 75 % of the along-slope pull (944 N of 1206 N per false rafter, char.) because a straight pull on a screw group is far stiffer than the racking plates. But the plates alone take it all with margin, and as soon as the screws bed in by ~0.6 mm the joint stops carrying anything. So it is **reserve, not design**: it improves real-world behaviour while tight; nothing depends on it. It is sized for the full force (0.22).
- **Foot (seat).** The false rafter continues down through the soffit box and ends 10 mm short of the north plaster (X 5340). It sits with a 40 mm birdsmouth on a C24 bearer 80/140 × 300 (top Z 2980) fixed to the wall with 2 anchors. calc: the seat takes ~96 % of the along-slope force when it bears (contact is stiff) — about 1.3 kN down and 1.1 kN toward the wall per false rafter at ULS. **It is a seat, not a clamp**: no screws through the seat (one positioning screw in a slotted hole at most), so roof movement cannot turn the false rafter into a strut between roof and wall. The design also works with no seat at all (case a), so it does not depend on it.
- **Sliding joints.** Where the slope lining meets the soffit lid and the wall, the plasterboard gets a sliding (separation) joint: cut, flexible acrylic, no rigid tie of slope board to box board. Normal loft practice because roof and walls move differently.

**Left (window) slope.** A KVH 60/240 C24 side board is screwed to the living-gable side of each rafter (2 rows SPAX 5×100 at 250), reaching down to the batten plane 147 mm under the rafter. Battens 60/40 at 500 across the boards, GKF on them. No foot, no věnec anchors, no hangers. The brief's 30/240 was rejected: a 30 mm edge cannot take the batten screws with the edge distances EN 1995 needs (a4 ≥ 3–5 d on both sides), and Rigips 4.70.x requires supporting members ≥ 40 mm wide.

**Comparison variant, left false rafters** (calc only, not modelled): with the 40 mm batten the left false rafter would sit only 27 mm below the rafter, so plates would bridge almost nothing. It is the same timber as the board plus ~6 plates and ~70 screws per rafter and a second set of joints that can loosen. Rafter utilisation is the same within 0.01. Keep the boards.

**Heights.** The room face does not move (h_start 3019.97, false ridge 5075.77 unchanged). The 40 mm batten replaces the 27 mm CD, so the under-rafter wool is 13 mm thinner: left 160 → 147 mm, right 436.75 → 423.75 mm. calc: left U about 0.098 → 0.101 W/m²K; the foil sits 13 mm nearer the room, i.e. slightly warmer, so the dew-point margin does not get worse. Wool products and grades are unchanged.

## Soffit box, ducts and what the extended false rafter meets (model measurements)

- The false rafter crosses the soffit lid pack (GKF Z 3287.5–3312.5, lid CD to 3339.5) between X 4784 and 5032. **The lid boards, the lid CD and the vapour foil are cut round each of the 13 false rafters.** On site: tape the foil to the timber with an airtight collar (Jutafol SP AL), seal the lid board cut with acoustic sealant (Trennwandkitt). The lid CD ends are screwed to the false-rafter sides with angle connectors, so **the 13 lid Nonius hangers (previously at 0.80–0.98) are removed**: the lid edge now hangs from the false rafters (191 N each, included in the calc).
- **Tie rods**: no clash. They sit in every other bay, ≥ 270 mm from the nearer rafter face; the false rafter and plates stay at the rafter.
- **Wall plate and rafter feet**: no clash. At the wall face the false rafter is at Z 2864–3021, well below the plate (Z 3200–3300) and the rafter seat.
- **Where it lands**: on the north wall face at Z ~2860–3030. The bearer (Z 2840–2980) straddles the ring-beam underside (věnec Z 2950–3200 per D.1.1.09) and the sand-lime brick below it (House/README: road-side wall is vápenopísek). **open:** anchor type and capacity: guess 0.8 kN recommended shear per anchor (e.g. fischer SXRL 10 frame fixing, ETA-07/0121, or FIS V injection into solid sand-lime brick); the check runs at 0.59 of that guess. Statik to confirm, and a test drill to confirm the material at that height.
- **300×300 concrete columns** in front of the north wall (top Z 2950): no false rafter lands on a column, but two 300 mm bearers would have run into a column; those two bearers are shortened on the column side (5 mm clear). The model test for intersecting parts passes. open: on site, those two seats could bear on the column head instead.
- **Ducts removed from the model**: all three Ø160 spiral ducts (HRV supply, HRV extract, AC). They are rerouted on site. Space left (calc, section at a rafter): a straight duct along the room must clear every false rafter, so it goes either above or below the diagonal band. Above the false rafters, under the tie rods (crown ≤ Z 3233) and 6 mm off the plaster: at most **Ø130**. Below the false rafters and above the column heads (+10 mm): at most **Ø140** (around X 5040, Z 3030). Below Z 2950, away from the columns, the box is roomy (e.g. 529 mm under the false rafter at X 5160), but a duct there must step around the two columns. So **three Ø160 ducts no longer fit in the box as they did**; Petr reroutes them (e.g. lower in the box with bends round the columns, or elsewhere). The soffit wool top is unchanged.

## Load cases (calc: `scripts/obyvak_subframe_calc.py`)

| Case | Value | Source |
|---|---|---|
| Roof build-up incl. rafters | 66.2 kg/m² of slope (tiles 53.3 governs) | guess: tile mass; earlier roofload2.py |
| Right lining on the battens | 48.6 kg/m² (0.48 kN/m²) | S: Sto TDS 5.5; NaturHeld 140 kg/m³; Rigips RF 10.5 kg/m² ×2; battens calc; guess: wool 12.4 kg/m³ |
| Left lining on the battens | 34.2 kg/m² (0.34 kN/m²) | same |
| Total on rafters incl. new timber and bay wool | left 42.9, right 60.2 kg/m² | calc |
| Snow | sk 1.5 kN/m² (zone III), μ1 0.533 → 0.80 kN/m² plan; one-sided 0.5 μ1 cases run | S: project D.1.2; EN 1991-1-3 Tab 5.2. open: snehovamapa.cz check for Bor u Tachova (fetch failed earlier) |
| Wind | qp 0.57 kN/m², cpe +0.533/−0.133; project 0.85 as sensitivity | EN 1991-1-4 Tab 7.4a (earlier hood study) |
| Imposed | roof H 0.75 kN/m², not with snow; snow governs | EN 1991-1-1 NA |
| Hood shelf | 160 kg + 0.5 kN service; rafter 3 77 %, rafter 4 22 % (posts Y 8560/8960, lever rule) | furnishings.md; guess masses |
| Soffit lid edge | 19.5 kg per rafter bay, now on the false rafter | obyvak.md |
| Material | C24 EN 338; OSB/3 EN 12369-1; γM 1.3/1.2; kmod 0.6–1.0; kdef 0.6 (SC1), SC2 0.8 shown | EN 1995-1-1 |

## Utilisation (ULS unless stated; all ≤ 1)

| Check | Util. |
|---|---|
| Typical rafter, left / right: bending + compression | 0.49 / 0.54 |
| Typical rafter shear at the foot (guess: 40 mm birdsmouth) | 0.23 / 0.26 |
| **Rafter 3 (hood), left / right** | **0.59 / 0.58** (project wind 0.85: 0.62 / 0.61) |
| **Rafter 4 (hood), left / right** | **0.52 / 0.55** |
| Rafter w_fin / (L/250), SC1: typical L / R | 0.69 / 0.79 (10.1 / 11.7 mm) |
| Rafter 3 w_fin, SC1 (SC2) | L 0.85 (0.94), R 0.88 (0.97): 12.9 mm, SC2 14.2 mm vs 14.7 |
| Rafter 4 w_fin, SC1 | L 0.74, R 0.82 |
| Rafter char. bending stress vs Rigips fire condition 9 MPa | 0.55 |
| **False rafter 100/120 bending**, (a) plates only / (b) with seat | **0.09 / 0.02** |
| False rafter sag between plates / (span/300) | 0.24 |
| False rafter shear at the seat notch (EN 1995 6.5.2) | 0.03 |
| **Plate screw group, 6 × SPAX 5×60 per plate end**, sway / conservative cantilever | **0.37 / 0.59** |
| OSB plate in-plane bending / shear / tension | 0.04 / 0.04 / 0.02 |
| **Top joint screws** (sized for the full force if tight) | **0.22** |
| Left rafter bending from the top joint alone | 0.05 |
| **Seat**: bearing on bearer / plumb cut / anchors (guess capacity) | **0.05 / 0.11 / 0.59** |
| Batten 60/40 bending, right @400 / left @500 | 0.11 / 0.09 |
| Batten w_fin / (L/300) (D61-E01 limit l/300) | 0.17 / 0.15 |
| Batten screw SPAX 5×90 withdrawal, right / left | 0.11 / 0.09 |
| Left board 60/240 screws, SPAX 5×100 @ 250, 2 rows | 0.07 |

Load paths for the along-slope force (1206 N char. per false rafter): (a) plates only: 402 N per hang point, governs the plates (above); (b) seat bearing: seat takes ~96 %, plates almost nothing; (c) tight top joint: ~75 % reserve, gone after ~0.6 mm slack. Plate screw spacing: a1 150 ≥ 10d, a2 25 ≥ 5d, loaded edge 35 ≥ 7d (EN 1995 Tab 8.2). The false rafter sags at most ~1.4 mm between plates incl. screw slip, so it rides on the rafter's sag; that keeps a tight top joint engaged.

The false rafters and plates are far from their limits; 100/120 is set by plate fixing (flat plates, screw edge distances), not strength. Durability first, so no downsizing.

## Fire: declared EI15 systems on a timber substructure (design constraint)

Requirement (PBŘ D.1.3, quoted above): the GKF plus its supporting structure must be a manufacturer-declared EI15 system. NaturHeld + StoSilent on the room side: accepted by Ing. Peřina (per Petr, 2026-12-11).

| System | Conditions | Our design (875 mm member spacing, battens 60/40, 1× / 2× RF 12.5) |
|---|---|---|
| **Rigips CZ 4.70.11 (VD 11)**, timber battens, REI 30 DP3 — S: Rigips požární katalog 3/2025 p.96 | 1× RF (DF) **15**; battens @ l ≤ 500; rafter spacing y ≤ **850** (60/40) / 750 (50/30); wool ≥ 160 mm, ≥ **40 kg/m³**; supporting members: bending stress ≤ 9 MPa, width ≥ 40 mm | ✗ y 875 > 850; ✗ RF 12.5 not 15; ✗ wool 12.4 kg/m³ (guess) < 40. ✓ stress 4.9 MPa, ✓ widths 60/100 |
| **Rigips CZ 4.70.11a (VD 12)**, timber battens, REI 60 DP3 — same page | 2× RF 15; battens @ ≤ 400; y ≤ **750** (60/40 only); wool ≥ 100 mm, ≥ 15 kg/m³ | ✗ y 875 > 750; ✗ RF 12.5; wool density open |
| Rigips CZ — no REI 15 timber-batten variant with RF 12.5 is listed | — | — |
| **Rigips CZ 4.70.14–19 (VK 11/12)**, **metal R-CD** on hangers (krokvový závěs 4.70.14, přímý závěs 4.70.15, třmen 4.70.16, nástavec 4.70.19) — S: p.97 | **REI 15 DP3: 1× RF 12.5**, R-CD @ 500, wool ≥ 100 mm, no density requirement; REI 45: 2× RF 12.5, same; spacing per its Table 1, extra load limit ("max. dodatečné přitížení") | Fits our boards and wool **if** the grid is R-CD on short direct hangers under the timber false rafters/boards — i.e. the pre-2026-12-11 variant Petr just replaced with battens |
| **Knauf D611** (D61.de 06/2016 p.30–31), timber battens | without fire: batten ≥ 50×30, b ≤ 500, load class ≤ 0.50 → support spacing a ≤ **800**. F30 variants: minimum rafter sections **40×200** (1× 12.5, only up to load class 0.30), 80×220 / 120×200 for other boards; 2× 12.5 at class 0.50: a ≤ 550; extended table requires rafters ≥ **100×200** (batten 50×30 or 60/40, a ≤ 550–850 by class) | ✗ a 875; ✗ false rafter 100/120 and rafters 100/160 below 200 mm depth; left board 60/240 meets 40×200 but load class 0.50 is not allowed for 1× 12.5 |

**Verdict: the all-timber design as modelled (battens at 875 mm member spacing, RF 12.5) is outside every declared system found.** The structure itself is fine by calculation (battens at 875 are at 0.11–0.17).

To get inside a declared system (preferred, per the brief), in order of how little changes:
1. **Rigips 4.70.14–19 REI 15 / REI 45 with R-CD + přímý závěs (≤ 40 mm) under the timber false rafters and side boards.** Keeps RF 12.5, the 875 spacing and today's wool. Timber members already satisfy "≤ 9 MPa, ≥ 40 mm". Same false rafters, plates, seat and boards; only the battens become R-CD on short hangers again. open: confirm with Rigips that a timber false rafter counts as the "nosný dřevěný prvek krovu", and the extra-load limit (NaturHeld + StoSilent 19.5 kg/m² vs Table 1) in writing.
2. Stay timber and enter **4.70.11 / 4.70.11a**: member spacing ≤ 850 (1× RF 15) or ≤ 750 (2× RF 15) means an **extra member between every pair** (two per bay pair, spacing 437.5), boards RF 15 instead of 12.5, and wool of ≥ 40 kg/m³ (4.70.11) or ≥ 15 kg/m³ (4.70.11a). The intermediate members need their own hanging (cross-noggins between false rafters); not designed here.
3. Ask Rigips/Knauf for a written extension of 4.70.11 / D611 to 875 mm with 60/40 battens (calc: battens at 0.11–0.17).

open: Petr to choose 1, 2 or 3. **The model shows the all-timber version Petr asked for; it is not inside a declared EI15 system yet.**

## Comparison with the earlier designs

| | Model on main (Nonius right, direct hangers left) | Earlier "fix 1" proposal (not in the model) | This PR |
|---|---|---|---|
| Right support | 437 mm Nonius normal to the slope, outside any system | Bent steel angle, struts to the plate, 2 Nonius per rafter | Timber false rafters on side plates + seat |
| Left support | Direct hangers 159 mm, needs a load-bearing foot (D61 > 50 mm) | — | 60/240 side boards, no foot |
| Along-slope force | Not carried by anything designed | Custom steel | Plates (designed), seat and top joint as reserve |
| Soffit lid | 13 Nonius at 0.80–0.98 | same | Lid CD screwed to the false rafters |
| Declared fire system | No (Nonius on slope) | No | No (see above); option 1 gets there |

The brief called fix 1 "currently in the model"; it never was. Main had the plain Nonius design (PR #199). This PR replaces that.

## Bill of materials and rough cost

The repo's BOM (`docs/obyvak-skladba-*`) is marked outdated and frozen in obyvak.md, so it was **not regenerated**; the delta is given here against its 125 512 Kč.

| Item | Qty (calc from the model) | Price (all guess: unless noted) | Kč |
|---|---|---|---|
| KVH C24 100/120 false rafters, 13 × 3.77 m | 49 m, 0.59 m³ | guess: 14 500 Kč/m³ | 8 500 |
| KVH C24 60/240 side boards, 13 × 2.96 m | 38.5 m, 0.55 m³ | guess: 14 500 Kč/m³ | 8 000 |
| Battens 60/40 C24 S10, planed, dried: 15 rows × 11.1 m + 10 % | 183 m | guess: 45 Kč/m | 8 200 |
| OSB/3 22 plates 300 × 540: 13 × 4 pairs = 104 | 16.8 m², 6 sheets | guess: 900 Kč/sheet | 5 400 |
| Seat bearers C24 80/140 × 300, 13 pcs, 26 anchors | 3.9 m | guess | 1 300 |
| SPAX 5×60 (plates, ~1250), 5×100 (boards, ~310), 5×90 (battens, ~200) | | guess: 2 / 3.5 / 3.5 Kč | 4 300 |
| Airtight collars + sealant at 13 lid penetrations | | guess | 800 |
| **Added** | | | **≈ 36 500** |
| Removed: slope R-CD (~150 of 178 bm), 78 direct hangers, all Nonius sets (slope + lid) | | from the frozen BOM | ≈ −9 000 |
| **Net materials** | | | **≈ +27 500 Kč → ≈ 153 000 Kč** |

Labour: carpentry, 2 people × 2–3 days (guess: 15–25 k Kč), partly offset by no CD/hanger work. Fire option 1 above would add back R-CD and direct hangers (≈ +6 k) and remove the battens (≈ −8 k). Option 2 adds 13 intermediate members, their noggins and RF 15 boards (not priced).

## Open items

- open: **declared EI15 system** (options 1–3 above). Blocks the contractor's documentation.
- open: structural engineer sign-off for the plate screw groups, the seat and bearer anchors, and the top joint.
- open: site check of the real drops (rafter underside to room face) on both slopes, ±70 mm possible (the project never dimensions the rafter underside).
- open: anchor product and capacity in the sand-lime brick / ring-beam edge at Z 2840–2980; test drill.
- open: snow zone for Bor u Tachova from the official map (project value used).
- open: hood post at X 3425, Y ~8960 lines up with rafter 3's false rafter; its hanger must pass beside the false rafter or be fixed through it into the rafter (hood stays on rafters 3 and 4).
- open: duct rerouting (space above).
- open: wool density for the chosen fire system; tile mass (45 vs 53.3 kg/m²); birdsmouth depth of the real rafters (guess 40 mm).
- open: the frozen BOM and the section/elevation drawing labels still describe CD and Nonius; to be rebuilt once the fire option is chosen.
