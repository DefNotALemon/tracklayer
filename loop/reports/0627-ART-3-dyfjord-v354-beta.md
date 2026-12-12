# 0627 — ART 3: Dyfjord hamlet on its road (v354, art & world lane) — main @ 7365409
Scenario: `VILLAGE=dyfjord tools/playtest/scenarios/w3_village.mjs` (exit 0, all asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0627.jpg (stills in tlloop/w3d/)

## Findings
1. [ART][verified] Asserts hold: square 108 m from sea, 8/8 houses on lots, 8/8 doors face the street, drives paved, no standing snow (0.1 m), 3 sheds, 2 racks, 5 lamps, streets paved end to end, road crosses the square (0 m).
2. [ART][verified] Better: `w3_air_east`/`air_top` show the road arriving and being the main street, with a cross street to the water; houses either side. `eye_drive` (timber house, garage, car, plow bank) and `eye_quay` (street, lit houses, lamp) read as a real place. The road no longer stops dead short of the village.
3. [ART][BUG] `w3_air_sea_day/night`: the shoreline is a row of dark flat rectangular teeth/slabs down the snow edge above the water (tens of m wide). Reads as broken geometry, not a shore. Same family as 0622 #3 / 0626 #3 (shore band, item 6a).
4. [ART][BUG] `w3_air_top_day/night`: the sea at the top of the frame is a visible square checker grid (as 0626 #4). Recurring; not caused by Dyfjord.
5. [ART][POLISH] `w3_eye_in_day/night`: a round pressed disc with a hard rim round the lamp/square reads as a crater (unblended plow yard disc).
6. [ART][POLISH] `w3_eye_water_*`: two sheds in open snow, no boats/racks in view; `air_inland`: a thin single line of houses, sparse.

## fps
Not measured (w3_village has no frame timer; headless 0.6x).

## Verified since last time
- ART 3 Dyfjord (v354, f23c9d7): layout makes sense and nothing nearby looks worse. The recurring shore/sea defects (#3, #4) remain the top art issues.
