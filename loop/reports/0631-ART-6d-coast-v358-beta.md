# 0631 — ART 6d: the shore runs as the coast runs (v358, art & world lane) — main @ c6479c6
Scenario: `tools/playtest/scenarios/w6d_coast.mjs` (exit 0, 7/7 asserts ok, "page errors: none"; one script-load ERR_CONNECTION_RESET, harness reloaded)   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0631.jpg (stills in tlloop/w6d/)

## Findings
1. [ART][verified] The sawtooth is gone. `air_sea_day/night`, `along_a/b`, `top_*`: the lip and the waterline now read as one long continuous edge, no 20 m teeth. Asserts: lip spread at Dyfjord 0.9 m (bare grid 3.4), 0 folded triangles of 2.1M, max vertex move 9 m. Clearly better than 0629 #2.
2. [ART][BUG] Sea surface is still a visible checker/plaid grid in every wide view (`along_*`, `top_*`, `air_sea_*`): regular dark/light squares out to the horizon, strongest in the top-down views. Same as 0626 #4; not touched by 6d. Reads as a tablecloth, not water. Suggest breaking the sea's shading with position-noise and fading it with distance.
3. [ART][BUG] `seat_day/night` (close to the rock face): big flat, smooth-edged black/dark-grey blobs with dripping lobes on a white face, looks like cartoon paint, not bedded stone with ledges. Far/mid stills (`air`, `along`) show the face as nicely layered rock, so the near patch's rock mask is too blobby and too high contrast. (0629 #3 streaks seem gone, replaced by this.)
4. [ART][POLISH] `air_sea_night`: the snow field reads strongly cyan-green, much more saturated than the night snow elsewhere; the rock foot is near black. Tone it toward blue-grey.
5. [ART][POLISH] `along_a_night`: moon glitter is a hard white oval with a flat bottom edge; the same as 0629 #5.
6. Nothing nearby made less sensible by 6d: the quay/pier in `seat_*` still stands at the waterline, the village sits back from the edge.

## fps
Not measured (scenario has no frame timer; headless ~0.6x).

## Verified since last time
- ART 6d (70e0f0e): shore edge now follows the coast; top remaining defects are the sea's grid (#2) and the blobby near rock (#3).
