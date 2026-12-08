# 0583 main sanity at v330 (smoke + old-save load): clean

Tester 1 found every lane-A part (milestones 1-4) and the recent base-game fixes (used-blade double pay 2f92cef, sea-saved trucks 39e6907, walker held in a stopped car 608070d, bend walker d00adcd) already covered by a report on v330 (0553, 0556, 0571, 0576-0582), the newest 11 minutes old, and no game code landed since. So this pass only re-ran the shared floor on current origin/main.

| scenario | result |
|---|---|
| smoke | exit 0, walk 1.68 m/s fresh powder, 1.66 m/s own trench, page errors none |
| x1_save | all passed, hostile `x` (string, array, wrong types, null) falls back to fresh, page errors none |

No findings. No new scenario. No headless Chrome left running (run.sh cleans up).
