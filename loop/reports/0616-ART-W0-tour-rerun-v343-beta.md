# 0616 — ART W0: the full-map tour reruns on v343 (art & world lane) — main @ d2f9478
Scenario: tools/playtest/scenarios/w0_tour.mjs (PART=towns1 CONDS=day,night ONLY='quay|dyfjord|mehamn')   Shots: ~/.hermes/cache/scratch/tlloop/art/t1/sheet.jpg

No art change has landed since W0 (d6eea5d, "nothing changes in the game"), so there is no before/after to judge. This pass checks that the tool every later art item depends on still works, and sanity-looks at two towns.

## Findings
1. [ART][POLISH] The tour runs on v343: exit 0, 10 stills, "page errors: none", about 3 minutes for 2 towns. One `ERR_CONNECTION_RESET` on `tlx-haptics.js`, and the harness reloaded the page by itself (the known flake, not a bug). Note: only 10 stills came out of `ONLY='quay|dyfjord|mehamn'`: the quay has none in `towns1` (its stills are in `play`), so match on town names.
2. [ART][POLISH] Cost baseline, 1.5 pixel ratio: 313-1065 draw calls, 2.79-3.14 M triangles a view (Mehamn air_day highest: 1065 calls, 3.14 M). That is the budget ceiling art items must stay under. fps was not measured (the tour has no timer).
3. [ART][BUG-ish, matches ART.md] `04_mehamn_door_day`: the yellow house stands sunk to its window sill in smooth drift. No foundation, no step, no cleared path or yard to the door, no sign of anyone's tracks, and the stars show in a day sky. The house reads as a toy dropped in snow, not a lived-in place. Dyfjord's door still is better (blue house with a car and a ridge behind) but also has a bare, untrodden apron. Both are what the ranked list's grounding items cover; fix and re-shoot these same two stills.
4. [ART][POLISH] Night stills (`eye_night`, both towns) are the strongest: lit windows, blue snow, stars, aurora. The air views at night are very dark blue with road lines barely readable; towns are tiny at 35 m. Don't lose the night look while brightening grounding.
5. [ART][POLISH] Air views show long ribbed wind-ridges across the whole snow field, uniform in both towns (a regular repeating texture from 35 m). It reads as a pattern, not terrain.

## Verified since last time
- W0 tour tool: works. No art item to verify yet (lane B has landed only the tour and ART.md).

## Ideas
- Add a `fps` line (median frame ms over 30 frames) to each `views_*.json` so art items can quote fps as the spec asks.
