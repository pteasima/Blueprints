# Obývák — změny kusovníku vůči verzi odeslané dodavateli

**Výchozí kusovník:** commit `ade028ae739cd5dfa299ea49a08f43d182538edf` (stav větve `main` těsně před PR #199).
V té verzi je Nonius sada se spodním dílem DEK „Nonius spodní CD“ (běžný spodní díl, katalogový ekvivalent Rigips KB510193) za **10,43 Kč/ks** s DPH.
**Nový kusovník:** aktuální model po PR #199, #203 a #208 (Rigips 4.70.14 / 4.70.19, podkrokevnice, OSB víko; pravá NaturHeld 100 mm rovně přes spoj šikmina–víko až ke svislému NaturHeld podhledu, bez ohnutého listu 20 mm).

Soubory: `docs/obyvak-skladba-souhrn.csv`, `docs/obyvak-skladba-materialu.xlsx`.

## Shrnutí změny systému

Původní návrh šikmin a podhledu stál na závěsech Nonius (horní díl 540 mm na šikmině u skříní, 440 mm v kastlíku) a na přímých závěsech 200 mm u okenní šikminy. Po rozhodnutí o dřevěné podkonstrukci a následně o kovových závěsech Rigips (systémy 4.70.14 a 4.70.19) se Nonius ze šikmin i z víka kastlíku vyřadil. Pravá šikmina nese R-CD na krokvových závěsech 150 mm na podkrokevnicích KVH C24 100/100, zavěšených přes desky OSB/3 22; levá šikmina nese R-CD na krokvových nástavcích 230 mm a stavěcích třmenech 65 mm přímo na krokvích. Podhled nad skříněmi je smrkový rám s víkem OSB 18 a jednou deskou RF zespodu; podkrokevnice jsou seříznuté vodorovně v líci OSB. Tři potrubí Ø160 v kastlíku zůstávají.

Po PR #208 pravá deska NaturHeld 100 mm pokračuje rovně přes zlom na víko až ke svislému NaturHeld podhledu (přesah ~464 mm po sklonu, jen v zálivu kastlíku), s V-drážkou na rubu; GKF a CD končí na víku beze změny. Kusovník nemá samostatnou položku ohnutého listu 20 mm — ta plocha je v NaturHeld 100 mm (měřeno z modelu: 71,97 m²). Volba vlny NatuRoll 039 vs Domo Plus 038 zůstává otevřená.

## Odstraněné položky

| Položka | Množství | Jedn. cena (Kč) |
| --- | ---: | ---: |
| Rychlošroub TN 35, druhá vrstva GKF | 426.01 ks | 0.22 |
| Přímý závěs 200 mm DK Mont | 78 ks | 12.52 |
| Nonius sada | 91 ks | 32.07 |
| UD 28×27 | 10.46 bm | 29.21 |
| Krátké závěsy podhledu | 21 ks | 8 |
| Úhelníky podhledu | 20.92 bm | 55 |
| Nástěnné úhelníky podhledu | 42 ks | 35 |

## Přidané položky

| Položka | Výrobek | Množství | Jedn. cena (Kč) |
| --- | --- | ---: | ---: |
| Rychlošroub TN 25, první vrstva GKF | DK Mont TN 25 | 852.01 ks | 0.17 |
| Rychlošroub TN 35, druhá vrstva GKF + víko + GKB | DK Mont TN 35 | 718.72 ks | 0.22 |
| Spojovací kus pro CD (KB510159) | Rigips KB510159 | 26 ks | 7.14 |
| Závěs krokvový 150 mm (KB510181) | Rigips KB510181 | 78 ks | 6.47 |
| Krokvový nástavec 230 mm (KB515237) | Rigips KB515237 | 78 ks | 60.49 |
| Stavěcí třmen 65 mm (KB510144) | Rigips KB510144 | 78 ks | 7.53 |
| Vrut FN 4,8×35 (KB515707) | Rigips FN 4,8×35 KB515707 | 312 ks | 0.96 |
| Šroub 421 LB 4,2×13 (nástavec ↔ třmen) | Rigips 421 LB 4,2×13 KB512571 | 156 ks | 0.52 |
| Šroub 421 LB 3,5×9,5 (CD ↔ závěs / třmen) | Rigips 421 LB 3,5×9,5 KB512569 | 312 ks | 0.3 |
| Podkrokevnice KVH C24 100/100 | KVH C24 NSi 100×100 | 41.81 bm | 212.53 |
| OSB/3 22 desky na podkrokevnici | Kronospan OSB/3 22 | 11.93 m² | 433.91 |
| SPAX 5×60 (desky a příložky) | SPAX 5×60 Wirox | 728 ks | 0.82 |
| Spojovací příložka OSB/3 22 | OSB/3 22 přířez | 26 ks |  |
| OSB 18 – záklop podhledu | EGGER OSB 3 18 | 7.88 m² | 337.54 |
| Hranol smrk 45×70 – horní práh podhledu | Smrk 45×70 C24 | 10.46 bm | 66.55 |
| Hranol 40×60 – žebro a spodní práh podhledu | KVH NSi 40×60 | 32.78 bm | 53.49 |
| SPAX 5×90 (práh → podkrokevnice) | SPAX 5×90 Wirox | 26 ks | 3.93 |
| SPAX 5×50 (práh → OSB + víko → podkrokevnice) | SPAX 5×50 Wirox | 61 ks | 0.62 |
| CW 50 + UW 50 (kuchyňský štít) | Knauf/Rigips CW 50 a UW 50 | 22.22 bm |  |
| CW 125 + UW 125 (obývací štít) | Knauf/Rigips CW 125 a UW 125 | 22.22 bm |  |
| Kotva Fischer GB 8 (štíty) | Fischer GB 8 | 38 ks | 22.51 |
| Spirála Ø160 | Pozinkovaná spirála Ø160 | 23.82 bm |  |

## Změněné položky

| Položka | Co se změnilo | Dříve | Nyní |
| --- | --- | --- | --- |
| NaturHeld 140 — 100 mm | množství (z modelu, vč. přesahu; bez listu 20 mm) | 71.0 m² | 71.97 m² |
| StoSilent Top Finish | množství | 238.66 kg | 241.57 kg |
| StoSilent Top Basic | množství | 198.88 kg | 201.31 kg |
| Tmel spár NaturHeld (Filler) | plocha podkladu | 79.55 m² | 80.52 m² |
| Parozábrana | množství | 81.4 | 80.66 |
| Sádrokarton RF 12,5 | množství | 85.79 | 78.46 |
| Profil R-CD 60×27 | množství | 178.21 | 144.27 |
| Minerální vata podhled a štíty | množství | 5.27 | 5.08 |
| UD 28×27 na omítce (levý okap) | jedn. cena | 29.21 | 22.25 |
| UD 28×27 na omítce (levý okap) | výrobek | Rigips UD 28/27, hmoždinka do omítky | Rigips R-UD 28/27 |

## Součty oceněných položek (s rezervou, Kč s DPH)

| | Kč |
| --- | ---: |
| Baseline (před PR #199) | 125 512 |
| Nový kusovník | 146 182 |
| Rozdíl | +20 670 |

Součty zahrnují jen oceněné řádky. Položky bez veřejné ceny mají prázdnou cenu a poznámku „cenu sdělí dodavatel“.
