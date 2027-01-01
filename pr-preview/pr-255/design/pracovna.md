# Room 1.15 Pracovna: west-wall REVEGO wardrobe and soffit

Model: `inputs/ground_floor/pracovna-1.15.yaml`, written by `scripts/pracovna_revego_layout.py` (which also checks the Blum rules below), drawn by `models/pracovna_115.py`. Blum evidence (page images, extracted text) was collected for t1024u outside the repo; the quotes below are verbatim.

## Petr's decisions

- **Option B** (t1024u, chosen in t1025u): Blum REVEGO **uno + duo** in the north (uno 100 mm pocket against the north wall, the duo pocket at the south end of that part) and **duo + duo** in the south (pockets at both ends). Seven equal fronts. Option A (six 746.5 fronts plus a 175 filler) was the other choice. The six-equal-front split he first asked for does not fit: on this wall it needs fronts of about 776, and REVEGO duo stops at 748.
- **Front top 2450** “cause it aligns woth window height” (t1025u).
- **Soffit**: “I already foresaw this and had a soffit made from about 2470 to the ceiling, and that soffit is 740 deep to align with the the windows” (t1025u). Built on site.
- **740**: on site the west wall to the west edge of the south window (WIN-OP21) is 740 after the window insulation (t1024u, t1025u). The DWG gave 725.
- From t1024u: no plinth; no floor rail, or as little as possible (hang from the top); walls left bare where possible (no back panel, no north side panel, wall brackets if needed); nothing inside, so two walk-in spaces; handles, not TIP-ON only.

## Room facts used

- West wall W-044 inner face x 13.225, south W-002 inner face y 3.275, north W-013 inner face y 7.950: the wall is **4675** long (model faces, `ground-floor.yaml`). guess: not measured on site.
- Clear height 3.00 m (header of `ground-floor.yaml`).
- WIN-OP21 / OP21 (t1025u): the west jamb moved from x 13.950 to **13.965** (AlongAxis 13.725 → 13.740, Width and OverallWidth 3.55 → 3.535). The east jamb (x 17.500) is unchanged. Nothing else moved.
- Window head **2450** (resolved t1026u): OP21 Height and WIN-OP21 OverallHeight 2.5 → 2.45, sill 0. Petr, 2026-11-29: all tall windows in the house went from the blueprints' 2500 to 2450 (30 mm insulation plus a 20 mm installation-foam gap), [OpeningsSpec.md](../OpeningsSpec.md#window-head-245-m-not-250-petr-2026-11-29). The REVEGO front tops (2450) now align with the window head in the model.

## Blum REVEGO (quoted)

Planning PDF me28767817 (“REVEGO ordering and planning information”, EP-564/4 EN-AL/01.24), printed page numbers:

