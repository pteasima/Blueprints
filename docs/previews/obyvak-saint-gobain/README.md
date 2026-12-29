# Obývák — explanatory figures for Saint-Gobain / Rigips

Czech technical plates of the living-room slopes and soffit lid, cut from the
live model. For the written question to Rigips technical support
(`podpora@saint-gobain.com`): whether the design is doable as drawn, and whether
there is a better way.

Regenerate:

```bash
source .venv/bin/activate
python scripts/render_obyvak_saint_gobain.py
```

Source of truth: `docs/design/obyvak.md`, `docs/design/obyvak-rigips-hangers.md`.
Pipeline: reuses `scripts/render_obyvak_contractor.py` (section faces, colours,
dimension helpers). Does not change model geometry or the contractor set in
`docs/previews/obyvak-contractor/`.

Red **!N** callouts mark points outside the Rigips catalogue. Guesses are marked
„ověřit“ in the labels. No people’s names, no URLs, no prices.

| File | Figure | Title | Supports the question… |
| --- | --- | --- | --- |
| `01-overall-section.png` | Obr. 1 | Celkový příčný řez — systémy na šikminách a víko kastlíku | Which system sits where (left 4.70.19, right 4.70.14 + false rafter, soffit lid); overview of !1–!3. |
| `02-right-slope-section.png` | Obr. 2 | Pravá šikmina — řez osou krokve (4.70.14 na podkrokevnici) | Full right build-up (rafter → OSB plates → false rafter → hanger → CD → 2× GKF → NaturHeld → StoSilent → foil → wool) with dimensions; **!1** extra load vs slope +5 kg/m² and hanger vs 15 kg; **!2** hangers on false rafter, not on rafter. |
| `03-right-bay-cutaway-3d.png` | Obr. 3 | Pravá šikmina — 3D výřez polí (příložky, podkrokevnice, závěsy, R-CD) | Spatial layout of OSB plates, false rafters, hangers and R-CD grid over one–two bays; reinforces **!2**. |
| `04-soffit-lid.png` | Obr. 4 | Detail víka kastlíku — OSB na pozednici, GKF zespodu, uložení šikminy | Lid: OSB on wall plate, 1× GKF screwed directly underneath, slope GKF bearing on the lid, NaturHeld continuing to the soffit wall with V-groove; **!3**. |
| `05-left-slope-section.png` | Obr. 5 | Levá šikmina — 4.70.19 nástavec + třmen na krokvi | Left catalogue system on the rafter side (nástavec KB515237 + třmen KB510144), 1× GKF, NaturHeld, StoSilent — contrast to the right-side deviations. |

## Catalogue deviations (!N)

| | |
| --- | --- |
| **!1** | 4.70.14 on a slope with ≈ 19,5 kg/m² extra load (NaturHeld + StoSilent) against the 5 kg/m² slope limit; hanger ≈ 18–21 kg against the 15 kg rating at R-CD @ 500. |
| **!2** | Hangers carried by a false rafter (KVH C24 100/100) hung on OSB/3 plates from the rafter — not by the rafter itself. |
| **!3** | Soffit lid: OSB on the wall plate with 1× GKF screwed directly underneath (no hangers, no gap); right-slope GKF bearing on the lid. OSB thickness 18 mm — ověřit. |
