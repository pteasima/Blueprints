# Obývák 1.02 — roof and section

Facts the living-room section uses. Geometry is `models/obyvak_geom.py` and `models/obyvak/`. Legacy sheets that were ported are listed in `inputs/README.md`.

Measured figures below come from constructing `ObyvakLayout(ObyvakParams())` while writing this file. They are derived, not extra inputs.

## Bill of materials (skladba)

`docs/obyvak-skladba-materialu.xlsx`, `docs/obyvak-skladba-souhrn.csv` and `docs/skladba.html` come from `scripts/export_obyvak_skladba.py`. Quantities are measured from the current `models/obyvak` build (Rigips 4.70.14 / 4.70.19, false rafters, timber soffit + OSB/RF lid). Contractor change list vs the bill sent before PR #199: [obyvak-zmeny-kusovniku.md](../obyvak-zmeny-kusovniku.md) (+ `.pdf`).

### Rules for the bill of materials and contractor drawings (Petr)

- The bill of materials includes only parts of the current job, no already-built items such as the roof or rods.
- Living-room NaturHeld is unified across both slopes, with no separate left/right items in the BOM or drawing labels.
- BOM and drawing notes are worded so a contractor with no prior context understands them, without internal remarks or design history.
- Open BOM items are resolved where possible; otherwise they carry a clear note of what needs deciding and by whom.
- The living-room slopes section drawing shows the structural tie rods (ø14) without any label, since they are already built and not part of the current job, but the drawing must not hide them.

Source: Petr, memory facts learned 2026-11-19 and 2026-11-20.

### Catalogue picks marked `guess:` in this bill refresh (2026-12-17)

Where the design required a fastener or part but had not named a SKU, the bill picks a concrete catalogue item. Czech contractor notes say „návrh, ověřit“. Reasons:

| Pick | Why |
| --- | --- |
| Rigips FN 4,8×35 (KB515707) | Rigips lists FN 4.8×35 and 4.8×50 for hangers into timber; [obyvak-rigips-hangers.md](obyvak-rigips-hangers.md) already guesses 4.8×35 for the 4.70.14 screw pair. |
| 421 LB 4,2×13 ×2 per nástavec–třmen | Manufacturer joint for KB515237 + KB510144; count 2 is the usual metal-to-metal pair, not counted in the solid model. |
| 421 LB 3,5×9,5 ×2 per závěs/třmen → CD | Standard Rigips CD-to-hanger screw; length and count not drawn. |
| Spojovací kus CD KB510159 | Room length 11.1 m vs stock R-CD 4.0 m → 2 joints per run × 13 runs; stock length is a guess. |
| SPAX 5×60 Wirox for OSB plates / splices | Specified in the Rigips-hanger design calc (6 per plate end; 2+2 on splice plates). |
| SPAX 5×90 / 5×50 for soffit rail and lid foot | Already guessed in the soffit timber note below (5×90 through rail/RF/OSB into the false rafter; 5×50 into OSB only; 2× 5×50 into the level-cut foot). |
| EGGER/Kronospan OSB 3 18 for the lid | Thickness guessed in the soffit-lid note (Petr had not locked a SKU). |
| OSB/3 22 splice plate ~100×300 | Rectangle size guessed in [obyvak-rigips-hangers.md](obyvak-rigips-hangers.md) §6. |
| Fischer GB 8 for bass-trap anchors | Docs asked Ø8 with ~60 mm embedment in the gable; GB 8 is the aerated-concrete (Ytong) special; confirm screw length on site. |
| Smrk/KVH 45×70 and 40×60 soffit frame | Section sizes already guessed in the soffit timber note; priced from public KVH/smrk listings. |
| TN 35 pitch ~200 mm on lid RF and soffit GKB | Soffit note already guessed 3.5×35 @ ~200 mm for GKB. |

## Visual centre is the false ridge

The room’s visual centre is the false ridge: the middle of the clear width, which is the room width minus the 450 mm north cabinets. It is not the middle of the wall-to-wall width.

