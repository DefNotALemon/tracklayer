# ART.md: the art bible and the ranked defect list (art & world lane, lane B)

Lemon, 11 Dec 2026: "i want major directive agents to pick a lane with tracklayer and dial it in, artistically. i just
want it to look good, and for the world to make sense". Spec and pass order: `loop/REALISM.md` "Art & world lane".
This file is the lane's state: every pass takes the top open item of the ranked list, fixes it completely, re-shoots
the same tour views, and ticks it here with the hash.

## The tour (how every later pass shoots the same views)

`tools/playtest/scenarios/w0_tour.mjs` (a stills tool, no asserts). Weather pinned, date 120 days after a new game
(1 March: a real day and night), pixel ratio 1.5, governor off, HUD hidden except in `PART=play`.

    OUT=<dir> PART=towns1|towns2|roads|nature|play [CONDS=day,dusk,night,storm] [ONLY=<regex>] \
      tools/playtest/run.sh tools/playtest/scenarios/w0_tour.mjs <dir>

- `towns1`: quay, garage, Dyfjord, Mehamn, Gamvik, Skjånes, Lebesby. `towns2`: Ifjord, wind farm, both herder cabins,
  three homes (Strandbu, Fjellstua, Neset), the lighthouse, the three fuel stations. `roads`: every route at 1/4, 1/2,
  3/4. `nature`: fell top, forest, lake ice, shore, open fell, quay edge. `play`: the player's own screen (chase and
  first person, HUD on) at the quay, a town street and the road out, three interiors, and the untouched first screen.
- Views per place: `eye` (1.7 m), `air` (35 m), `door` (1.7 m, 14 m from the nearest lit door, day only). A full run
  is 5 parts, 3-5 minutes each, ~320 stills. `views_<part>.json` lists each still's camera, target (world x/z), draw
  calls and triangles.
- A before/after for one item: `ONLY=<place> CONDS=day,night` on `git archive origin/main` (`TL_SRC`) and on the
  worktree, into `~/.hermes/cache/scratch/tlloop/art/<item>/before|after`, then `sheet.py`, `imgstats.py`, vision.
- W0 baseline (11 Dec 2026, script v342): `~/.hermes/cache/scratch/tlloop/art/w0/` (stills), `art/sheets/s1..s16.jpg`
  (contact sheets), `art/w0_imgstats.txt`. Scratch is pruned when idle: re-shoot rather than trust it is there.
- Known tool limits: the sled is parked ~9 m behind the `eye` camera with its headlight on, so a white pool on the
  snow in an `eye_night` still can be the tour's own sled (check with the sled moved before calling it a defect).
  The W0 baseline's `towns2` and `roads` sets were shot before the visor-frost fix (a cold rider smears the edges of
  the frame): the smear round stills 28-31 and 53-58 is the tool, not the game. Fixed in the scenario since.

## Part A. The art bible

What the game is going for: **a real Finnmark winter, photographed.** Low sun, long blue shadows, a small amount of
strong colour (painted wood, a red jacket, a lamp) against a lot of white and blue. Calm, cold, wide. Not a toy
landscape, not a postcard with the saturation turned up.

### Reference stills (what "good" already is; W0 baseline names)
- `04_mehamn_eye_night`: lit windows, aurora, blue snow, stars. The night look to keep.
- `07_lebesby_eye_dusk`, `21_ifjord_eye_dusk`: pink-to-violet sky, warm rim on snow, mountains with rock showing.
- `47_rd_dyfjord_1_eye_day`, `48_rd_dyfjord_2_eye_day`: the road model on a shelf between fell and fjord. The roads
  are the best-looking thing on the map: worn wheel paths, gravel shoulder, plow bank, red poles.
- `82_play_street_chase_day`: house cladding, trim, snow on roofs, the rider's jacket and pack. The figure and the
  houses up close hold up.

### Palette (sky and snow-in-light are measured from `04_mehamn_eye_*`; shade, lamp and pool values are targets, not yet measured)
| | day (sun 12°) | dusk (sun 2°) | night | storm |
|---|---|---|---|---|
| sky zenith | `#7b9bcb` | `#6878a9` | `#050914` | `#a5b1c1` |
| sky horizon | `#c0bfc1` pale, slightly warm | `#ad9b9b` to orange-pink at the sun | `#2c3342` | `#a8abb0` |
| snow in light | `#e4e7e9` (never pure white: keep under 240) | `#e7d4cd` warm pink | `#2f3e5e` | `#d2d5db` |
| snow in shade | clear blue, about `#9fb8dc` | violet-blue | `#1a2438` | none (no shadows) |
| lamps and windows | not lit | warm `#ffcf8a`, the only warm thing | warm, pools on snow no brighter than `#c8b8a0` | lit, veiled |

- Painted wood: falu red, ochre yellow, maritime blue, white, tarred brown; saturated but dusty (sat under 60 %),
  white trim. Roofs dark under snow. Never a pure primary.
- Asphalt mid grey `#a6acb4` under frost, darker in the wheel paths; gravel shoulder warm grey-brown `#b6b1ab`.
- Rock: dark cool grey with lichen warmth, showing where it is steep or wind-scoured. Never white.
- Sea: dark blue-grey, darker than the sky at the horizon; no visible repeat.
- Light temperature: sun warm (about 4500 K low, 5500 K at noon), sky fill cold blue; night moon cold; lamps 2700 K.
  One warm source in a cold frame is the picture; two competing warm sources is a mistake.

### Material rules
- Snow is the main surface of the game: it must have three scales at once (terrain form, wind drift 2-10 m, surface
  grain under 0.5 m) and none of them may repeat visibly or run in parallel stripes to the horizon.
- Every man-made thing sits IN the snow: a drift against the windward wall, a scoured hollow in the lee, a plowed or
  trodden way to its door, a bank where the plow left it. Nothing is placed on top of an untouched dune.
- No primitive reads as a primitive at 2.5 m (REALISM.md bar, point 1): no flat-shaded wedge, slab, cone or
  icosahedron standing for a snowbank, a rock or a tree.
- Nothing glows that is not a lamp, a window or a screen; a lit window shows a room or a curtain, not a white card.
- Lemon's standing asks stay: no kerbs, no fences, roads as RD1 built them, rocks visible above snow, UI size rules.

