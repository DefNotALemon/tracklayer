# 0637 — ART 22: the horizon (v364, art & world lane) — main @ ad0b164e
Scenario: `tools/playtest/scenarios/w22_horizon.mjs` (exit 1: 2 FAIL, "page errors: none")   Stills: ~/.hermes/cache/scratch/tlloop/w22/ (27 jpgs)

## Findings
1. [ART][verified] The two night streaks of 0633 #4 on the horizon are gone: `air190_night` shows a plain dark horizon, no double streak (line 0.8 of 255; old 30-46). Day: no dark line across the fjord's far end in any view (max 5.6, under 8). Stars kept (129 over the horizon, sky median 14).
2. [ART][BUG] The assert the lane wrote fails at dusk (20 of 255, `across2_dusk` at 1600,572) and at night (8, `across2_night` at 320,522; limit 8). In `across2_night` I see a thin pale hairline tracing the whole far-coast ridge silhouette plus a small bright rectangle on it (~x 770,y 363 of the 1280 still), exactly the "thin bright outline on a far ridge at night" the commit says is fixed. `across2_dusk` shows the same outline and rectangle against the sunset glow. So the far-ridge outline is not fully removed; only the sea-plane streaks are. Suggest the far skirt/terrain edge pixels (the silhouette-edge pixels the post chain leaves unfogged) need the same haze or alpha treatment (see `skirtBuild`), and name the rectangle (likely a far prop or beacon base) with the hide-one-node method.
3. [ART][POLISH] `air190_night`: the pale 1 km pillar over the village is the depot guide beacon, as intended. The far sea at night is now a flat dark blue with no wave detail; fine.
4. Nearby made less sensible: nothing seen.

## fps
Not measured (scenario has no frame timer).

## Verified since last time
- ART 22 (cd495d5): horizon streaks (night) and dark fjord line (day) fixed. Not verified: far-ridge outline at dusk/night (finding 2); scenario currently FAILs on main.