| | mm | storey Y |
| --- | ---: | ---: |
| Window wall (south) | X = 0 | 10.25 |
| North inner face | 5350 | 15.60 |
| Cabinet front, 450 mm south of that face | 4900 | 15.15 |
| Clear width | 4900 | — |
| False ridge, middle of the clear width | 2450 | 12.700 |
| Wall-to-wall middle (`x_ridge`) | 2675 | 12.925 |

2450 = (5350 − 450) / 2. In the storey frame that is 10.25 + 2.450 = 12.700, which is also the midpoint of y 10.25–15.15. The wall-to-wall middle is 225 mm further north.

Source for the intent “visual centre”: the owner, in the 2026-11-06 request that added this file. Source for the formula: `furniture_width`, `x_furn`, `x_false` in `models/obyvak_geom.py`. The same X = 2450 is the “False ridge” row of `docs/acoustics/LAYOUT.md`. Source for the storey faces: `ROOM_Y0` / `ROOM_Y1` in `models/ground_floor/`. Source for “225 mm south of the full-room centre” as a television placement: PR #83 body and the living-room note on that branch’s `furnishings.yaml` (not merged; see [furnishings.md](furnishings.md)).

`x_ridge` is only the roof’s geometric centre, where the rafters peak. Do not aim a television, a table, or a talker at it.

## The two 450 mm depths

**450 mm at the cabinets is the eave furniture depth. 450 mm at the living gable is the bass trap. They are not the same object.**

Source: the closing line of the module note in `models/obyvak/`, and `models/obyvak_elevation.py` (“450 mm předstěny u gauče není totéž jako 450 mm skříní u okapu v řezu”).

| Name | Value | What it is |
| --- | ---: | --- |
| `furniture_width` | 450 mm | Depth of the soffit band, from the cabinet wall toward the windows. Dining and living-area cabinets are this deep too. Sets the soffit face (`x_furn` = 4900) and the false ridge. |
| `furniture_height` | 2450 mm | Top of that band. Same figure Petr wrote for the tall cabinets (furnishings file). |
| `furniture_gap` | 20 mm | Gap between that top and the soffit underside. Underside is 2470 mm (`z_nabeh_bot`). |
| `predstena_living` | 450 mm | Trap on the living gable, Y = 0, existing only above Z = 2450. |
| `predstena_kitchen` | 190 mm | Trap on the kitchen gable, Y = 11100, above Z = 2450. |

The soffit band is 450 mm deep, and so are the dining and living-area cabinets. The 600 mm kitchen tall cabinets stick out beyond that line on purpose, 150 mm past the soffit face. The section keeps the one 450 mm line (`furniture_width`). The false ridge stays the middle of the width minus that 450 mm. It does not move out to the tall-cabinet face. Source: Petr, 2026-11-06. The 600 mm depth is the tall-run note in `furnishings.yaml`.

## Room and which gable is which

| | |
| --- | --- |
| Clear width, window wall to cabinet wall | 5350 mm |
| Clear length, living gable to kitchen gable | 11100 mm |
| Roof pitch | 40° |
| Living gable | Y = 0. One sliding door, at the window corner, 1000 mm. Carries the 450 mm trap. |
| Kitchen gable | Y = 11100. Two sliding doors: window corner 1100 mm, and a 1000 mm door at x = 3700. That leaves 650 mm of wall between the door and the cabinet eave (`pocket_spiz_inset`: 5350 − 650 − 1000). Carries the 190 mm trap. |
| Window wall | X = 0, opposite the cabinets. Two HS portals of 2500 mm and one fixed / sliding pane of 4500 mm, head 2500 mm. Noted as drawing D.1.1.03. The listed bays leave 200 mm piers. The comment says “about 200 mm”. |
| Structural ridge input | `ridge_z` = 6057.6 mm, raised so the rafter underside sits on the wall-plate top at the plate’s mid-X. The 40° pack is unchanged. |

Source: `ObyvakParams` and the module note in `models/obyvak_geom.py`. Door list: `pocket_doors`, `eave_windows`. The 650 mm clearance is `pocket_spiz_inset`.

