# 0580 — v309 track print rerun on v330 (base game, G3) — main @ c7664a1
Scenario: tools/playtest/scenarios/g3_trackprint.mjs (rerun, no new scenario, NOSTILLS=1)   Nothing new landed since 0579; picked the base-game part with the oldest report (0406, v309).

## Findings (most important first)
1. [G3][POLISH, test only] Line A "neighbouring cells carry the same line to the edge they share" fails every run, same as 0406 #1: it asserts `seams >= 40` but the strip ride gives 38 edges (run 1) and 33 (run 2, `ONLY='^A'`); worst seam is 0 m in both, so the game is right and the test's count is tied to headless speed. Suggest `seams >= 25` or ride until 45 cells. The 0406 frame-cost failure (F) did not recur: print adds 1.50 ms to a 39.5 ms frame (limit 3).
2. [G3][POLISH] `A.zDrift` is 0.32 m over the 36 m ride on keyboard (0.03 on the paddle/deep strips); the line itself holds (qMax 0.045 m from the belt's centre), so it is the rider wandering, not the print. Not asserted anywhere; mentioning because it sits beside the check that passes.

## Verified (v330)
- A: 38/38 ridden points have a print, crisp 0.997 (least 0.995), heading east 1, slip along the track 0.0003 m against a 6.4 cm lug pitch.
- B: brightness repeats at 6.4 cm (9.85 with print, 0.15 without; 0.79 at 5 cm) and at 8.9 cm for a paddle track (12.31 vs 0.33).
- C: 1.15 m powder first pass leaves no print (crisp 0, no bars, trench floor 0.354 of depth vs 0.208 with the system off); second pass crisp 0.997 along 28 m, bars in the picture (8.56 vs 0.08).
- D: hybrid kind 3, mountain kind 2, trail kind 1. E: print survives the patch leaving and returning and the texture equals the chunk; snowfall takes it (crisp 0.94 -> 0, trench 0.10 -> 0.44 m). F: PRT.on=false writes 0 of 49 cells.
- Page errors: none. Not tested: touch/pad rides, old-save load, bare asphalt with the hybrid belt.