### Scale table (metres; check a new or changed asset against these)
| thing | size |
|---|---|
| adult | 1.75 tall (the player figure is drawn at 85 %: do not "fix") |
| door | 2.0 x 0.9; window sill 0.9 up |
| house | 6-12 wide, eaves 2.5-3.5, ridge 5-7 |
| sled | 3.2 x 1.2 (drawn at 90 %) |
| car / pickup | 4.5 x 1.8 x 1.5 / 5.4 x 2.0 x 1.9 |
| road | 6.4 plowed, poles 2.3 tall, in pairs, 25-50 m apart |
| lamp post | 6-8 |
| fell birch | 2-5, crooked, many-stemmed; spruce/pine 6-14, only low and sheltered |
| boulder | 0.5-3, dark, half buried |
| plow bank | 0.5-1.5 high, rounded, dirty at the road side |

### Placement rules (the world makes sense)
1. A village is on the water: houses within ~150 m of the shore, a quay or boat sheds at the shoreline, the road
   coming in along the shore or down the valley. Finnmark villages are fishing places.
2. Every building faces a road, a street or a plowed track, 6-15 m back from it, door toward it. A lone home has a
   track from the nearest road to its yard.
3. Public buildings (hospital, church, school, shop, garage) stand on a plowed yard on a street, with a sign.
4. A helipad is a flat cleared pad with a windsock next to the building it serves.
5. Trees: none above the tree line (read the height the terrain code uses before quoting one) or on exposed capes; birch scrub in sheltered valleys,
   conifers only in the south (Lebesby, Ifjord).
6. Roads join honestly (RD1b junction patches), end at a yard or a turning place, and a closed road is still a
   visible road: a barrier, poles, a drifted-in bed.
7. Lights, smoke, tracks and parked things only where people live and work.

### Cost baseline (W0, pixel ratio 1.5, High; per frame, from `views_*.json`)
Kjøllefjord 1 000-1 550 draw calls and 3.1-4.3 M triangles; villages 250-1 200 calls, 2.8-3.5 M; Lebesby/Ifjord
(forest) 180-620 calls but 5-8.6 M triangles; open fell ~250-470 calls, 2.8-3.2 M. An item may not raise the calls
or triangles of its own views by more than 5 % without a cheaper path; measure the frame time with `rd1_perf`'s
method (p10 delta) for any material, mesh or post change.

## Part B. The ranked defect list

Ranked by how bad it reads to a player in the first ten minutes. `[ ]` open, `[x]` fixed (hash). Each: what is wrong,
the still(s), where, and how "fixed" is measured. World-sense and look interleave.

