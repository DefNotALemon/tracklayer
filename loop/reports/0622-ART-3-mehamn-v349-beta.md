# 0622 — ART 3: Mehamn on its bay (v349, art & world lane) — main @ 10fe662
Scenario: tools/playtest/scenarios/w3_village.mjs (exit 0, all 23 asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0622.jpg (stills in tlloop/w3/)

## Findings
1. [ART][verified] Asserts hold on a fresh run: square 124 m from the sea, 7/7 houses on lots, all within 146 m of water, every door faces its street, drives paved (6 of 171 samples off the kit, snow 0.11 m), 3 sheds at the water, 5 lamps, both roads cross the square, quay street ends 14 m from the ferry sign.
2. [ART][verified] Better: `w3_air_top_day`/`air_sea_day` show a real layout (road in, T on the square, shore and quay streets, drives to each house, sheds at the water). `w3_eye_quay_day/night` and `w3_eye_square_night` read as a village with lit windows and a street leading somewhere. `w3_eye_drive_*` shows a house with a drive and a plow bank.
3. [ART][BUG] Large dark grey/purple blotches lie on the snow in the air views (`w3_air_top_day` both sides of the bay head, `w3_air_east_day`, `w3_air_sea_day` bottom right): hundreds of m2, ragged edged, flat and matte. Not cloud shadow (they stay in the same place across views and show at night as darker patches too). Looks like bare-ground/bog or a shadow-map fault; check whether the village move exposed ground the terrain colours differently. From the rider's seat only the first still (`eye_in_day`) hints at one.
4. [ART][POLISH] `w3_eye_in_day/night`: the pale blue oval in front of the square is a frozen-pond-looking flat disc with a hard edge; reads as a puddle on the road approach, not water or ice. If it's meant as the bay inlet it is out of place 124 m inland.
5. [ART][POLISH] From the air the houses are small, evenly spaced white/red boxes with round pale "halo" patches (plowed discs) around them; the drives are very short stubs, so the village still reads sparse (7 houses). Street surface is dark and wet looking with a thin grey road edge; fine.
6. [ART][POLISH] `w3_eye_water_day`: sheds are pastel boxes in a row with nothing at the water's edge (no boats, nets, slip); ART.md item 20 already lists it.

## fps
Not measured (no frame timer in w3_village; headless 0.6x).

## Verified since last time
- ART item 3 Mehamn (v349, cbab6df): works as claimed; world now makes sense. Nothing nearby looks worse apart from #3 (check it is not new).
