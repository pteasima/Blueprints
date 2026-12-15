# Obývák slopes on Rigips metal hangers: left 4.70.19, right 4.70.14 on false rafters (design doc, not yet modelled)

Status: **design for implementation, draft for Petr's review.** Author: Bob, 2026-12-11 (revised the same day after Petr's decision t1180u: right slope on 4.70.14).
Supersedes the all-timber subframe in [obyvak-timber-subframe.md](obyvak-timber-subframe.md) for the battens and the left side boards. The old doc stays as the record of that study.

Calculations: [`scripts/obyvak_rigips_hangers_calc.py`](../../scripts/obyvak_rigips_hangers_calc.py) → [obyvak-rigips-hangers-calc.txt](obyvak-rigips-hangers-calc.txt)
(false rafter 100/100, the design) and [obyvak-rigips-hangers-calc-80.txt](obyvak-rigips-hangers-calc-80.txt) (100/80, Petr's preferred size, for comparison; it does not fit the hanger screws).

Tags: **S:** manufacturer, standard or project source. **calc:** my calculation. **D:** derived from S facts by arithmetic. **guess:** assumption without a source.
**open:** needs a decision or a check. Manufacturer data and inference are kept apart: section 3 is S only, sections 4–7 are D/calc/guess.

Sources downloaded to Bob's research folder `/workspace/slope-rethink/sources/` (not in the repo, see open list): Rigips TL podkroví 4-70 ed. 2/2024
(`rigips_TL_podkrovi_4-70.pdf`, 4.70.14 = p.12–13, 4.70.19 = p.28–29), Rigips Požární katalog 3/2025 (`rigips_pozarni_katalog_3-2025.pdf`, p.103),
Rigips Montážní příručka sádrokartonáře 2022 (`rigips_prirucka_sadrokartonare_2022.pdf`, p.152), Rigips katalog 2025 (`rigips_katalog_2025.pdf`), Rigips product pages
(`rigips_krokvovy-zaves-t.html`, `rigips_zaves-cd-krokvovy-n.html`, `rigips_krokvovy-zaves-zaobleny.html`, `rigips_krokvovy-nastavec.html`).

## 1. Goal

Replace the timber battens and the left side boards with Rigips metal systems: **left slope 4.70.19** (R-CD on stavěcí třmen + krokvový nástavec, hangers on the existing rafters),
**right slope 4.70.14** (R-CD on závěs krokvový, hangers on the false rafters, which stay). The lining layers, the room-face heights and the rafters do not change.
Then Petr asks Rigips to approve the result in writing (the right side is outside the declared system, section 8).

## 2. Decisions (Petr, 2026-12-11, Bob's chat) and the reasons

1. **Heights stay as they are.** Room faces, board backs and foil planes do not move (room face to board back: left 116.5, right 129 mm normal to the slope).
2. **Left slope: 4.70.19. Right slope: 4.70.14** (Petr, t1180u, 2026-12-11: "yes" to the right slope using Rigips 4.70.14, left stays 4.70.19). Reasons recorded with the decision:
   for the right (2×12.5 at Y 875 → 900 column) the 4.70.19 table also gives only +5 kg/m², so 4.70.19 gains nothing on the right, while the short 4.70.14 hanger lets the false rafters stay
   near their PR #203 position instead of rising about 180 mm. This replaces the earlier choice of 4.70.19 on both sides (t1174u/t1176u).
   Note: 4.70.14's Table 1 is subtitled "pro vodorovnou část konstrukce" and the sheet says "Všechny plochy ve sklonu mají max. dovolené dodatečné přitížení 5 kg/m²" (S: TL p.13).
3. **Right false rafters: KVH C24, 100 × 100.** Petr's tentative choice was 100 × 80 deep with one screw row and wider OSB plates. The fit check (section 5) shows the 4.70.14 hanger screws
   need about 98 mm of depth with EN 1995 edge distances. This doc therefore **designs with 100 × 100**, one screw row per plate end and 400 mm plates as Petr asked.
   **Decided (Petr, 2026-12-11): 100 × 100, not 100 × 80.** The 80 mm depth does not fit the hanger screws, and it also fails the deflection check (section 13, 1.06).
4. **Layers unchanged.** Right: StoSilent, NaturHeld 140 (100 mm), 2 × GKF/RF 12.5, foil, wool as in the model. Left: StoSilent, NaturHeld, 1 × GKF/RF 12.5, foil, wool.
5. **Pipes and ducts: out of scope**, the three Ø160 ducts stay removed.
6. **The 60 soffit Nonius hangers** over the cabinets (X 4948–5419) are not decided by Petr: keep as they are, listed under open.
7. **Eave foot bearer (right) and the left lining end at the wall:** section 9.

Standing rules: change only what is asked; the 3D model is the source and 2D drawings, labels and the BOM are cut from it; English in code and docs, Czech only in contractor-facing BOM and drawing labels.

## 3. Manufacturer data used (S only)

### 3.1 Left: Rigips 4.70.19 (TL 2/2024 p.28–29)

| Fact | Value | Source |
|---|---|---|
| Parts | R-CD profile; **stavěcí třmen** max. length 65 mm + **krokvový nástavec**; nástavec screwed to the **side** of the supporting timber | TL p.28 |
| R-CD grid | CD at **500**; Y = rafter spacing, "až 1 200 mm" | TL p.28–29 |
| Fire / weight | VK 11, 1×RF 12.5: 14 kg/m², REI 15 DP3, wool ≥ 100 mm. 1×RF 15: 16 kg/m², REI 30. VK 12, 2×RF 12.5: 24 kg/m², REI 45 DP3 | TL p.29 |
| Table 1, max. extra load by Y 750 / 900 / 1000 / 1200 | 1×12.5: +20 at every Y. 1×15: +20 at 750 and 900, +5 at 1000 and 1200. 2×12.5: +20 at 750, +5 at 900, 1000, 1200 | TL p.29 |
| Drawing dimensions | x ≤ 80 nástavec underside → board back; max 160 below the timber underside; max 240 timber underside → board back; min 70; min 20; min 40; drawn for a 160 mm rafter | TL p.29 |
| Total wool | up to 400 mm | TL p.28–29 |
| Nástavec | 230 mm, KB515237, 0.14 kg; with třmen 35 or 65 mm, joined by 421/4.2×13 LB | katalog 2025 p.156 |
| Třmen | 35 / 65 / 95 mm; on slopes only 35 and 65 mm allowed | katalog 2025 p.156; příručka VI p.157 |
| Nástavec fixing | 2 × FN screws into the timber side; max. projection 160 mm | příručka VI p.157 |

### 3.2 Right: Rigips 4.70.14 (TL 2/2024 p.12–13)

| Fact | Value | Source |
|---|---|---|
| Parts | "R-CD + závěs krokvový"; hanger alternatives **závěs krokvový** and **závěs krokvový zaoblený**; fixing **4.2 Vruty do svislých závěsů FN**; R-CD 2.1; wool or sprayed PUR | TL p.12 |
| Projection table | The TL table "Maximální délka vyložení krokvového závěsu v závislosti na jeho délce" is **blank** and says "Viz Požární katalog Rigips strana 101". In the 3/2025 edition of the fire catalogue the table is on **p.103** ("Aplikace krokvového závěsu v šikmých plochách"); the same table is in the Montážní příručka 2022 p.152 | TL p.12; Požární katalog 3/2025 p.103 |
| R-CD grid | 500 mm; rafter spacing "Tabulka 1"; Y "až 1 200 mm" | TL p.12–13 |
| Fire / weight | VK 11, 1×RF 12.5: 15 kg/m², REI 15 DP3, wool ≥ 100. 1×RF 15: 16, REI 30. VK 12, 2×RB 12.5: 22, REI 30. VK 12, 2×RF 12.5: 24 kg/m², REI 45 DP3, wool ≥ 100 mm, no density requirement | TL p.13 |
| Table 1 | subtitle "pro vodorovnou část konstrukce"; note "Všechny plochy ve sklonu mají max. dovolené dodatečné přitížení 5 kg/m²" | TL p.13 |
| Wool total | no total-wool limit on p.12–13 (the "up to 400 mm" note is on the 4.70.19 pages) | TL p.12–13 |

**Projection table** (S: Požární katalog 3/2025 p.103 = příručka 2022 p.152). Columns: hanger length, "Vyložení V", "Rozteč šroubů R", capacity per hanger, mounting.

| Length (mm) | V (mm) | R (mm) | Capacity (kg/hanger) | Mounting |
|---|---|---|---|---|
| 150 | 100 | 20 | 7.5 | one side of the rafter |
| 150 | 80 | 40 | 15 | one side |
| 170 | 100 | 40 | 15 | one side |
| 200 | 130 | 40 | 15 | one side |
| 250 | 140 | 80 | 15 | one side |
| 300 | 190 | 80 | 15 / doubled hanger | both sides of the rafter |
| 350 | 240 | 80 | 15 / doubled hanger | both sides |
| 400 | 290 | 80 | 15 / doubled hanger | both sides |

Under the table (S): "Max. dovolené dodatečné přitížení konstrukce 5 kg/m². Do vlastní tíhy konstrukce je již zahrnuta hmotnost opláštění, podkonstrukce a minerální izolace
(v max. tloušťce o obj. hm. 15 kg/m³)." So the construction's own weight already includes the wool (at most 15 kg/m³).

**Reading of the drawing beside the table** (D, from the picture, příručka 2022 p.152): the dimension chain on the side of the timber is, from the board back upward,
**V** (board back → timber underside), **20** (timber underside → lower screw), **R** (lower screw → upper screw). So V is the distance from the timber underside to the **board back**,
the lower screw sits **20 mm above the timber underside**, and the upper screw is R above the lower one. The hanger is screwed with 2 × FN. **open:** Rigips to confirm this reading.

**Products** (S):
- Katalog 2025: "Závěs CD krokvový" 150 / 250 / 300 / 400 mm (KB510181 / KB514314 / KB514315 / KB518103), 3.40 kg per 100 for the 150 mm. "Závěs CD krokvový zaoblený" 120 / 150 / 170 / 250 / 300 mm.
- Rigips web today (rigips.cz/produkty): "Krokvový závěs T", sheet 1 mm, 150 / 200 / 250 / 300 / 400 mm (KB510181, KB514806, KB514314, KB514315, KB518103);
  "Závěs CD krokvový N", FN screws with frame head, 150 / 170 / 200 / 250 / 270 mm (KB518560–KB518564); "Krokvový závěs zaoblený", 1 mm sheet, 120 and 300 mm,
  "Produkt o délce 150–250 mm nahrazuje Závěs CD krokvový N". So the 150 mm length exists in all families.
- FN screw: catalogue lists "vrut do svislých závěsů – typ FN s plochou hlavou" 4.8 × 35 mm (KB515707) and 4.8 × 50 (KB515820). **guess:** 4.8 × 35 is the FN screw meant.
- **Hole pattern:** no source gives the hole positions of the hanger itself. The drawing gives the screw positions relative to the timber (20 and R). **open:** hanger width, hole pitch and hole positions from the bottom.
- Supporting timber: bending stress ≤ 9 MPa, width ≥ 40 mm (Požární katalog 3/2025 p.97).

## 4. Where the false rafter is (derived)

Normal distances t are measured from the room face along the slope normal. Right: board back t = 129, foil t = 170, rafter underside t = 593.75.

- **PR #203:** the false rafter 100/120 sits on the foil, underside at t = 170, i.e. **D = 41 mm** above the board back; top end x = 2455, foot end x = 5340.
- **With 4.70.14 the false rafter stays there.** The shortest hanger (150 mm) allows V ≤ 80 mm (15 kg variant, R 40) or V ≤ 100 mm (7.5 kg variant, R 20), and 41 ≤ 80.
  **No adjustment of the false rafter plane is needed (0 mm).** The foot changes in section 9: a square cut at the soffit lid, and the seat and bearers are removed.
- (The previous version of this doc, with 4.70.19 on the right, needed the false rafter raised to D = 220. That is no longer the case.)
- The depth changes from 120 to 100 (section 5), so the top of the false rafter drops by 20 mm: t 170 → 270 (was 290). Gap to the rafter underside 323.8 mm (was 303.8).

## 5. Fit check of the 4.70.14 hanger on the false rafter

Chosen hanger: **závěs krokvový 150 mm**, V max 80, R 40, 15 kg per hanger (the R 20 variant carries only 7.5 kg, so it is not used).
Screws: lower screw at 20 above the underside (Rigips drawing), upper screw R = 40 above it, i.e. at 60. EN 1995-1-1 Tab 8.2 for d = 4.8 (**guess:** FN = 4.8 × 35):
loaded edge (the underside, the screws push toward the room) a4,t = 7d = **33.6**; unloaded top edge a4,c = 5d = **24**.

| False-rafter depth H | Lower screw | Upper screw | Distance to top edge (need ≥ 24) | Verdict |
|---|---|---|---|---|
| **80** (Petr's preference) | 33.6 (Rigips: 20) | 73.6 | **6.4** ✗ | **does not fit** with EN 1995 edge distances. With only Rigips's 20 mm lower distance: screws at 20 / 60, 20 to the top edge (4.2 d), still under 24 |
| 90 | 33.6 | 73.6 | 16.4 ✗ | does not fit |
| **100 (design)** | 33.6 | 73.6 | **26.4** ✓ | **fits**, 2.4 mm spare. If the lower screw stays at Rigips's 20: upper at 60, 40 to the top edge |
| 120 (PR #203 depth) | 33.6 | 73.6 | 46.4 ✓ | fits, but heavier and not needed |

Minimum depth = 33.6 + 40 + 24 = **97.6 → 100 mm**. The hanger body: its top is 150 − 41 = 109 mm above the false-rafter underside, so on a 100 deep false rafter it sticks out 9 mm above the top edge
into the 324 mm gap to the rafter; on 120 it stays on the side. That does not matter for the fit but is drawn in the model.

Plate screws (Petr: one row, plates about 400 wide): one row of 6 × SPAX 5×60 at a1 60 ≥ 10d = 50 needs 6 × 60 + 2 × 50 end distance = 400 mm plate width.
On 100 deep the row sits at mid-depth, 50 from the underside and 50 from the top edge (≥ a4,t 35, ≥ a4,c 25). On 80 deep it would sit at 40.

## 6. Design in numbers (what to model)

**Right slope (4.70.14):**
- **R-CD 60/27 at 500** (system grid; PR #203 battens were 400). CD occupies t 129 → 156; foil stays at t 170; the 13 mm between CD and foil stays empty (`batten_t` 40 kept as the grid depth so foil and wool do not move).
- **Rows:** restart at the false ridge, **first row at s = 90** as today, then 590, 1090, 1590, 2090, 2590 (6 rows; room-side board end at s = 2954). The false rafter starts at s ≈ 7, so all rows are on timber.
- **False rafter** KVH C24 **100 × 100** (**decided, Petr 2026-12-11**), underside t = 170, top t = 270. The top end no longer stops at x = 2455: **decided, Petr 2026-12-11**, each false rafter continues up through the false ridge until its right-slope plane meets the left rafter underside, and the end is cut on that underside (angled, not plumb). Underside corner x 2345, top corner x 2423, cut length 102 mm. The foot is a square cut at s 3306 from the false ridge (underside X 4983); underside length 3443 mm.
- **Hangers:** one závěs krokvový 150 per row per false rafter, on the **living-gable (−Y) side face** (**guess:** any side works), from t = 129 (board back) up to t = 170 + 109 = 279.
  Width and thickness of the strap are not in the sources: **guess:** 20 mm wide, 1 mm thick (S: 1 mm sheet for závěs T and zaoblený), **open:** real values. The foil is cut by the hanger solids as the model does for hangers.
- **OSB/3 22 plate pairs, 400 wide along the slope, one row of 6 × SPAX 5×60 per plate end**, two centres at **s = 350 and 2350** from the false ridge (X = 2718.1, 4250.2). **Decided, Petr, 2026-12-15.** The CD inset stays 90. On that grid the hangers are at 90, 590, 1090, 1590, 2090, 2590. With the guessed hanger half-width of 20 mm the clearances are 40 mm on the uphill side of each plate and 20 mm on the downhill side (plate edges 150–550 and 2150–2550; hanger edges 110/570 and 2110/2570). The lower plate ends at s 2550, 387 mm short of the foot at s 2937, so it is not cut by the lid.
  Plate height: from the false-rafter underside up to 10 mm under the rafter top, 574 mm.
  Why two rows, not three or four: the real rafters are the limit, not the false rafters. On the current foot, three rows at 840/1840/2840 give rafter 3 right SC2 0.94 (13.8 mm); two rows at 350/2350 give 0.89 (13.2 mm). Bending stays 0.57. Pieces halve from 78 plates / 936 screws to 52 / 624, OSB from about 17.9 m² to 11.9 m². The along-slope force is shared by two hang points, so the cantilever screw check goes from 0.54 to 0.73. Four narrower rows put load back near midspan (SC2 0.92) and add pieces. Three full-width rows do the same (SC2 0.92). A narrow fourth-screw plate in the foot slot (s 2780, with rows at 350 and 850) reaches SC2 0.87 and bending 0.54, but the screw check is 0.89 and the spare to the hanger is about 10 mm against a guessed hanger width. Not used. The CD inset stays 90: Petr did not ask to move it.
- **Across-slope top-joint plate pair: still dropped** (it covered the hanger at s 90). **Decided, Petr 2026-12-11:** two small OSB/3 22 splice plates per false rafter, one on each side face, where the angled cut meets the left rafter underside. guess: a rectangle 100 mm across the false-rafter depth by 300 mm along it (150 mm each side of the cut). Petr, 2026-12-15: a rectangle is enough; the screws stay on the timber. 2 × SPAX 5×60 into each member per plate, on the centreline, 50 mm and 110 mm from the cut (spacing 60, timber end/edge distance 50, as the cross plates). The plate ends 40 mm past the outer screw so the piece stays 300 mm. The plates are a bonus: the three cross-plate pairs and the right-rafter checks are sized without them. The along-slope screw check is reported on its own.
- Soffit lid crossing, lid cuts and lid CD: as PR #203 (false rafter plane unchanged; depth 100 instead of 120 only lowers the top by 20 mm).

**Left slope (4.70.19), unchanged from the previous version of this doc:** R-CD 60/27 at 500, rows as today (90 from the eave, then 500; the first row at the eave has no hanger). Side boards 60/240 removed.
One nástavec + třmen per row per rafter on the existing 100/160 rafters, −Y side face. Rafter underside to board back D = 304.5 − 116.5 = **188**; with x = 80 (guess): projection p = 108 (≤ 160), overlap 122 (≥ 70): fits.
Nástavec from t = 304.5 + 122 = 426.5 down to t = 196.5.

Comparison on the current foot (the level cut). Same solver as the calc. The published SC2 of 0.96 is the old foot at room-face s 3306.

| Layout | Rafter 3 bend | Rafter 3 SC2 | Typical SC2 | Rafter 4 SC2 | False rafter |
|---|---|---|---|---|---|
| 840 / 1840 / 2840 (replaced) | 0.57 | 0.94 (13.8 mm) | 0.84 | 0.87 | 0.16, 2.7 mm |
| 340 / 1340 / 2340 | 0.58 | 0.92 (13.5 mm) | 0.82 | 0.85 | 0.09, 0.8 mm |
| **350 / 2350, two rows of 400 mm (built)** | **0.57** | **0.89 (13.2 mm)** | **0.80** | **0.83** | **0.09, 0.6 mm** |
| Four narrower rows | 0.58 | 0.92 (13.5 mm) | 0.83 | 0.86 | 0.09, 0.9 mm |
| Three rows, one narrow plate at 2780 | 0.54 | 0.87 (12.8 mm) | 0.77 | 0.80 | 0.08, 0.8 mm |

## 7. The three questions raised earlier (previous version of this doc) — do they still arise?

| Question | Previous design (4.70.19 right, false rafter raised, top end at x 2570) | Now (4.70.14 right, false rafter at PR #203 position, top end x 2455) |
|---|---|---|
| Dropping the top-joint plate pair on the left rafter | Yes: hanger row 1 needed that face | **Decided (Petr, 2026-12-11): dropped.** The pair covers s 13–294 from the false ridge, and the first CD row is at s 90 with its hanger on the side face. The cross plates are two rows at s 350 / 2350 (Petr, 2026-12-15), 400 mm wide, one screw row. The calc keeps the top-joint screw check only "if kept" (0.22). |
| Eave bearers floating | Yes: raised false rafter 185 mm above the bearer top | **Decided (Petr, 2026-12-11).** Bearers, seat and anchors are removed. The false rafter stops at the soffit lid (section 9), so the floating-bearer question does not arise. |
| First right CD row at 250 from the false ridge | Yes: false rafter started at s 157, so s 90 had no timber | **No longer arises.** The false rafter starts at s ≈ 7; the first row stays at **s = 90** as today. |

## 8. Load check vs Rigips Table 1 (not a compliance claim)

Weights per m² of slope, from the model build-up (calc: `obyvak-rigips-hangers-calc.txt`; wool density 12.4 kg/m³ is a **guess**, everything else S):

| Layer | Left, 4.70.19 (1×12.5) | Right, 4.70.14 (2×12.5) |
|---|---|---|
| StoSilent Basic 2.5 + Finish 3.0 | 5.50 | 5.50 |
| NaturHeld 140, 100 mm | 14.00 | 14.00 |
| GKF/RF 12.5 at 10.5 kg/m² | 10.50 | 21.00 |
| Jutafol N AL 170 | 0.17 | 0.17 |
| R-CD 60/27 at 500 (0.54 kg/m) | 1.08 | 1.08 |
| Hangers + screws | 0.47 (nástavec + třmen) | 0.10 (závěs krokvový 150) |
| Board screws (guess) | 0.20 | 0.20 |
| **Carried by CD and hangers, without wool** | **31.9** | **42.0** |
| Wool resting on the foil (147 mm left, 424 mm right; guess) | 1.82 | 5.25 |
| **With the wool on the foil** | **33.7** | **47.3** |

| | Allowed | Ours | Ratio |
|---|---|---|---|
| Left, 4.70.19, 1×12.5, Y 875 → 900 column | 14 + 20 = **34** | 31.9 / 33.7 (extra 19.5 vs 20) | **0.94 / 0.99**; extra 0.97 of its limit |
| Right, 4.70.14, 2×12.5, slope | 24 + 5 = **29** (slope cap +5; the horizontal-part grid gives the same +5 at Y 900) | 42.0 / 47.3 (extra 19.5 vs 5) | **1.45 / 1.63**; extra **3.9 ×** its limit |

**The right side exceeds the 4.70.14 limit on a slope and needs Rigips's written approval** (same conclusion as with 4.70.19). The left side is inside its table only by 1 to 6 %, and the margin depends on the guessed wool density, so it is no proof either.
Also to tell Rigips about the right side: the supporting member is a **false rafter**, not a rafter. The wool note of 4.70.19 ("total mineral wool up to 400 mm") is **not** on the 4.70.14 pages; the right side has about 160 + 424 = 584 mm of wool.
The 4.70.14 note says the construction's own weight includes the wool at most 15 kg/m³; our wool density guess is 12.4.

**Per-hanger load** (tributary area = rafter spacing 0.875 m × CD spacing):

| CD spacing | Area | Left, no wool / with wool | Right, no wool / with wool | Right / 15 kg capacity (S: p.103) |
|---|---|---|---|---|
| 500 | 0.4375 m² | 14.0 / 14.8 kg | **18.4 / 20.7 kg** | **1.23 / 1.38** |
| 400 | 0.350 m² | 11.2 / 11.8 kg | **14.7 / 16.6 kg** | **0.98 / 1.10** |

For comparison, per-hanger loads Rigips's tables already accept (allowed kg/m² × Y × 0.5 m): 1×12.5 at Y 1200: 20.4 kg; 2×12.5 at Y 750: 16.5 kg; 2×12.5 at Y 900: 13.1 kg.
On the right the 4.70.14 hanger is rated **15 kg per hanger** (one side; doubled hangers on both sides only for lengths 300 and more). At CD 500 the right hanger carries more than 15 kg; at CD 400 it is about 15–17 kg.
The model keeps 500 (system grid); 400 is only a question to Rigips. Doubled hangers (one on each side of the false rafter) are listed only for the long hangers; **open:** ask Rigips whether two 150 mm hangers per point are allowed.

## 9. Eave foot and the left lining end

- **Right foot:** **decided, Petr 2026-12-15.** The square cut at s 3306 is replaced by a level cut flush with the OSB lid (Z 3318). The seat runs from X 4809 to X 4965. The OSB is screwed up into that face. The birdsmouth, the bearers and the lid CD are gone. The three Ø160 ducts stay. The earlier 33 mm connector question does not arise: there is no angle connector on a sloping foot.
- **Left end:** UD on the wall plaster at Z ≈ 3157, foil taped to the plaster; the first CD row is 90 mm from the eave and has no hanger. Rigips příručka p.157 only says that at a gable wall the R-CD profiles go into a perimeter R-UD. **open:** keep as is (default) or ask Rigips.

## 10. Other open items on the model side

- **Soffit Nonius (60 hangers over the cabinets):** keep as they are. **open:** whether they stay Nonius.
- **Lid-edge support:** PR #203 hung the lid CD from the false rafters by angle connectors. The false-rafter plane is unchanged, so this stays as in PR #203.
- Wind-bracing steel tapes lie on the rafter undersides; the left hangers sit on the rafter side faces. The implementer checks for a clash at each left hanger and reports it.

## 11. What the implementer changes (and does not)

Changes: `models/obyvak_geom.py` (CD back, false-rafter depth 100, plate positions and width 400, hanger quads, square foot at s 3306, top end on the left rafter), `models/obyvak/parts.py` (CD instead of battens; right závěs krokvový on the false-rafter side faces; left nástavec + třmen on the rafter side faces;
remove side boards, the across-slope top-joint plates, the bearers and the seat; two splice plates per false rafter; the three Ø160 ducts back in), `models/obyvak/annotations.py`, `models/obyvak/scenes.py`, `models/obyvak_section.py` (2D section and labels), `scripts/export_obyvak_skladba.py` and the BOM (Czech), tests.
New part labels: `slope_cd`, `slope_zaves_krokvovy` (right), `slope_nastavec`, `slope_trmen` (left), `top_joint_plate`; `side_board` and `seat_bearer` leave; `false_rafter`, `subframe_plate` and `soffit_duct` stay.
Does **not** change: lining layers and thicknesses, room-face heights, foil planes, rafters, soffit Nonius, hood shelf. The ducts return to the positions in [obyvak.md](obyvak.md).

**Czech BOM / drawing labels** (wording guess; product names S): "Profil R-CD 60/27, rozteč 500 mm", "Závěs krokvový 150 mm (KB510181)", "Vrut FN 4,8×35 (závěs → bok podkrokevnice)", "Krokvový nástavec 230 mm (KB515237)",
"Stavěcí třmen 65 mm (KB510144)", "Podkrokevnice KVH C24 100/100 (zavěšená přes OSB/3 22 desky 400 mm)", "Šikmina — CD a závěsy Rigips 4.70.14 / 4.70.19". Quantities from the model. Prices stay `guess:`/"ověřit nabídkou".

## 12. Acceptance checks

1. `python -m blueprints.export obyvak` runs clean; preview at https://pteasima.github.io/Blueprints/pr-preview/pr-203/viewer/?m=obyvak shows R-CD on both slopes, závěs krokvový on the right false rafters, nástavec + třmen on the left rafters,
   no battens, no 60/240 boards, no bearers, false rafters 100/100 at t 170–270 ending at the soffit lid, two plate rows 400 wide at X 2718 / 4250 (s 350 / 2350), two splice plates per false rafter at the cut, three Ø160 ducts.
2. Model facts (tests as invariants): room faces and `h_start` unchanged; foil plane unchanged; right: false-rafter underside 41 mm above the board back, hanger length 150, V = 41 ≤ 80; left: p ≤ 160, x ≤ 80, D ≤ 240, overlap ≥ 70;
   no solid intersects another; no hanger touches a plate.
3. Targeted pytest only: `tests/test_obyvak.py::test_layout_ceiling_and_gable`, `::test_plenum_fill_hangers_and_vent`, `::test_sikminy_and_soffit_stack_in_3d`, `::test_3d_matches_section_and_elevation_masses`;
   `tests/test_obyvak_section.py::test_obyvak_section_builds_and_exports`, `::test_derived_matches_source_sheet`; `tests/test_export_obyvak_skladba.py`; plus a new `test_obyvak_hanger_fit` in `tests/test_obyvak.py`.
4. `python scripts/obyvak_rigips_hangers_calc.py 100` reproduces `obyvak-rigips-hangers-calc.txt`. The Table 1 row for the right side stays above 1 and is reported as such.
5. `node scripts/model_budget.mjs` after the export.
6. 2D section, scene labels and BOM show CD + hangers, none of the batten or side-board wording.

## 13. Calc results (design 100/100; the `-80` file for 100/80)

| Check | 100/100 | 100/80 |
|---|---|---|
| Rafter bending + compression, typical / rafter 3 / rafter 4, left | 0.48 / 0.57 / 0.50 | same ±0.01 |
| Rafter bending + compression, right | 0.54 / 0.58 / 0.55 | 0.53 / 0.58 / 0.55 |
| Rafter w_fin / (L/250), SC1, typical L / R | 0.66 / 0.79 | same |
| False rafter bending, plates only (ULS) | 0.19 | 0.29 |
| False rafter w_fin (mm, incl. screw slip) / ratio to span/300 | 2.63 / 0.39 | 4.83 / 0.72 |
| Plate screw group, sway / cantilever (6 × SPAX 5×60 in one row per plate end) | 0.48 / 0.79 | 0.48 / 0.79 |
| OSB plate bending / shear / tension | 0.02 / 0.02 / 0.01 | 0.02 / 0.02 / 0.01 |
| Across-slope top-joint screws, only if that pair is kept (it stays dropped) | 0.20 | 0.20 |
| Splice plates, along-slope pull (bonus, 4 screws per member) | 0.60 | 0.59 |
| Rafter 3 right with the plate reactions, bending / SC2 w_fin ratio | 0.59 / 0.93 | 0.59 / 0.93 |
| False rafter characteristic bending stress vs Rigips 9 MPa | 0.25 | 0.39 |
| Hanger screws 2 × FN 4.8×35 lateral (guess: fu 600) right / left | 0.27 / 0.19 | same |
| Table 1 total-weight ratio, left 4.70.19 / right 4.70.14 slope | 0.94 / 1.45 | same |

The table above is the two-row rerun (`obyvak-rigips-hangers-calc.txt`). That script still ends the false rafter at the old square foot, room-face s 3306, so the overhang past s 2350 is 956 mm and rafter 3 right SC2 is 0.93 (13.7 mm). The decision numbers in section 6 (0.94 → 0.89, screws 0.54 → 0.73) are the same solver on the model's level cut. The 100 depth is set by the hanger-screw edge distances, not by strength. The splice takes the along-slope force on four screws into each member (two plates, two screws each) and is at 0.60. The beam does not use it.

Bob's cut-short study (plates only, overhang 467, no ridge extension) gave false-rafter bending 0.09, w_fin 0.99 mm, plate screws 0.32 / 0.52, rafter 3 right SC2 0.96 and bending 0.58. This file, with the ridge extension in the same beam: bending 0.12, w_fin 1.69 mm, screws 0.34 / 0.55, foot overhang 466 mm. The rafter check applies the plate reactions as vertical point loads at 3128 / 2128 / 1128 mm from the foot and does not also put that lining or the lid on the rafter: rafter 3 right bending 0.58, SC2 14.3 mm, ratio 0.97. The direct check (lining as a UDL, lid as its own point) is the same 0.58 and SC2 ratio 0.97 (14.2 mm). The higher false-rafter numbers are the cantilever from the left-rafter cut back to the first plate.

## 14. Open list (for Petr unless stated)

1. **Decided (Petr, 2026-12-11):** false rafters are **100 × 100**, not 100 × 80. Section 5: 80 does not fit the hanger screws with EN 1995 edge distances. With the short foot, 80 deflection is 0.87 (section 13); the depth is still set by the screws.
2. **open:** the right side exceeds the 4.70.14 slope limit (+5 kg/m²; extra 19.5), the hanger carries 18–21 kg against its 15 kg rating at CD 500, and the supporting member is a false rafter: written approval from Rigips (the TL lists ctp@rigips.cz and 226 292 224).
3. **open:** Rigips to confirm: the reading of V / 20 / R in the p.103 drawing; the hanger width, hole pitch and hole positions; whether the FN screw is 4.8 × 35; whether two hangers per point (both sides) are allowed for the 150 mm hanger; the maximum distance from the board end or eave UD to the first row; for the left 4.70.19: the reading of min 20 / 40 / 70 and the real x for the 35 / 65 třmen.
4. **Decided (Petr, 2026-12-11):** the across-slope top-joint plate pair stays dropped (it clashes with the hanger at s 90). The false rafter runs on to the left rafter underside. The one longitudinal plate on the +Y face is replaced, the same day, by two splice plates, one on each side face (section 6). That joint is a bonus and is not a support in the beam check.
5. **Decided (Petr, 2026-12-15):** two plate rows at s 350 / 2350, 400 mm wide, one screw row. The three rows at 840 / 1840 / 2840 (decided 2026-12-11) are replaced. Reason and the rejected four-row and three-row layouts: section 6. Rafter 3 right SC2 0.94 → 0.89 on the current foot. Screw cantilever check 0.54 → 0.73. CD inset stays 90.
5b. **Decided (Petr, 2026-12-11):** the false rafter stops at the soffit lid (s 3306, square cut). Bearers, seat and anchors are removed. The three Ø160 ducts stay. **open:** lid angle-connector end distance; 33 mm is kept.
6. **open:** left lining end at the wall: keep as is or ask Rigips.
7. **open:** the 60 soffit Nonius over the cabinets.
8. **open:** foil and hanger: the right hanger passes through the foil at the false-rafter side; taped on site. Left: the třmen passes through the foil (Rigips draws the foil at the nástavec's lower flange).
9. **open:** which hanger product to buy: závěs krokvový T 150 (KB510181), závěs CD krokvový N 150 (KB518560) or the rounded one; the TL names "závěs krokvový (alter. zaoblený)".
10. **open:** wool density (12.4 kg/m³ guess), tile mass, snow zone check, anchor capacity (carried over).
11. **open:** the Rigips PDFs live in Bob's research folder, not in the repo (public repo). Say if they should be added to `docs/design/sources`.
12. **open:** the old calc script and `obyvak-timber-subframe-calc.txt` stay for the history of PR #203.
