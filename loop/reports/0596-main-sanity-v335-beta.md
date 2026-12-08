# main sanity at v335 (smoke, x1_save, x4_plowapp, x2_btn): holds

Tester 1. Every lane-A and base-game landing already has a report under two hours old (0593-0595) or a rerun (0584 for 5.4), so no part was repeated. Instead a broad regression run on origin/main (df7be0a, v335).

| scenario | exit | FAIL lines | page errors |
|---|---|---|---|
| smoke | 0 | 0 | none |
| x1_save | 0 | 0 | none |
| x4_plowapp | 0 | 0 | none |
| x2_btn | 0 | 0 | none |

No findings. No new scenario. Not tested: anything hand-played; the 16.3a3 edge-origin work is covered only by its own x16 scenarios (0593).
