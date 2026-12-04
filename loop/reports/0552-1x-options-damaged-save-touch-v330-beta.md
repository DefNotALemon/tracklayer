# 0552 — 1.x Options page under touch with damaged x / x.opt saves — main @ 9919f21 (v330)
Scenarios: new `x1_options_damaged_touch_beta.mjs` (8 planted saves), `x1_options_touch_target_probe_beta.mjs`. No game code landed since 2 Dec; newest reports (0551 etc.) were under 2 h old, so this covers a part with no recent report: milestone 1 options and save migration.

## Findings
1. [OK] 8 damaged saves load with page errors none: `x.opt` as array, null, string, `{wounds:"no"}`, `{wounds:0}`, unknown ids, `x` as a string, `x` as an array. Each shows the Poachers row, defaults it ON (non-boolean values ignored), and a touch tap flips it off; saved `x.opt` is then `{wounds:false}` (booleans only). With `{wounds:false}` planted the row reads off and a tap turns it on.
2. [OK] Unknown option ids with boolean values (`zzz:false`) are kept across a save: harmless, kept for builds that have the system.
3. [test-setup, POLISH] First run failed 8/8 and flipped the wrong rows (traffic, digcars, convoy). Cause measured by the probe: `scrollIntoView` smooth-scrolls, and the row moved from y=318 to y=360 between 400 ms and 1500 ms, so a tap at 400 ms hit a neighbouring row. Not a game bug (a player taps a resting page); scenarios must wait ~1.5 s or re-measure before tapping. Existing `x1_options_touch.mjs` is safe only because it waits 400 ms on a page that had already settled.
4. [harness flake] `ERR_CONNECTION_RESET` on tlx scripts appeared in two reloads; the harness reloaded and the runs passed.

## Next for tester 1
2.3 haul on a slope with the pad, or 4.1 blade swap with a damaged `x.plow` state.