- p. 6: duo + duo “Installation width: 1800 to 3000 mm”, “Internal width within the application: up to 2700 mm”, “Front width: 442 – 748 mm”; uno + duo “1350 to 2400 mm”, “up to 2150 mm”, “442 – 748 mm and 442 – 898 mm”.
- p. 10: “The minimum front protrusion results from the combination of nominal length, front width and the TIP-ON trigger path (AW) when using standard nominal lengths. By cutting the profiles to size, the front protrusion (FU) can be customised (min. FU = 7 mm).” “The depth requirement is the pocket depth (POT) and is determined by the nominal length + 100 mm, plus the pocket back.” Also: “A minimum distance to the nearest element in front of the pocket must be kept free for safety reasons: front width + at least 300 mm”.
- p. 12 (duo): pocket “150”, “1807 – 2999”, “From 553”; fronts “442 – 748”, “1800 – 2980”, “18 – 26”; “35 kg per front”; SS “Optional partition side”.
- p. 15: “Specification without pocket back. A back construction with a thickness of at least 3 mm is required. Pocket and roller profiles as well as TIP-ON unit pocket can be shortened to any nominal length.”
- p. 17: “Application without plinth”: “Pocket connector top: POVH 10 mm for 0 – 6 mm gap”, “Pocket connector bottom: POVH 3 mm for gap from 7 – 13 mm”.
- p. 19: “FB = (EB - Fsl - Fsm - Fsr) : 2 (fronts)”, “Fsl/Fsr = 1.0 – 4.0 mm; Fsm = 2.0 – 8.0 mm”, “Max. NL = FB + 8 mm”, “FU = FB - NL + 15 mm (min. FU = 7 mm)”, “ET = POT + FS (2 mm) + FD”, “Min. POT = NL + POTV (≥ 100 mm) + PORW (≥ 3 mm)”, “POSD = 15 - 19 mm”.
- p. 20 (without plinth): “FH = POH - Fo - Fu”, “EH ≤ POH + POVH top and bottom”, “Minimum distance from the front bottom edge to the floor 10 mm”, “Fu ≥ 7”.
- p. 22: “LBH = 83 mm”, “LBD = 15 – 19 mm”, “LTF = 17 mm”, “LA = 100 mm”, “LV = LA + ZBD (≥ 15 mm)”, “We recommend using a cross member to stabilise the fixed shelf.”, “A solid connection between the fixed shelf and the pocket with connector fittings is recommended”, “No mounting of add-on parts directly on the track”; and “LHA = POH - LV”, “LTA = POT - 70 mm”.
- p. 24 (uno): pocket “100”; p. 30: “EB = LWA + POB (100 mm)”, “FB = EB - Fsl - Fsr”.
- p. 46 (uno + duo): “EB = LWA1 + LWA2 + POB1 (100 mm) + POB2 (150 mm)”, “Double door: FB = (LWA2 + POB2 - Fsl - Fsm - Fsr): 2 (fronts)”, “Single door: FB = LWA1 + POB1 - Fsl - Fsr”.
- p. 57 (duo + duo): “EB = 2 x LWA2 + 2 x POB (150 + 150 mm)”, “FB = (EB - Fsl - 3x Fsm - Fsr): 4 (fronts)”.
- p. 59: inter-door support “Supports a single door against a double door, two single doors against each other or two double doors against each other”.

REVEGO duo product information (iak0335 / ID20335): “For solutions with internal cabinetry or as a walk-in solution with an internal width of up to 1350 mm.” “Can be implemented with or without a plinth/base construction. Fittings for optional partition side or decor panel/cabinet side included in the scope of delivery.” “Can be planned with or without a handle.”

Blum catalogue 2024/2025 (publications.blum.com, ZA edition): p. 152 lists the pocket's wooden parts as “External and internal pocket side”, “Pocket back”, “Fixed shelf”, “Track cover panel”, with “All wooden components to be supplied by the manufacturer or cabinet maker”. p. 157: “Protruding handles require a front protrusion as the pocket system does not provide space for a handle. This means that the fronts cannot be completely concealed.” p. 158: “REVEGO duo can only be implemented with fronts of the same width.”

## What the model does (inference from the above)

Widths, south to north (the generator prints them):

| | mm |
| --- | --- |
| End gaps at the south and north walls (Fsl/Fsr) | 2 |
| Gaps between fronts (Fsm) | 3; at the joint of the two systems 1.5 + 1.5 |
| Front width FB, 7 equal | (4675 − 22) / 7 = **664.71** |
| duo + duo EB / LWA2 | 2671.36 / 2 × 1185.68 (walk-in 2371.36) |
| uno + duo EB / LWA2 + LWA1 | 2003.64 / 1185.43 + 568.21 (walk-in 1753.64) |
| Pockets P1–P4 | y 3.275–3.425 (150), 5.796–5.946 (150), 5.946–6.096 (150), 7.850–7.950 (100 uno) |

