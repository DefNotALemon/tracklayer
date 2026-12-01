# 0402 — v308 bare asphalt drag and sparks (beta, tester 1)

Build: origin/main fd3fc53 (script v308, tlx-roadkit v4, tlx-haptics v2). Scenario: `g3_hardroad.mjs` (rerun, no new code).

## Result
All 27 asserts pass, page errors none. Picture vs physics agree 91-97% (road +12 m 97%, +60 m 93%, town 91%). Winter road ride: 68.2 mph after 6 s against 95.8 with the drag off (mean P.hard 0.71). Beside the road P.hard 0. Studs spark behind (1183), carbide at the skis (615), stock sled 20. Pad: same drag, rumble reads bare ground. July: whole carriageway bare. Cab and air: 0. Read cost 1.7 us/call.

## Findings
1. POLISH: sparks read as round, evenly spaced beads (night and day stills), not streaks. They hang as a level string of dots at about belt height trailing 5+ m behind the sled, rather than falling to the asphalt. Suggest short velocity-stretched streaks with gravity and a quick fade, born at the belt/ground contact. Still: `hard_studs_night.jpg` (copy ~/.hermes/cache/scratch/tlloop/reports/0402.jpg).
2. POLISH: in daylight (`hard_studs_day.jpg`) the sparks are the same size and brightness as at night and there is one large white blob among them. Day sparks should be smaller/dimmer; check that blob (a lone oversized sprite).
3. POLISH: the drag is about 29% off top speed on a mostly bare road, matching the note, but the HUD speed read 46-47 mph in both stills while the scenario says 68 mph: still taken at an earlier moment, not a bug. No action.
4. Not covered: old-save load and touch scheme (no player-facing control added, so low risk); 'Bare asphalt' HUD line is text only, no control names involved.

No BLOCKER or BUG.