1. [x] **Flat-shaded snow wedges and slabs on the streets.** (script v344, 34629c1) Two pale trapezoid slabs lay on the
   town street either side of the sled in the first minute of play (`82_play_street_*`). They were the fine snow patch
   standing THROUGH the road kit's surface: the kit drapes on `surf()`, the plow only cleared a capsule of the street's
   nominal half width, and a turning place, a junction's corners (here a corner with no fillet: one straight chamfer
   across the unplowed block between two arms) and a flared mouth are wider than that. Now the kit asks for its own
   clearing (`plowFit` in tlx-roadkit.js: quiet plow legs, not listed in YARDS, following the stretch's road snow).
   Measured by `scenarios/w1_roadfit.mjs` over every road chunk on the map: asphalt on unplowed ground 116.5 -> 2.4 m²,
   snow through the hard surface 346 -> 219 m² (Kaigata's west end 40.9 -> 0.3 m²). Stills
   `~/.hermes/cache/scratch/tlloop/art/i1/` (`who.jpg` before, `who_after.jpg`, `cmp.jpg` pairs).
   The "dark grey prism beside the road out" (`82_play_road_*`, fv888 at 30 %) was not this: it is a boulder, a 2 m
   flat-shaded icosahedron in shadow at (-975, -923). It belongs to item 8 and is named there.
2. [x] **The hospital, the church and the helipad stand in untouched dunes.** (script v346, d245d1d) The helsesenter
   stood 16 m off Fjellveien behind the street's plow bank with no way in, and the helipad was paint lying over drifts
   in the gap between it and the church, 4 m from the church wall. Now `hospGrounds()` (tracklayer.js, called from
   `townRoads`) lays a drive in the road kit (`town:Helsesenteret`, 37 m: it leaves Fjellveien at Depotgata's end,
   bends along the front and ends in a turning place before the ambulance bay), a blue H sign on the street, the pad
   as a swept asphalt disc draped on cleared ground beside the far end (11 m clear of the church, 8 m of the
   building; it rides on the far terrain when the fine snow patch is elsewhere), a windsock, a lamp and a cleared
   way round the gable. All the plowing is quiet (YARDS still 3966). The church was already 3 m off its street on
   a plowed way: it got its name over the door and a wider opening in the bank. Test `scenarios/w2_civic.mjs`
   (19 asserts + stills). Stills `~/.hermes/cache/scratch/tlloop/art/i2/` (`before/`, `after/`, `tour_before|after/`).
   Not done here: the church is still a white box with a cone (item 8/R4 class), and the helsesenter's windows at
   night are item 9.
3. [ ] **Villages are a handful of houses dropped on open snow, away from the water.** One village a pass.
   - [x] **Mehamn** (script v349, cbab6df). It stood on the open plain 430 m from any water, a shop and seven houses in a
     44 m ring at random angles. Now the site is pinned at the head of its bay (616, -3468; the ferry landing 110 m
     down the quay street), and `KIT.plan` (tracklayer.js) lays it out: three streets from the square (the road in,
     the shore street, the quay street), seven houses on lots along them with the door to the street 13-15 m back,
     a road-kit drive to every door (`villageDrives`, the kit's new `drive` kind), three boat sheds gable to the sea
     beside the pier, two cod racks, five lamps on the shoulder. tlx-roads.js builds the routes onto the plan: fv888
     comes in by the inland street's gate, crosses the square and ends at the landing; the Gamvik road leaves by the
     shore street's gate (a clean T on the square). The station moved with it (148 m from the square, on the road
     in), and the curtainsider's lay-by stands 90 m outside the gate, clear of the station. Test
     `scenarios/w3_village.mjs` (23 asserts + 20 stills; `VILLAGE=<id>` for the next one). Stills
     `~/.hermes/cache/scratch/tlloop/art/i3/` (`before/`, `tour_after/`, `after/`, `after_day_sheet.jpg`).
   - [x] **Gamvik** (script v353, 99fc1a6). It was a shop and five houses in a ring at random angles round a road that
     passed between them. Now it lies along its shore the way the real one does: the road from Mehamn IS the shore
     street (in by the west half, 114 m, a rounded bend at the square, out by the east half, 102 m, toward the
     lighthouse), a 60 m quay street leaves the square for the water as a street of its own (a T, ending in a
     turning place 30 m from the edge), seven houses stand on lots either side with the door to the street and a
     drive each, three boat sheds and two cod racks stand along the bluff, five lamps on the shoulder. The site
     point and the shop did not move. New in the plan kit: `west` (the shore street's other half: a village the
     road runs THROUGH), `sq` (the square stood off the site so no street crosses the shop), `shoreTo`/`westTo` (a
     half of the shore street heads for where the road already lay: the road outside the village stays within
     11 m of its old line, and only over 55 m at the causeway bend and the last 30 m before the gate),
     `inland: 0`. Test `VILLAGE=gamvik w3_village` (18 asserts + 10 stills a condition). Stills
     `~/.hermes/cache/scratch/tlloop/art/i3g/` (`before/`, `tour_after/`, `after2/`, `after2_sheet.jpg`).
     Left: the shore here is a 6 m bluff, so the sheds stand on its lip 10-12 m from the water with no way down
     (item 20 with 6b); the quay street ends at a turning place with nothing at the water; a house's attached
     garage has no drive of its own; snow stands 7 cm through the square's junction patch (`w1_roadfit`: 13.6 m²).
   - [x] **Dyfjord** (script v354, f23c9d7). It was a shop and four houses in a ring, the road stopping dead 50 m
     short of them. Now the road from Kjøllefjord IS the hamlet's main street: in along the shore past the first
     houses (96 m), across the square in front of the shop, on for 78 m to a turning place among the last houses;
     an 84 m quay street leaves the square for the water as a street of its own (a T). Eight houses on lots either
     side of the main street and the quay street, door to the street, a drive each; three boat sheds and two cod
     racks along the edge above the sea; five lamps. Site point and shop unmoved. New in tlx-roads.js: a road
     that ENDS in a village whose shore street has two halves runs in by one and on along the other
     (`vplan.mainBy`), and the quay street is then the village's own, as at Gamvik. Outside the village the road
     moved by at most 4.3 m, over its last 70 m (z -1893 to the gate); every other road is point for point
     the same. Test `VILLAGE=dyfjord w3_village` (19 asserts). Stills `~/.hermes/cache/scratch/tlloop/art/i3d/`
     (`before/`, `tour_after/`, `after2/`, `cmp_sheet.jpg`, `a2d|a2e|a2n_sheet.jpg`).
     With it, in tlx-roadkit.js (`plowFit`): a junction's patch is asked for clearing along every 0.8 m of the
     way from its middle to its outline and at the road's full plow strength (it was three points and 80 %): a
     tongue of half-plowed snow lay in the mouth of a village drive and stood up to 14 cm through the patch
     (9.3 m² at Dyfjord's first drive). `w1_roadfit` whole map 244 -> 239.7 m² with Dyfjord's nine new kit roads and their
     junctions in it (263.4 before the fix).
     Left: the shore is an 8 m bluff, so the sheds stand on its lip and the quay street ends 30 m from the edge
     with nothing at the water (item 20 with 6b); the bluff's face shows flat dark blobs (6c); the view from
     the road in costs 426 -> 795 draw calls (see PROGRESS).
   - [ ] Lebesby (-3050, 1450), Skjånes (3450, 650), Ifjord (-2388, 3477). Stills
     `06_skjanes_air_day`, `07_lebesby_air_day`, `21_ifjord_air_day`. Fixed per village = from the air a street
     with drives joins every house to the road, the houses stand within 150 m of the shore with a quay or sheds at
     the water, drifts sit against walls instead of over doors. REALISM.md RD plan (RD6) has each village's notes.
   How to do the next one (learnt on Mehamn): give the site row `plan: { inland, shore, toward }` (and `pin: true`
   with a hand-picked seed when the flat spot the search finds is not at the water; plot the ground first with a
   dump, as `art/i3/probe_meh.mjs` + `plot_meh.py` did). The shop stands 11 m WEST of the site point and faces east
   whatever the plan says: pick the square so the shop is not on a street (or teach `buildSites` to turn it). A
   drive needs 11.5 m from the street's centre line to hold its mouth (the kit lengthens a shorter one into the
   house), and its corner radius must stay above 3.6 m (the bank's reach) or the bank folds over itself. A site that
   moves re-aims every road that passes it: pin the neighbour's way out with `aim` in ROADS.routes when a far
   junction flips (the wind farm's did), and dump the routes before and after (`x3_roaddump_probe`). A village
   the road runs through (learnt on Gamvik): aim the two halves of the shore street (`westTo`, `shoreTo`) at points
   of the OLD road about 100 m either side, or the route search re-lays a kilometre of road for a 60 m change of
   gate (it moved up to 107 m before the halves were aimed); then check `sq` against the shop's box (x -14.5..-7.5,
   z -4..4 from the site) for every street's line with 7.5 m to spare. The Nordkinn's
   fingerprint (ground hash, site sum, yards) is written in 33 scenario files: `sed` all of them. Tests that held
   Mehamn's old geometry and were updated with a reason in place: `x14_ferrypax` (lane sample), `x14_ship` (her
   heading out), `xH_houses` (the village picker's radius).
4. [ ] **Kjøllefjord is a grid of same-size houses in rows.** From above it reads as a camp, not a town on a bay.
   Still `01_depot_air_day`, `02_garage_air_day`. Fixed = the plan follows the shoreline and the slope (REALISM.md
   RD3, the Kjøllefjord street plan), house sizes and set-backs vary, the quay front has sheds and racks. Big:
   split by street. Do after 3's first village so the village kit is reused.
5. [x] **The sea shows a regular grid to the horizon.** (script v360, 50a1a7c; beta 0626 #4, 0629 #6, 0631 #2 BUG)
   Every view with water had a checker (`64_shore_air_day`, `01_depot_air_day`, `66_quayedge_air_day`, every
   `w6d_top_*`/`along_*`). Cause: the water's colour was multiplied by one product of two sines (18 m by 22 m squares,
   the same to the horizon) and a 3.7 m stripe. Now `buildSea` (tracklayer.js) draws waves: nine trains from a 41 m
   swell to 0.4 m ripples (`SEA_W`; five on the Low preset), lengths no multiple of each other, each with its own
   heading and deep-water speed, its phase turned by two slow waves across it and by shared noise so crests bend,
   split and come in groups. They tilt the surface normal (the light does the shading; the sun's and the moon's
   road is glitter, not a white rounded bar); a train fades as it nears two pixels and goes into roughness, so far
   water is calm; wind patches (slicks beside ruffled water) at 75 and 190 m; a storm steepens it (`seaU.uRuf`).
   Test `scenarios/w5_sea.mjs` (9 asserts + 25 stills; `PERF=1`): a block of open water seen from 150 m and 60 m,
   each row and column compared with itself moved along: strongest likeness 0.71 / 0.52 by day on main -> 0.19 /
   0.18 (0.45 allowed). Cost: no draw call or texture; with water filling a 1920x1080 frame a plain render takes
   about 0.6-0.8 ms more GPU (p10 1.8 -> 2.4-2.6 ms on the M1 Max), nothing measurable from the quay. Stills
   `~/.hermes/cache/scratch/tlloop/art/i5/` (`before/`, `a3/`, `before_sheet.jpg`, `a3_sheet.jpg`,
   `tour_before|after/`).
   Left, seen in these stills and not the water's look: straight dark lines on the water by the quay
   at night (`w5_near_night`: thin shadows of something over it, on main too); the quay's top is one flat untextured
   slab (`w5_seat_day`); the water does not lighten or show the bottom in the shallows, and nothing breaks at the
   shore (with 6b); the core of the sun's and the moon's road still clips to white through the bloom. (The thin
   dark line across the far end of the fjord, where the sea's plane ended short of the horizon, went with item 22.)
6. [ ] **The shore is a flat slab with straight edges.** At the waterline the snow ends in a featureless flat sheet
   with ruler-straight and stair-stepped edges and a flat mauve-grey band beside it; no tideline rocks, ice foot or
   beach. Stills `64_shore_air_day` (W0: -3796,-628; since: -3364,668), `44_rd_gamvik_1_air_day`,
   `45_rd_gamvik_2_air_day`. Fixed = the shore has a dark rock/ice-foot band of varying width, the snow edge is
   irregular, nothing straight longer than 10 m at any water edge in the tour.
   - [x] **6a. The bare shore band is a shore, and the same one near and far** (script v350, 8c8cbee; done first because
     beta 0622 #3 called it a BUG on Mehamn: "large dark grey/purple blotches on the snow" either side of the bay
     head). They were the tideline: ground under about 1.5 m over the sea holds no snow (`d *= sstep(0.5, 3.5, h)`
     in the snow's depth), and the far terrain drew all of it in one rock grey, a hundred metres wide on a flat bay
     head. The fine patch drew the same ground as pale packed snow (it only showed rock on steep ground), so the
     flat changed from dark grey to near white 50 m ahead of the rider (80 of 255). Both now call `shoreCol`
     (in `snowFieldGLSL`): crusted snow over an ice foot, ragged patches of dark shingle with pebbles swept bare in
     it, dark wet rock and weed under the high-water mark; the crust's edge is raised close to; the far terrain's
     painted drifts stop at the shore. Test `scenarios/w6_shore.mjs` (7 asserts + 12 stills; `PLACE="x,z"`):
     luma spread of a 48 px block from 30 m up 0.2-1.1 -> 16-40, far against patch 80 -> 3 of 255 by day and
     81 -> 4 by night, no brighter than open snow at night. Stills `~/.hermes/cache/scratch/tlloop/art/i6/`
     (`before/`, `after5/`, `after5_sheet.jpg`, `tour_before|after/`).
   - [ ] **6b. The water's edge itself.** Still there after 6a: the fine patch ends at the sea in a vertical wall
     with a stair-stepped plan (`art/i6/after5/w6_air35_patch_day.jpg`: a quay-like lip, yellow-brown on its
     face), the far terrain's waterline is the 8 m grid's (straight runs of 8-30 m), and the snow's edge against
     the bare band is a ruler line where the 4 m depth grid is read bilinearly (same still, the diagonal across
     the middle). Fixed = the patch slopes under the sea instead of ending in a wall, the snow's edge is broken by
     noise of a few metres (the depth read, so the ride agrees), and tideline boulders are dark (item 8).
     Also (beta 0623 #5): from 35 m up the shingle reads as busy salt-and-pepper speckle; its pebble scale should
     ease to the mean sooner as the pixel's footprint grows.
     Since 6d the far terrain's waterline is the coast's own; what is left of 6b is the fine patch (the 4 m
     grid's stepped wall round the rider) and the snow's ruler edge.
   - [x] **6d. BUG (beta 0629 #2): the shore is a sawtooth from the air.** (script v358, 70e0f0e) After 6c made the
     bluff's face rock, its lip and foot showed as a regular zigzag with teeth of about 20 m, "a folded paper edge"
     (`tlloop/w6c/w6c_air_sea_day.jpg`, `art/i6d/before/`). Cause: a far-terrain vertex is land or sea node by
     node, so the shore was the 8 m grid's staircase (a land vertex of the shore's row lay anywhere from 0 to 11 m
     inside the real coast line), and the grid's alternating diagonals made the steps into teeth. The real line is
     smooth: the sea begins where the land field crosses zero. Now `coastSnap` (tracklayer.js, called from
     `farFill`) draws the shore's two rows of vertices on that line: the land row 2.5 m inside it (the lip, at its
     own height), the sea row 1.5 m outside (the foot), a vertex that touches the other side only across a corner
     1.6 m behind its row, all wandering by up to 1.5 m with a slow noise. Only the drawn x/z move (9 m at most);
     the ground, the sea's nodes, the ride and the fine patch are untouched. Left alone: vertices where the nodes
     do not agree with the land field (quays, the causeway: 26 on the map), lake ice, the window's outer two rows.
     Map-wide, every shore: 10 696 vertices moved. Test `scenarios/w6d_coast.mjs` (7 asserts + 10 stills;
     `VILLAGE=`): land row 0.2-10.9 m inside the line -> 1.6-4.8, sea row -10.9..-0.2 -> -3.9..-0.6, the lip's
     spread at Dyfjord 3.38 -> 0.90 m (Gamvik 3.22 -> 0.91, Mehamn 0.80), no folded triangle of 2 097 152. Stills
     `~/.hermes/cache/scratch/tlloop/art/i6d/` (`before/`, `a3/`, `before_gam/`, `a3_gam/`, `a3_meh/`,
     `cmp_gam.jpg`, `cmp_a.jpg`, `cmp_b.jpg`: tour pairs).
     Left: `farMeshY` (the road kit's ride height past the patch) still reads the bare grid, so inside the shore's
     one row of cells it can differ from the drawn face (no road stands there today; the quays are not moved);
     the far lip now stands up to 4 m seaward of the fine patch's stepped one, so the lip shifts a little as the
     patch arrives (it shifted by up to 8 m before); beta 0629 #3 (pale vertical streaks in the patch's face, its
     face 30 of 255 lighter than the far one) and #4 (every face a straight wall with level beds, no talus or
     gullies) are open, with 6b.
   - [x] **6e. BUG (beta 0631 #3): the bluff's face from a metre off is cartoon paint.** (script v361, 8656f4c)
     In the fine patch (`tlloop/w6d/w6d_seat_day.jpg`) the ground above the lip showed big soft dark blobs and the
     face showed white snow in smooth dripping lobes over blurred grey. Cause as guessed: the patch's rock masks
     (`cliffK` on the ground's slope, the older `rock` on depth and the snow's slope) are cut from the 4 m grid and
     eased over a tenth of the normal's y, so each edge was a haze up to half a metre wide, and `cliffCol` had no
     detail under about 10 cm (its ledge snow none under a metre). Now, close to (all of it eases out as a pixel's
     footprint passes 0.7 m, so far views and the far terrain are what they were): `cliffRag` (stone-sized noise,
     0.8 m / 25 cm / 8 cm) breaks every one of those edges and they are drawn narrow (`cliffKn`); `cliffCol` has
     seams between beds of uneven thickness, joints that step from bed to bed, a shade per block, grain to a
     centimetre, and a ragged edge with islands on the ledge snow. Test `scenarios/w6e_face.mjs` (8 asserts +
     stills; `PERF=1`; `VILLAGE=`): from 3 m square on, the widest tenth of the stone-to-snow crossings 0.38 /
     0.03 / 0.36 m on main -> 0.23 / 0.03 / 0.23; from the lip looking down 0.48 / 0.13 / 0.35 -> 0.22 / 0.03 /
     0.23; grain (mean luma step) 2.0 / 1.1 / 2.1 -> 5.4 / 3.5 / 5.4; `w6c_bluff`'s far-against-near holds.
     Stills `~/.hermes/cache/scratch/tlloop/art/i6e/` (`b2/` main, `a4/` after, `before_sheet.jpg`, `after_sheet.jpg`, `tour_before|after/`).
     Left (with 6b, where the patch's shore is rebuilt): the face is still one smooth surface, lit flat (no relief
     in the normal from the beds, no talus, beta 0629 #4); the snow on it has no thickness or shade of its own; the
     nearest metre of the seat view is blurred by the picture's own depth of field, which reads as soft paint again.
  - [x] **6f. BUG (beta 0634 #3): from arm's length the stone's edge is soft tongues again.** (script v362, a9071b2)
    In 0634's seat still (`tlloop/w6e/w6e_seat_day.jpg`, the bank at the shoulder) the snow ended in big
    soft-edged grey tongues right beside 6e's ragged edge on the face. Not flat ground missing the mask: 6e drew
    every stone edge a fixed few centimetres wide with nothing finer than 8 cm in it, which is a line from 3 m and
    a band 15-30 pixels wide from under a metre, and the grain blurred the same way. Now the edges' width follows
    the pixel's footprint under 15 mm a pixel (`cliffSh`: about two pixels wide however near, unchanged past about
    14 m), `cliffRag` gains two finer octaves (2.7 cm and 9 mm) and `cliffCol` grain of a few millimetres and a
    centimetre-ragged edge on its ledge snow, all through `fdNw` (the value noise on a lattice that wraps every
    1024 cells: the plain hash loses its precision at those scales 4 km from the origin). Test
    `scenarios/w6f_arm.mjs` (6 asserts + stills; `PERF=1`; `VILLAGE=`; a crossing's width is measured against the
    stone's own tone beside it, not a fixed luma): from 0.8 m the median crossing 8 / - / 4 px on main -> 4 / - /
    4, the widest tenth 14 / - / 8 -> 6 / - / 8; grain 3.4 / 0.7 / 3.1 -> 5.3 / 2.6 / 4.8; the seat still's bank
    median 14-16 px -> 4, widest tenth 24 -> 14-18; from 3 m the same stone and snow shares. GPU p10, alone,
    main -> after: arm 3.64 -> 4.18 ms, lip 3.48 -> 3.68, 3 m face 4.49 -> 4.67, seat 3.36 -> 3.60 (a face
    filling the frame pays 0.2-0.5 ms; nothing where no stone is near). Stills
    `~/.hermes/cache/scratch/tlloop/art/i6f/` (`before/` main, `a2/` after, `before_sheet.jpg`, `after_sheet.jpg`).
    Left: 0634 #2 (from 1-3 m the ledge snow is stretched high-contrast patches, "a camouflage print"; the snow
    needs thickness and a shaded rim, with 6b), #4 (regular vertical bands every few metres along the bluff from
    mid range, "a pleated curtain": most likely `cliffCol`'s joints at one spacing, or the 4 m grid's facets lit
    in turn; name it by drawing `cliffCol`'s terms one at a time before fixing), #5 (a dark vertical smear where
    the face turns a corner: `cliffRag`/`cliffCol` project the face on one sheared plane, so a face lying along
    the shear (about 45 degrees, facing north-west) streaks; blend two projections by the normal there), and the
    depth of field on the nearest metre.
7. [ ] **Lone homes and cabins have no way to them.** Strandbu, Fjellstua, Neset (and the five other homes), both
   herder cabins: a house on a dune with no track. Stills `25_strandbu_air_day`, `26_fjellstua_air_day`,
   `27_neset_air_day`, `23_sandfjord_air_day`, `24_risfjord_air_day`. Fixed = a sled or foot track (packed snow, not
   a road) from the nearest road or street to each yard; cabins keep a ski/sled trail only.
8. [ ] **Rocks are white icosahedra, trees are stacked cones and lollipops.** A boulder is a faceted white d20
   (`65_openfell_eyee_day`, `64_shore_air_day`; the 2 m one beside fv888 at (-975, -923) is the "dark prism" of
   `82_play_road_chase_*`, in the first ride out of town: rocks first when this item is split); spruce are three flat tiers with white collars, some far too big
   beside others (`65_openfell_eyen_day`, `62_forest_eyes_day`); birch end in white discs (`62_forest_eyee_day`).
   REALISM.md R6. Fixed = dark rock with a snow cap and facets broken by noise; conifers with drooping boughs and
   snow load, 6-14 m; fell birch crooked and many-stemmed, 2-5 m; triangles of the forest views not above the W0
   baseline (they are already the heaviest views on the map: 5-8.6 M).
9. [ ] **Night: the headlight and some walls burn to pure white.** The headlight pool is a clipped white blob with
   sparkles (`82_play_street_chase_night`, `82_play_road_fp_night`), and a whole wall panel glows as a white card on
   the quay building (`81_play_quay_chase_night`, `81_play_quay_fp_night`). Fixed = no area over 0.5 % of the frame
   at 250+ in those stills; the lit panel reads as a door or window with a room behind it.
10. [ ] **The closed Ifjordfjellet road cannot be seen.** At 1/4, 1/2, 3/4 of the route there is no bed, pole or
    barrier, only dunes (`56/57/58_rd_ifjordfjellet_*`). Fixed = a drifted-in road bed with poles standing out of it
    and a barrier with a sign at each end.
11. [ ] **From above, the snow is one pattern of big parallel dunes everywhere.** The same 20-40 m ripple with hard
    blue shadows covers town, fell, forest and shore alike (`04_mehamn_air_day`, `23_sandfjord_air_day`,
    `65_openfell_air_day`); it reads as sand. At eye level a level hollow in a drift's painted shadow reads as a
    pale blue pond with a hard edge (beta 0622 #4, `w3_eye_in_day`, the road into Mehamn). Fixed = drift size and direction vary with
    exposure (strong on open fell, soft in forest and in the lee of houses, none on plowed ground), no straight
    stripe longer than ~60 m; eye-level stills not flatter (imgstats local contrast not below W0).
    - [x] **6c. BUG (beta 0626 #3, 0627 #3): flat dark blobs on the face of a shore bluff.** (script v356, 6dc34af) Named
      first: the far terrain took "rock" from the snow depth at its 8 m vertices, and on a bluff the one bare vertex
      is the lip while the next one down is under the sea (counted as snowed), so the face was white with a soft flat
      grey blob hanging from each lip vertex (`art/i6c/before_dyf/`). Now ground steeper than about 40 degrees is a
      face by its own slope, drawn by one function both shaders call (`cliffK` / `cliffCol` in `snowFieldGLSL`):
      bedded dark stone, a little lichen, snow in broken lines along the ledges, wet rock at the water under an ice
      foot. The far terrain reads the triangle's own normal; the fine patch reads the ground's slope, which
      `fillCell` now writes into the snow texture's fourth channel as a negative number (`groundNy`: from the same
      four nodes as the height, no extra read), so a trench wall or a plow heap in deep snow is never a face. This
      is map-wide, not only the shore: crags over Kjøllefjord, the walls of the fell top and the hill over the lake
      that were white or one flat grey are rock now (`art/i6c/cmp1.jpg`, `cmp3.jpg`). Test `scenarios/w6c_bluff.mjs`
      (8 asserts + stills; `VILLAGE=`): luma spread of a 200 px block on the face 3 -> 36-46, far against patch
      within 45 of 255, the top 20 m in still snow, no brighter than the snow at night. Stills
      `~/.hermes/cache/scratch/tlloop/art/i6c/` (`before_dyf/`, `a7_dyf/`, `a5_gam/`, `tour_before|after|after2/`,
      `sel_sheet.jpg`).
      Left: the patch's face stands steeper than the far terrain's and takes more light, so its rock reads about
      30 of 255 lighter as the patch arrives; the fell top's snow still ends in hard white triangles against the
      rock (item 13); a boulder on a face is still white (item 8); the foot of a bluff is still the stepped white
      shelf of 6b. Seen with the test camera low and close offshore while the sled stood inland: a pale wall where
      the far terrain is sunk under the patch (on origin/main too). Check it from a boat when 6b is taken.
    - Old text of 6c, kept for the record:
      Where the land drops to the sea in a bluff (Gamvik, Dyfjord: 6-8 m) the face carries soft-edged, flat,
      near-black grey patches tens of metres across (`tlloop/w3g/w3_air_sea_day.jpg` bottom left and right;
      `art/i3d/after2/w3_air_sea_day.jpg`, four of them along the face). Not a shadow and not the 6a shingle
      (that one is ragged and pebbled): most likely the far terrain's steep-ground rock drawn from its 8 m grid.
      Name it by hiding scene nodes (the rule in the loop skill), then make the face read as rock with snow on
      its ledges. Fixed = no flat patch darker than 90 luma and wider than 10 m on a shore face in
      `w3_air_sea_day` of the three planned villages; the same face near and far.
12. [ ] **Lake ice looks like the snow beside it.** `63_lakeice_*` (-1636, 908): local contrast 0.75, nothing says
    lake. Fixed = wind-swept ice showing dark through thin snow in streaks, a shore line, drift tails.
13. [ ] **The fell top is big flat facets.** `61_felltop_*` (-1396, 2252; 475 m): 4 m polygons with hard edges and
    polygon-edged rock patches. Fixed = steep ground shaded smooth with rock breaking through by slope and noise.
14. [ ] **Chimney smoke is a chain of dark grey balls** in a storm (`04_mehamn_eye_storm`, `07_lebesby_eye_storm`).
    Fixed = pale, soft, bent by the wind, lost in the snowfall.
15. [ ] **The day sky is an empty gradient** and the low sun a large clipped disc (`06_skjanes_eye_day`,
    `28_relay_eye_day`). Stars show in the day sky (`04_mehamn_door_day`, beta 0616 #3). Fixed = thin high cloud and a sun whose disc is small with a soft glow; storms unchanged.
16. [ ] **Interiors are flat-colour boxes** (`90/91/92_interior_*`): REALISM.md R4's interior part; far from the
    first ten minutes for most players, so last.

17. [ ] **The Gamvik road's causeway has white wedges standing through its edge.** Where the road crosses the water
    on a narrow bank (1484, -2832) the 4 m ground grid's facets stand up to 0.56 m through the ribbon's left edge
    (`art/i1/probe/spot_1484_-2832.jpg`; `w1_roadfit` lists it first: 24 m²). Not snow and not the plow: the bank
    is narrower than the road. Fixed = the bank is graded to the road's full width + shoulder (tlx-roads.js `bed()`),
    `w1_roadfit`'s whole-map poke under 120 m² and its ratchet lowered to match.
18. [ ] **The junction on the quay's edge and the seam across Kaigata.** The four-arm junction 40 m north of the depot
    (-1302, -428) lies half on the quay's edge (14 m² of its patch under the ground's surface, 2.4 m² of asphalt off
    plowed ground). And at Kaigata's west end a ruler-straight tone step crosses the street where the junction patch
    meets the stub's turning place (`art/i1/after_tour/82_play_street_chase_day.jpg`, under the sled), and the stub
    itself is 8 m of street going nowhere past Skolegata. Fixed = the junction stands clear of the quay edge; no
    straight tone step across a street in the play_street stills; the stub either goes somewhere or is gone (decide
    with item 4's street plan).
19. [ ] **Plowed yards fill with snow when you ride away.** Past the fine snow patch (about 50 m from the rider) the
    far terrain is drawn, and it knows no plowing: every yard, forecourt and door lane shows as full untouched snow
    from a distance and sinks into its plowed shape as the patch arrives (seen while placing item 2's pad: half of it
    lay under a ruler-edged slab until the sled stood nearer). The road kit and the helipad ride up onto the far
    snow instead; the yards themselves do not. Fixed = a town's plowed ground reads as plowed from 300 m (the far
    mesh's nodes lowered by `yardAt`, or a baked plow mask in its shader), no step at the patch edge in
    `01_depot_air_day` with the sled parked 150 m off.

20. [ ] **Boat sheds are pastel boxes, and nothing lies at the water's edge.** Mehamn's three naust (item 3) are the
    plain house kit without windows: in the sun they read salmon and cream, not tarred or falu red, with no boat
    door, slip, boat or net beside them (`art/i3/after/w3_eye_water_day.jpg`). Fixed = a shed kit of its own (wide
    double door to the sea, a slip of logs down to the tideline, a boat hauled up beside one, a stack of fish boxes),
    colours inside the bible's palette at noon.
21. [ ] **The plow bank beside a village street is a wide grey gravel ridge at eye height.** From the shoulder the
    bank reads as a metre-wide band of grey grit with snow lumps on it (`art/i3/after/w3_eye_quay_day.jpg`,
    foreground), not as a bank of thrown snow that is dirty only at the road side. Same road-surface look beta 0617
    #3 and 0619 #4 named at Kaigata and the helsesenter. Fixed = at 1.7 m the bank is white with a dirty foot.

22. [x] **Night from the air: bright streaks on the horizon and a light pillar over the town.** (script v363, cd495d5; beta 0633 #4, BUG)
    `w5_air190_night` (190 m over Kjøllefjord's fjord): two thin bright horizontal streaks lay on the horizon line
    with a gap between them, and a pale vertical beam rose from the town to the top of the frame. Named by hiding
    scene nodes through the post chain's own picture (the plain render never had the streaks):
    - **The streaks were the sea's far rim, and far fell with it.** The post chain lays fog on from the depth buffer
      and reads anything past about 5.5 km as sky, so the sea plane's last kilometre (and, corner to corner across
      the map, the far fell) was drawn with no haze on it: bright under the moon, a dark band by day (item 5's
      "thin dark line across the far end of the fjord", and from 900 m up a dark triangle of sea hanging in the
      haze). Now the water past 5 km is drawn as the haze itself (`buildSea`, as the dome and the far line's sheet
      are), and the chain's composite (tlx-post.js v2) hazes whatever lit thing it finds where the depth reads as
      sky: all of it past the depth's reach, and at an outline's edge pixels by the haze of the surface beside
      them (the thin bright hairline along a far skyline at night). Test `scenarios/w22_horizon.mjs` (11 asserts +
      27 stills; a line = 160 px of a row standing over or under both rows 6 px off it, in the band under the
      horizon): strongest bright line by night 30-45 of 255 on main -> 5.6, by day 28 -> 3.9; strongest dark line
      by day 42-49 -> 5.6, at dusk 29 -> 1.6; the night sky keeps its stars. Stills
      `~/.hermes/cache/scratch/tlloop/art/i22/` (`before/`, `after/`, `cmp1_sheet.jpg`, `cmp3_sheet.jpg`,
      `cmp4_sheet.jpg`).
    - **The pillar is the depot's guide beacon, and stays.** A 1 km column of light over the place a rider is sent
      to (`beaconMat`, tuned by reports 0010 and 0012; shown for the depot whenever you are away from it): the
      game's own way-finding, as the HUD is, not a lamp drawn wrong. `w0_tour` now hides the guide pillars with the
      rest of the HUD (`PART=play` keeps them), so an art still no longer shows one. If Lemon wants it gone or
      smaller at night that is a design ask, not this lane's defect.
    Left: a lit window or lamp far out in the haze still gives a small bloom ring on the sky round where it stands
    (the bloom is taken before the haze; with item 9); the seat views in `w22` (`seat`, `air35`, `air190b`) are
    stills only, the fjord's own shores are true lines in their band.

Beta 0635 (item 6f, arm's length): verified, no BUG. #2 (from the seat the bank's stone reads as ink-wash blotches
with white holes: grain but no blocks or beds), #3 (a smooth pale band along the bluff's lip, lit like plastic) and
#4 (at arm's length a uniform grey fur with no seams; the shore slope smooth grey) are polish on the stone's
structure close to: with 6b, beside 0634 #2/#4/#5. Item 22 (the one BUG open) is fixed. Next pass: 6b.

Beta 0634 (item 6e, the rock face): verified. #3 BUG (soft dark tongues beside the new edge in the seat still) was
6f, fixed. #2, #4, #5 are written under 6f's "Left" and go with 6b. Item 22 (night streaks and pillar, older than
item 5) was taken after 6f and is fixed.

Beta 0633 (item 5, the sea): verified, the checker is gone day, dusk and night. #4 BUG (streaks on the night
horizon, a light pillar) was there before item 5 (same still on main before it): item 22, not taken before 6e, which
0631 had named first. #3 (straight down from 150 m the sub-metre ripples are a uniform fine zigzag, the swell weak
beside them) and #5 (the far sea a plain dark band): polish on item 5, take with 6b when the shallows are done.

Test debt seen from this lane (not art): `rd1_roads` section J (pole reflector contrast at night) fails about every
other run on origin/main itself (near pole 1.28 against a floor of 1.5, with the same build passing at 1.85): the
band's surroundings in the beam read 0.52 or 0.76 between runs. Find what differs before trusting J as a gate line.
`x3_roadbed` "houses/boulders near the roads stand where they did" fails on origin/main itself (1.87 m at (-1108, -624),
a thin post standing on the road's own bed, and the lay-by trailers' circles at 0.07-0.11 m): it counts things other
systems stand ON the bed after it is graded. Skip those before trusting it as a gate line.

Carried from `loop/OPEN.md` build order 1-2 (they count as look defects and jump to the top if confirmed open): the
visible line 9-12 m out where the snow changes, and mountains keeping one snow colour at every distance. W0 did not
see either in the tour's stills at pixel ratio 1.5 (far hills read white with haze in `01_depot_air_day`), but the
tour has no view made to catch them: the next pass shoots `g3_snowlod` and `g3_vista` and ranks them here.

Beta 0619 (item 2): #5's "floating slab" in `w2_church_eye_*` is the eave of the house across the street (the still's
camera stands under it): move that camera when `w2_civic` is next touched. Its #3 (the pad's way to the door reads as
plain snow) and #4 (the forecourt's surface) belong to item 21's road-surface look; the pale ruler-edged patches beside
the church street in `w2_church_air_day` belong to item 18.

Beta 0631 (item 6d, the coast): verified, the sawtooth is gone. #2 BUG (the sea's checker) was item 5 and was taken
first: three reports running called it a BUG and it stood in every view with water, the quay's first screen
included; fixed. #3 BUG (from a metre off the bluff's face the fine patch draws big soft dark blobs and white snow
in dripping lobes, "cartoon paint"; `tlloop/w6d/w6d_seat_day.jpg`) is the patch's own face: FIRST for the next pass,
as 6b's first part (the slope the patch's `cliffK` reads comes from the 4 m grid, so the mask's edge is a soft
band metres wide; break it with noise at the pixel's scale and narrow the ledge snow's lobes). #4 (night snow
reads cyan-green in `air_sea_night`) goes with item 9 (night grading). #5 (the moon's glitter a hard white oval)
is answered by item 5's waves: the road is broken glitter now, its core still clips.

Beta 0629 (item 6c, the bluff): verified, the white face with grey blobs is gone. #2 BUG (the lip and foot are a
regular sawtooth from above) is 6d, fixed. #3 (pale vertical streaks in the fine patch's face in a regular rhythm; the
patch's face 157 against the far one's 123) and #4 (every face a near-vertical straight wall with beds at constant
spacing: wants talus, ledges that step back, gullies) go with 6b, where the patch's own shore is rebuilt. #5 (the
moon's glitter on the sea is a hard-edged white blob) goes with item 5 (the sea). #6: the sea's checker is item 5,
seen again in every `w6d_top_*` and `w6d_along_*` still: it is now the worst thing in any view with water.

