# 0633 — ART 5: the sea is waves, not a checker (v360, art & world lane) — main @ 154b572
Scenario: `tools/playtest/scenarios/w5_sea.mjs` (exit 0, all 9 asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0633.jpg (stills in tlloop/w5t/)

## Findings
1. [ART][verified] The checker/tablecloth (0626 #4, 0629 #6, 0631 #2) is gone. `top150_day`, `near_*`, `seat_*`, `air35_*`: irregular wave trains with varied direction and patchy slicks, no repeat. Asserts: likeness 0.18 day / 0.14 night (old 0.8), mean luma 97 day, 25 night, 0 % clipped. Clearly better.
2. [ART][verified] Sun and moon road (`glitter_day/dusk/night`) is now broken glitter on a column of water, not a white bar. The moon glitter oval of 0629 #5 is fixed.
3. [ART][POLISH] `top150_day` from straight above: the small ripples are a fine, uniform zigzag everywhere ("wiggly corduroy"), and the big swell is weak by comparison. Reads a little like a wood-grain filter. Suggest more amplitude/contrast on the 41-13 m trains and less on the sub-metre ones.
4. [ART][BUG] `air190_night`: two thin bright horizontal streaks on the horizon line with a gap between them, plus a pale vertical light pillar rising from the village to the top of the frame. The streaks look like far-water/sky seam highlights; check the far-water fade at grazing angles at night. (Pillar may be an existing light beam, not sea; not checked on main before.)
5. [ART][POLISH] `air190_day`/`air35_day`: the far sea is flat dark teal with no wave detail, so a wide view gets a hard change from textured near water to a plain band. Acceptable, but a faint swell sheen would help.
6. [ART][verified] Seat views at the quay (`seat_*`, `seat_along_*`): water meets pier and the red boathouse with no seam; the Low preset (`seat_day_low`) is plainly water too, just brighter (luma 141 vs 97, within the assert).
7. Nearby made less sensible: nothing seen.

## fps
Not measured (scenario has no frame timer; headless ~0.6x). The commit's own claim of cost is untested by me.

## Verified since last time
- ART 5 (50a1a7c): the sea's checker is fixed in every view tested, day, dusk and night.