East and north, in the storey frame, are in [README.md](README.md).

## Current section, measured

| | mm |
| --- | ---: |
| Interior eave, both slopes (`h_start`) | 3019.97 |
| False ridge (`z_false`) | 5075.77 |
| Soffit underside over the cabinets | 2470 |
| Soffit face (`x_furn`) | 4900 |
| Slope board ends on the lid (`x_gkf_kink`) | 4713.18 |
| Wall-plate top | 3300 |
| Under-rafter wool, left, the value that sets the face | 160 |
| Right cavity, room face to rafter underside | 436.75 |

The left stack is the tight one. StoSilent, 100 mm NaturHeld, one GKF, the CD, the vapour brake and 160 mm of wool have to fit under the rafter at the window eave. Both slopes use that room-face height. Source: `ObyvakLayout` comments, and the PR #77 body, which prints the same eave and the same false-ridge height.

`docs/acoustics/LAYOUT.md` and `docs/acoustics/obyvak-wave.md` are labeled as the ceiling before PR #77 (eave 3151 mm, false ridge height 5206 mm). Their tables were not recomputed. Do not copy those two heights into a new placement.

## Slope subframe: timber (2026-12-11)

**The rafters are C24, confirmed by the original designer on 2026-12-11** (phone call with Petr). He did not detail the right-slope lining support; a timber subframe seemed reasonable to him.

The model now carries the slope linings on timber, per Petr's decisions of 2026-12-11: KVH 100/120 false rafters on OSB/3 22 side plates under each right rafter, running through the soffit box to a seat on a bearer at the north wall; KVH 60/240 side boards on the left rafters; battens 60/40 across them (right @ 400, left @ 500) instead of R-CD; under-rafter wool 147 mm left and 423.75 mm right (13 mm less, room face unchanged). The slope Nonius, the left direct hangers, the lid Nonius and the three Ø160 soffit ducts are removed from the model (Petr reroutes the ducts on site). NaturHeld and StoSilent on the room side are accepted by the fire engineer Ing. Peřina (per Petr, 2026-12-11). Design, calculations, fire-system check (**open:** not yet inside a declared EI15 system), clearances and cost: [obyvak-timber-subframe.md](obyvak-timber-subframe.md). The build-up and hanger text below describes the superseded CD/Nonius design and is kept until the fire option is chosen.

Later the same day, [obyvak-rigips-hangers.md](obyvak-rigips-hangers.md) replaces that subframe on the slopes: Rigips 4.70.14 / 4.70.19, false rafters 100/100, and (Petr, 2026-12-11) a square foot at the soffit lid with the bearers and the seat removed. The three Ø160 ducts stay at the positions in the soffit section below.

## Slope build-up, interior to attic

Both slopes are 100 mm NaturHeld 140 with StoSilent Top Finish + Top Basic (2 + 2 mm), screwed through the GKF into CD profiles perpendicular to the rafters. There is no slope lath and no NaturHeld Flex. Source: `ObyvakParams.naturheld_left` / `naturheld_right`, module note, PR #77.

