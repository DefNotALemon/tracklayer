# 0571 — 2.x vehicle records: sea/edge/counter fix re-verified (tlx-vehicles v50) — main @ d513897
Scenarios: `x2_records_sea_edge_beta` (exit 0, ALL PASSED; was 3 FAIL in 0556), `x2_records_water` (builder's, exit 0, ALL PASSED)   Shots: none (state asserts)

Re-ran 0556's scenario against commit 39e6907.

## Findings
1. [OK] 0556 #1 fixed: a truck saved in the sea (-1345,-664) and one at the edge x=4096 now load on dry ground (sea=false, water=false); the string "-Infinity" and 4097 go to the forecourt (~-1260,-391).
2. [OK] 0556 #2 fixed: a 1e15 seq loads as the highest uid in use; "5" twice gives 5 and v3, `v-3` kept; new purchases stay unique; counter sane in every case.
3. [OK] Builder's x2_records_water: a free sled trailer in the sea stands 8 m from the garage clear of the truck; dry-land trailer unmoved; boat on deep water stays; bad counters (-4, "12", 2.5) load as the highest in use.
4. [POLISH] Not covered: a truck saved in the sea where the "last sound ground" isn't tracked still always goes to the forecourt; fine, just note two saved trucks both end up near the same spot (v1 -1270,-392 / v2 -1260,-391, ~10 m apart) so check they don't overlap with a third.

No BLOCKER or BUG. page errors none.
