# 0626 — ART 3: Gamvik on its shore (v353, art & world lane) — main @ 2856f90
Scenario: `VILLAGE=gamvik tools/playtest/scenarios/w3_village.mjs` (exit 0, all asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0626.jpg (stills in tlloop/w3g/)

## Findings
1. [ART][verified] Asserts hold on a fresh run: square 74 m from the sea, 7/7 houses on lots (farthest 108 m from water), 7/7 doors face the street, drives paved, no standing snow (0.1 m), 3 sheds at the water, 2 cod racks, 5 lamps, streets paved end to end, one household per house.
2. [ART][verified] Better: `w3_air_sea_day/night` shows houses strung along one street with the sea beyond; `w3_eye_shore_*`, `w3_eye_in_*` read as a village with a road going somewhere, lit windows at night, smoke. `w3_eye_drive_*` (yellow house, drive, plow bank, two walkers) is the best frame.
3. [ART][BUG] Dark ragged blotches on the snow persist: `w3_air_sea_day` bottom-left (a near-black flat patch at the shoreline, tens of m across), `w3_eye_drive_night` a dark smudge on the snow right of the drive, `w3_eye_quay_day` dark grey patches on the quay street. Same family as 0622 #3; item 6a (v350) was meant to fix the shore band, this still shows at Gamvik's shore. Check the shore band/ground look where the village sits.
4. [ART][BUG] `w3_air_top_day/night`: the sea at the top of frame is drawn as a visible square checker/grid pattern (tile-like blocks), unlike the smooth sea in `air_east`. Probably the far sea's tiling at that camera height; also a pale rectangular patch beside the street mid-frame (`air_top`, near the square) looks like an unpainted plow disc.
5. [ART][POLISH] `w3_eye_water_day/night`: two pastel sheds standing in open snow with nothing around (no boats, slip, nets, racks in view); the racks are not visible from here. Also `w3_air_east`: the Gamvik road continues as a straight dark ribbon into the sea edge (causeway, ART item 17) — reads as a road ending in water.
6. [ART][POLISH] `w3_air_inland_*`: from inland the village is a thin line of houses with little depth; only one lot row. Fine, but sparse next to Mehamn.

## fps
Not measured (w3_village has no frame timer; headless 0.6x).

## Verified since last time
- ART item 3 Gamvik (v353, 99fc1a6): the layout makes sense now (street, square, quay street, sheds). Nothing new looks worse nearby except the recurring blotches (#3).