Beta 0627 (item 3, Dyfjord): layout verified. #3 BUG (dark flat teeth down the snow edge above the water) is 6c, fixed.
#4 (the sea's checker) is item 5, seen a second time from `w3_air_top`. #5 (a round pressed disc with a hard rim
round the lamp on the square reads as a crater) is the plowed-yard disc class the loop skill warns of: take it with
item 19 or 21, whichever comes first. #6 (sheds with nothing round them, a thin line of houses) is item 20.

Beta 0626 (item 3, Gamvik): layout verified. #3 BUG (dark blotches persist) is not 6a's band: it is on the bluff's
face, written up as 6c and first for the next pass (it arrived while Dyfjord was half built; Dyfjord was finished
rather than left staged). The "dark grey patches on the quay street" in the same finding are item 21's road-surface
look. #4 BUG: the sea's checker from `w3_air_top` is item 5 (the camera stands 150 m up there: move 5 up the list if
it shows from the seat); the pale rectangular patch beside the street is item 19 (a plowed yard the far terrain does
not know) or 18's class: look when 19 is taken. #5 (sheds with nothing round them; the causeway reads as a road
into the sea) is items 20 and 17. #6 (a thin line of houses) answered at Dyfjord with eight houses on three streets;
Gamvik can take a second row when the kit is next touched.

