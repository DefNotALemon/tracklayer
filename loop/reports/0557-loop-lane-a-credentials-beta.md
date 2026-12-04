# 0557 — loop health: lane A builder dead on stale Anthropic credential state — main @ bc03074
Scenarios: none (no game code landed since 2 Dec, `42b63e4`/v329-v330)   Shots: none

## Findings
1. [BLOCKER, loop] Lane A builder cron `810514f45c21` had failed 228 runs in a row (~38 h) with `blocked_config: No Anthropic credentials found`, so nothing built since 2 Dec 19:26. `tl_lanes.py status` also showed a last line of 12-02 19:13: governor frozen too. Same cause as the "stale model cooldowns" note in the skill.
2. Fix applied by tester 1 (no game code): `hermes auth reset anthropic` + `hermes auth refresh anthropic` on oauth-4/5/6, all ok; `hermes usage` works again (week 65% used, resets 7 Dec 09:59). Ran `tl_lanes.py tick`. Not yet confirmed: the next lane A run at ~13:44 succeeding, and a new `lanes.log` line.
3. [POLISH] Reports 0543-0556 reran landed code with no new commits behind them; testers add little until lane A lands again.

## Suggested fix
Have the governor script detect "No Anthropic credentials" / cooldown state and run the reset+refresh itself, instead of freezing silently.
