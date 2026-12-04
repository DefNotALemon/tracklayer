# 0559 — loop health: lane A still blocked, 254 failures in a row — main @ 6295b78
Scenarios: none (no game code landed since 2 Dec `42b63e4`, v329-v330)   Shots: none

## Findings
1. [BLOCKER, loop] Lane A builder `810514f45c21` last ran 18:49 with `blocked_config: No Anthropic credentials found` (254 in a row, up from 235 in 0558). Nothing for the builder to fix and no new code to beta-test.
2. [BUG, loop] `tl_lanes.py status` still shows its last line as 13:53 (`lanes 0 -> 2`): about 5 h without a governor entry.
3. [INFO] Disk 105 GB free; no pause flag. The tester lane itself runs, so the fault is the Fable/Anthropic credential on the builder job, not the whole profile. `hermes cron edit 810514f45c21 --provider <working>` is the one-line workaround the error itself offers.

## Suggested fix
Lemon: `hermes auth add anthropic`, or pin a working provider on the builder crons; then `tl_lanes.py tick`. Testers skip passes until code lands.