| Layer | Fact | Source |
| --- | --- | --- |
| Road-side (cabinet) GKF | 2 × 12.5 mm, for road noise. The window slope stays one layer. The room face does not move; the right CD plane moves up by 12.5 mm. | `sdk_layers_right`, PR #70 |
| CD grid | 60×27 at 500 mm. Knauf D112 maximum for 12.5 mm GKF in one or two layers, boards across the profiles. First axis 90 mm from the room face (Knauf allows ≤ 100). 2000 / 2500 / 3000 mm boards then end on a CD. | `cd_spacing`, `cd_first_inset`, PR #75 (was 625 mm) |
| Right-hand grid | Restarts at the false ridge: 90 mm along the slope, then every 500 mm. The false ridge itself has no profile. | `sikmina_cd` comments, PR #77 body |
| Vapour brake | Jutafol N AL 170 Speciál, about 1 mm, on the attic face of the CD, below the wool. Not a variable membrane. Continuous eave to eave. Commit `89330ae`’s subject says “Jutafol 145 Al”; the model and the bill do not. | module note; bill line in `docs/obyvak-skladba-souhrn.csv` |
| Wool | Mineral wool λ 0.039. Left: 160 mm under the rafters, and the same in the rafter bays. Right cavity filled 160+160+120 mm. | `wool_below_left`, `vata_pts`, bill lines 12 and 12b |
| Rafters | 100/160 mm at about 875 mm. First inset 200 mm. | `rafter_w`, `rafter_t`, `rafter_spacing` |
| Ties | 6 × Ø14 from wall plate to wall plate, every other rafter bay, 270 mm clear of the nearer (living-gable) rafter face. Sheet note “6× táhlo ø14 z pozednice”. Axis at mid-plate (Z 3250), both ends. Petr, 2026-12-09: the holes are in the middle of the wall-plate height. | `tie_d`, `tie_face_clear`, `tie_axis_z` |
| Spot pairs | Five pairs on each slope, between the ties. Pair centre stays at Z 3411 (it was 120 mm above the old tie axis; the ties moved to mid-plate and the spots did not). Heads 140 mm apart, head Ø70 mm, body 28 mm. | `SPOT_PAIR_Z`, `TIE_LIGHT_*`, Petr 2026-12-09 |
| Racking | 40×2 mm straps at 45°, X across the rafters. | module note |
| Above the rafters | 40 mm vent, 1 mm DHV, 40 mm counter-battens, 40 mm battens, 22 mm tiles. Overhang past the EPS is 80 mm, gutter-sized only. | `vent_t` through `roof_overhang`, PR #37 |

**open:** the bill prices Knauf NatuRoll Pro 039. PR #77’s body instead names Isover Domo Plus 038 for the 160 mm layer, and PR #68’s title names Unifit 033 / NatuRoll 039. The lambda in the model matches 039. Which product was confirmed is not settled.

**open:** hanger catalogue lengths. The section label in `models/obyvak/` says “Přímý závěs 200 mm” and “Nonius 540 mm”. PR #77 prints a direct-hanger gap of 159 mm, a slope Nonius of 540 mm (gap 436) and a soffit Nonius of 440 mm (drop 407), and says the 540 mm top is still priced as the 440 mm set. An older note in this file said a 140 mm void and a 440 mm Nonius top. The solids were not remeasured, and neither length is chosen here.

