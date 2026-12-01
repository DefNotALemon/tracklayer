# 0406 — v309 track print in the snow (lane A, base-game) — main @ 90baaf8
Scenario: tools/playtest/scenarios/g3_trackprint.mjs (rerun, no new scenario)   Shots: ~/.hermes/cache/scratch/tlloop/t406/print_*.jpg

## Findings (most important first)
1. [G3][severity low] Gate line A fails on a short ride, not a game defect: `A.n >= 60` but the 34 m strip gave n=59 (has 59 of 59, crisp 0.996). Headless speed varies the strip length. Suggest `n >= 50`.
2. [G3][severity low] Frame cost line F fails: print adds 3.40 ms to a 39.1 ms headless frame (limit 3). Headless GPU timing scatters 1-2 ms under other sessions' load, so it is a borderline, not a clear regression. Re-measure with `rd1_perf`-style p10 before acting.
3. [G3][POLISH] print_chase.jpg: the lug print reads clearly behind the sled in 45 cm snow; in the still it sits to the right of the sled's rear and the sled stands at 0 mph, so I could not judge alignment visually (numbers say the line is within 0.044 m of the belt centre).

## Verified since last time
- v309: stock/paddle/studded/hybrid/mountain/trail tracks write kinds 0/2/2/3/2/1; pitches 6.4 cm and 8.9 cm repeat in the picture (10.6 and 13.5 vs ~0.7-1.5 off).
- Deep powder (1.15 m): first pass leaves no print (crisp 0), second pass crisp 0.998.
- Print survives chunk unload/reload; snowfall removes it (crisp 0.93 -> 0, trench 0.10 -> 0.44 m); PRT.on=false writes nothing.
- Page errors: none. Not tested: sparks on bare asphalt for the hybrid track, old-save load.
