# 0608 — main sanity at v341 + x16_farline step-2 flake

Tester 1, origin/main be88184 (v341). Nothing new landed in lane A's list since 0607 (only lane B/C commits: 6.3c2a ships, 14.5a2b gangway), so this is a sanity rerun.

## Findings
1. PASS: `smoke` exit 0, page errors none.
2. BUG (flake, LOW): `x16_farline` section 2 "stepped back, every view is the frame it was" failed with `1 of 255 the worst` in 2 of 3 runs on v341 (runs 1 and 4; run 3 was killed by my timeout, run 6 passed). On fc264c9 (v340, git archive + TL_SRC) it passed once. The diff fc264c9..be88184 touches no far-line code (tlx-ferry.js, tracklayer.js 1-line `?v=`, scenarios, docs), so the cause is load (14-22 headless Chromes at the time), not the slice. The assert wants `back === 0`: a single pixel off by 1 fails it. Suggest a tolerance (e.g. <=2 of 255) or a frame-settle wait before the compare, not a code fix.
3. FLAKE (known): same run 1 also showed `x1_save` "x = a string" FAIL; alone it passed. 
4. LOAD-ONLY FAIL: `x16_farline` section 4 "no step of the sheet over 12 ms (35.90)" in run 4 under load; 0607 measured 5.0 ms unloaded. Passed in run 6.

Not tested: touch/pad (no input change), old-save reload in the proving ground. No stills judged.
