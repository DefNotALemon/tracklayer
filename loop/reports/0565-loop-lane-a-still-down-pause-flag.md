# 0565 — nothing new on main since 0564; lane A still down; orphan pause flag cleared — main @ 20e1dd9
Scenarios: none run (no game code landed since 0564)   Shots: none

## Findings
1. [INFO] No non-playtest commits on origin/main in the last 5 h; 0564 covers the newest lane-A code (plow v45). Nothing to beta.
2. [BLOCKER, loop] Lane A builder has landed nothing since 2 Dec (reports 0559-0564: "No Anthropic credentials found"). Governor log's last line is 12-04 13:53, so it has not ticked since.
3. [BUG, loop] `~/.hermes/usage-budget.pause` ("night_shift", written 12-05 23:07) was still present at 08:43 while `night_shift.py status` says day since 08:00. Moved it to `tlloop/.trash/` and ran `tl_lanes.py tick`; status still shows "A, T1" on from the stale 12-04 line.

## Suggested fix
Re-auth Anthropic (`hermes auth reset anthropic` + `hermes auth refresh anthropic <label>`) so the governor and builder run again.
