# 0408 — v309 bare-asphalt sparks per track (lane A base-game, Owner note 1 Dec part 4) — main @ e020caa
Scenario: tools/playtest/scenarios/g3_hardroad_tracks_beta.mjs (new, exit 0, page errors none). Picked because 0406 listed "sparks on bare asphalt for the hybrid track" as untested; 0402/0404 covered only the stock track.

Ride: summer road, stock skis, W held ~2.5 s game time at each of the six tracks, live spark count (skLife > 0) sampled 12 times.

## Findings
1. Verified: both studded tracks spark on bare asphalt, hybrid included (stud 46 live, hybrid 53); every track sees P.hardT = 1, P.hard stays finite, and each sled moves (6.7-8.5 m/s).
2. Verified: stock/trail/paddle show 6 live sparks each (only the stock skis' wear-bar sparks), about 8x fewer than the studded tracks.
3. POLISH (unexplained): the mountain paddle track shows 27 live sparks, 4.5x the other plain tracks, though skis were set to stock. The code gives non-stud belts no sparks, so it is probably the ski path (mountain's stat/perk changes the ski load or `P.scr`). Not a bug on its own; a builder could check that a paddle belt reads the same as the paddle track.
4. POLISH (test gap): run is 2-3 s of game time per track, not a long ride. Not tested: carbide/ice skis on each track, old-save load of a hybrid-track sled, pad/touch throttle.

No BLOCKER or BUG. Mud/dirt print (Owner part 3) has not landed, so nothing to test there.
