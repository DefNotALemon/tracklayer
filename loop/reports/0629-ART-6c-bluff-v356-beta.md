# 0629 — ART 6c: steep ground is rock, Dyfjord bluff (v356, art & world lane) — main @ 5e056c4
Scenario: `tools/playtest/scenarios/w6c_bluff.mjs` (exit 0, all asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0629.jpg (stills in tlloop/w6c/)

## Findings
1. [ART][verified] Asserts hold (far/near rock 31-53 % dark, snow on ledges 14-19 %, top of bluff snow, night face darker than snow). The white face with grey blobs is gone: `face*_far/near` read as bedded dark stone with snow in broken ledge lines and a pale ice foot at the water. Clearly better than 0626/0627 #3.
2. [ART][BUG] `air_sea_day/night`: from above, the bluff's lip/foot is still a regular zigzag (sawtooth, ~20 m teeth) down the whole shore. It is the 8 m vertex grid showing through; it reads as a folded paper edge, not a coast. Fix: break the lip with noise in position/height (or a lip-following mesh), not only the shading.
3. [ART][POLISH] `face*_near_day`: vertical pale streaks run top-to-bottom through the rock in a regular rhythm (shading per grid cell/triangle strip). The far stills of the same faces lack them, so the near patch face and far terrain still differ in lighting (mean luma 157 vs 123 on face 0).
4. [ART][POLISH] All faces are near-vertical straight walls with horizontal layers at constant spacing; no talus, no ledges that step back, no gullies. Reads as a quarry wall. Some slope variation at the foot would help.
5. [ART][POLISH] Moon glitter on the sea at night (`face*_night`) is a hard-edged white blob with a flat edge; fine but bright vs the dark scene.
6. Not re-checked: the sea checker grid from 0626 #4 (top-down views not in this scenario).

## fps
Not measured (scenario has no frame timer; headless ~0.6x).

## Verified since last time
- ART 6c (6dc34af): shore bluff face now reads as rock from far and near; nothing nearby looks worse. Top remaining defect on this shore is the sawtooth lip (#2).