Beta 0623 (item 6a, the shore): verified, no BUG. #4 (the stepped cliff with a bright lip at the water, no wet band)
is 6b. #5 (from 35 m up the shingle is a busy salt-and-pepper speckle, luma std 34-43) is added to 6b: ease the pebble
scale out sooner with the pixel footprint.

Beta 0622 (item 3, Mehamn): #3 (dark blotches from the air) was the bare shore band, fixed as 6a. #4 (the pale blue
"pond" in front of the square in `w3_eye_in_*`) is not water and not a yard: it is the snow patch at (627, -3391),
0.45 m of snow on level ground (probed by hiding scene nodes: the patch draws it), most likely the hard blue shadow of
a painted drift: item 11's
dune shading seen at eye level, so item 11's "at eye level it is fine" is wrong and its fix must be judged from the
seat too. #5 (seven houses read sparse, drives short) stays with item 3: the next villages should use more of their
lots, and Mehamn can take two or three more houses on the shore street when the kit is next touched. #6 is item 20.

### Not yet looked at (W0 took one pass; finish before trusting the ranking)
- Sheets `s8` (towns2 in storm) and `s14` (nature at dusk, night, storm) were built but not looked at.
- `towns2` and `roads` need a re-shoot without the visor frost; `nature` after the lake/shore picks changed.
- The Low preset, the 640x360 itch size, the December polar-night start as the player really gets it (only
  `play_00_newgame_asis` was shot), Mehamn's ferry landing, vehicles and people up close: no views yet.
- Frame time was not measured (only calls and triangles): another lane's browsers were running.
- Beta 0616 (the tour re-run on v343) agrees with items 3 and 11 and asks for a frame-time line in `views_*.json`
  (median ms over 30 frames per still): add it to `w0_tour.mjs` in the pass that first changes something drawn.
