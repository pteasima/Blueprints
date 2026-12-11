# Obývák slopes on Rigips 4.70.19 metal hangers (design doc, not yet modelled)

Status: **design for implementation, draft for Petr's review.** Author: Bob, 2026-12-11. Supersedes the all-timber subframe in
[obyvak-timber-subframe.md](obyvak-timber-subframe.md) for the battens, the left side boards and the false-rafter position. The old doc stays
as the record of that study (its calc is `obyvak-timber-subframe-calc.txt`); this doc is the one to implement from.
Why a new doc and not an edit: almost every number in the old one (plane of the false rafter, member sizes, loads, parts list) changes, and the old
doc's reasoning ("everything in wood") is deliberately reversed by Petr. A banner in the old doc points here.

Calculations: [`scripts/obyvak_rigips_hangers_calc.py`](../../scripts/obyvak_rigips_hangers_calc.py) → [obyvak-rigips-hangers-calc.txt](obyvak-rigips-hangers-calc.txt)
(false rafter 100/100, the design) and [obyvak-rigips-hangers-calc-80.txt](obyvak-rigips-hangers-calc-80.txt) (100/80, Petr's tentative size, for comparison).

Tags: **S:** manufacturer, standard or project source. **calc:** my calculation. **D:** derived from S facts by arithmetic. **guess:** assumption without a source.
**open:** needs a decision or a check. Manufacturer data and inference are kept apart: section 3 is S only, sections 4–7 are D/calc/guess.

## 1. Goal

Replace the timber battens and the left side boards with the Rigips system **4.70.19** ("Podkroví bez záklopu na kovové konstrukci": R-CD profiles
on stavěcí třmen + krokvový nástavec) on **both** slopes, so that the lining is built from one manufacturer's declared metal system. The lining layers,
the room-face heights and the rafters do not change. On the right the nástavec hangs from the false rafters (which stay), on the left from the existing
rafters. The false rafters get smaller. Then Petr asks Rigips to approve the result in writing (it is outside the declared system, see section 7).

## 2. Decisions (Petr, 2026-12-11, Bob's chat) and the reasons

1. **Heights stay as they are** (tentative decision 2026-12-11; modelling released by t1174u: "Ok lets model this"). Room faces, board backs
   and foil planes do not move (room face to board back: left 116.5, right 129 mm normal to the slope).
2. **Both slopes on 4.70.19.** t1174u: "false rafters only on right. Both sides on rigips metal hangers. If I understand correctly, thats 4.70.14 for right
   (from the false rafters) and 4.70.19 on the left." Bob answered that 4.70.14's Table 1 is "pro vodorovnou část konstrukce" and says "Všechny plochy ve sklonu mají
   max. dovolené dodatečné přitížení 5 kg/m²" (S: TL 2/2024 p.13), while the 4.70.19 table (p.29) has neither the subtitle nor the note. t1176u: "from your first principles
   reasoning, is there any reason why 4.70.19 should allow more weight here? If not, keep 14 on the right". Bob's reason is an **inference, not data**: on a 40° slope
   about two thirds of the weight acts along the slope, and the 4.70.19 hanger (adjustable bracket on a rafter extension, sold for slopes) is stiffer than the bent
   4.70.14 strap; neither sheet gives part capacities. **open:** Petr to accept or reject that reason; if he rejects it, the right side goes back to 4.70.14
   (krokvový závěs, screwed to the side of the timber the same way, so the false-rafter work below stays; the 5 kg/m² slope cap then applies).
3. **Right: false rafters stay, KVH C24, width 100.** Petr's tentative decision (2026-12-11) was 100 × 80 deep with one screw row and wider OSB plates. The fit check in section 5 shows 100 × 80
   fits the 4.70.19 hanger only with every Rigips limit at its extreme at once, and that EN 1995 edge distances for the hanger screws need about 98 mm. This doc
   therefore **designs with 100 × 100** (smallest round depth that fits with margin) and keeps 100 × 80 as a calc variant. **open: pending Petr's confirmation of 100 × 100.**
4. **Layers unchanged.** Right: StoSilent, NaturHeld 140 (100 mm), 2 × GKF/RF 12.5, foil, wool as in the model. Left: StoSilent, NaturHeld, 1 × GKF/RF 12.5, foil, wool.
5. **Pipes and ducts: out of scope**, the three Ø160 ducts stay removed (t1167u: decide pipe positions later, after the adjustments).
6. **The 60 soffit Nonius hangers** over the cabinets (X 4948–5419) are not decided by Petr: **keep as they are**, listed under open.
7. **Eave foot bearer (right) and the left lining end at the wall:** not decided; section 8 describes today's state and what 4.70.19 implies. Nothing is modelled differently on purpose.

Standing rules that apply: change only what is asked; the 3D model is the source and 2D drawings, labels and the BOM are cut from it; English in code and docs, Czech only in
contractor-facing BOM and drawing labels (AGENTS.md).

## 3. Manufacturer data used (S only)

| Fact | Value | Source |
|---|---|---|
| Parts | R-CD profile; **stavěcí třmen** max. length 65 mm + **krokvový nástavec**; the nástavec is screwed to the **side** of the supporting timber; section drawn perpendicular to the rafters | Rigips TL podkroví 4-70, ed. 2/2024, 4.70.19, p.28 |
| R-CD grid | CD at **500 mm** ("Rozteč montážních profilů 500"); Y = rafter spacing, "až 1 200 mm" | same, p.28–29 |
| Fire / weight | VK 11, 1×RF 12.5: 14 kg/m², REI 15 DP3, wool ≥ 100 mm. 1×RF 15: 16 kg/m², REI 30, wool ≥ 160 mm at ≥ 40 kg/m³. VK 12, 2×RF 12.5: 24 kg/m², REI 45 DP3, wool ≥ 100 mm | same, p.29 |
| Table 1 "Geometrie zavěšení a únosnost", max. extra load ("dodatečné přitížení") by Y (rafter spacing) 750 / 900 / 1000 / 1200 | 1×12.5: +20 kg/m² at every Y. 1×15: +20 at 750 and 900, +5 at 1000 and 1200. 2×12.5: +20 at 750, +5 at 900, 1000, 1200 | same, p.29 (dark green = 20 kg/m², light green = 5 kg/m²) |
| Hanger drawing, dimensions | **x ≤ 80** nástavec underside → board back; **max 160** below the timber underside; **max 240** timber underside → board back; **min 70**; **min 20** and **min 40**; drawn for a 160 mm rafter | same, p.29 drawing "Aplikace krokvového nástavce" |
| Total wool | system valid for total mineral wool **up to 400 mm** (drawing: "max. tl. minerální izolace 400 mm, při výšce krokve 160 mm") | same, p.28 and p.29 |
| Cavity wool under the foil | max. 1/5 of the total wool thickness (recommended; verify by calculation in extreme cases) | same, p.29; Rigips příručka VI Podkroví, p.157 |
| Nástavec | length **230 mm**, code KB515237, 0.14 kg each (7.00 kg per 50); used with třmen 35 or 65 mm, joined by screws 421/4.2×13 LB | Rigips katalog 2025, p.156 |
| Stavěcí třmen | 35 / 65 / 95 mm (KB510142 / 144 / 146); **on slopes only 35 and 65 mm are allowed**; třmen 65: 0.043 kg each | katalog 2025 p.156; příručka VI p.157 |
| Nástavec fixing | 2 screws "FN" into the timber side; max. projection of the nástavec **160 mm** | příručka VI p.157 |
| FN screw | catalogue lists "vrut do svislých závěsů" 4.8 × 35 mm, KB515707 (1.90 kg per 500). **guess:** this is the FN screw meant above | katalog 2025 |
| R-CD 27/60/27 | 0.54 kg/m | katalog 2025 |
| Supporting timber | bending stress ≤ 9 MPa, width ≥ 40 mm | Rigips požární katalog 3/2025, p.97 |
| No foot or eave detail for 4.70.19 | the sheet shows none | TL p.28–29 |

Reading of the p.29 drawing (**D**, from the picture): the three small dimensions beside the timber are, from the timber underside upward, the lower screw at
**≥ 20**, the upper screw **≥ 40 above the lower one**, and the nástavec's top end **≥ 70** above the underside. Check: 230 (nástavec) − 160 (max projection) = **70**, which
is exactly the drawn "min. 70", so min 70 is the **overlap of the nástavec on the timber side**. **open:** have Rigips confirm this reading and give the hole pattern of the nástavec.

## 4. Where the false rafter has to be (derived)

Notation (all normal to the slope): H = depth of the supporting timber; D = timber underside → board back; x = nástavec underside → board back; p = how far the nástavec reaches below the timber
underside; o = overlap of the nástavec on the timber side. Then **D = p + x**, **o = 230 − p**, and the limits are p ≤ 160, x ≤ 80, D ≤ 240, o ≥ 70 and o ≤ H (strap not sticking out above the timber).

- **Today's plane does not work.** In PR #203 the false rafter sits on the foil: D = 40 (batten) + 1 (foil) = **41 mm**. With a 230 mm nástavec that gives p = 41 − 80 < 0: the nástavec would stick out below the board.
  Any depth H fails at D = 41 (calc, `obyvak-rigips-hangers-calc.txt`, "Hanger fit").
- Using the **drawing's geometry** (x = 80 as in the sheet with a 65 mm třmen; **guess:** the actual x of a 65 or 35 mm třmen is not on the sheet, **open:**), the false rafter must be **raised** until D = p + x lies
  between 210 and 240 mm (for H = 100). Heights of the lining do not change, only the false rafter moves up.
- Consequence: the false rafter comes closer to the rafter, which shortens the OSB plates (the gap to the rafter underside falls from 304 to 145 mm) and lowers the plate-screw loads.

## 5. Fit check of the 4.70.19 hanger on the false rafter (Petr's added check, 2026-12-11)

All values mm, calc with the geometry in section 4, x = 80, nástavec 230.

| Case | H | D | p = D − x | o = 230 − p | Verdict |
|---|---|---|---|---|---|
| Left, existing rafter 100/160 (t 304.5 − 116.5) | 160 | **188** | 108 (≤ 160 ✓) | 122 (≥ 70 ✓, ≤ 160 ✓) | **fits**, 38 mm to spare on the rafter side, screws 34 / 74 high leave 86 above |
| Right, 100/120 or 100/80 at today's plane | 120 / 80 | 41 | −39 ✗ | 269 > H ✗ | **does not fit** |
| Right, **100/80** | 80 | **240** (only 230–240 if the strap may end flush with the top edge) | 160 = max | 70 = min | fits on paper **with p, o, D and x all at their limits**. Screws at Rigips minima 20 / 60 leave **20 mm to the top edge = 4.2 d**, below EN 1995's 5d = 24; the strap top is 10 mm under the edge. No site tolerance at all (±10 mm on the false-rafter height breaks it). **Marginal.** |
| Right, **100/100 (design)** | 100 | **220** (allowed 210–240) | 140 (20 spare) | 90 (10 under the top edge) | **fits**: lower screw at ≥ 33.6, upper ≥ 40 above it, 26 to the top edge ≥ 5d = 24 |

Why 100 and not something between 80 and 100: with the FN screw taken as d = 4.8 (**guess**, section 3), EN 1995-1-1 Tab 8.2 gives the loaded edge (the underside, the screws push toward the room)
a4,t = 7d = **33.6** and the unloaded edge a4,c = 5d = **24**. So the lower screw needs ≥ 33.6, the upper ≥ 40 above it (Rigips), and 24 mm remain to the top edge: 33.6 + 40 + 24 = **97.6 → 100 mm**.
Rigips's own minimum of 20 mm for the lower screw is smaller than EN 1995's 33.6 for d = 4.8; the manufacturer's declared system is not mine to overrule, but the model uses the larger value.
(100 deep is also the next round depth above 97.6; **guess:** KVH 100/100 is a stock section, check with the supplier.)

What changes at 100 deep compared with Petr's 100/80 plan: the plate screws can sit in **two rows** (rows at 37.5 and 62.5 from the underside: a2 25 ≥ 5d, a4,t ≥ 35, a4,c ≥ 25), so the plates stay **300 wide** instead of 400.
At 80 deep there is room for one row only (at 40 from the underside), 6 screws at a1 60 ≥ 10d, so the plate must be 400 wide; that variant is calc'd in the `-80` file and gives the same utilisations to within 0.02, with a more
slender false rafter (w_fin/(span/300) 0.54 against 0.33).

## 6. Design in numbers (what to model)

Normal distances t are measured from the room face along the slope normal, as the model does (`ObyvakLayout.plane_z(x, t, right)`).

**Right slope** (board back t = 129, foil t = 170, rafter underside t = 593.75, rafter top t = 753.75):
- **R-CD 60/27** at the Rigips grid **500** (not 400). The CD occupies t 129 → 156. The foil stays at t = 170 (the 40 mm "grid depth" of today's model stays so that foil and wool do not move); the 13 mm between CD and foil stays empty.
  `batten_t`/`batten_w`/`batten_spacing_right` stop driving the slope; `cd_t` 27, `cd_w` 60, `cd_spacing` 500 do.
- **Rows:** restart at the false ridge as today, but the first row at **s = 250** along the slope (today 90), then 750, 1250, 1750, 2250, 2750 → 6 rows (the room-side board ends at s = 2954). Reason: the false rafter's top end moves to x ≈ 2570 (below),
  so s = 90 has no timber to hang from. **open:** board-end support at the false ridge (first CD 250 from the board end instead of 90).
- **False rafter** KVH C24 **100 × 100** (**open: pending Petr**), underside at t = **349** (D = 220), top at t = **449**; gap to the rafter underside **144.8 mm**. Top end: x₀ = **2570**, found so that the top corner stays 10 mm under the left rafter underside
  (was 2455; calc). Foot end unchanged (plumb, x = 5340, 10 mm off the plaster). Length 3616 mm along the slope.
- **Hangers on the false rafter**, one per row per rafter, on the **living-gable (−Y) side face** (same side as the old side board; **guess:** any side works): nástavec from t = 349 + 90 = **439** (top) down to t = **209** (bottom = board back + 80); třmen from the CD top (t 156) to t 209 (modelled 53 mm; the real 65 mm třmen overlaps the CD flange, **open:**).
  The foil is cut by the hanger solids as the model already does for hangers. Dimensions of the strap itself (width, thickness, hole positions) are not on the sheet: **guess:** 20 mm wide, 2 mm thick for the picture, **open:** real values.
- **OSB/3 22 plate pairs** at s = **1000, 2000, 3000** from the false ridge (X = 3216.0, 3982.1, 4748.1), each plate **300 wide along the slope**, from the false-rafter underside (t 349) up to 10 mm under the rafter top, 6 × SPAX 5×60 per plate end in 2 rows × 3 columns. The plate positions are mid-gap between hanger rows,
  so hangers and plates never meet (smallest clear distance hanger edge → plate edge 80 mm, **guess:** hanger half-width 20). The old top-joint plate pair on the left rafter is **dropped**: it would sit exactly where hanger row 1 needs the face (calc: reserve only, its share vanishes after ~0.6 mm slack).
  **open:** Petr to confirm dropping it.
- Soffit-lid crossing: the false rafter now passes through the lid pack (Z 3287.5–3339.5) at **X ≈ 5063–5279** instead of 4784–5032 (calc). Lid-board and foil cut-outs follow the false rafter as today. The lid CD (x ≈ 4957) is about 80 mm below the false rafter there: the 13 angle connectors of PR #203 no longer meet the false rafter. **open:** lid-edge support, section 9.

**Left slope** (board back t = 116.5, foil t = 157.5, rafter underside t = 304.5): R-CD 60/27 at 500, rows as today (90 from the eave, then 500; the first row at the eave has no hanger as in the model before PR #203). The side boards 60/240 are **removed**. One hanger per row per rafter on the existing 100/160 rafters, on the −Y side face:
nástavec from t = 304.5 + 122 = **426.5** down to t = **196.5** (board back + 80); třmen from the CD top (t 143.5) to t 196.5. Row count and positions come from `sikmina_cd_stations()`; 78 left hangers expected (6 rows × 13), 78 right (6 × 13) (calc from the row lists above; the agent counts from the model).

**Loads for the calc** (kept as they are): lining, roof, snow, wind, hood shelf, lid edge 19.5 kg per rafter bay (kept on the false rafter although its support is open: conservative). New: R-CD 1.08 kg/m², hanger sets 0.47 kg/m² instead of battens and side boards.

## 7. Load check vs Rigips 4.70.19 Table 1 (not a compliance claim)

Weights per m² of slope, from the model build-up (calc: `obyvak-rigips-hangers-calc.txt`; wool density 12.4 kg/m³ is a **guess**, everything else S):

| Layer | Left (1×12.5) | Right (2×12.5) |
|---|---|---|
| StoSilent Basic 2.5 + Finish 3.0 | 5.50 | 5.50 |
| NaturHeld 140, 100 mm | 14.00 | 14.00 |
| GKF/RF 12.5 at 10.5 kg/m² (Rigips katalog 2025) | 10.50 | 21.00 |
| Jutafol N AL 170 | 0.17 | 0.17 |
| R-CD 60/27 at 500 (0.54 kg/m) | 1.08 | 1.08 |
| Hanger sets (nástavec + třmen + screws, per row × rafter) | 0.47 | 0.47 |
| Board screws (guess) | 0.20 | 0.20 |
| **Carried by CD and hangers, without wool** | **31.9** | **42.4** |
| Wool resting on the foil (147 mm left, 424 mm right; guess) | 1.82 | 5.25 |
| **With the wool on the foil** | **33.7** | **47.7** |

Table 1 for Y = 875 (between the 750 and 900 columns; the 900 column is used, no interpolation; the 750 column does not apply because 875 > 750):

| | Allowed (construction + extra) | Ours | Ratio |
|---|---|---|---|
| Left 1×12.5 | 14 + 20 = **34** | 31.9 / 33.7 (extra: NaturHeld + StoSilent 19.5 vs 20) | **0.94 / 0.99**; extra 0.97 of its limit |
| Right 2×12.5 | 24 + 5 = **29** | 42.4 / 47.7 (extra 19.5 vs 5) | **1.46 / 1.64**; extra **3.9 ×** its limit |

**The right side exceeds Table 1 and needs Rigips's written approval; the left side is inside it only by 1 to 6 % and the margin depends on the guessed wool density, so it is no proof either.** Also outside the declared system on the right, and to be told to Rigips:
the supporting member is a **false rafter 145 mm below the rafters**, not a rafter; and the total wool is **160 + 424 = 584 mm** against the sheet's "up to 400 mm" (left: 160 + 147 = 307 mm; **inference:** "total thickness" read as rafter top to foil). What "extra load" includes (wool?) is not defined on the sheet. **open:** ask Rigips.

Per-hanger load (tributary area = rafter spacing 0.875 m × CD spacing):

| CD spacing | Area | Left, no wool / with wool | Right, no wool / with wool |
|---|---|---|---|
| 500 | 0.4375 m² | 14.0 / 14.8 kg | **18.6 / 20.9 kg** |
| 400 | 0.350 m² | 11.2 / 11.8 kg | **14.8 / 16.7 kg** |

For comparison, per-hanger loads that Rigips's table already accepts (allowed kg/m² × Y × 0.5 m): 1×12.5 at Y 1200: 20.4 kg; 1×15 at 900: 16.2 kg; 2×12.5 at 750: 16.5 kg and at 900: 13.1 kg.
Putting numbers to the question for Rigips: a right-side hanger at 500 mm CD spacing carries 18.6–20.9 kg (more than the 13.1 kg the 2×12.5 row accepts at Y 900, about the 20.4 kg of the 1×12.5 row at Y 1200); at 400 mm CD spacing 14.8–16.7 kg. Table 1 has no CD-spacing column, so a tighter grid gives no extra allowance on paper.
The model keeps 500 (the system grid); 400 is only the question to Rigips.

## 8. Eave foot and the left lining end (today, and what 4.70.19 implies; nothing decided)

- **Right foot, today (PR #203):** 13 bearers C24 80/140 × 300, top Z 2980, 2 anchors each, on the north wall; the false rafter has a 40 mm birdsmouth seat on it and a plumb end 10 mm off the plaster (X 5340). The study treated the seat as reserve (the design works with plates only).
  **With 4.70.19:** the sheet shows no foot, and the raised false rafter no longer meets the bearer: its underside at the bearer face (X 5270) is at Z **3165**, 185 mm above the bearer top (calc); at the wall (X 5350) it spans Z 3098–3229 beside the ring beam (Z 2950–3200). The seat birdsmouth disappears in the model code (`zs > zb(xs)` is false) and the bearers would float.
  The calc's only-if-raised seat cases are marked hypothetical. **open (Petr):** keep floating bearers, raise them to meet the false rafter, or remove them. Default for the implementer: **leave the bearers modelled as they are**, report the 185 mm gap, change nothing else.
- **Left end, today:** UD on the wall plaster at Z ≈ 3157 (first GKF edge at x 1.2), anchored through the plaster about 40 mm under the ring-beam top (Z 3200), foil taped to the plaster 40 mm below the foil plane; the first CD row is 90 mm from the eave and has no hanger (it would pass through the wall plate).
  **With 4.70.19:** Rigips příručka p.157 only says that at a gable wall the R-CD profiles are inserted into a perimeter R-UD; the sheet has nothing for an eave. The maximum edge distance from the eave UD to the first hanger row is not on the sheet. **open:** keep as is (default) or ask Rigips.
- **First right row and the false ridge:** see section 6 (board end 250 mm from the first CD). **open:** ask Rigips and Petr.

## 9. Open items on the model side

- **Soffit Nonius (60 hangers over the cabinets, X 4948–5419):** keep as they are (Petr, not decided). **open:** whether they stay Nonius.
- **Lid-edge support** (19.5 kg per rafter bay, 13 points): PR #203 hung the lid CD from the false rafters by angle connectors and removed the 13 lid Nonius. The false rafter is now ~80 mm above the lid CD. **open (Petr):** restore the 13 lid Nonius from main, extend the connectors, or other. Default: leave the lid as in PR #203 and flag it.
- Wind-bracing steel tapes lie on the rafter undersides; a nástavec on a rafter side face passes the tape level. The model has the tapes, so the implementer checks for a clash at each hanger and reports it (**open:** shift the row sideways or the hanger to the other side if one occurs).

## 10. What the implementer changes (and does not)

Changes: `models/obyvak_geom.py` (params and quads: CD back, false rafter size, position, top end, plate positions, plate quad lower edge, nástavec and třmen quads), `models/obyvak/parts.py`
(CD instead of battens, hangers on the side faces, remove side boards and the top-joint plates, keep bearers, keep seat/lid code but let it follow the new false rafter), `models/obyvak/annotations.py` and `models/obyvak/scenes.py` (scene and callout labels), `models/obyvak_section.py`
and the 2D section labels (CD and hangers instead of battens and side boards), `scripts/export_obyvak_skladba.py` and the BOM (Czech), tests. New part labels: `slope_nastavec`, `slope_trmen` (`slope_batten` and `side_board` leave the slope group; `false_rafter`, `subframe_plate`, `seat_bearer` stay).
Does **not** change: lining layers and thicknesses, room-face heights (`h_start`, `z_false`), rafters, ducts, soffit Nonius, bearers, hood shelf, anything else in the house model.

**Czech BOM / drawing labels** (guesses for wording, product names are S): "Profil R-CD 60/27, rozteč 500 mm", "Krokvový nástavec 230 mm (KB515237)", "Stavěcí třmen 65 mm (KB510144)", "Vrut FN do dřeva (nástavec → bok krokve / podkrokevnice)", "Podkrokevnice KVH C24 100/100 (zavěšená přes OSB/3 22 desky)", "Šikmina — CD a závěsy 4.70.19".
Quantities come from the model (rows × 13 rafters × 2 slopes, CD lengths, 4 screws per hanger set plus 2 LB). Prices stay `guess:`/"ověřit nabídkou" as in the existing BOM export.

## 11. Acceptance checks

1. `python -m blueprints.export obyvak` runs clean; preview at https://pteasima.github.io/Blueprints/pr-preview/pr-203/viewer/?m=obyvak shows R-CD and hangers on both slopes, no battens, no 60/240 boards, the 100/100 false rafters raised to t = 349–449, plates 300 wide at X 3216 / 3982 / 4748.
2. Model facts (assert in tests as invariants, not as copies of the numbers): room faces and `h_start` unchanged; foil plane unchanged; for every hanger p ≤ 160, x ≤ 80, D ≤ 240, o ≥ 70 and the strap stays inside the timber depth; no solid intersects another (existing intersection test); false-rafter top end clears the left rafter underside by ≥ 10 mm; no hanger touches a plate.
3. Targeted pytest only: `tests/test_obyvak.py::test_layout_ceiling_and_gable`, `::test_plenum_fill_hangers_and_vent`, `::test_sikminy_and_soffit_stack_in_3d`, `::test_3d_matches_section_and_elevation_masses`; `tests/test_obyvak_section.py::test_obyvak_section_builds_and_exports`, `::test_derived_matches_source_sheet`; `tests/test_export_obyvak_skladba.py`; plus a new `test_obyvak_hanger_fit` (the p/x/D/o limits above for every row) in `tests/test_obyvak.py`.
4. `python scripts/obyvak_rigips_hangers_calc.py 100` reproduces `obyvak-rigips-hangers-calc.txt`; all utilisations ≤ 1 except the Table 1 row for 2×12.5, which stays > 1 and is reported as such.
5. `node scripts/model_budget.mjs` after the export (viewer budget); the extra hanger parts (≈ 156 × 2 small solids) must stay inside the budget or be put in an on-demand layer.
6. The 2D section, the scene labels and the BOM show CD + nástavec + třmen and none of the batten or side-board wording. `docs/obyvak-skladba-*` stay marked as frozen unless Petr asks for the rebuild, but the BOM that this PR produces matches the model.

## 12. Calc results (design, 100/100; the `-80` file for 100/80)

| Check | 100/100 | 100/80 |
|---|---|---|
| Rafter bending + compression, typical / rafter 3 / rafter 4, left | 0.48 / 0.57 / 0.50 | same (same loads except the false rafter) |
| Rafter bending + compression, right | 0.53 / 0.57 / 0.54 | 0.53 / 0.57 / 0.54 (± 0.01) |
| Rafter w_fin / (L/250), SC1, typical L / R | 0.66 / 0.78 | same |
| False rafter bending, plates only (ULS) | 0.10 | 0.16 |
| False rafter w_fin / (span/300) between plates | 0.33 | 0.54 |
| Plate screw group, sway / cantilever (6 × SPAX 5×60 per plate end) | 0.28 / 0.42 | 0.27 / 0.40 (plates 400 wide, one row) |
| OSB plate bending / shear / tension | 0.02 / 0.03 / 0.02 | 0.01 / 0.02 / 0.01 |
| False rafter characteristic bending stress vs Rigips 9 MPa | 0.06 (0.57 MPa) | 0.10 |
| Nástavec screws 2 × FN 4.8×35, lateral (guess: fu 600 N/mm², no strap moment) right / left | 0.27 / 0.19 | same |
| Table 1 total weight ratio, left / right (section 7) | 0.94 / 1.46 | same |

The false rafters and plates are far from their limits; the 100 depth is set by the hanger-screw edge distances, not by strength. The rafters are slightly lighter loaded than in PR #203 because the left side boards and battens are gone.

## 13. Open list (for Petr unless stated)

1. **open:** confirm **100 × 100** false rafters (Petr asked for 100 × 80; section 5).
2. **open:** accept or reject Bob's reason for 4.70.19 on the right (t1176u); else 4.70.14 with its 5 kg/m² slope cap.
3. **open:** the right side is outside Table 1 (3.9 × the extra-load limit), has a false rafter instead of a rafter and 584 mm of wool against 400: written approval from Rigips (ctp@rigips.cz is on the sheet).
4. **open:** Rigips to confirm: the reading of min 20 / min 40 / min 70; the real x for a 35 and a 65 mm třmen and its minimum length; the nástavec hole pattern and width; whether the FN screw is 4.8 × 35; what "extra load" includes; the maximum distance from the board end or eave UD to the first row.
5. **open:** first right CD row at 250 mm from the false ridge (today 90) and the board end at the ridge.
6. **open:** top-joint plate pair on the left rafter dropped (it would clash with hanger row 1).
7. **open:** eave foot bearers float 185 mm below the false rafter: keep, raise or remove.
8. **open:** left lining end at the wall: keep as is or ask Rigips.
9. **open:** lid-edge support (13 points); the 60 soffit Nonius over the cabinets.
10. **open:** foil plane: Rigips draws the foil at the nástavec's lower flange (x ≈ 80); the model keeps it 41 mm above the board back, so the 65 mm třmen passes through the foil (to be taped). Moving the foil up by ~39 mm would shift wool and change nothing else; not done (not asked).
11. **open:** wool density (12.4 kg/m³ guess), tile mass (45 vs 53.3 kg/m²), snow zone check (snehovamapa.cz), anchor capacity (carried over from the old doc, only if the bearers are used).
12. **open:** the Rigips PDFs live in Bob's research folder, not in the repo (public repo; manufacturer PDFs not added). Say if they should be added to `docs/design/sources`.
13. **open:** the old calc script and `obyvak-timber-subframe-calc.txt` stay for the history of PR #203; delete them when Petr agrees the timber study is closed.
