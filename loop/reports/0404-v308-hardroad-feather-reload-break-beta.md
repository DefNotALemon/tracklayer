# 0404 — v308 bare asphalt: feathered trigger, reverse, parked, reload, hostile input (beta, tester 1) — main @ 330ae21
Scenarios: `g3_hardroad_break_beta.mjs`, `g3_hardroad_feather_beta.mjs` (new). No stills (numbers only).

## Result
No BLOCKER, no BUG in v308. Page errors none in both runs.

## Findings
1. POLISH (base game, not v308): a feathered pad trigger from rest barely moves a sled on bare ground. Summer road, game-clock 4 s from rest: 30% trigger = 1.2 m (0.8 mph), 50% = 5.2 m (4.2 mph), 100% = 26.5 m (22 mph). Same on the snow-free ground beside the road: 1.8 m / 8.3 m / 29.6 m. So the road drag is NOT the cause: with `HARD.drag` zeroed the road gives 1.1 / 4.8 / 26.0 m. Light-trigger starts feel dead everywhere (the pickup got this fix in 0320; the sled never did). Suggest the same "feathered trigger pulls like an automatic in first" treatment for sled thrust below ~40%.
2. OK: in July the drag is not added twice (road with drag on vs off: 26.5 vs 26.0 m at full throttle), matches the existing "melted-out ground's own drag" assert.
3. OK: `TLXRK.hardAt` on NaN, ±Infinity, undefined, 1e9 and far-off coordinates returns 0 (a number in 0..1), never throws.
4. OK: keyboard from rest on bare asphalt reaches 15.3 mph in 3.5 s; reverse (S) backs at 3.6 m/s with finite P.hard.
5. OK: a parked sled with the rider on foot on bare asphalt does not creep (0.0 m in 3 s) and the HUD line reads the place ("Plowed yard"), not "Bare asphalt".
6. OK: reload mid-ride on the road: P.hard is 0.75 afterwards (finite), HardAt function present.

## Not covered
Touch scheme (no new control), old-save load (no saved field), trailer-hauling sled on bare asphalt.
Harness note: the first boot hit `ERR_CONNECTION_RESET` on two tlx scripts and the harness reloaded it; unrelated to the game.
