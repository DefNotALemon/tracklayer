# 0617 — ART 1: the plow clears what the road kit paves (v344, art & world lane) — main @ 2bdcbbb
Scenario: tools/playtest/scenarios/w1_roadfit.mjs (exit 0, "page errors: none", 19 s)   Still: ~/.hermes/cache/scratch/tlloop/reports/0617.jpg (w1_kaigata_west_chase)

## Findings
1. [ART][verified] Numbers hold on a fresh run: snow through the road 218.8 m² (<=250; v342 346), asphalt on unplowed ground 2.4 m² (v342 117), Kaigata west end poke 0.3 m² / bare 0, and the clearing follows road snow (k 0.9 -> 0.36 -> 0.9 on fv888:0, 107 such legs). All asserts ok.
2. [ART][verified] From the rider's view at Kaigata west end (street, chase cam, day): no pale ruler-edged slabs on the road either side of the sled. Street reads as one grey plowed surface with houses, a shop sign and a road edge line. Better than the W0 `82_play_street` complaint.
3. [ART][POLISH] The street itself is now the weakest thing in that frame: a wide mottled grey-white plane with stippled/dithered noise patches (left of the sled, 3-8 m ahead) and hard-edged dark shadow rectangles in the foreground that read as flat decals, not tyre-worn snow. No visible lane, edge or shoulder from the sled's seat except one white curved line at bottom-left. Not caused by this change; ties to the road look items in ART.md.
4. [ART][POLISH] Leftover poke is real but small and mostly outside towns: Gamvik causeway (1484,-2832) 24 m², Skjanes (-484,-842) 34 m², quay-edge junction (-1305,-426) 14 m² with the 2.4 m² of bare asphalt. All three are the ones the commit and ART.md already name as their own items; nothing new nearby looks worse.
5. [ART][POLISH] The rider figure in that frame sits with thighs splayed wide and flat (legs out as in a squat) when viewed from behind at 3 mph. Not this item; noted for the figure items.

## fps
Not measured: w1_roadfit has no frame timer (headless, 0.6x). No draw-call change visible; the lane's clearing cost is listed as buildMs 637 once at fill. Still no `fps` line in the tour json (see 0616 idea).

## Verified since last time
- ART item 1 (v344, 34629c1): works as claimed in the test and in the one rider-view still. Only one view checked; junction corners and turning places at free ends (skjanes, fv888) were not shot from the rider's seat.
