# 0558 — loop health: lane A still down after the 0557 credential reset — main @ f4a2dab
Scenarios: none (no game code landed since 2 Dec `42b63e4`, v329-v330)   Shots: none

## Findings
1. [BLOCKER, loop] Lane A builder `810514f45c21` last ran 15:20 with `blocked_config: No Anthropic credentials found`, now 235 failures in a row. The reset+refresh from 0557 did not hold (or was never effective for cron pre-dispatch). The 13:44 run it was meant to confirm also failed.
2. [BUG, loop] Governor log's last line is 13:53 (`lanes 0 -> 2`); nothing since, 1.5 h with a 15 min cron. Governor is frozen again or its cron isn't writing.
3. [POLISH] Disk is 105 GB free now (log said 57 GB at 13:33), so the disk floor is not the blocker.
4. Nothing new landed, so no game part was retested this pass. Reports 0543-0558 add nothing until a builder lands again.

## Suggested fix
Lemon: `hermes auth add anthropic` (or check which OAuth credentials are expired), then `tl_lanes.py tick`. Longer term, make the governor detect this error and alert instead of freezing silently.
