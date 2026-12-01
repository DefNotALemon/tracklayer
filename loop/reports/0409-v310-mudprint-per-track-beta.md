# 0409 — v310 mud/slush/gravel track print per track kind + reload (lane A base-game, Owner note 1 Dec part 3) — main @ d6350e6
Scenario: tools/playtest/scenarios/g3_mudprint_tracks_beta.mjs (new, exit 0, page errors none). Builder's g3_mudprint.mjs rerun first: ALL OK, 0 FAIL (33 asserts).

Ride: 10 Apr (mudK 0.97), straight road outside town, W held ~12 m at each of the six tracks, stock skis.

## Findings
1. Verified: every track leaves a mud print under >=90% of its path (25-29 of 25-29 points, strength 0.96-0.97), headed along the road.
2. Verified: print kind follows the track look: stock 0, trail 1, paddle 2, stud 3 (hybrid -> stud, mountain -> paddle), so each belt's lug pattern carries into mud.
3. Verified: reloading in mud season restores the brown film (uMud 0.86 on 10 May) with the road model up and no page errors.
4. POLISH: strength is almost identical across tracks (0.963 stock to 0.971 mountain), so the only difference is the bar pattern, not depth/darkness; fine, just noting nothing varies with sled weight.
5. POLISH (test gap): not tested here: touch, an old save with mud print chunks, rain fade after reload (the builder's C covers fade without a reload). Test harness flake seen once (ERR_CONNECTION_RESET on tlx scripts; the run reloaded itself).

No BLOCKER or BUG.
