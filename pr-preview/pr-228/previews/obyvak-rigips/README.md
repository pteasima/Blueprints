# Obývák — obrázky pro technickou podporu Rigips (Saint-Gobain)

Pět příloh k e-mailovému dotazu (obr. 1–5). Vyříznuto z aktuálního 3D modelu
(`ObyvakParams` / `ObyvakLayout`). Sklon 40°, rozteč krokví
≈ 875 mm, vyložení závěsu V ≈ 41 mm, R-CD po 500 mm.

Zdroj: `docs/design/obyvak.md`, `docs/design/obyvak-rigips-hangers.md`.
Generování: `python scripts/render_obyvak_contractor.py --rigips`.

## Obrázky

- **obr. 1** — `01-overall-section.png` — Celkový příčný řez — systémy Rigips na šikminách a kastlíku
- **obr. 2** — `02-right-slope-section.png` — Pravá šikmina — řez osou krokve (Rigips 4.70.14)
- **obr. 3** — `03-right-bay-3d.png` — Pravá šikmina — 3D výřez jednoho až dvou polí
- **obr. 4** — `04-soffit-lid.png` — Detail víka kastlíku — OSB, GKF, dosednutí šikminy
- **obr. 5** — `05-left-slope-section.png` — Levá šikmina — řez osou krokve (Rigips 4.70.19)

## Body mimo katalog (červená čísla na obrázcích)

1. **Přitížení šikminy u 4.70.14** — dodatečné ≈ 19,5 kg/m² (NaturHeld + StoSilent)
   proti limitu 5 kg/m² na sklonu (TL 4.70.14).
2. **Nosič závěsů** — závěs krokvový je na falešné krokvi KVH C24 100/100,
   která visí na deskách OSB/3 22 š. 400 mm připevněných ke krokvi; ne přímo na krokvi.
3. **Víko kastlíku** — OSB leží na pozednici, je kotvené do falešných krokví;
   1× GKF je šroubované přímo zespodu (bez závěsů); GKF pravé šikminy dosedá na víko.
   Tloušťka OSB 18 mm — ověřit. GKF přímo na OSB je proti technologii Rigips.

Odhadnuté hodnoty jsou v popiscích označené „ověřit“.