**Superseded (slope and soffit Nonius removed from the model in PR #203 / the Rigips-hanger rebuild).** Kept for the contractor baseline bill (pre-PR #199), which still used the plain lower part. Rigips “Nonius spodní díl pro CD – čtyřbodový”, order no. KB510194, 0.40 kN (40 kg) per hanger was specified in PR #199; the baseline before that priced DEK “Nonius spodní CD” at 10.43 Kč (plain lower / KB510193 class). Product page: https://www.rigips.cz/produkty/nonius-spodni-dil-pro-cd-ctyrbodovy/.

Per-hanger vertical load from the hanger check: the right (cabinet) slope is up to about 29 kg (25.4 kg; 28.6 kg with the NaturHeld/wool wedge past the GKF end). The soffit lid is up to about 39 kg if the lid hangers carry the whole soffit box, and 19.5 kg for the lid alone. Both are under 40 kg. The left slope uses direct hangers (Přímý závěs), not Nonius.

The right slope lining is about 47 kg/m². That is a load per square metre of the ceiling system (a Knauf system class up to 50 kg/m² for this grid spacing), not a per-hanger limit. The per-hanger load is that value times the tributary area (about 0.5 m × 0.875 m on a typical hanger; 0.614 m × 0.875 m at the last right row).

Upper part and pins stay in the same Rigips system. Upper part “Nonius horní díl”: 540 mm = KB513732 on the slope, 440 mm = KB510198 on the soffit, DoP “Dovolené zatížení 0,40 kN” (https://www.rigips.cz/produkty/nonius-horni-dil/). Pin “Nonius pojistná závlačka” KB510203 is declared 0.25 kN, and the set uses 2 pins per joint (https://www.rigips.cz/produkty/nonius-pojistna-zavlacka/). The Rigips price list gives consumption “2 ks / závěs” and rates the four-point lower part for fire-rated and heavy construction up to 0.4 kN per hanger (https://www.rezac.cz/repository/files/50a1d0fd-b5f8-4258-9f28-830bb9595de2.pdf).

**open:** these 40 kg ratings are for vertical hangers. The slope hangers are perpendicular to the 40° slope, so the hanger carries 0.766 W along its axis and 0.643 W in the slope plane. No manufacturer states a rating for that off-axis load, for the pin pair, or for the screw fixing of the upper part into the rafter. With two pins the joint reaches 40 kg only if the load splits between them, and no source says that it does.

`open:` internal StoSilent corners (slope-to-slope, slope-to-gable, slope-to-soffit where the face is plastered) are a tape-cut separation joint, not acrylic on the finish. At the gables the alternative is a StoSilent Profile AP 210 shadow gap. Confirm with the plasterer and Sto for a NaturHeld substrate. Sources are the two Sto links in the module note of `obyvak_geom.py`, and the Czech steps in the PR #77 body.

Because both NaturHeld boards are 100 mm, the room faces and the NaturHeld butts meet on the false ridge (`x_stack_joint` = `x_false`). The CD, foil and wool planes meet 9.72 mm further toward the cabinets (`x_cd_joint` = 2459.72), which is the extra GKF layer on the road side. The formula still shifts `x_stack_joint` if the two boards ever differ. PR #68 was the 60/100 stack, where they did.

## Soffit over the north cabinets

40 mm NaturHeld 140 + StoSilent on the side face. The underside is plain 12.5 mm GKB, because the furniture covers it. The GKB butts the back of the NaturHeld (X 4944); it does not run under it. NaturHeld goes down to Z 2470, the same bottom as the GKB. open: the room corner of that edge — return the finish a few millimetres onto the bottom, or a corner bead. Inference, not a Sto rule.

The box frame is planed spruce, not CD. The CD 60/27 studs, bottom CDs and wall UD were the old metal lid and carried no decision. Timber was chosen because a wood screw holds in the OSB and in the false rafter, NaturHeld fixes to a timber face, and a hidden box is easy to shim. guess: top rail 45×70 (45 mm vertical), ribs and bottom rails 40×60, ribs at 600 mm (no NaturHeld fixing table). The rail is in the cavity, X 4945–5015, top 1 mm under the RF underside. A 5×90 through that rail, the RF and the OSB has about 13.5 mm left, which is the false-rafter depth at X 4949, so the two screws per rafter sit on that line (guess: the length). Between rafters, SPAX 5×50 into the OSB only, about every 300 mm (guess). GKB screws are 3.5×35 at about 200 mm (guess). No cross-ribs. Mineral wool fills the acoustic cavity and stops short of the ducts. On the kitchen stretch, where the lower duct runs, the wool top steps down with that duct. Source: `soffit_naturheld_t`, `soffit_bottom_t`, PR #71 (underside changed to GKB).

**Soffit lid (Petr, 2026-12-15).** One OSB layer bears on the wall-plate top and one RF 12.5 board is screwed to its underside. There is no lid CD and no cleat. The false rafters are cut level, flush with the OSB top, and the OSB is screwed up into that face. The OSB bears 40 mm onto the wall plate (guess), ending clear of the rafters, so it is not notched around them. The lowest OSB/3 side plates are cut off at the OSB top. The offcut below that, including the tongue between the RF and the OSB, is not kept. Petr, 2026-12-15, from the preview. The slope planes do not move; the 2× GKF ends are cut level on the OSB top. guess: OSB 18 (about 600 kg/m³, 10.8 kg/m²) plus RF 12.5 at 10.5 kg/m². open: the slip layer on the plate, the hanger that re-fixes the soffit box to the OSB, and the fire build-up. open: OSB + 1×RF 12.5 screwed directly to OSB is not a declared Rigips or Knauf system (Rigips Příručka 2022 p.35 calls GKF directly on OSB against Rigips technology). Petr is checking whether a fire engineer or Rigips will OK it as EI 15; the fallback is CD profiles on direct hangers under the OSB. open: load check after detailing; part of the hood-shelf load goes to rafter 4.

**Right-slope NaturHeld at the lid (Petr, 2026-12-17).** The 100 mm NaturHeld continues straight in the same slope plane, at full thickness, past the slope-to-lid joint until it meets the vertical soffit NaturHeld (room face at X 4900). There is no pressed leaf under the lid. Measured from the model: the room-face joint (where that face meets the OSB top) is at X 4544.8; from there to X 4900 is 355.2 mm horizontally, 463.6 mm along the slope, and 298.0 mm of vertical drop. guess: the lower end is cut vertical and butts the room-side face of the vertical NaturHeld; that vertical board stays as built. Behind the board, the sloped CD grid and GKF are unchanged: they still end on the OSB lid. The overhanging NaturHeld is self-supporting (Petr: rigid enough). The small triangular cavity between the extended board, the lid underside and the soffit wall stays empty. Where the OSB + RF lid corner sticks into the back of the straight board, a V-groove is cut into that back so the board clears the corner. Measured from the live geometry (`right_nh_lid_v_groove`): depth 23.4 mm perpendicular into the board from the attic face, width 47.4 mm along the attic face, matching the 30.5 mm lid stack (OSB 18 + RF 12.5). The groove tip sits on the RF room-ward underside corner at the GKF/OSB meeting line (X 4706.6).

Three Ø160 spiral ducts (HRV supply, HRV extract, AC) sit in a 2-over-1 pack against the cabinet eave. They are already anchored to the wall. This box does not hang them. Gaps in the model: 5 mm between ducts, 6 mm off the wall, in the bay the 40 mm face leaves. Source: `duct_*` comments, PR #41.

The upper pair’s crown is at Z 3233, 10 mm below the rod bottom (`duct_lid_gap`, guess). Both upper ducts run the soffit, Y 451 … 10909. The lower duct runs only from the kitchen-gable end of the soffit to 10 mm before the kitchen-side column (Y 8010); its end is a plain cut. Source: Petr, 2026-12-09 (t1096u): the bottom duct terminates before the first concrete column from the north-west corner. The wool top stays at the old rail (Z 2961.6) where only the upper pair runs, and steps down to 13 mm under the lower duct (Z 2917.1) on that kitchen stretch.

`open:` the 10 mm rod-to-duct clearance is a guess, reused from the old crown-to-lid gap.

`open:` the 10 mm between the lower duct’s end and the column face is a guess. Whether that end is a cap, a bend to an outlet, or a branch is not known. The model is a plain cut.

`open:` the gap from the upper-duct crown up to the lid underside grows from 10 mm to 54.5 mm. The ducts cannot sit higher than crown 3233 without losing the 10 mm under the rods.

`open:` section D.1.1.09 (“ocelové táhlo tyč ∅25”) draws the rod at the top edge of the 160/100 wall plate on both sides, not at mid-height. Petr says mid-height as built; the model follows that.

`open:` the photo of the north-west corner is a private attachment. The duct length follows the description of that photo.

The GKF lid (2 × 12.5 mm, extra layer on the attic side) has its top flush with the wall plate. Its cut end meets the plate cheek, above the wall head, not on the plaster. The lid widens until the slope GKF, cut level, lands on it. Source: `z_soffit_lid`, PR #73 and PR #77.

**Lowered-slope variant, wider soffit lid (Petr, 2026-11-02, PR #77 merged).** Petr chose the lowered living-room slope variant: the soffit lid stays at its current height but gets wider. As described when he chose it, the slope/soffit gypsum joint is simple, with both boards screwed to hidden brackets or a bent profile; the sloped CD at the joint carries the slope gypsum edge and, via an angle bracket, holds a short horizontal UD for the widened lid; the right-side NaturHeld runs all the way to the soffit side. The joint detail was later dropped: see the `open:` below. Source: Bob's memory (learned 2026-11-19); the memory text is cut off after "the leftover triangle filled wi", so what fills the leftover triangle is not recorded here.

`open:` that slope-to-lid joint is intentionally not detailed. No angle, no UD. Finish of the edge is undecided. Source: PR #77 body (“Open: slope / lid joint”). PR #68 had specified a 40° UD screwed to the soffit CD with an acrylic joint; the later model removed that profile.

**Superseded by the timber soffit frame above (and by the OSB/RF lid of 2026-12-15).** The older CD 60×27 kastlík with wall UD and lid CD is no longer in the model. Keep this paragraph only as history of the metal-lid design. Source of the old wording: module notes in `obyvak_geom.py` and `models/obyvak/` before PR #203.

## Eaves, columns, traps

Left (window) eave: the GKF ends on a UD screwed to the plaster. NaturHeld ends on the plaster too. Wool above the brake fills back up to the plate. There is no direct hanger through the wall plate. Source: `ObyvakLayout` left-eave comment, PR #77.

Terrace wall (X = 0): the glass stops at the 2500 mm head. Above that head the wall is the same plaster, masonry and EPS as the solid eave, cut to the head, 1 mm off the glass. There is no separate lintel piece. Source: `models/obyvak/` module note, commits `9de1f9a` and `b433609`.

100×100 columns stand in front of the glass at the pier centres and stop one brick course (250 mm, `venec_h`) below the beam. Cabinet eave: 300×300 columns on the room side, same Y grid, drawn as masonry. Walls: 250 mm masonry, 200 mm EPS, 15 mm plaster. Wall plate 140×100 mm, centred on the ring beam. Source: `ObyvakParams`, PR #37.

Bass traps are standalone CW walls on the gable only. They are not hung from the slopes or the soffit. The lining stops at the soffit face as well as under the slopes. GKB 12.5 meets those finishes with a flexible acrylic bead and nothing else. Studs vertical at 625 mm. 1250 mm boards span two bays. 2750 mm sheets cover the peak (about 2626 mm above 2450) with no horizontal joint. Source: `models/obyvak/` module note, `bass_*` fields, PR #78.

| | Kitchen, wall → room | Living, wall → room |
| --- | --- | --- |
| Depth | 190 mm | 450 mm |
| Wool against the wall | 130.5 mm | 300 mm |
| Air | 47 mm | 137.5 mm |
| GKB | 12.5 mm | 12.5 mm |
| CW | 50 mm. A 50 mm stud notches 3 mm into the wool. The bay between studs stays 47 mm. | 125 mm, the deepest standard profile that fits, with 12.5 mm of air left behind the stud. |

Source: the bass-trap comments on `ObyvakParams`. The tune note’s “kitchen 130 mm” is this 130.5 mm, rounded.

The kitchen-gable pocket stack below z 2450 is the same 190 mm as the trap. The SDK room face is coplanar with the trap GKB face. The cavity behind that SDK is `predstena_kitchen − face_t` (177.5 mm: the 120 mm cassette plus `guess:` 57.5 mm of timber). The living gable stays `pouzdro_d` 120 and trap 450. Source: Petr t1108u; `models/obyvak/openings.py`.

Nothing below z 2450 needs fill. The strip behind the cassette is mostly the timber that carries the upper cabinets, and the remaining corner sliver is fully covered by furniture. Petr, 2026-12-09, t1122u. The acoustics checklist's resonator fill does not apply to this pocket.

## What the section does not include

No exterior gable crown (those walls belong to the next rooms). No EPS on the gable shells. The floor slab is the clear room only. Source: `models/obyvak/` scope list.

## Hood shelf

The steel shelf over the island is rough massing in this model: box, 20×20 frame, Ø300 casing, a placeholder hood, an LED panel and six planters. Posts and the casing stop on the slope room face (`plane_z` at offset 0). They are not continued into the rafters, and nothing is fixed to the CD profiles or the Nonius hangers. Placement, the accepted rafter overlap, and the load note: [furnishings.md](furnishings.md#hood-shelf). The ground-floor kitchen is not moved.