Depth: ET **740** (front face on the window's west edge, x 13.965) = POT 720 + FS 2 + FD 18. NL = 720 − 100 − 3 = **617** (profiles cut from a longer set), FU = 664.71 − 617 + 15 = **62.7**: when open, the parked fronts stand 62.7 out of their pockets, so the south pocket's fronts reach 720 + 62.7 = 783 from the west wall, 43 past the window's west edge. Inside the walk-ins LTA = 650.

Height (no plinth): bottom connector 3, Fu 7, so the fronts start 10 above the floor (Blum's minimum) and end at 2450: FH **2440**. Fo 3 (guess: mid of 0–6), so POH = 2440 + 3 + 7 = **2450**, pockets z 3–2453 (hinge bracket set for 2407–2556). Top connectors end at EH **2463**. Fixed shelf 19 (guess:), top LA 100 under the pocket top (z 2334–2353); walk-in clear height LHA = 2450 − 119 = 2331. Track cover panel 83 × 19, z 2370–2453, its face 35 behind the fronts; the aluminium track is not drawn.

Parts: each pocket is a small cabinet, two 19 sides (guess:) and a 3 mm back on the wall. The walk-ins have no back panel and nothing inside. No north side panel: the uno pocket stands on the north wall. Doors meet in the middle of each system (inter-door support), so no front closes against a bare wall. The fronts are drawn closed and without handles.

Soffit: along the whole west wall, x 13.225–13.965, from **2470** (guess: Petr's “about 2470”, also the house's 2470 soffit line over the 2450 furniture line in 1.02) to the 3000 ceiling. Drawn as one 12.5 GKB face and one 12.5 GKB underside (guess: build-up; CD frame not drawn), same convention as the 1.02 soffit (face and underside only).

Front weight, guess: 664.7 × 2440 × 18 board ≈ 22 kg in MDF (750 kg/m³), under Blum's 35 kg.

## Tap to open (viewer)

Petr, 2026-11-29 (t1026u): “I can't tap to open this.” Each system half is one doors.js `linkage` record (`models/pracovna_115.py` `motions`, the kitchen lift fronts' record kind): REV-DD-A (F1 + F2, pocket P1), REV-DD-B (F4 + F3, P2), REV-UD-DUO (F5 + F6, P3), REV-UD-UNO (F7, P4). Tapping any front of a set plays the REVEGO motion over 1.6 s: the duo pair folds to 90° (the joint between the fronts runs out into the room, inner faces fold together, the far front's free edge stays on the front line), then the package slides back into its pocket on the runners; the uno front swings 90°, then slides. Open, the fronts stand FU (62.7) proud of the front line, as Blum's FU formula gives. Tap again to shut.

Simplified (guess:): the carrier hinge is replaced by a pivot that lands the folded package centred in its pocket; the two folded fronts are 2 mm apart; fold and slide run one after the other, each half the time; the TIP-ON push and the track are not drawn.

## Open

- open: handles. Petr wants handles; Blum (p. 157) needs them in the front protrusion, here 62.7. Type and place not chosen, so none are drawn.
- open: how the uno pocket P4 is fixed to the north wall, the pockets to the west wall, and the fixed shelves held (Blum: cross member, connector fittings).
- open: the 7 mm between the top pocket connectors (2463) and the soffit (2470): packing, or the soffit's real height.
- open: ceiling light C85-S (600 × 1200 panel at x 13.225–13.825, z 2.97–3.00, `electrical-1.15.yaml`) now sits inside the soffit. Not moved.
- open: contacts C83-M (x 13.827, y 4.683) and C84-M (x 13.911, y 6.835) at z 1.0 are inside the wardrobe depth; they may be meant for these doors. Not moved.
- open: Blum's free zone of front width + 300 (≈ 965) in front of each pocket, about x 13.965–14.930, must stay clear of furniture.
- guess: the wall length 4675 is from the model; the fronts follow it if a site measurement differs (rerun the generator).

## Cost comparison and timing (Petr, as of 2026-11-30; from Bob's memory, 2026-12-09)

- Petr still does not plan to build the pocket wardrobe for a few years and is only comparing costs.
- Blum REVEGO fittings were estimated at about 233k Kč excl. VAT. Hawa Folding Concepta (no TIP-ON) came out about 12.5–18k Kč more.
- He is also looking for a cheaper Chinese bi-fold-then-slide-into-pocket mechanism and is willing to accept a less smooth action.
- Petr describes the wardrobe as 4 doors made of 7 segments, one manual handle per door (not one per segment), fronts about 2440 mm, hanging from the top track with no floor rail so the two empty pockets stay walk-in.
