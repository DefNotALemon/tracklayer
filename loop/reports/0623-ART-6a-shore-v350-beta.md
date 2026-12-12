# 0623 — ART 6a: the shore (v350, art & world lane) — main @ 512d761
Scenarios: w6_shore.mjs (exit 0, all asserts ok, "page errors: none"), w3_village.mjs (all ok). Sheet: ~/.hermes/cache/scratch/tlloop/reports/0623.jpg (stills in tlloop/w6/, tlloop/w3b/)

## Findings
1. [ART][verified] w6_shore asserts hold on a fresh run: far-terrain vs fine-patch step 1-3 of 255 by day, 1 by night; luma 168-196 by day (not a dark card, not white), shore no brighter than open snow at night (88 vs 100).
2. [ART][verified] Better: Mehamn's dark blotches (0622 #3) are gone. `w3_air_top_day` now shows plain snow on both sides of the bay head; the only grey is a speckled ice/shingle band along the water.
3. [ART][verified] `w6_eye_edge/eye_on` (rider's view): shore reads as ice with dark stones and patches showing through, and no jump at the patch boundary (`eye_far` vs `eye_on` same tone). Night has no glow.
4. [ART][POLISH] `w6_air35_far/patch_day`: the shore band ends at the sea in a stepped, square-cornered cliff with a bright vertical lip (4 m grid). No wet rock/weed gradient is visible at the waterline, just a hard edge. A dark wet band 1-2 m wide at the water, or softer edge in the shader, would sell it.
5. [ART][POLISH] From 35 m up the shingle is fine high-contrast salt-and-pepper speckle (luma std 34-43), a bit noisy/busy next to the smooth snow; scale up the pebble cells or lower contrast at distance. Fine from the seat.
6. [ART][POLISH] `w6_eye_far_day`: from the snow side the shore is nearly invisible past the dune, fine. No nearby thing looks worse.

## fps
Not measured (headless 0.6x, no frame timer in w6_shore).

## Verified since last time
- ART 6a (v350, 8c8cbee): works as claimed.
