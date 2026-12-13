# Four Seasons & Enterprise: the expansion plan

Lemon's brief of 10 Nov 2026, condensed, with the plan for building it. This file is the working copy: the brief's
intent lives in the "What it is" and "Rules" sections, the build order in "Milestones", and the state of the work
in "Status". `loop/LOOP.md` goal G4 and its Owner note point here. Owner notes in LOOP.md win over this file.

What comes after this expansion is already decided: The Northern Front, `loop/NORTHERN-FRONT.md` (goal G5).

## Status

| # | Milestone | State |
|---|---|---|
| 1 | Plan and scaffolding | **landed** (v167): this file, `tlx.js`, save key `x`, Options page, itch fix, `x1_save.mjs`; beta fix 0592 #3 (tlx-wounds v3): "Poachers on the fell" switched off closes an open wound at once and makes health whole (it bled on: hp 97.9 -> 89.0 in 8 s), also on a save loaded with a wound open; off, no shot lands and the bandage control does nothing |
| 2 | Vehicle core | 2.1, 2.1b landed (v169); 2.2, 2.3 landed (v171); 2.4 landed (v174); 2.5 landed (v176); 2.6a landed (v177); 2.6b landed (v178); 2.6c landed (v180); 2.7 landed (v185): milestone 2 done; beta fix 0142 #1 a boulder winch anchor no longer freezes the screen (v198); beta fix 0285 #1 the sled trailer behind a truck is solid: it stops the truck against rocks, trees and walls, swings off a glancing touch, a hard hit costs it condition (tlx-vehicles v33); beta fix 0320 #1 a feathered pad trigger pulls away in powder like an automatic in first (30% crawls through 35 cm, it sat dead still from 25 cm) and a truck held still keeps its reason in the driving hint (tlx-vehicles v34); beta fix 0364 #1 the passenger door (tlx-vehicles v37): a truck stopped with a fuel pump, a wall, a rock or the water beside the driver's door no longer keeps you in the cab: you slide over the seats and get out by the passenger door, and get back in the same way (keyboard, pads, touch; pickup, lorry and plow truck); only with both doors blocked does it say so; beta fix 0364 #2/#3 (v292): the pump fills the machine, not the rider: out of the truck or off the sled at a pump it goes on filling and billing to "Tank full" (it stopped at the door and said "Pulled off the pump"), and one fill is one tank (walking to another machine of yours at the same pump closes the first count with "Filling stopped": no toast names more litres than a tank holds); beta fix 0221 #1 (tlx-vehicles v40, v295): a used pickup or sled trailer handed over at a seller's is set down 11 m+ from any door (at the Risfjord herder cabin it stood 5 m from the door and the line beside it was the door's, not "get in the pickup"), and beside a truck a second thing to do there (a fire to light, a car to dig) ends with "get in the pickup", not "get on"; fix from two tests failing on main (tlx-vehicles v41): a bogged truck brought onto any plowed street or yard is free of the bog (5 of 7 plowed spots kept it), and a light pull on a pad trigger backs the pickup through 20 cm of loose snow (30%: 0.0 m -> 10 m in 5 s; where a light pull cannot do it the truck says "not enough pedal", not "too much snow behind"); beta fix 0420 #2 (v314, tlx-cars v7): inside the tackle shop's or the fish buyer's 6 m ring the thing in hand's reach takes the use control (the trailer's strap, the coupler, the ramp, a winch hook, a bogged sled's dig, a buried car's dig spot) and the hint names it: beside the deck the hint said "strap the sled down" and the press opened the shop, so a trailer parked by the shop could not be strapped; a step away the shop takes it again, and a rig line with nothing to press gives way to the shop's (`x2_shopuse.mjs`; `x2_deckeverysled` 11 FAIL -> 0); 0420 #1 `x2_cab` no longer counts the semi trailers' pins; beta fix 0459 #3/#4 (tlx-vehicles v49, `soundRecords`): a damaged save's records load with a uid each (the first holder keeps the name, the counter is past every number in use) and a truck, a boat or the sled trailer saved off the land or with no position stands on the garage forecourt / on water, a sound save loads to the digit (`x2_records_sound.mjs`); beta fix 0556 #1/#2 (tlx-vehicles v50): a truck or a free sled trailer saved in water over 30 cm deep comes back on its last sound ground or the forecourt, the map's very edge counts as off the land, a junk counter is dropped (`x2_records_water.mjs`) |
| 3 | Roads and traffic | 3.1 landed (v188); beta fix 0117/0119 standing start (v189); beta fix 0116 #1/#4 a held truck says why it won't move (v190); beta fix 0123 #1/#2 graded road bed + no tight hairpins (v191); beta fix 0121 #2/0122 #2 the pickup crawls through 30-40 cm of powder (v192); beta fix 0127 #2-#4 switchback loops (no bend under 13 m) + bends plowed wider (v194); beta fix 0131 #1/#2 the fjord rescue never lands you on a cliff face (v195); beta fix 0133 #1 no school course with your sled strapped to the trailer (v196); beta fix 0129 #1/#2 pickup traction control + "more throttle" / "steep in this snow" hints (tlx-vehicles v15); 3.2a road snow: storms fill the roads, the council plow clears them, saved, Map shows snowed in (v197); beta fix 0140 #1-#3 no 40 cm cliff, "ease off" only when the wheels spin (tlx-vehicles v16); beta fix 0141 #1 a drizzle no longer shuts the roads, the plow works through light snow (tlx-roads v6); 3.2b1 road warnings: Map legend, compass/Jobs warn of a snowed-in road on the way, pickup says the road's drifted shut (v201); 3.2b2 scraped road surface: sleds grind and spark in the wheel tracks of a freshly plowed road in a cold snap (v202); beta fix 0149 #1 a job over a snowed-in road gets a visible heads-up toast (v203); 3.3a parked cars, buried by storms, dug out by their owners (v204); 3.3b dig a buried car out by hand for pay, option digcars (v205); 3.4a a few drivers on the open roads, option traffic (v206); 3.4b1 drivers pull out round a sled or walker standing in their lane, wheels turn, a hard stop for someone stepping out close (tlx-traffic v2); 3.4b2a headlight beams + a pool of light on the road at night, a passing car's engine hum (v207, tlx-traffic v3; the "sunk cars" finding was a probe artifact); 3.4b2b a car now and then drives a village street home and parks as one of the parked cars, owners out leave empty spots (v208, tlx-traffic v4); 3.5a semis on the roads in three sizes, trailer on a tractrix coupling (tlx-semis v1, tlx-traffic v5); 3.5b1 the tractor unit you buy and drive, Freight licence, no trailer yet (tlx-vehicles v19); 3.5b2a semitrailers in road lay-bys, fifth-wheel coupling, landing legs, the trailer's weight and off-tracking (tlx-rig v1, tlx-vehicles v20); 3.5b2b1 the trailer is solid (walker, sled, pickup, the tractor's nose; road drivers stop behind its tail), the jackknife holds the lorry and says so, straight reversing asserted over 20 m (tlx-rig v2, tlx-vehicles v21, tlx-traffic v6); 3.5b2b2 a rig left standing keeps its trailer and gets a warning triangle, a sold lorry leaves the trailer on its legs, the curtainsider outside Mehamn, marker lamps lit only while coupled, low gears with a trailer on (tlx-rig v3, tlx-vehicles v22); 3.5b3a trailer runs: loaded trailers posted in Freight for tractor owners, hauled lay-by to lay-by, paid by tonnes and road km, Jobs row and the compass by itself (v241, tlx-rig v4, tlx-roads v10); 3.5b3b used tractor units on Bytteboden, standing in the lay-by nearest the seller (v242, tlx-vehicles v23): 3.5b done; 3.5c1 storm closures: a barrier at each end of the Lebesby and Mehamn roads comes down while the road is snowed in, traffic queues at it and leaves as a convoy on the hour once the plow has been, the return convoy after, board / Map legend / compass give the time, option convoy (tlx-convoy v1, tlx-traffic v7, tlx-roads v11); 3.5c2a the council's plow truck stands inside the boom, leads the convoy with its blade down and opens the snowed-in road as it goes, turns at the far gate and leads the return convoy (tlx-convoy v2, tlx-traffic v8, tlx-roads v12); 3.5c2b you in the convoy: fall in behind the line, the riding hint gives speed and gap, the convoy waits for you, leaving it between the barriers flags the Map (v244, tlx-convoy v3): 3.5 done, milestone 3 done; beta fix 0228 #1 (v248, tlx-vehicles v26): Bytteboden refuses a used truck or trailer listing that would be a 4th truck or a 2nd trailer BEFORE the cash moves (`TLXV.mkt.payWhy`), the listing's page says why, a boat no longer counts as a truck when an order is collected; beta fix 0435 #3 (tlx-convoy v4): a lowered convoy boom lifts only for one who comes up to it from the inside (a rider outside it, rolling back down the grade, had it lifted for them), `x3_boomleave.mjs`; beta fix 0501 #1 / 0549 #1 (tlx-traffic v11): a driver looks for what stands in the lane along the road itself as well as straight ahead (a walker round a bend was seen at 14 m by a car doing 10 m/s: now from as far as on a straight, and the stop is a calm one), stands further back from somebody on foot (7.6 m clear for a car, 12.2 m for a lorry; 5.1 / 5.35 before) and goes round them 30 cm wider (a car 2.55 m off, a lorry's trailer 1.75-1.8 m; 2.25 and 1.25-1.33 before); the reports' "stops with 1.3 m to spare" was the trailer's tail on the way round, not the stop, `x3_walkergap.mjs`; next: milestone 4 (plowing solo) |
| 4 | Plowing solo (lane A) | design for 4.1 written 18 Nov, split into 4.1a / 4.1b / 4.1c; 4.1a1 landed (v245, tlx-plow v1, tlx-vehicles v24): the Fjellskjær 2.3 on the Fjellvogn (garage Plow tab, $1,450, shed), use control drops/lifts it on all three schemes, cut lane + windrow on the right, the push on the blade (30 cm ~20 km/h, 60 cm ~12 km/h, a drift over the blade stops it and says so), hints, save; 4.1a2 landed (tlx-plow v2, tlx-roads v13): the road credit: a snowed-in 400 m road stretch plowed on both sides of its centre line (out on one side, back on the other, 80% of each) is open for good, a line names the road, the hint counts both sides: 4.1a done; 4.1b split in three (18 Nov); 4.1b1 landed (v246, tlx-plow v3): HOLD the use control with the blade down to slew it (throw right / throw left / square, on keyboard, pads and touch, saved), a square blade carries and stacks, reversing with it down back-drags; beta fix 0223 #1/#2 (tlx-plow v4): the blade's control rests while Settings, the garage, the god panel or the tablet is up (no drop, lift or slew; a menu over a held press cancels it); 4.1b2 split in two; 4.1b2a landed (tlx-plow v5): the cutting edge wears with the metres cut (a point every 250 m), under 30 the cut is ragged (twice the snow left, a line, the hint), the garage's Plow tab mends it at $6 a point, a shed blade keeps its edge; beta 0220 #1 closed (a test puppet artefact, not a game bug); 4.1b2b landed (v247, tlx-plow v6, tlx-vehicles v25): the blade is solid (one more hull circle, 80 cm ahead of the bumper), option `plowtrip`: blade down over 14 km/h a rock, a log or a parked car trips it (folds over it, the truck keeps 60% of its speed, the edge loses 2-8 points), a scrape by speed and snow depth, clunks, sparks on a scraped road stretch; beta 0227 #1/#2 fixed: 4.1b2 done; 4.1b3 split in two; 4.1b3a landed (tlx-plow v7, tlx-vehicles v27): used blades on Bytteboden under Vehicles (the listing's condition is the cutting edge, collected in a pickup: bolted on at the seller's door, or to the shed if that pickup has one), through a new `TLXV.addMkt` hook for foreign Vehicles items; 4.1c split in three; 4.1c1 landed (tlx-plow v8, tlx-vehicles v28): the plow truck, Nordtrekk Brøyt 4x2 ($16,800, Freight licence, one of the three trucks) with its own 3.5 m blade from the factory (never comes off, never sold apart): 60 cm at 26 km/h against the pickup's 12, a 90 cm drift at a run, one pass down the middle opens a snowed-in road stretch; 4.1c2 landed (v249, tlx-plow v9, tlx-vehicles v29): the gritter: a 3 t hopper filled at the garage ($50 a tonne), HOLD the use control with the blade up to start/stop the spinner, 0.4 kg a metre, a gritted 10 m of road grips 35% better under any truck you drive for 6-10 h or until new snow buries it (the plow truck stops from 50 km/h in 17.9 m instead of 20.7); 4.1c3 landed (v250, tlx-vehicles v30, tlx-plow v10): a used plow truck on Bytteboden by the lorry rules (Freight licence, a lay-by, one waiting at a time, one of the three trucks), its blade's cutting edge as worn as the truck, hopper empty: 4.1c done; next: 4.1b3b (door counting) as the first part of 4.2, whose design is not written yet; 4.2 design written 18 Nov, split into 4.2a / 4.2b / 4.2c; 4.2a landed (tlx-plow v11, tlx-roads v14): the Plow app and the kommune's road contracts: sign for the Dyfjord, Skjånes or Gamvik road and the council's plow stays home on it, every 400 m stretch your blade opens pays $100 at once (full inside 3 h of the weather easing, half at 8 h), a stretch left shut 8 h or slept through is a warning and three take the road back for a week, Jobs rows, Monday statements; beta fix 0246 #1/#2 (tlx-plow v12): HAND BACK no longer wipes the slate: a road's warnings and the clocks of its snowed-in stretches stay on the kommune's file (`conRec`) and come back on SIGN, handing back with a stretch shut 4 h+ is a warning itself; 4.2b split in two; 4.2b1 landed (v251, tlx-plow v13): driveways as private customers: eight Kjøllefjord households in the Plow app, a drive you take on snows in for real beside the house (the door's walk stays clear), plow four fifths of its length (forward or back-dragging) and the customer pays $30-42 at once (full inside 4 h, half at 12), left 12 h or slept through it is shovelled by hand and the second miss loses the customer for a week, one Jobs row, Map pins, a Monday statement line; 4.2b2 landed (v252, tlx-plow v14): the blade's snow at doors: what your blade lays across a front walk (58 households) or a drive's mouth is measured from the snow itself, the riding hint warns while you are beside it, driven away from it is a complaint on a 3 h clock (Jobs row, Map pin, Doors list in the Plow app), cut clear it is forgotten, left it is dug out by hand and held against you (a customer's miss, 3 days of not asking, three complaints a week and nobody new takes you on), a reload puts the heap back, option `plowdoors`: 4.2b done; beta fix 0250 #1 (tlx-plow v15): a drive part cleared keeps the lengths already cut through a save and reload; 4.2c split in two; 4.2c1 landed (v253, tlx-plow v16): lots: the sled park (274 m2, $148) and the helsesenter's forecourt (135 m2, $86) taken on in the Plow app, snowed in like a drive, plowed by the square metre (1 m squares under the blade's edge, four fifths clears it), paid by area and promptness, misses, Jobs row, Map pin, Monday line, the squares cut kept through a reload; beta fix 0257 #1/#2 (tlx-plow v17): DROP and TAKE ON again no longer wipes a lot's or a drive's misses (a miss stays on file a week, handing one back snowed in is a miss); 4.2c2 split in two; 4.2c2a landed (tlx-plow v18): a lot's heap: a lot cut with more than 1.5 m3 of the blade's snow standing in its middle (the outer 2.5 m, away from doors, is the bank) is held, not paid, until the heap is pushed to the edge (line, riding hint, card, Jobs row, Map pin; a miss if left 12 h, slept through or dropped; a reload puts the heap back), option `plowheaps`; 4.2c2b landed (v254, tlx-plow v19): a heap of the blade's snow left standing in a Kjøllefjord street (65 lengths of 7 named streets, the travelled lane 1.8 m each side) is the kommune's complaint on a 2 h clock (riding hint, line, Jobs row, Map pin, Streets in the Plow app; a reload puts the heap back), pushed onto the verge it is forgotten, left it is cleared by the kommune's truck and is a warning on the road contract held longest (no contract: no road tendered for 3 days), option `plowstreets`: 4.2 done, **milestone 4 done** (the hotel forecourt is a `LOTS` row for 7.2); 5.4 (plow drivers) design written 18 Nov, split into 5.4a1 / 5.4a2 / 5.4b / 5.4c; 5.4a1 landed (tlx-plow v20, tlx-staff v6): a road contract you hold is a job in the Staff app (no Real Estate needed), plow drivers apply with their own truck and blade ($150 + $8 a year, a driver's interview with a whiteout question), keep 40% of what the kommune pays for the stretches they open and the rest is yours at once; they wait out the weather, set out, open the due stretches at a speed set by their REAL years, work trait and happiness, sit out a storm on the road, come back in (notifications, both apps say where they are), do not go out while owed, cover a sleep for what they could reach in time, and are let go paid to the hour when the road goes; a slow driver's late stretch is still your warning; 5.4a2 landed (tlx-plow v22, tlx-staff v7, tlx-vehicles v31): half the applicants have no truck and drive one of yours that you ASSIGN on their Staff card (all the kommune's pay is yours, the diesel and the cutting edge too; the truck is gone from its spot while they are out and comes back to it; no truck, no blade, a ragged edge, an empty tank, a trailer on it or you in the cab and they wait with one notification; a low tank or an edge gone ragged sends them home; RECALL / TAKE THE TRUCK BACK; a sleep uses your truck); 5.4b split in two (19 Nov); 5.4b1 landed (tlx-plow v25, tlx-vehicles v35, tlx-traffic v10): a driver who is out is on the road: your truck's own model or their own plow truck in their paint, in the right-hand lane at a truck's speed while you are within 600 m (45 km/h clean, 25 cutting; the hours that costs come off the road's due clocks), blade down in the snow and cutting its own lane with a windrow to the right, beacon, a figure at the wheel, solid, seen by the traffic, waits short of you in its lane, a P pin on the Map; their own truck stands on a cleared strip by the road's first end while they are in; next: 5.4b2 (a word on the road, the hail), 5.4c (stuck, ping, tow); beta fix 0263 #1/#2 (tlx-plow v21): a heap on the line between two lengths of a street is one complaint (it was half in each and nobody's), the kommune's truck clears both sides of it, and the option switched back on counts a standing heap again; beta fix 0269 #1/#2 (v255, index.html only): a named row in a tablet list (Streets, Doors, Statements, and every other app's label / text / chip row) in a pane under 400 px wide puts the label and the chip on one line and the text full width under them (on a short landscape phone and the 640x360 itch embed the text was a 15-42 px column of letters, the row up to 980 px tall); beta fix 0305 #1 (v256, tlx-plow v23, tlx-vehicles v32, icefish v43): beside a lake the use control is the blade's whenever the blade has work (down, a press being decided, the gritter running, or its hint offering the drop): it used to go ice fishing while the hint read "drop the blade"; standing on the lake ice with the blade up no drop is offered and the press and hint are fishing's; fishing's hint names the pad's control instead of a fixed "E"; beta fix 0325 #1 (tlx-plow v24): Monday's Driveways / Lots line counts what was earned that week on a drive or lot since handed back or lost (the week's pay is carried in `drvWk/drvWkN`, `lotWk/lotWkN`, saved; it used to vanish with the record); beta fix 0337 #1/#2 (tlx-plow v26): the same for the road contracts: a road handed back, or taken back on the third warning, before Monday keeps its week's pay, metres and driver's stretches in `conWk` (saved) and Monday's statement gives it a line reading "handed back" / "taken back by the kommune" (or adds it to the road's own line when you hold the road again by Monday); 5.4b2 split in two; 5.4b2a landed (tlx-plow v27, tlx-staff v8): on foot within 30 m of a driver's truck that is out the use control HAILS it (keyboard, pads, touch): it stops, the driver says how the run is going, the control reads WAVE ON, they drive on after 60 s or once you walk off; PRAISE / CRITICISE are had within 30 m of the truck out on the road, and beside a driver's own parked truck as well as at the garage; 5.4b2b landed (tlx-plow v28, tlx-roads v15): a driver in your truck drives it from its parking spot over the plowed ground and by road to the first end of their road and back (seen in your sight, in the hours and the diesel, saved mid-way; they stop 16 m short of the spot while you stand on it): 5.4b2 done; 5.4c split in two; 5.4c1 landed (tlx-plow v29, tlx-staff v9): a driver cutting a stretch drifted deeper than their blade copes with, or a grade while it snows, may bog: a notification, a Jobs row to the truck, a red STUCK pin, an hour in the cold is a mood hit, after 6 h they walk home and the truck stays; PAY A TOW on their Staff card ($120 + $20 a km, there in an hour) gets them plowing again or brings an abandoned truck in; 5.4c2 split in two; 5.4c2a landed (tlx-plow v30): SEND another road's driver who is in from the bogged driver's Staff card: free, the drive there by road + half an hour, then the drive back while their own road waits (your truck and your diesel if they drive one of yours), the bogged driver waits for them however long, a moving Map pin for the helper, turned round or called off if either side falls away; 5.4c2b split in two; 5.4c2b1 landed (tlx-plow v31): the helper is seen: the truck leaves its spot (yours over the ground, not through a wall), drives by road with blade carried and beacon, at a truck's speed and waiting short of you while you are within 600 m (those hours nobody's), stops a rope's length short of the bogged truck tail to it, a rope between the two, the pull seen in the last quarter of the roping up, then home in the other lane and parked; the line's far end is saved, so pin and truck outlive the bogged driver being let go; beta 0350 #3 closed (most likely the test's tap landing during the tablet's opening animation: the button's size is steady once open and the 6 s refresh does not move it); beta fix 0354 #1 (test only): `x5_plowdriver_aidseen.mjs` reads what is seen on a deadline and measures the rope and both trucks once they stand still (it measured the helper still sliding into its lane, a rope up to 0.9 m longer than the one it ends with, against a 1.2 m limit), and names its failed checks again at the end of the log; beta fix 0279 #1 / 0356 #1 + #2 (tlx-plow v32): the Plow app's Statements keep the last three whole weeks instead of six lines (three roads, the drives and the lots write five a week, so last week showed as one orphan line), and a week reads roads in the order signed, then drives, then lots; 5.4c2b2 landed (tlx-plow v33): TOW THEM: your own tow rope on a bogged driver's truck (HOOK ON at either towing eye with a truck of yours within 7 m, on keyboard, pads and touch; pull along the road, 10 m and they are out; a snatch, a pull across the road, UNHOOK), and the lane a truck cut before it bogged out of your sight is there to drive up: 5.4 done, lane A's list is done; beta fix 0301 #1 / 0308 #1 + #2 / 0316 #1 (tlx-vehicles v36, tlx-plow v34): damaged saves made safe: a truck's saved fuel that is a string, null, negative or past the tank loads as a number in 0..the tank's size (a driver no longer sets out on "NaN L in the tank"), and a plow driver's saved position past the end of their road is brought back onto it (it drove "back" for thousands of game years); beta 0296 #1 closed without a change (a ragged edge on the road credit: the report's puppet was off the ground; driven by keys it leaves 0.32 of the pack and opens the stretch, `x4_raggedroad.mjs`); beta fix 0224 #1/#2 (tlx-plow v36): reverse backs the truck out of a drift the blade stands in (it stood held at 0 by 11 kN with the hint saying to back up), a back-drag rides over a skin of snow on cleared ground instead of pulling 0.3 m3 into a small heap, and a bladeful is left on the ground when you get out of the cab (it stayed on the blade for good), `x4_backout.mjs`; beta fix 0393 #1 (v306, base game): the helsesenter stands on the edge of town again (the roads' second pass had moved it 145 m to a street's end, its forecourt across the street and a house's yard, where the lot could not be cut clear or held for a heap: `x4_lotheap` and `x4_lots` failed on main), `x4_hospsite.mjs`; beta 0395 #1/#2 closed without a game change (test only, `x4_fieldpush.mjs`): a bladed pickup driven into a 0.3 m field pushes it from a standstill (11 m in 4 s); the report's truck was set down on untouched snow, where it stands and the hint says why from the first second, and the hint's way out works; out of the cab with a real bladeful (1.15 m3) all of it is on the ground; beta fix 0401 #1/#2 (tlx-plow v37): a heap of your plow's snow left across a front walk or a drive's mouth comes back from a reload the size it was (each reload shaved about 0.1 m3 off it: 1.64 -> 1.54 m3, so a small heap could be reloaded away), and `x4_bladedoors` F asks for the plowing the mouth had on a fresh game instead of a fixed 0.8; beta fix 0452 #4 (tlx-plow v41): a damaged save's grit table (hours written as strings, objects, null) is made numbers when the save is loaded and before it is saved again: a string that reads as an hour is that hour, anything else is never gritted, a table longer than any stretch (over 64 lengths) is dropped (`x4_gritter_realkey_beta.mjs`, 2 failing lines on main); beta fix 0458 #4 (v327, tlx-plow v42, tlx-vehicles v48): on touch, in a plow truck on the garage forecourt with the blade down, the context button reads BLADE UP as the hint says (it read GARAGE, so the blade could not be lifted or slewed there by touch); lifted, it is GARAGE again; with the blade up there the blade offers no button the screen does not show (`x4_garagepill.mjs`); beta fix 0482 #1/#2 (tlx-plow v45, on 5.4c1): a bogged plow driver whose saved place or stretch is damaged is mended (the place from the stretch, the stretch from the place): no "stuck NaN km along", the tow has a price and can be paid, and a paid tow is not followed by a second bog in the same drift (`x5_plowdriver_stuck_repair.mjs`); beta fix 0538 #1 (tlx-plow v47): a bogged driver's saved place far past the road's end (1e9) is damage too: the truck goes back into the stretch it bogged in, so the tow opens that drift and not the road's last stretch; beta fix 0553 #1 + 0522 #1 (v330, tlx-plow v46, on 4.1b3a / 4.1c3): Bytteboden sells one used blade per pickup: a second ad (its page already open, or a second ad beside the first) is refused before the cash moves with a line naming the seller's shed where the paid one waits (two were paid, $2,060 for one pickup), a blade with no truck to carry it is refused, a second pickup makes room for a second; and an ad whose price is not a sum of money (a damaged save: NaN, text, zero, below zero) is taken down instead of sold (cash went NaN for good, or the ad paid you $100) (`x4_bladepay.mjs`, 21 checks; `x4_bladeused_break` and `x4_plowused_refuse_beta` pass, both failed on main); beta fix 0572 #3 (tlx-plow v48, on 5.4c1): a bogged driver's saved place even half a metre past the road's end goes back into the stretch they bogged in (the v47 fix let a metre of slack through to the wrong stretch); next: the open lane-A backlog lines in LOOP.md, then 16.3a |
| 5 | Staff | 5.1 landed (v221): Staff app, applicants for caretaker jobs at your depot cabins, hire, let go, Monday wages pro rata, wages owed; 5.2 landed (tlx-staff v2): interviews in a chat, oversellers slip and get caught, references check out, wage offers and patience; beta 0173 #1 null entries fixed; 5.3 landed (tlx-staff v3): happiness, praise/criticism in person, raises and raise requests, notice and quitting, option walkout; next: milestone 6 (lane B; 5.4 plow drivers is lane A's) |
| 6 | Upkeep and lighthouses (lane B) | 6.1a landed (v229, tlx-property v1): dust and grit at your depots, sweeping and dusting by hand, cleaning kits, caretakers clean; beta fix 0186 #1 the broom is one 1.45 m length instead of stretching 1.5-1.9 m with each stroke (tlx-property v2); 6.1b landed (v235, tlx-property v3): Real Estate has a page per property type, Slettnes lighthouse station is for sale (keeper's house + tower room, each room its own dirt, let by the night, caretaker); 6.1 done; 6.2a landed (v236, tlx-lights v1): the lamp at Slettnes burns paraffin while the sun is down, 180 L tank, drums ordered in the Lights app and hauled from the quay, pumped in by hand, relit by hand, Monday stipend by lamp hours; 0196 #3 dropped (no save holds a position: every reload, from anywhere, starts on the sled at the quay; a base-game design question, not a 6.1b bug); 6.2b landed (tlx-lights v2, tlx-property v4): two smaller sea lights for sale, Finnkirka ($4,400) and Kinnarodden ($5,200), a lantern hut each with its own flash, 80 L tank, $6 / $7 a lamp hour, drums ordered and hauled per light: 6.2 done; 6.3a landed (tlx-lights v3): a keeper's job at every light you own, hired in the Staff app, who pumps a drum into a low tank and relights the lamp on their rounds (every 4-25 h by how hard they work); 6.3b1 landed (tlx-lights v4): one oil driver's job on the run from the quay, hired in the Staff app, who hauls the drums you have paid for out to your lowest light two a trip, waits out weather over their limit (and is late), and with the standing order on orders the drums too: a kept light with a driver runs itself; 6.3b2a landed (v257, tlx-lights v5): the run to each light is a real line over the ground that never touches the sea, the haul goes at a sled's own pace (52 km/h loaded, 65 empty: 4 to 7.5 game hours out), and the driver's sled is there to meet (a dark red tourer, a freight sledge with the drums, the driver in the saddle, a headlamp at night, a pressed track, parked and solid at the quay between trips); beta 0330 #5 closed; 6.3b2b landed (v259, tlx-lights v6): the driver on foot: at a light they get off, carry the drums to the oil store's door one at a time on the shoulder (the walker's own gait, a trodden path behind; the stop is part of the trip, 1.4 to 1.9 game hours with two drums), stand by the parked sled at the quay, and can be hailed with the use control and talked to in person wherever they are stopped; 6.3b2c landed (tlx-lights v7): the driver swings off the saddle and back on (a simulated body: pinned boots and hands, a leg over the seat, no figure slid by its root) at a light and at the quay, and the sled brakes over its last 24 m instead of stopping dead; 6.3b2d landed (tlx-lights v10): before a trip the sled drives round to face the way it goes (a loop on a 5 m circle at each light, the last 12 s of the stop's clock; a loop out of its place at the quay while the loading clock runs out; no spin on the spot except where no circle fits) and gathers pace from any stop you saw (2.4 m/s2, a wait in weather on the trail too): 6.3b2 and 6.3b done; 6.3c split in three (11 Dec), one option a slice; 6.3c1 landed (tlx-lights v11): option "Lens polishing": a burning lamp soots its lens (half a point a lamp hour), past 40% Kystverket docks the stipend for the dim hours (up to 30% for a black lens, named on the card and the Monday statement), you polish it with the use control at the foot of the stair or ladder (8 s; keyboard, pads, touch), a working keeper wipes it on the rounds, a small light's halo dims with it; 6.3c2 split in two; 6.3c2a landed (tlx-lights v12): option "Passing ships": ships pass each headland on a timetable of their own, and one that passes a light of yours in the dark logs it lit (a little on Monday's statement: $9 at Slettnes), dim behind a sooted lens (nothing) or dark (a complaint, $24 withheld, one note a dark spell), double in thick weather; the Lights app has the week's count, the next ship due and a ships' log; beta fix 0605 #1 (tlx-lights v13): the loop the oil sled drives to turn round keeps a metre from anything standing unless it is within 4 m of the run where the run itself squeezes past (a loop 6-9 m out could pass 0.3 m from one), checked from 2,120 places and headings; next: 6.3c2b (the ships seen at sea), 6.3c3 (extra upkeep tasks), then milestone 7 |
| 9 | Four seasons | 9.1-9.4 landed (v260, tlx-seasons v1, tlx-vehicles v38): the snow-free look as one uniform + two material colours (summer green, autumn gold and russet, frost), mud-season roads (grip, rolling, sled drag), playable summer and autumn with the skip on any day from the Seasons app and the winter's return on 1 Nov, the skip settling bills + dust + vehicle wear, and the four-wheeler / side-by-side / golf cart rows (pickup body for now) |
| 16 | World streaming (lane A, claimed 1 Dec) | design written 1 Dec ("Design notes for 16"): one region loaded at a time, a region change is a save and a clean reload, a bigger region is the 8.2 km square as a window that moves 2 km at a time over absolute coordinates, the test region is `proving`; split into 16.1a (region table, Nordkinn only), 16.1b (the proving ground boots), 16.2 (travel and what stays where), 16.3a (the grid learns an origin), 16.3b (the window moves), 16.4 (wilder further out, edges), 16.5 (Map, sky, regression); the Nordkinn's fingerprint recorded for every slice to assert; 16.1a landed 1 Dec (v311, tlx.js v3): `REGIONS` with the Nordkinn as its only row, `RG` picked at boot from a peek at the save, `genWorld`, the sites and the builders go through it, a save naming an unknown region plays the Nordkinn and keeps the name; the fingerprint holds on a fresh game, an old save and three unknown names (`x16_region.mjs`); no player-facing change; 16.1b1 landed 1 Dec (v312, tlx.js v4): the second row, `proving`, boots from a save that names it (bare fell, sea west, one landing; no page error on the first boot), `build.quay` and `build.boards` still the ferry, the mail clock, the boards and the market there, expansion systems switch on by region (`TLX.here`: 11 go with the rider, 22 are the Nordkinn's and ride in the save untouched), `x16_proving.mjs`; nothing a player can reach; 16.1b2 split in three; 16.1b2a landed 1 Dec (v313, tlx.js v5): Mondays abroad: a system that is off in the land you are in still settles its weekly books if it says `mondayAway` (through `away(api)`, which builds nothing): staff wages, the lets of your listings, an unpaid fine's interest, and the base game's depot cabins let while you are in another land; the same save played through two Mondays at home and in the proving ground moves the same money (`x16_monday.mjs`); lights, plow contracts, ski trails and the flat's rent do not settle abroad yet (the audit table under 16.1b2a); 16.1b2b split in three; 16.1b2b1 landed 1 Dec (tlx-plow v38, tlx-housing v3): the four books decided: the rented flat's days go by abroad (rent and the property charge on Mondays, arrears, notice), a road contract with a working driver earns the road's record each Monday (the mean of its statements on file; in a truck of yours on your diesel and cutting edge), a road with no driver waits (no pay, no warning, none struck off), the lamp's stipend and the oil are caught up by the lamp's own clock on the return (up to 14 days) and paid on the next Monday at home, a held ski trail earns and bills nothing while you are away (`x16_books.mjs`, 32 checks); 16.1b2b2 landed 1 Dec (v315, tlx-paths v2, tlx-boats v10): the words abroad: in the proving ground no app, note, toast, blackout card or drawn label says Kjøllefjord, the Nordkinn, a quay or a ferry as if it were here, and nothing reads NaN: place words come from the row (`tab`, `at`, `on`), the ferry's rows are left out where there is no quay, and Freight, Trail Crew, Rescue, Real Estate and the App Store each say in one line that their work is a crossing away (and sell nothing there); found by the test and fixed: a blackout there put you at the Nordkinn's quay coordinates 2.7 km out on the fell, the Nordkinn's three aurora lookouts were built on the proving fell with their tours offered at the landing (new `build.views`), the Map and the dash tablet drew KJØLLEFJORD QUAY and NORDKINN (`x16_words.mjs`, 39 checks; beta 0418 #3, 0415 #3, 0423 #3 closed); 16.1b2b3 split in two; 16.1b2b3a landed 1 Dec (v316): the site-id audit of the base game: in a land without the Nordkinn's places a save that arrives with the first-ride tutorial unfinished plays as a plain ride and keeps its stage for home (stage 0 put everybody at NaN at the garage's missing coordinates, stage 3 posted the package from the landing to the landing and called the tutorial done), rescue dispatch offers nothing there though the duty switch rides in the save (it paged call-outs "near The landing"), Santa's nine are not hidden on another land's fell (new `build.rare`), and the mod menu's Career page leaves out Fresh jobs, Bytteboden's new listings (it wiped the listings waiting at home), Rescue callout now and Restart tutorial; all 192 mod menu rows pressed there with no error (`x16_audit.mjs`, 34 checks); 16.1b2b3b landed 1 Dec (tlx-boats v11, tlx-seafish v3): the boat kind asks the land thing by thing: one jetty at the land's depot, village jetties only where there are villages, the boatyard (counter, Yard tab, repairs, haul-out) only in the town (on main the Nordkinn's yard was built at the proving ground's landing and a boat carried over on the hard could be launched there, losing her place at home); its words read the first jetty's own name and say the yard is a crossing away; a hauled-out boat stays on the cradle at home untouched; a skiff bought in the proving ground floats at the jetty and takes you aboard and off (`x16_boats.mjs`, 46 checks; 25 failing lines on main); carried to 16.2: a boat left afloat at home keeps her home coordinates abroad; 16.1b2c split in two; 16.1b2c1 landed 1 Dec (v317): the other two ways to ride there, and three things the Nordkinn left behind: the ride, off, walk, on of 16.1b1 done by a pad (Xbox names, and L1 on a DualSense) and by touch (GAS and BRAKE pedals, GET OFF, the stick, GET ON), the skiff boarded and left by both; the proving ground no longer grows the Nordkinn's wood (26,000 birches and 22,000 pines stood on it because the shelter test, the stray birches and the pines read the Nordkinn's x/z numbers: they are the row's `woods` now, null there, and the Nordkinn's trees stand to the bit where they stood); the minimap's line says nothing of a ferry in a land with no quay and takes no room; a mail sack carried over is no longer handed in and paid at the landing (it rides home) (`x16_ways.mjs`, 42 checks); 16.1b2c2 landed 1 Dec (v318): the landing's own look: it stands on the shore now (81 m from the tideline on a level bench; it was the Nordkinn's red depot shed 227 m up the fell, the jetty 202 m away out of sight), a small tarred hut with a door ring and a room (bunk, stove, table, chart; warm inside wherever the sled stands), a fuel drum on a trestle that fills a tank pulled up within 6.5 m (the yard no longer fills anywhere), a seamark, two lamps, a path with snow stakes round the hut down to the boat kind's jetty 70 m off (`x16_landing.mjs`, 41 checks): 16.1b2 done; 16.2 split in four (16.2a the crossing, 16.2b machines have a land, 16.2c what you leave behind, 16.2d the audit and long absences); 16.2a landed 1 Dec (v319): the crossing: `travel(id, how)` (refusals with a line, the crossing's six hours on the clock with a midnight on the way settled before the save, the other land's name in the save, the slot lock, a note for the next boot, the card, the reload), the next boot straight into the ride with an arrival line, the mod menu's Travel page (a row pressed twice); you and the sled cross, a truck or boat's wheel is refused (`x16_travel.mjs`, 43 checks); beta fix 0442 #2 (v320): a script lost on a load (a crossing's own included) has the page load itself again, twice at most, before the game starts, and what is still missing is named in play with its saved state kept (`x16_loadretry.mjs`); 16.2b split in two; 16.2b1 landed 1 Dec (v321, tlx-vehicles v42, tlx-boats v12, tlx-paths v3): each land has its own machines: a truck, a boat and the sled trailer stay in the land you left them in (one set of records per land in the save), nothing of them is in the other land's world or on its Map, the garage's tabs and the Boats app say where each stands ("parked on the Nordkinn, a crossing away"), one sled trailer in all, back home each is at its spot with its fuel; on foot beside a truck you cross and it stays, with the sled strapped on the trailer you are told to take the straps off (`x16_machines.mjs`, 41 checks); 16.2b2 split in two; 16.2b2a landed 1 Dec (v322, tlx-vehicles v43, tlx-plow v39): at the wheel of a truck you cross in it: the truck comes with its tank and its dents and is set down beside the landing, the sled trailer on its ball (the sled strapped on it) and a rig on its hitch come too, the card and the arrival line say what came; a boat, a bladed truck and a coupled semitrailer are still refused, each with its line (`x16_carry.mjs`, 40 checks); 16.2b2b split in two; 16.2b2b1 landed 1 Dec (v323, tlx-vehicles v44, tlx-boats v13): at the tiller of your boat you cross in her: she floats on a free berth at the other land's jetty (off its end when both are taken) with her tank and her hull, you at her tiller, the sled at the landing; refused under tow; in a land with no harbour the boat from the landing tows; beta 0432 #3 closed (a `cond` null record is a sound hull) (`x16_carryboat.mjs`, 39 checks); 16.2b2b2 split in two; 16.2b2b2a landed 2 Dec (v324, tlx-plow v40, tlx-vehicles v45): a truck with a plow blade on crosses with you (it was refused): the blade rides on it lashed up, on the truck in the other land as a model with its weight and nothing more, its cutting edge and throw kept for the return; at home the blade of a truck left abroad is no longer put in the shed and the other blades go on working; a hired driver whose truck is abroad keeps it, waits, plows nothing, is not paid and says where the truck is (the note, the Staff card, the Monday's statement line); fixed on the way: since v321 a driver in a truck of yours earned nothing on a Monday you spent abroad (`x16_books` 4b was failing on main) (`x16_carryblade.mjs`, 44 checks); next: 16.2b2b2b (the rig left off the sled); 16.2b2b2b landed 2 Dec (v325, tlx-vehicles v46): the rig is one thing in every land: a trailer, drag or toboggan left standing on its jack (or on the hitch of a truck that stayed) is not behind the sled in another land (the part comes off for the trip, the standing record is marked), it is yours again where it stands, the card and the arrival line say so, the same rig is refused at a garage or a seller's while it is a crossing away and another rig sends it back to the shed (`x16_carry2.mjs`): 16.2b is done; 16.2c landed 2 Dec (v326, tlx-vehicles v47): what you leave behind: the loads on the machine that crosses (and on the sled that comes with a truck) go back to their shippers, a bond returned unless the load is broken or a priority run, a Bytteboden crate back to its seller, a claim and a booking let go, tourists given a lift, a grooming job and a recovery call given up, a rescue case handed on for 4 reputation; said under the Travel row before any press, on the card and again on landing; a save that does not fit puts it all back; a truck left parked keeps its parcels; a new game from another land's title menu loads the Nordkinn (`x16_leave.mjs`, 54 checks); beta fix 0460 #1-#4 (v328): a damaged save's load whose bond is text, an object, negative or huge no longer corrupts cash at a crossing, a delivery or a blackout (`bondOf`: a number, above 0, at most a quarter of the load's pay), and a load with no name reads "the load" (`x16_leave_bonds.mjs`, 63 checks); 16.2d split in three (2 Dec); 16.2d1 landed 2 Dec (v329, tlx-property v6): a crossing longer than a day settles every day on the way (`clockOn`: the clock walks midnight by midnight, one day hook each, so a Monday passed mid-crossing pays its wages and writes its statements, and every night at a cabin or a property is counted; one jump of 80 hours fired one hook, for the landing day, and no Monday), `x16_longway.mjs`, 37 checks; no crossing in the game is that long yet (the two lands lie 6 hours apart: the ship in 17 and Greenland in 18 are); 16.2d2 landed 2 Dec (no script change): the audit table of all 33 systems against the lands (11 go with the rider, 22 are the Nordkinn's; seven have weekly books, five settle them abroad, the lamp and the ski trails wait; nine can hold a position in the save), held to the game by `x16_sysaudit.mjs` (30 checks: a system with no row, a new Monday or a new saved position fails it); nothing to fix was found; 16.2d3 split in two (2 Dec); 16.2d3a landed 2 Dec (tlx-plow v43): a plow driver's road pays by its record for four Mondays in a row while you are in another land, then waits until a Monday is settled at home (it paid for ever: $2,894 in seven weeks in the test, now $1,644), the fourth statement says it is the last, the fifth says why once, `x16_awayrecord.mjs`, 27 checks; 16.2d3b split in three (2 Dec: the lamp, the ski trails, the roads' snow); 16.2d3b1 landed 2 Dec (tlx-lights v8): the lamp's clock walks the whole trip on the return, 120 days at most (it walked 14: a month away burned and paid 315 lamp hours of the 619 the same month pays at home), by each day's own sun, told in one note ("the last 30 days": hours burned, times dry, drums ordered and hauled, the stipend waiting) instead of the month's 51, and the Monday statement that pays a trip says how many days it is for, `x16_awaylamp.mjs`, 24 checks; 16.2d3b2 landed 2 Dec (tlx-trails v7): the ski trails' clock walks the whole trip on the return, 120 days at most, each hour by its own date (it stepped the last 72 hours from the track as you left it: a month away gave three days of a freshly set track, 46 visits and $674, where the same month at home with nobody grooming gives 106 visits, $233 and a track that is not prepared), the Mondays in it settled as at home, the news bus and the toasts hear the last 72 hours only, told in one note, `x16_awaytrails.mjs`, 27 checks; 16.2d3b3 landed 2 Dec (tlx-roads v17, tlx-plow v44): a jump of the clock (a night's sleep, the summer skip, a trip) no longer leaves every road bare: the plow goes round as you leave and the last 72 hours are walked by each hour's own weather, so a return in a storm finds its snow on the roads (51 of 51 stretches shut in the test, as in the same weeks lived at home; the old rule: 0) and a contract road's snow waits for you on a new clock, `x16_awayroads.mjs`, 30 checks: 16.2 done; 16.3a split in three (7 Dec: the coarse grid and the edges, the fine cells and their chunk table, the buckets, rasters and tlx files); 16.3a1 landed 7 Dec (v331): the 4 m grid and the square's edges learn an origin, `WO` (0, 0 on the Nordkinn for good): `gU` / `gV` / `gX` / `gZ` and `inWorld` / `outWorld` replace 67 hand-written index and edge expressions on 45 lines, `api.world.origin()` / `inWorld` / `outWorld`, `genWorld` clears the lakes' arrays; nothing a player can see: nine readers at 20,000 points hash to main's to the bit, and the world generated from an origin at (2048, -2048) is the same land in the overlap (`x16_origin.mjs`, 29 checks); 16.3a2 landed 7 Dec (v332): the fine snow's chunk table is a `Map` keyed by the absolute chunk pair (`ckey`, `chunkOf`, `cellChunk`, `chunkPut` / `chunkDrop`; a chunk row or column may be negative or past 1024) and every clamp of a fine index is the window's bounds (`fX0` .. `fZ1`, `fClX` / `fClZ`, `fIn`: 57 expressions on 38 lines); nothing a player can see: a stamped and plowed trench reads main's depths cell by cell at six steps, a read on a live chunk costs less than main's, and with the origin moved a live chunk stays where it is and the edge cells move (`x16_fine.mjs`, 25 checks); 16.3a3 split in three (7 Dec: the buckets' keys, the rasters and the Map's clamps, the tlx files); 16.3a3a landed 7 Dec (v333): the three tables that sort things by place (obstacles in 16 m buckets, plowed yards and lanes in 64 m, the pine and birch draw cells in 512 m) keep absolute columns and rows and get keys no two pairs share (`j * BKW + i`, `BKW` = 32768; `obKey(x, z)`, `pineKey(x, z)`; the strides were the Nordkinn's own widths 514, 1000 and 16, so a column under 0 was the row above's last); nothing a player can see: `obNear`, `obstaclesNear`, `yardAt` at 20,000 points, the tree wells of 300 pines, the draw cells and every tree's place are main's to the bit, an obstacle 5 km outside the square is found there and nowhere else (`x16_buckets.mjs`, 18 checks); 16.3a3b landed 8 Dec (v334): the five pictures of the square (the trail texture and its shader, the minimap's relief and trail, the chart with its route grid, the weather radar, the melt overlay) index through the origin, the whole-map views centre on it and the Map's pan and marker clamps are the window's edges (`ctZ` beside `ctX`, a `uWO` uniform, `rasterOrigin()`); nothing a player can see: each raster's bytes, the route search at every node, and every number the minimap, the dash map, the radar and the Map app hand the canvas are main's, and each moves with a moved origin (`x16_rasters.mjs`, 30 checks); 16.3a3c landed 8 Dec (v335; tlx-vehicles v51, boats v14, roads v18, rig v6, convoy v5, lights v9, armed v3, raids v2, trails v8): the tlx files go through `api.world` for the square's edges and origin: five edge tests (`outWorld`), the truck's and the boat's hold at the edge (`clampX` / `clampZ`), four grids laid over the square (the roads' route search and bed, the ski trails' search, the oil run's search, the sea's fill) each keeping the origin it was laid at, and the three painters of the minimap's chart (`map.u` / `map.v`); the fine-cell sums in tlx-plow, tlx-rig and tlx-vehicles are absolute and stay; nothing a player can see: every road, stretch, ski trail, oil run, the sea's fill, the posts, the raid sites, the semitrailers' spots and every number handed to the chart are main's, and the helpers and the painters move with a moved origin (`x16_tlxedge.mjs`, 20 checks): 16.3a done; 16.3b split in three (8 Dec: the move itself, the trigger and the staged strip, the props and what is let go); 16.3b1 landed 8 Dec (v336): `windowMove(dcx, dcz)` slides the loaded square over a streamed land by whole 2048 m chunks (the proving ground's row is `stream: true`; the Nordkinn's refuses): the five node arrays and the coast grid are shifted and the uncovered strip generated by `genWorld`'s own passes (now `genLand` / `genGround` / `genSnow` over a rectangle), the old and new edge lines and any ground edit they touch (`WIN.edits`: the landing's bench) are done again so that the arrays are, value for value, what `genWorld` afresh at that origin gives, whichever way the window came; the far terrain is refilled in place (`farFill`), the sea's plane and the shader's origin follow, the trail texture and the minimap's trail are shifted, the minimap's relief, the chart's contours and route grid and the melt's thresholds rebuilt; nothing in play calls it yet and one call takes 0.5-1.1 s headless (`x16_window.mjs`, 52 checks); 16.3b2 split in two (8 Dec: where the window boots and may go; then what moves it in play and how the move is spread over frames); 16.3b2a landed 8 Dec (v337, tlx-boats v15): a streamed land's window boots on the chunk nearest its landing (`windowHome`: the proving ground's at (-2048, 0), its landing 822 m from the middle instead of 2.7 km), the proving ground is 16 km a side (`extent` 8192) and `windowMove` refuses a move past it (`windowLim`), `windowWant(x, z)` is the trigger as a question (over 1536 m from the middle on an axis: one chunk that way, quiet at the extent and while `WIN.hold`), `api.world.onWindow(fn)` tells the tlx files of a move (the boat kind fills its sea again), the rock, log, birch and boulder scatters are laid round the booted window; nothing in play moves the window yet, and until 16.3b2b the proving ground's fell ends 4.9 km east of the landing instead of 7 (`x16_home.mjs`, 32 checks); 16.3b2b split in two (11 Dec); 16.3b2b1 landed 11 Dec (v338): the window follows the rider in play (`windowTick`: the sled, a cab, a boat or the walker more than 1536 m from the middle starts a move of one chunk) and the move is staged: the same plan as `windowMove` generated into a spare set of the arrays 4 ms a frame, the far terrain's attributes, the minimap's relief and the chart's contours staged with it, one commit frame of copies and swaps (3-6 ms of its own work), 85-170 frames a chunk; the result is the one-call mover's to the bit after every move of a 7.5 km ride out and back, the sled stays on the snow through it, the Nordkinn never moves (`x16_stream.mjs`, 34 checks, 38 when the frame times can be judged); found: no rocks east of the booted window until 16.3b3; 16.3b2b2 landed 11 Dec (v340): the far line: the land past the loaded square is drawn as a sheet centred on the rider (257 x 257 nodes 64 m apart from the land's own function, one draw call, in the fog's own colour, cut out of the window's square in the shader in the commit's frame), so the skyline no longer ends at the square or jumps when it steps (a band up to 6-7 px deep at a commit before; 2 px drawn straight, 3 through the post chain now, the rest being the chain's own unfogged rim on far outlines), and the sea's plane rides with the rider by whole quads (`x16_farline.mjs`); the jump of more than a chunk split off as 16.3b2b3; beta 0602 #1 looked at 11 Dec: the game does what 4.1b2b designed, the break test put right, no game change; 16.3b2b3 landed 11 Dec (v342): the jump: a rider put down within 512 m of the window's edge or outside it (a blackout's return to the landing, the reset, a mod menu row) gets one `windowMove` in that frame to the chunk nearest them on each axis that is past the line, and is set on the real ground (`windowJump`, `WIN.jumps`); a staged move under way is dropped; riding never reaches the line (the staged move starts a chunk before it); the frame is long (2.1-5.1 s headless on the shared machine, one chunk in one call 1.0-2.2 s then), hidden by the blackout's card and a pause at the reset (`x16_jump.mjs`, 43 checks); found for 16.3b3: a sled left outside the window is dragged to its edge by the ride's bounds; beta fix 0608 #2/#4 (11 Dec, test only, no game change): `x16_farline` no longer fails on a shared machine: stepped back, the 16 things the land's frame is drawn from are held to the bit and the frame to one level of 255 on under a hundredth of its pixels (what makes that one level was not found), and the sheet's longest step is held to 12 ms only when the ride's own frames show a quiet machine (nine steps in ten always); 16.3b3 split in three (11 Dec: rocks by chunk, the machine left behind, the fine snow let go); 16.3b3a landed 11 Dec (v343): rocks by chunk: in a streamed land each 2048 m chunk the window covers has its own seeded rocks (`PROPS`, `propsBuild`: 5000 tries, at most 1100, 16 m inside the chunk's edges so a height never depends on where the window was), built at boot and one chunk a frame after a move (3-9 ms headless), dropped with their obstacles and mesh when the window lets the chunk go, `api.world.onChunk(enter, leave)`; the fell east of the booted window has its rocks (0 past x 2048 before, the finding of 16.3b2a), the same rocks on a second boot, a second visit and from three different windows, the Nordkinn's rock obstacles main's to the bit (`x16_props.mjs`, 38 checks); birches, pines and logs by chunk wait for a streamed land with woods; **16.3b3b landed 11 Dec, v345**: a sled, truck or boat left on foot outside the window is a parked record at its own place (`LEFT` / `leftTick` before `physStep` steps it: not stepped, not drawn, the on-foot line, the yellow column and the Map's pin still at its true place, getting on says how far), and the machine again on the ground when the window covers it; the walker put 7 km east leaves the sled 0.00 m moved (2.9 km dragged before), the same left by two staged moves, and a pickup 5 km behind (`x16_left.mjs`); **16.3b3c landed 11 Dec, v347**: in a streamed land a fine chunk more than 3 km from the rider is let go as `refill` comes round (`LETGO`), its trench with it (a trench at the landing still there after 2 km out and back, fresh snow after 9 km; the same 9 km of pressed snow held 367 chunks with the switch off, 175 at most with it on); a truck saved 5 km out of the booted window keeps its place through a reload (`soundRecords` reads the extent) (`x16_letgo.mjs`): 16.3b3 and 16.3b done; 16.4 split in three (the edge / wilder ground / wilder life); **16.4a landed 11 Dec, v348**: the edge of the land (`EDGE`): on land within 400 m of an edge that is land too the rider is warned once per approach (at home with the radio on a safety cut-in through the news bus, otherwise a toast), the compass points back inland and counts the metres down with the cost, and carrying on to 40 m turns him back once for the plain rescue fee (`rescueFee()`, $60, the rule `blackout()` reads), 560 m inside, load and jobs untouched; the Nordkinn's south and north land edges by the same rule in place of the silent clamp, sea edges silent (`x16_edge.mjs`); **16.4b landed 11 Dec, v351**: wilder ground (`WILDG`, `provingH`): a streamed land's relief grows with `wild` (0 within 360 m of the proving ground's seed, so the landing and its bench are main's ground to the bit; 1 from 6 km): hills are laid over the old fell (one smooth field, a hill every kilometre or two, up to 200 m above and below it far out, inland only), by position alone, the far line by the same function (its hand-over held to 3 and 4 px, 1 px looser: `x16_farline`); mean slope 0.109 / 0.155 / 0.215 by band (0.109 / 0.136 / 0.119 with the rule off), the same from any window and on a second boot, the Nordkinn untouched (`x16_wild.mjs`); 16.4c split in two (rocks and animals / trees by chunk); **16.4c1 landed 11 Dec, v352**: wilder life (`WLIFE`, `wildLife`): in a streamed land the rocks thicken with `wild` (a try's odds times 1 + 1.5 k plus 0.05 k on the open fell, up to 1.35 times the size, a chunk's cap 1100 to 1870: 98 / 294 / 446 rocks a km2 of land by band, 87 / 175 / 258 with the rule off; the same rocks from any window and on any boot) and so do the animals round the rider (6 to 10 groups alive, reindeer herds and lemming packs up to 1.6 times the size, bear twice and moose half again as often: 17 / 24 / 38 head), the Nordkinn untouched (`x16_wildlife.mjs`); `x16_props`' stale Nordkinn rock hash put right (Mehamn's move changed it, on main too); **16.4c2 landed 12 Dec, v355**: trees by chunk (`WOODS`, `treesBuild` / `treesDrop`): where a streamed land's row has `woods`, a chunk's birches, pines and logs come and go with it like the rocks, thicker with `wild` (odds times 1 + 0.8 k, caps 1000 / 850 to 1600 / 1360 a chunk; 361 / 598 / 641 trees a km2 of land by band against the tests' woods row, 1.02 / 1.24 / 1.54 times the rule off), the same trees from any window and on any boot, drawn in 512 m cells with the far geometry like the Nordkinn's, whose own trees are main's to the bit; nothing a player can reach until a land has woods (17) (`x16_woods.mjs`): 16.4 done; 16.5 split in three (the sky / the Map / the regression); **16.5a landed 12 Dec, v357**: the sky of the land you are in (`skyLat`): the calendar's latitude, the sky geometry's and the stars' pole come from the region's row at boot (they were 70.9 N written down three times), so the sun, sunrise and sunset, the polar night and its x1.5, the season's name and `api.world.lat` are the land's own: the proving ground at 62 N has a noon sun 4.6 deg up on 21 Dec, a day of 5.1 h, no polar night on any day of the year and a dark June midnight (noon within a hundredth of a degree of the latitude's in both lands on 21 Dec and 21 Jun); the weather and the aurora are drawn from the save's seed mixed with the region's (`WX.key`: its own fronts there, the save's own at home to the bit) and active aurora nights are fewer further south (`AUR.lat`: 24 of 80 against home's 52); a base-game fix found on the way: the midnight sun's sign was wrong (`CAL.midnightEl`), so the Weather app's forecast had no aurora line through the polar night and one under the midnight sun (`x16_sky.mjs`); **16.5b landed 12 Dec (v359)**: a streamed land's chart is the rider's own, a blank sheet as wide as the land that fills in by 256 m squares within 900 m of where he has been (`CHART`, `chartView`; saved a land as one string; a square the window has left is drawn from a land-wide sheet made from `RG.beyond`), the Map zooms, pans and marks to the land's extent instead of the window's and opens 8 km tall round the rider, the edge of the mapped land is drawn; found on the way: the apps' paper was never dropped when the window moved, so the Map showed the old window's picture at the new one's place (`x16_chart.mjs`, 33 checks; the Nordkinn's chart and Map views are main's, `x16_rasters`); **16.5c1 (12 Dec)**: 16.5c split in six; `tools/playtest/regress.py` runs a list of scenarios into one table (`loop/regress/16.5c.tsv`: PASS, LOAD, FAIL, and each FAIL's result on the tree from before 16); milestones 1 and 2 (120 files): 95 PASS, 2 LOAD, 23 FAIL, of which 19 fail before 16 too, 2 are tests written since (the use control by the tackle shop) and 2 passed before 16 (`x2_haulbreak`, `x2_haulslope_pad_break`); next: 16.5c1b (name what broke those four), then 16.5c2 (`x3_*`) |
| 4-19 | everything else | not started (split across lanes A-D, see Lanes) |
| 10 | Stores and gear (lane D) | 10.1 layers (v222), 10.2 winter store Sport & Vinter (v225, tlx-gear v2) landed; next for lane D: milestone 11 (Owner 14 Nov), then 10.3-10.4 |
| 11 | Firearms and hunting (lane D) | 11.1a rifle model + gun shop Jakt & Våpen (tlx-guns v1; fills 10.5) landed; 11.1b in the field (v231, tlx-guns v2): shoulder / aim / fire on foot, clean-kill range, spooked herds, people and houses never down-range, dress the animal, the Game tab pays; 11.2 landed (v232, tlx-gunwheel v1, an ad hoc session): hold R / D-pad left / GUN opens the quick-customize wheel; 11.3 landed (v233, tlx-guns v3, tlx-gunwheel v2): four loads for the .308 (soft point, surplus ball, match, subsonic), one load in the magazine at a time, changed at the counter or from the wheel's sixth slot; beta fix 0188 #1 the wheel shuts when the tablet comes up; beta fix 0190 #1 + 0192 #1 (tlx-guns v4): nothing fires under Settings and Settings slings the rifle, the pack stays at 120 when rounds come back out of the magazine; next: 11.1c the rifle seen on you, 11.4 parts + a second frame |
| 14 | Boats and docks (lane C) | 14.1 landed (v224, tlx-boats v1): the skiff, the jetty below the quay, water handling, getting in/out; 14.2a landed (v228, tlx-boats v2): jetties at Dyfjord, Lebesby, Ifjord, parcels hand over and pickups load at a jetty, compass to the jetty, Map anchor pins; beta 0178 #1 storm no longer sinks the skiff (v228); 14.2b landed (v230, tlx-boats v3): sea freight BY BOAT on the Parcels board for skiff owners, +35% when the road is shut, a jetty's warmth and the quay jetty's fuel: 14.2 done; 14.3 landed (v234, tlx-seafish v1): a handline from the skiff over 4 m+ of water, six sea species by depth, tugs, runs that part the line, the catch in ice fishing's cooler and sold at the Fiskemottak; 14.4a landed (v237, tlx-boats v5): the Boats app (hull, fuel and range, where she lies, MARK ON MAP, the jetties by sea) and the tow home ($40 + $30 a km by sea, x1.5 in a blow; aboard you ride along and the clock moves on; an empty tank at sea calls it with the help control); 14.4b1 landed (tlx-boats v6): the boatyard beside the quay jetty (a boathouse on piles, a slip with a hull on the cradle, a plank walk from the jetty to its door) and hull repairs at $8 a point from the Boats app's Boatyard card or the shed door's use control; 14.4b2 landed (tlx-seafish v2, tlx-boats v7): handline tackle at the boatyard's counter (the door's use control opens it once you own a boat): mono and heavy lines, a 120 g and a 400 g pilk, a gaff, saved, changed from the Boats app; beta 0194 #1/#2 closed; 14.4b3 landed (tlx-boats v8): storm wear on a boat left afloat in a blow (option `stormwear`: half a point of hull an hour on a berth in a full storm, three times that lying off, never aboard, never under 30%) and the winter haul-out ($120, the launch included: on the cradle by the shed, a second boat in the shed, no wear, from the Boats app or the Yard tab at the counter): 14.4 done; 14.5 split in three (19 Nov); 14.5a landed (v258, tlx-ferry v1, tlx-boats v9): the ferry as a passenger, option `ferrypax`: the northbound from the Kjøllefjord pier (08:15-09:30) to Mehamn (11:15), the southbound from Mehamn's new landing (17:00-17:45) back to the pier (19:45), $35 a head and $45 for the sled on deck, boarded on foot at a sign with the use control (a quote, then a second press), the clock runs on to her arrival; beta 0332 #5 / 0336 #2 closed (the boatyard door rests under the tablet); 14.5a2 split in three (11 Dec); 14.5a2a landed (v339, tlx-ferry v2): the ship is seen at Mehamn: a 64 m timber pier off the landing that you can walk (a boom keeps sleds ashore), the ferry herself coming up the inlet, swinging, backing down and lying alongside it (southbound 17:00-17:45, northbound 11:15-11:45), lines, smoke, horn and a line when she is alongside and when she casts off; the waiting shelter's solid circles moved onto the shelter (they stood 11 m off, mirrored); 14.5a2b landed (v341, tlx-ferry v3): the gangway: while she lies alongside a gangway runs from the quay to an open door in her side at both ports, walking up it is going aboard (no button; the sign's use control reads FARE and quotes), a passage ends at the head of the other port's gangway and walking down it is landing, the wrong boat or an empty pocket turns you back at her door, she sails with you on it and you are waved back to its foot; 14.5a2c1 landed (tlx-ferry v4, tlx-vehicles v54): the truck you came in ships as deck cargo like the sled ($90 a pickup, $160 a freight chassis, nothing hitched to it), set down by the other port's sign; 14.5a2c2 landed (v364, tlx-ferry v5): each call in the Calendar's ferry list and the Weather app's "Ferry today" line says when she is at Mehamn (through the bridge list `FERRYX`), moved with a delay, struck with a cancellation; 14.5b split in two (13 Dec); 14.5b1 landed (tlx-boats v16): the boats file takes more than one hull (a table of hulls, each boat her own tank, parcels, box, seat, range and name in the garage, the Boats app and the yard; two boats in all whatever the mix; the skiff unchanged, held against main by `x14_hulls`); next: first `x14_fishing_break` (fails on main too: "back aboard the hint offers the handline again (null)"; find whether the test or the game is wrong), then 14.5b2 (the færing under oars), 14.5c (canoe, waits on 9), then 0178 #2/#3, 0182 #1/#2 and 0636 #1 POLISH |

Checked against main at 10c6d62 (v166) on the Mac, 10 Nov:
- `smoke.mjs` passes with no environment variables set (exit 0, page errors none), before and after milestone 1.
- The cloud session's `tracklayer-expansion-m1.patch` never reached the Mac (not on disk, no branch on origin), so
  its three commits were rebuilt here from the brief: this file + G4 + Owner note, the itch fix, and the harness
  change (here: `mksite.py` copies every top-level script; the Linux-only part was not needed and is not done).
  If the patch turns up, do not apply it: it will conflict with this.
- `btn(action)` was not on main at v166 (only the tutorial's private `TUT_L` / `tutBtn` table). Slice 2.1 (v168)
  made it the general helper.
- The old full-time builder and playtester loops are retired (Lemon, 6 Nov). Since 11 Nov Lemon has this expansion
  built, and every small part beta-tested, on the Claude usage he is forecast not to spend that week: a governor
  (`~/.hermes/scripts/usage_budget.py`) opens one pass at a time, a Sonnet beta tester and an Opus builder taking
  turns. Beta reports land in `loop/reports/` (title starts with the slice id; findings marked BLOCKER, BUG or
  POLISH); a BLOCKER or BUG on landed work is fixed before the next slice. Sessions Lemon starts still build here
  too, in the same worktree `~/Documents/GitHub/tracklayer-expansion` (branch `expansion`, lands on main): fetch
  and rebase before a push, and check `usage_budget.py status` for a running pass before editing.

## Lanes (Lemon, 14 Nov 2026: "use much more of my plan")

Up to four builders work at once, each in its own worktree and branch, each landing on main. A usage governor
(`~/.hermes/scripts/tl_lanes.py`, no AI) switches lanes on and off so the Claude week is spent by its reset
without locking Lemon out. A pass builds only from its own lane's list, in order.

| Lane | Worktree (`~/Documents/GitHub/`) | Branch | Owns, in this order |
|---|---|---|---|
| A | `tracklayer-expansion` | `expansion` | 3.5, then milestone 4 (plowing), then 5.4 (plow drivers): done. Then **16 (world streaming), claimed by lane A on 1 Dec** |
| B | `tracklayer-expansion-b` | `expansion-b` | **ART & WORLD (Lemon, 11 Dec, major directive): only `loop/REALISM.md` "Art & world lane", W0 first.** Old list (5.1-5.3 done; the rest of 6, 7, 8) handed to lane C |
| C | `tracklayer-expansion-c` | `expansion-c` | 14 (boats), then 15 (aircraft), then lane B's old list: the rest of 6, 7, 8 (property, lodging, workshops) |
| D | `tracklayer-expansion-d` | `expansion-d` | 10, 11, 12, 13 (stores, hunting, fire watch, sap and berries) |

Unowned: 9 (four seasons) and 16-19 (streaming, the new lands, final balance). They cut across everything, so
only ONE lane works on them at a time: the first lane to finish its list writes its letter beside the milestone
in this table's "Owns" column (commit that claim alone and push it before building) and takes it. A lane whose
list is done and that finds the unowned work claimed helps by taking the last milestone of the longest other
lane's list, again by writing the claim here first.

Lane rules:
- Beta BLOCKERs and BUGs go to the lane that owns the system; lane A also takes any on milestones 1-3 and on the
  base game. A lane leaves another lane's findings alone.
- A slice that needs something another lane has not landed yet (staff for 6.3, plow for 5.4) builds against the
  default it would have without it, or the lane moves to its next slice and notes the dependency here.
- Shared lines collide: the `tracklayer.js?v=` bump and script tags in index.html, the `api` in
  `initExpansion()`, this file's Status table, README. Keep bridge edits small, always fetch and rebase just
  before landing, resolve conflicts by keeping both sides, take the `?v=` one past origin's, then re-run smoke
  and your scenario. `loop/PROGRESS.md` merges by union (`.gitattributes`): both entries are kept.
- `scripts/gate.sh` and `scripts/land.py` work on `TL_WT`: lanes B-D run them as
  `TL_WT=~/Documents/GitHub/tracklayer-expansion-b bash .../gate.sh ...` (land.py pushes the worktree's branch).
- Status: each lane keeps its own milestone's row in the Status table; never rewrite another lane's row.

## What it is

Tracklayer becomes a year-round life on the Nordkinn. You still start as a courier with one old sled. Money now
buys places and machines that earn while you ride, and each one is also a job you can do by hand.

1. **Enterprise.** Lighthouses, inns, a hotel, a plowing company, fire watch towers, workshops. Run each by hand,
   hand it to staff, or mix.
2. **Four seasons.** Winter stays the heart. Mud season, summer and autumn become playable; the skip stays a choice.
3. **More machines.** Trucks, vans, cars, four-wheelers, side-by-sides, golf carts, semis, trailers, roads that need
   plowing, boats, bush planes.
4. **Two new lands.** Greenland and a Maine-style American county, generated in chunks, wilder the further out.

Must not change: snow is the main mechanic, handling is realism-first, nothing existing is removed, and a player
who ignores all of it and delivers parcels finds the game as good as today. The Nordkinn stays hand-built and home.

## Rules for this work (on top of LOOP.md)

- **Finish what you start.** A slice lands complete or is reverted and logged "not landed" with the reason. No
  half-wired features on main, no orphan branches, worktrees or stashes.
- **One change per pass, verified by playing it**: a scenario written for the feature (`tools/playtest/scenarios/
  xN_*.mjs`, asserting, exit 1 on a failure), then `smoke.mjs` exit 0 with "page errors: none".
- **Player-facing change**: README.md, script version bump, commit message saying what the player notices, ending
  `; script vN`.
- **Controls**: every prompt through `btn(action)` (keyboard, each pad brand, touch); every feature fully usable on
  all three. Mount/dismount stays Q / LB / GET ON and takes the nearest vehicle; the on-foot prompt names it.
- **Animation**: new people and animals meet the realistic-animation rule (LOOP.md Owner note 30 Oct).
- **Performance**: frame time and draw calls before and after anything heavy, on the low preset too.
- **Old saves always load.** `x1_save.mjs` must keep passing.
- **Canon numbers stay**: sled prices, delivery requirements, contract pay, top speed.
- **Decide and log.** Only the open decisions below wait for Lemon, and each has a default to build meanwhile.
- **Suggested additions ship as options**: each behind its own `TLX.option` switch on Settings > Options, saved
  with the game, on by default. Off must leave no trace in play.
- **When you stop**, leave a report in PROGRESS.md: what landed (hashes), what is in progress and where, what is
  deferred and why.

## How it is built

**One file per big system**, after the `icefish.js` precedent: `tlx.js` is the core, each system is
`tlx-<system>.js`, loaded by index.html between `tlx.js` and `tracklayer.js`. `tracklayer.js` grows only by bridges.
`mksite.py` and the itch workflow pick up every top-level `.js` on their own.

**A system** calls `TLX.register({ id, v, state0, migrate, init(api), tick(dt), monday(week) })` at load and reads
its state with `TLX.state(id)`. It reaches the game only through the `api` that `initExpansion()` in
`tracklayer.js` hands to `TLX.boot`: add to that api when a system needs more; never reach for a global.

**The save**: one key, `x`, in `tracklayer.save.v2`:
`x: { v, region, opt: { id: bool }, sys: { id: { v, s } } }`. No `x` (every save before v167) means every system
starts from `state0`. Fields `state0` has and the save lacks are filled in; `migrate` handles real changes. State
for a system the build doesn't know is written back untouched. `TLX.load` never throws.

**Tunables**: one table per system at the top of its file, laid out like `SLEDS`, `RE_CABINS`, `RANKS`.

**Regions**: no system reads a Nordkinn constant. Place comes from `api.world` (ground, snow, sea, sites, latitude)
and anything tied to a place is keyed by `TLX.region()`. Milestone 16 swaps `api.world` per region.

**Money**: weekly money goes through `monday(week)` (called from `CAL.onDayChange` on Mondays, beside the rent) and
over the summer through `SEASON.addBill`. Milestone 9 must make the skip settle every skipped Monday.

**What already exists to build on**: `TABLET.register` + `STORE` (apps), `RE_CABINS` / `RE_UPS` / `SEASON.addBill`
(weekly property), `INT` (walk-in rooms), `addYard` / `addLane` / `buildLanes` (plowed ground, static today),
`HITCH` / `TOW` (towing), `MKT_CATS` / `MKT` (used goods, haggling chat, lemons), `BOG` / `WINCH` (stuck),
`CAL` / `MELT` / `seasonTurn` (calendar, melt, summer skip), `quadMake` / `WILD` (animals), `SCHOOLS` (licences),
`mount` / `dismount`, `jobsList()` (anything trackable needs a row).

## Milestones and slices

Land in order. Each milestone is playable and complete when it lands. 2 to 8 all work in today's winter.

### 1. Plan and scaffolding — landed
- [x] 1.1 `tlx.js` core, save key `x`, Options page, `initExpansion` bridge, Monday hook, itch workflow copies every
      script and checks index.html against the build, `mksite.py` likewise, `reload()` in lib.mjs, `x1_save.mjs`.
- [x] 1.2 This file, LOOP.md G4 + Owner note.

### 2. Vehicle core (`tlx-vehicles.js`)
- [x] 2.1 `btn(action)` (v168): the tutorial's label table lifted into `INP` / `BTN` / `btn(action)` (keyboard, Xbox,
      PlayStation, Nintendo, touch), the tutorial card uses it, the api carries it. `x2_btn.mjs`. No visible change.
- [x] 2.1b (v169) "use" on all three schemes: on foot, pad L3 and a touch button that wears the verb (`footUse()`:
      DIG / STOP / HOOK / UNHOOK / STRAP / HELP UP / LOAD / RIG TOW) do what E does; `BTN.use`, `BTN.reel`, `hk()`;
      the on-foot hint line, bogged line and rescue prompts name the right control. `x2_use.mjs`.
      Left: X (size it up / double the line) is keyboard + Xbox X only in text; about 30 older toasts still
      hard-code keys (crash, bog, rescue call-out, help). Move each when its system is next touched.
- [x] 2.2 (v171) The vehicle interface: `tlx-vehicles.js`, a `VEHICLES` table and a driver object (core, restat, visual,
      eye, mount, dismount, mountTick, dismountTick, nearMount) behind a small `VEH` bridge in tracklayer.js, every hook
      behind `if (VEH.cur)`. P is the active vehicle; parked ones are records in `TLX.state("vehicles")`; `swapTo` is the one
      place P, GS.fuel, GS.load and the bog state change hands. The nearest vehicle becomes P while you are on foot (1 m
      hysteresis), so Q / LB / GET ON and the hint ("get in the pickup" / "get on the sled") talk about it. The sled is
      untouched with nothing owned. `x2_pickup.mjs`.
- [x] 2.3 (v171) One pickup, the Fjellvogn ($4,200, 1,900 kg, 70 L, 8 parcels, heated cab): extruded bevelled body, glass,
      bed, four wheels that steer, spin and ride the ground one by one (one InstancedMesh), a seated driver baked from the real
      walker (2 draw calls), lights that follow night, door that swings, walk-up / step-in / sit / pull-shut and the reverse.
      Wheeled physics on the snow field (sink from depth and pack, rolling resistance, belly drag, mu-limited traction and
      grip, Ackermann, wheelspin digs into the game's own bog, ruts pressed by each tyre via `pressSnow`, thin ice with the
      truck's mass, water through the existing dunk), trees and buildings dent it instead of ejecting you. Garage "Trucks"
      tab, parked on the plowed forecourt, saved with fuel / cond / parcels, reload while seated returns you to the seat.
      About ten draw calls for the truck. `x2_pickup.mjs`.
      Left over (not done, not hidden from the player): the garage preview does not show the truck (the showroom orbits P);
      `cond` only trims engine power a little and is not shown in the HUD; no engine or door sound of its own (the sled's
      engine note plays); tyre tracks and spray are the sled's particles; the mount animation was judged from stills at
      0.1 s, not tuned further; steering wheel hands are baked static (the arms sway a little with the wheel).
- [x] 2.4 (v174) Tablet, map, jobs and parcels from the pickup's cab. In any vehicle (`VEH.cur`) the tablet is the held
      overlay (`modeNow()`), since the dash glass belongs to the parked sled and the dip would fly the camera to it; first
      person in a cab keeps the HUD minimap (`tabView_sync`). Map: `tabMe()` (the walker on foot, else P) for YOU and the
      around-me centre, `tabVehPts()` pins every vehicle you aren't in (layer "vehicles" from tlx-vehicles.js + P when on
      foot). Parcel toasts / board say "in the bed" in a truck (`rackW()`). `x2_cab.mjs` (keyboard, pad, touch, claim,
      quay load, Jobs, delivery, on foot, back on the sled).
      Left: a cab-mounted tablet with the dip (a holder on the truck's dash) instead of the overlay; the Parcels board's
      own route chart and the sled's dash minimap still centre on P (the vehicle) when on foot; aurora tourists still
      auto-board at the quay in a truck and are posed on the parked sled's seat.
- [x] 2.5 (v176) The universal hitch: one small coupling for sled, pickup and every small trailer; receivers stay as
      weight ratings. The five existing rigs hook to the pickup. `state.rig = { on: "sled" | uid | null, kind, x, z, yaw }`
      in tlx-vehicles.js (default "sled" = every older save). On foot at the tongue, use (E / L3 / touch) UNHITCHes it (it
      stands on its jack) or HITCHes it to whichever machine's ball is within 1.6 m of the coupler; `footUse`/`footAction`
      branches + the on-foot hint. Ratings: the sled's receiver part (`recvOk`), the pickup's `hitchKg` 1,500. `towStep` runs
      for whichever machine is P when the rig is on it (physStep calls it after `VEH.cur.core`), the truck adds the rig's
      mass (inertia only) and drag; `stats()` skips the hitch part when the rig is off the sled and the truck's `restat`
      takes its bays / groom / burn. Big loads ride with the trailer (serLoad keeps them now) and block unhitching, as does a
      casualty in the toboggan. A rig fitted at the garage (or bought on Bytteboden) goes on the sled. `x2_hitch.mjs`.
      Left: no hitch/unhitch animation (the walker stands at the tongue, the coupler drops on: a toast says what happened);
      the rig doesn't block the walker; a parked truck's big loads don't show on the trailer while you're on the sled until
      you drive it (they're there: drawn from GS.load); camera pull-back while towing uses the sled's numbers in a truck too.
- [x] 2.6 A trailer that carries a sled: ramp, drive on, strap down, tow behind the pickup, drive off. Split 11 Nov
      (too big for one pass) into:
  - [x] 2.6a (v177) The sled trailer itself: the Fjordhenger deck trailer ($950, 420 kg, one per player) on the garage's
        Trucks tab, parked on the forecourt. Single axle, 3.9 m deck at 0.55 m, A-frame tongue to a coupler 3.6 m ahead
        of the axle, jack, fenders, tie-down rings, tail lights, a full-width ramp gate hinged at the deck's tail. It is a
        second thing a truck's ball can hold (not a `GS.own.parts.hitch` rig: the sled can't tow its own carrier): a truck
        holds the rig OR the trailer, never both, and the sled never takes it. On foot at its coupler, use (E / L3 / touch)
        HITCHes it to a truck whose ball is within 1.6 m, or UNHITCHes it (stands on its jack); at its tail, use LOWERs or
        RAISEs the ramp (only unhitched or with the truck parked). Behind a truck it follows by single-axle trailer
        kinematics (axle stays 3.6 m from the ball, jackknife stop at ±70°), pitch from the coupler height, roll from the
        ground under each wheel; the truck carries its 420 kg (inertia) and its rolling drag (sink of its tyres in the
        snow). The walker is stopped by it; a Map pin "Sled trailer" when you aren't towing it. Saved as
        `state.haul = { on: truck uid | null, x, z, yaw, ramp }` in tlx-vehicles.js (null = not owned; every older
        save). Assert scenario `x2_haul.mjs`.
        Left: the sled drives through it (2.6b makes ramp + deck a ride surface); the truck and the trailer don't collide
        (jackknife stop only); no hitch animation (toast); no trailer tyre tracks.
  - [x] 2.6b (v178) Drive on and off: with the ramp down the ramp and deck are a ride surface for the sled (the sled climbs
        them under its own power; skis on the deck), a stop at the front rail; on foot beside a sled on the deck use
        STRAPs it down (and UNSTRAPs it). Strapped, it cannot be ridden off (throttle does nothing, a hint says so).
        Built: `VEH.deck(x, z, yRef)` (deck plane from the drawn trailer pose, ramp from the hinge at its own angle; a step
        over 0.35 m isn't climbable) read through `sledRide()` in physCore, the sled's pitch and a parked sled; on the deck
        the sled rides as hard pack (no plough, ruts, stamps or bounce). `VEH.deckClamp(P)` after collide(): the front stop
        rail, and a low sled is pushed out of the trailer's box (sides, front, tail with the ramp up); a hit over 2 m/s
        thuds, over 4 knocks fragile parcels. `state.haul.strap = { x, z, yaw }` (trailer frame) or null: strapped,
        physCore gives no throttle or motion and `strapTick` glues the sled (P or its parked record) to the deck, so a
        hitched trailer already carries it; four yellow straps drawn; a toast on throttle. The ramp refuses to rise
        under a sled on it. `x2_deck.mjs` (28 asserts).
        Left for 2.6c: the strapped sled's weight on the truck (inertia, hitch rating), towing it at speed checked
        end to end (pin, camera, reload while hitched), mounting a sled on the deck still uses the ground swing.
  - [x] 2.6c (v180) Towing it: a strapped sled is weight on the truck's ball (`carriedKg`: the sled's 280 kg + 6 kg a parcel
        in its rack) as inertia and through the trailer's tyres as rolling drag, and it counts against the receiver's rating
        when you hitch (or strap onto a hitched trailer). Towed with the ramp gate down its lip drags (`RAMP_DRAG` 2,200 N) and
        a toast says so once per tow. A sled towing its own rig can't be strapped (the hint says to unhitch it first). A
        saved strap spot is clamped onto the deck, nose forward (report 0100). Already working from 2.6b and now asserted end
        to end: sled glued to its strap point while towing and turning, the Map's Sled pin rides with it, reload while
        driving keeps truck + hitch + strap, unstrap/strap on keyboard, Xbox, DualSense and touch, backing off the ramp of a
        hitched trailer. `x2_tow.mjs` (33 asserts). README "Towing the sled".
        Left: mounting a sled that stands on the deck still uses the ground swing (the walker climbs on from the snow
        beside the deck); no hitch / strap animations (toasts); the trailer has no tyre tracks.
- [x] 2.7 (v185) Bytteboden "Vehicles" category: used Fjellvogn pickups (from 6 deliveries, up to 3 trucks counting paid-for
      ones) and a used Fjordhenger sled trailer (anyone without one). tracklayer.js only bridges (`MKT_CATS` "veh" + `mktV()`
      branches in mktInfo / mktPool / mktMake / mktHowTo / heldWhy / mktCollect / mktPic); tlx-vehicles.js answers through
      `VEH.mkt` (pool, info, why/tell texts, howTo, blocked, collect, pic). Wear, haggling and the 1-in-6 lemon are the
      marketplace's own. Collected at the seller's, the machine is set down in their yard (`spotNear`, generalised from
      forecourtSpot: 8-30 m out, dry, clear, level, facing away) at the real condition, a pickup with a quarter tank; you walk
      over and get in. Wear: a truck's cond already trims power (50% = 83%); the trailer now has `haul.cond` (missing = 100,
      every older save) and rolls heavier (`haulWear`, 50% = +30% rolling drag). Repair on the garage's Trucks tab ($20 / point
      truck, $4 / point trailer) within 40 m of the garage, which also mends tree dents. README "Vehicles"; Progression-map
      row for the pickup in LOOP.md. `x2_vehmkt.mjs` (34 asserts).
      Left: no wear look on the truck or trailer models (the listing photo shows specks); no Workshop-style "wear marks stay";
      a used pickup is always the blue Fjellvogn.

#### Design notes for 2.2 to 2.6 (worked out 10 Nov from reading the code; follow unless the code proves them wrong)
**P is the vehicle you are using.** The whole game reads `P` (camera, HUD, site detection, warmth, deliveries, bog,
reset, minimap), so a second vehicle does not get its own body: the *active* vehicle owns `P`, and every other owned
vehicle is a parked record `{ uid, id, x, z, yaw, fuel, cond, load }` in `TLX.state("vehicles")`. Swapping vehicles
= write P's pose, `GS.fuel` and `GS.load` into the record of the one you leave, read the other's into P / GS,
`restat()`. `VEH.cur` (in tracklayer.js) is `null` for the sled or the driver object of the active vehicle.
- **Nearest vehicle wins, on foot**: each frame on foot, if another owned vehicle is nearer to the walker than P
  (1 m hysteresis; not mid-mount, not with the winch line hooked, not in the tutorial, not indoors), swap to it. Then
  `mount()`, the on-foot hint, dig, GS.near and the sled pin all refer to the nearest vehicle with no other change,
  and Q / LB / GET ON keep working as they are. The hint names it: `keyHint("mount", "get in the pickup")`.
- **Hooks tracklayer.js needs** (keep them few, all behind `if (VEH.cur)`): `physStep` → `VEH.cur.core(dt)` instead
  of `physCore`; `restat()` → `VEH.cur.restat(ST)` overrides (fuel, burn, slots, coldMul for a heated cab);
  `updVisuals` → draw `sledRoot` and `towVisual` at the sled's parked pose (swap P's pose fields in and out round
  those lines), call `VEH.cur.visual(dt)`, take the first-person eye from `VEH.cur.eye()`; `rider.visible` false;
  `winchDef()` → null (the winch is the sled's); `towStep` skipped (the sled's rig stays with the sled until 2.5);
  `enterBog` / hint text say "stuck to the axles" not "bogged to the skis"; mount / dismount animations are the
  vehicle's (`VEH.cur.mountTick`), the sled's stay as they are.
- **Wheels on the snow field** (realism-first, the sled keeps the fell): per wheel read depth `d` and fresh `f`
  (`depthAt` / `freshAt`); sink = `d * (0.35 + 0.65 * (1 - pack))`. Rolling resistance rises with sink; past ground
  clearance (about 0.24 m) the belly drags hard. Traction is `mu * M * G` with mu about 0.4 on plowed or hard-packed
  ground, 0.22 in loose snow, 0.15 on ice. Ackermann steering from wheelbase, lateral grip capped by mu (it
  understeers on ice). Engine force beyond traction is wheelspin: it digs, and enough of it calls the game's own
  `enterBog` so digging (use), reset and the stuck UI all work unchanged. Each wheel presses a rut (a new small
  `pressSnow(x, z, r, k)` helper beside `stampAt`), so reversing out along your own ruts works, as in life.
  Thin lake ice goes through `thinIceStep` with the truck's mass. Open water sinks it: the existing dunk and rescue.
  Trees and buildings stop it (no ejection in a cab: damage to `cond`, shake, thud).
- **Tunables** in a `VEHICLES` table at the top of `tlx-vehicles.js` (id, name, cost, mass, power, fuel, burn,
  wheelbase, track, clearance, tyre radius, mu table, bed slots, cab warmth, hitch rating).
- **Model**: an extruded side silhouette with a bevel (not a stack of boxes), glass, four wheels that turn, steer
  and ride the ground one by one, lights that follow `updSky` like every unlit thing, a seated driver built with
  `makeWalker`. Getting in: walk to the driver's door, door opens, step up, sit, door shuts (realistic-animation
  rule: judge from still strips).
- **The passenger door** (beta fix 0364 #1, 19 Nov). `doorSide(R, P)` picks the door: 1 the driver's, -1 the
  passenger's when the driver's standing spot is in an obstacle or the water, 0 neither. The passenger side is the
  driver's keys mirrored (`mirKey`: x and yaw negated, limbs swapped) plus a slide across the seats (`slideKey`,
  1.15 s: two scoots, hips lift 8 cm, leading leg first, hands from the cushion to the wheel). The model's
  passenger door is the driver's geometry on a second pivot with `scale.x = -1` (`doorPivot2`, `R.door2`); the
  static door that was baked into the body is gone. The walk to either door still ignores obstacles (as before).
  Test: `x2_passdoor.mjs`. Not done: a truck parked against another vehicle (hulls are not in `obNear`).
- **Price**: the pickup is a mid-ladder buy (about the Trekker, $3,400 to $5,200): in today's winter it is only good
  on plowed yards, lanes and hard pack, and it comes into its own with roads (milestone 3) and summer.

### 3. Roads and traffic (`tlx-roads.js`)
- [x] 3.1 (v188) The network: streets in Kjøllefjord and the villages, roads between towns on sensible lines (graph +
      meshes), shown on the Map. Static first. `tlx-roads.js`: six routes (Kjøllefjord-Mehamn past the wind farm,
      Gamvik + Slettnes, Dyfjord, Skjånes, Lebesby, and the Ifjordfjellet fell road, shut for the winter) worked out at
      boot by A* on a 16 m grid (grade-shaped cost, 16 directions, sea/houses/boulders out, lakes dear, shared trunks),
      rounded, ending at a village's edge or beside a station's forecourt with a street to the middle. Winter state:
      plowed (yard hard pack at k 0.9, 3.2 m each side) except the fell road; trees cleared from the corridor; 831
      orange snow poles (one instanced mesh); village streets to every lit door; painted on the Map chart (shut road
      dashed). Nothing saved (same terrain, same roads). `TLXR.near/onRoad` for later slices. Test `x3_roads.mjs`.
      Not done here (later slices or follow-ups): no road surface mesh of its own (the plowed snow is the road), poles
      are not obstacles, no bridges (the Gamvik leg finds a land neck), the Kjøllefjord-to-station hop is a street.
      Beta fix 0123 (v191): the road bed is graded (`bed()`: profile smoothed + grade relaxed to 8%, side-by-side
      stretches share a height, 4 m ground grid cut/filled level to 6.8 m each side with ~1:1.6 banks, max 8 m, not
      under houses/boulders/stations/ice/sea, far mesh re-read via `api.world.terrain.refresh`), and the A* pays 20
      cells for a cell next to one of its last 16 (no V-spikes or hairpin legs closer than ~32 m). Test `x3_roadbed.mjs`.
      Beta fix 0127 (v194): a switchback tip turning > ~100 deg gets a loop of 16 m (or 13.5 m) radius out past the
      point (`bulbs()`: the legs stay put, road is added on the landing, so the climb isn't shortened; rounding the V
      inside was tried first and cut Lebesby by 800 m to 18-24%); `widen()` then eases any bend left under 13 m;
      bends under 26 m are plowed 2.6 m wider each side. Test `x3_hairpin.mjs` (min radius per route + a driver who
      slows for bends on fv888/lebesby/skjanes, no bog).
- [x] 3.2a (v197) Dynamic road snow: each open road is cut into 400 m stretches with their own snow (0 plowed .. 1 level
      with the snowpack), filled by the storm over each stretch (`WX.at` at its middle, 0.16 per game hour at full
      strength, nothing under ~0.3), setting how hard its legs are plowed (k = 0.9 x (1 - snow), 0.05 steps, re-read
      through the new `api.world.replow` = `plowRefresh` in tracklayer.js; `addLane` returns its legs). Refill lets the
      snow drift in at the storm's rate; the council plow (waits 0.75 h after the weather eases under 0.45 at the
      road's first end, then 5 km per game hour) cuts each stretch back at once. Snowed in at 0.35+: the chart repaints
      that stretch ice blue (casing painted once, a copy kept, colours redrawn over it on a change), a toast when the
      first road goes and when they're all open. A clock jump over 2 h (sleep, skip) finds them plowed. Saved in
      `x.sys.roads` (v2: `{ r: { id: { s, p, w } }, h, warned }`); yards, streets and the quay stay plowed. Test
      `x3_roadsnow.mjs`.
- [x] 3.2b1 (v201, tlx-roads v7, tlx-vehicles v17) Road warnings: the road graph (each route's waypoints joined by its
      stretch between them) finds a trip's way by road; each end anchors to a waypoint within 150 m, else the road
      within 60 m (at its distance along it), else a waypoint within 350 m, else it's sled country and never warns. A
      snowed-in stretch (or the shut fell road) on that way is appended to the compass row and the Jobs app row
      (`TLXR.trip/tripWarn`, cached per 30 m and per repaint). The Map app has a road legend (open / snowed in + count /
      closed, `TLXR.legend`, refreshed with the widget). The pickup's stuck line in snow on a drifted stretch, or on the
      fell road, is `TLXR.drift` ("The road's drifted shut. Wait for the plow or take the sled."), ahead of the driving
      tips in `stillWhy`. Test `x3_roadwarn.mjs`.
- [x] 3.2b2 (v202, tlx-roads v8) Scraped road surface: a stretch the plow cut (saved per stretch: `r[id].t`, the game
      hour it was last plowed; a sleep marks what it cleared) stays scraped while fresh (full to 8 h, gone by 20 h), clear
      of new snow (gone by 0.1) and cold (month temperature + 3 x weather, as the Weather app reads it: 0 at -3, full at
      -7: a clear November day 0.16, December to March clear 1). Wheel tracks are 0.8 and 2.4 m off the crown, ~0.3 m
      wide; between the ruts and the shoulders stay hard pack. `TLXR.scraped(x, z, lx, lz)` = track 0.5 + each ski 0.25
      by how squarely each sits in a rut -> `P.scr`: rolling drag + P.scr x (400 + 70 x speed) N (`SCR_DRAG`), sparks
      off the skis' front halves (carbide/ice skis more), a higher scrape in the hiss, "Scraped road" on the HUD. Old
      saves: never plowed, nothing scraped. Test `x3_scraped.mjs`. Not done: no visible dark wheel-track stripes on the
      road (the plowed snow is the road mesh); the pickup is unaffected (a scraped road is good for tyres).
- [x] 3.3a (v204, tlx-cars v1) Parked cars: `tlx-cars.js`. About half the lit doors (seeded per door, 24 on the
      Nordkinn across 10 places) get a car nosed in toward the house, 3.5 m out from the wall and 3.2-4.4 m to one side
      of the door, only where it fits (plowed ground yardAt >= 0.3, 5.8 m+ off a road, slope < 14%, clear of the sea
      and every obstacle). Eleven Norwegian colours, a third taller estates. Six instanced meshes for all of them
      (paint with per-car colour, glass, dark trim + wheels, lamps, roof/hood snow, drift): +6 draw calls. Three
      obstacle circles each (`o.car`, top = the roof, a jump clears one). Snow per car `b`: the storm fills it at the
      roads' rate (0.16/h at full, ramp 0.5-0.95); a dusting shows on roof and hood, a drift (flattened hemisphere)
      from 0.1, "buried" from 0.35, at 0.85 the car is hidden under a full drift. Owners dig out after their own wait
      once the weather at the car is under 0.45 (seeded: 1-10 h, a quarter 20-60 h), so after a storm some stand clear
      and some are still drifts. Clock jumps over 2 h are stepped through at the weather of the moment (72 h cap).
      Saved `x.sys.cars` = `{ h, c: { "x_z": [b, waited] } }` for snowed cars; older saves: all clear. `TLXC` for
      tests. Test `x3_cars.mjs`. Decisions: cars aren't on the Map; no cars at the stations/quay (doors only).
- [x] 3.3b (v205, tlx-cars v2) Option "Dig out buried cars" (`TLX.option digcars`, on by default). On foot within
      1.45 drift radii (1.95 x 3.15 m half-axes) of a car with b >= 0.35 the use control offers "dig out <owner>'s car
      (about $N)". It's the first `api.footx` provider: tracklayer.js `footX()` holds { use() -> {label, hint(), act},
      digging() }, asked by footUse / footAction (after the rig's tongue) and the #wnHint line, only with the sled free
      and never where the tackle shop / fish buyer own E (`FISH.ctxLabel()`: gameKey hands them E first). Use = FOOT.dig
      (the bog dig's crouch, no walking); use again, walking off, getting on or the option off stops it. b falls from b0
      (snow when you started) to 0 in 20 s (just buried) .. 40 s (full drift) game time; pay $40-90 on the same scale,
      owner's name in the toast, cash to GS.cash. Once per car per storm (`paid` until the weather there drops under
      0.45). An owner whose wait runs out mid-dig finishes it: no pay. Saved: `x.sys.cars.c[key]` gained [.., b0, paid]
      (older saves: none). Decisions: no shovel item exists yet, so all by hand (a later shovel can shorten digT); no
      Jobs row; owners are first names (seeded per door). Test `x3_digcars.mjs`.
- [x] 3.4a (v206, tlx-traffic v1, tlx-cars v3) A few drivers: `tlx-traffic.js`, option "Road traffic" (`traffic`, on).
      Cars drive the open roads' road part (first to last non-street point of each route; a street hop in the middle
      at 6 m/s on the crown) in the right-hand lane 1.6 m off the crown, at most 12.5 m/s, each point capped at
      sqrt(1.9 R) with a 1.6 m/s^2 braking profile both ways. A driver stops 7.5 m (centre to centre) behind anything
      within 2.3 m of its line ahead (cars, P, the walker, parked vehicles and the parked sled); 22 m short of a shut
      stretch (TLXR seg.shut), waits 10 s and U-turns (7 s half-ellipse across the road, 5.5 m forward swing); at a
      route end waits 4 s and U-turns, or out of sight (> 300 m) drives on into the village and respawns; held up 25 s
      by something that doesn't move: U-turns. The bubble: 6 cars (3 on GFX.low) placed on open, unshut road 600-1400
      m from you (220-1300 at boot), dropped and replaced past 1800 m. Solid: three r 0.95 circles; the sled/truck is
      pushed out and its into-car speed reflected x1.45 like a boulder (thud, cargoHit, a toast over 4 m/s, the car
      sits 3 s); the walker is pushed aside. 4 instanced meshes reusing the parked cars' shapes (`TLXC.geo`); lamps
      unlit, brightened by night from dayFactor. Nothing saved. `TLXT` for tests. Test `x3_traffic.mjs`.
      Not done (3.4b): wheels don't turn (merged into the trim mesh), no engine sound or headlight beams, cars don't
      pull out round a parked sled (they wait, then turn back), no crashes into you at speed (they always stop), no
      traffic on village streets, cars not on the Map.
- [x] 3.4b Traffic polish, split 12 Nov:
  - [x] 3.4b1 (tlx-traffic v2, tlx-cars v4) Pull out round a stopped obstacle + turning wheels + the hard stop (beta
        0159 #1/#7). A car stopped TRAF.passWait (3 s) behind something that isn't moving (your sled, a walker, a parked
        truck, a stopped car; never for the road's end or a drift, never on a street hop) checks the other lane
        (`laneClear`: nothing from 8 m behind to 110 m ahead, cars either way, you, walkers, parked things) and that the
        road's own limits leave room (obstacle + 9 + 12 m), then moves over at 1.4 m/s (angled into it, 1.5 m/s forward
        until most of the way over), creeps past at 5 m/s and moves back 9 m beyond it once its own lane is clear
        (stretches the pass for a queue). Met by something in the other lane mid-pass it stops; after 6 s it moves back
        in. No U-turn while passing. stopAhead looks down the lane it's heading for (`sh` = target lane - lane).
        Braking: max(3.2, 1.15 x v^2/2d) up to 8 m/s^2, so a walker 45 m in front of a car at 12.5 m/s gets 7.49 m
        (was 5.7). Wheels: a fifth instanced mesh (4 per car, rim + dark cross, faces flush with the body side at
        x 0.8) turned by the distance rolled (`c.roll`); the trim mesh lost its wheels (`TLXC.geo.trim/wheel`).
        `TLXT.place(id, s, dir, i)` places any car (car 0 still hides the rest), `TLXT.startTurn`, `TLXT.passes`.
        Test `x3_pass.mjs`; `x3_traffic.mjs` holds passWait off for its stop steps.
        Found, not fixed: from a low side view the driven cars look sunk to the sills: the near snow mesh's CPU
        heights read ~0.74 m above `surf()` on the open road (`x3_carsink2_probe.mjs`), so the lower body and most
        of the wheels are under the drawn snow (3.4a stills show it too; from above the wheels read). First item of
        3.4b2.
  - [x] 3.4b2a (v207, tlx-traffic v3) Beams, hum, and the sunk-car question. The "~0.7 m above surf()" reading was the
        probe's mistake, not the game's: the near snow patch's CPU positions are a flat y=0 grid (the vertex shader lifts
        each vertex to the snowTex height), so a raycast against it measures nothing. `x3_carsink3_probe.mjs` compares
        the patch's drawn heights (pdata = ground + depth, what the shader reads) with surf() over the whole 256 m patch
        and under a car: 0 of 10201 cells off by > 5 cm, before and after a natural recenter. Low stills
        (`x3_carsink_look.mjs`) show the cars on the snow with whole wheels; from a camera out past the plowed berm
        (0.47 m higher 3 m off the lane) the berm hides the lower wheels, which is real. Nothing to fix.
        Beams: a sixth instanced mesh, two soft additive cones from the headlamps (17 m, front faces only, vertex-colour
        fall-off, faint at the lamp) + `T.pool`, one mesh for all cars: an 11 x 15 grid per car laid on surf() each night
        frame 1.2-20 m ahead (follows rises and dips; a flat sheet sank into the first rise). Brightness = darkness
        (dayFactor 0.75 -> 0.3) x camera distance (full to 260 m, 0 by 520: additive light would glow through fog).
        Hidden by day (no draw calls). Hum: one voice on the game's audio master (mute/volume apply), the loudest car
        within 150 m: sawtooth + triangle through a low-pass at 32 + 4.4 v Hz, plus band-passed noise for tyre crunch,
        gain 0.11 x (1 - d/150)^2 x (0.45 + 0.55 v/12.5), x0.25 indoors; a watchdog fades it if the tick stops (option
        off, season card). api gained `audio()`. Test `x3_beams.mjs`.
  - [x] 3.4b2b (v208, tlx-traffic v4, tlx-cars v5) A car now and then on a village street to a door, then parked
        there as one of 3.3a's cars. At boot `homesPrep()` finds the parked cars a driver can reach (19 of 24 on
        Nordkinn): the nearest route street point (of up to 4 tried) in front of the spot, W.laneRoute from it to 5.5 m
        out in front of the spot (the lane 3.1's streets() plowed), then the straight nose-in; kept only if the whole
        drive (from the road's end, or 25 m up a street hop both ways, Chaikin-rounded) keeps the car's three r 0.95
        circles >= -0.06 m from every house, shed, tree and other parked car (the body's half width is 0.88). About 30%
        of those owners are out (`TLXC.setAway`: hidden, obstacle circles out of the grid via the new `world.dropOb`, no
        snow, no DIG, not counted buried). A driver nearing the road's end at street speed (or on a street hop, 8-30 m
        before the branch) takes a free spot there with chance 0.5; and every 110-220 game s, with you within 420 m of a
        free spot, a car bound for it is put on the road in 170-300 m back and >= 160 m from you (never over a shut
        stretch). Home drive: street speed 6 m/s, sqrt(1.9 R) round the corners, eases to a stop on the spot
        (1 m/s^2), stops 5.5 m behind someone in front (things beyond the spot ignored); held up 30 s with you > 120 m
        off it parks (or gives up if the spot itself is taken). Arrival: the parked car is back, the traffic car goes
        and turns up elsewhere 20 s later. It's the owner's car on the way (colour + size). Option "traffic" off: every
        owner home. Nothing saved (a reload picks who's out afresh; never a car under saved snow or paid this storm).
        Harness: `lib.mjs` launch() brings every owner home unless `process.env.TL_AWAY` is set (older scenarios pick
        parked cars by index). Not done: owners never drive OFF (a parked car
        pulling out and heading for the road); no cars on Kjøllefjord's own lanes beyond the routes' streets. Test
        `x3_home.mjs`.
- [x] 3.5 Semis in a few sizes with their own coupling. Option: storm closures and convoys on the fell road. Split 14 Nov
      (lane A) into three passes:
  - [x] 3.5a (tlx-semis v1, tlx-traffic v5) Semis on the roads: `tlx-semis.js` holds the sizes and their shapes, the road
        driver in `tlx-traffic.js` drives them. Three sizes inside the Norwegian 4.0 m / 16.5 m rules: `dist` (2-axle day
        cab + 10.5 m reefer box, 14.0 m), `haul` (3-axle high-roof sleeper + 13.6 m curtainsider, 16.5 m), `tank` (3-axle
        day cab + 11.6 m fuel tanker, 15.1 m); cab and trailer colours picked per lorry. TRAF.semi.n = 1 (low) / 2 (else)
        extra drivers after the cars (car indices unchanged). Same driver as a car but max 11 m/s, bends at 0.88x the car
        speed, pull-away 0.6 m/s^2, stopping with its bumper (`c.fro`) the gap short. The coupling: the kingpin sits on the
        tractor's fifth wheel just ahead of its drive axles, and each frame the trailer's axle point is pulled straight
        toward the kingpin until it is the trailer's wheelbase behind it (a tractrix), so it cuts inside a bend and
        straightens after; steer wheels turn from the yaw rate (Ackermann). Others see a semi as three points (tractor
        middle, trailer middle, a car-centre just ahead of its tail) so a car stops short of the TAIL and passes it whole;
        solid along its length (circles r 1.27 over tractor and trailer). A semi never U-turns on a two-lane road: at the
        end, a drift or something that won't move, it waits and is gone once you're 250 m off; it pulls out round a
        stopped thing moving back in only once its trailer is past; it never drives home to a parked spot. Lower, slower
        diesel note in the hum; "lorry" bump toasts. API: `TLXT.semiInfo(i)`, `TLXT.place(id, s, dir, i, type)`, `TLXS`.
        Test `x3_semis.mjs`.
  - [x] 3.5b A semi you drive. Split 14 Nov (lane A) into three passes:
    - [x] 3.5b1 (tlx-vehicles v19) The tractor unit, bobtail. NOT a `TLXV.addKind` kind: it is a second row in
          `VEHICLES` on the pickup's own wheeled physics (snow sink, traction, bog, ruts, the "why won't it move"
          toasts all carry over), because a kind with its own impl would have had to copy all of that. The row's extra
          fields are the pickup's old constants: `model` (builder), `dualX` (twin rear tyres, 6 wheel instances),
          `rimK`, `bed`, `brakeN`, `aero`, `lock`, `circles`, `belly`, `lamp`, `cab` (seat and door against the
          pickup's; the baked driver, steering wheel and door keyframes are offset by it, hips rising 0.9 m up the
          steps), `lic`, `fifthZ`. "Nordtrekk 4x2", $11,500, 7.2 t, 250 kW, 20 kN, limited to 25 m/s, 300 L at 2.4x
          the pickup's burn, 2 parcels in the cab, no ball (`hostPose` returns null without `hitchKg`). Licence: the
          Freight licence (`GS.lic.freight`), not a new CE school: SCHOOLS courses are flown on the school's sleds, a
          lorry course needs the trailer first, so a CE course is listed under 3.5b3. Not on Bytteboden yet. The
          model is `buildTractor` in tlx-vehicles.js (its own cab interior for first person), not TLXS's traffic
          tractor, whose cab is a closed box. Measured (`x3_tractor.mjs`): 8.6 m/s at 4 s (pickup 14.0 on the same
          road), 20 m/s at 12 s, 20 -> 0 in 46 m (3.9 m/s2), reverse 3.7 m/s, 0.5 m of powder: 0 m and bogged.
    - [x] 3.5b2 Semitrailers and the coupling (new `tlx-rig.js`, state id `rig`): two or three semitrailers (TLXS
          trailer shapes: box, curtainsider, tanker) stand on their landing legs at the Kjøllefjord quay and the fuel
          depot. Back the tractor's fifth wheel (`fifthZ`) under the kingpin (within 0.4 m and 10 deg, under 1.5 m/s):
          it locks with a clunk; on foot at the legs, use winds them up (and down again to unhook, anywhere flat
          enough). Coupled: the trailer follows on 3.5a's tractrix (`TLXT`'s follow rule, lifted into TLXS so both
          use it), reversing included, where it swings the other way; past 60 deg of articulation the tractor is held
          ("jackknifed: pull forward"). Its mass and rolling drag go into the tractor's `core` through the two hooks
          the sled trailer already has (`haulKg`, `haulDrag`: generalise them to "what is on this truck"), brakes
          scale with the trailer's axles, the chase camera backs off (`VEH.camTow`), the walker and the sled are
          stopped by it, the Map pins it, the save keeps where each trailer stands and what it is coupled to. Asserts:
          couple / refuse (too fast, too crooked, legs down = no drive), off-tracking on a bend, straight reversing
          holds for 20 m with small corrections, jackknife stop, uncouple and drive away, reload coupled and parked,
          pad and touch for the legs. Split 14 Nov (lane A) into two passes:
      - [x] 3.5b2a (tlx-rig v1, tlx-vehicles v20) The trailers, the coupling, the legs, the follow rule, the
            weight. As built it differs from the line above in four places. WHERE: not the quay or the fuel depot
            (no room to back a 14 m rig there) but plowed lay-bys beside the road, found at boot by `findBay`
            (first straight, level, clear 37 m of shoulder; `RIG.spots`): a box trailer (`kj`, TLXS `dist`, 7.2 t)
            257 m out on fv888, a tanker (`lb`, `tank`, 6.4 t) 150 m from Lebesby's end; the curtainsider row
            exists in `TRAILERS` with no spot yet. CATCH: 0.45 m, 10 deg, under 2.0 m/s (1.5 was hard to hold on
            a keyboard's all-or-nothing reverse); it re-arms once the fifth wheel has been 1.2 m clear. FOLLOW: the
            tractrix lives in tlx-rig.js (8 lines), not lifted into TLXS: traffic's copy works on route
            parameters, this one on the tractor's pose. HOOKS: not `haulKg`/`haulDrag` generalised but a second,
            general one beside them, `TLXV.addLoad(fn)` -> `{ kg, pin, drag, brakeN, hold }` per truck uid (whole
            mass as inertia, 24% of it on the tractor's tyres, the axles' rolling by their snow sink, 16 kN of
            brake per axle capped at 0.4 g of the axle weight, `hold` = legs down = parked); `TLXV.pose(uid)` gives
            a truck's pose whether or not you are in it. Legs are an `api.footx` provider (LEGS UP / UNCOUPLE),
            uncoupling refused on more than 8% of grade. Chase camera through `VEH.camTow`, Map pins on the
            vehicles layer, state `rig.t[spot] = { x, z, yaw, on, legs }`; a save naming a tractor that is gone
            loads with the trailer on its legs. Articulation is clamped at 60 deg (the trailer binds on the cab)
            but nothing tells the driver yet. Measured (`x3_rig.mjs`, 38 asserts): 14,400 kg coupled; 3.2 m/s
            after 4 s on a road with 10 cm of snow (bobtail 8.6); trailer drag 3.5 kN on 9.7 cm of sink.
      - [x] 3.5b2b The rest. Split 14 Nov (lane A) into two passes:
        - [x] 3.5b2b1 (tlx-rig v2, tlx-vehicles v21, tlx-traffic v6) Solid, jackknife, reversing. SOLID: each
              trailer is 6 circles (r 1.3, at most 1.9 m apart, nose to tail) in the game's own obstacle grid
              (`api.world.addOb` / `dropOb`, as the parked cars), moved with the trailer whenever it has moved
              3 cm, so the walker, the sled, the pickup and anything else that reads the grid meet it with no
              code of their own. tlx-vehicles' `collide` asks `TLXRIG.pass(o, uid, def)`: the lorry a trailer is
              coupled to passes all of its circles (the jackknife rule keeps the cab off it), another tractor
              unit passes only the front ones (within `RIG.frontPass` 3.6 m of the kingpin) and only while it is
              in line ahead of the kingpin, backing in. Road drivers: `TLXRIG.bodies(out)` adds the body's
              middle and a point 1.5 m ahead of the tail to tlx-traffic's `bodies()`, moving with your lorry.
              JACKKNIFE: past `RIG.jack` (60 deg) while backing up, the tractor is put back where it stood a
              frame ago and loses its rearward speed (`T.jkT`, view `jk`), toast "Jackknifed: ... Pull forward";
              the load hook's new `held` flag stops the lorry's own "can't find grip backing up" line. Going
              forward it stays the clamp (the trailer is dragged round; holding there would trap the player).
              Measured (`x3_rigsolid.mjs`, 20 asserts): walker 1.39 m from the centre line, sled stopped at
              2.82 m, tractor's centre at 4.45 m; 20 m straight back in 12 s with 19 taps of steering from a
              4 deg start, never past 4 deg; held within 0.04 m at 60.0 deg; a car stops 6.0 m behind the tail.
              Not done: a moving trailer is not itself stopped by houses or parked cars (only the tractor is);
              traffic does not collide with the body, it only stops for it.
        - [x] 3.5b2b2 (tlx-rig v3, tlx-vehicles v22; `x3_rigleft.mjs`) A rig left standing, the third trailer,
              lamps, numbers. LEFT: `left(T)` = away from its own lay-by (`RIG.triHome` 4 m) and nobody at its
              lorry's wheel (on its legs, or coupled to a lorry you swapped away from); such a trailer has a red
              warning triangle `RIG.triBack` 12 m behind its tail (nearer if that is water or an obstacle), and
              leaving a coupled rig toasts once per leaving. It STAYS COUPLED (decision: dropping it on its legs
              on a swap would strand it on a slope and undo the player's work). A lorry gone from the save
              (sold) leaves the trailer on its legs and says so. THIRD TRAILER: `mh`, the curtainsider (haul,
              6.8 t), at the Mehamn end of fv888; `findBay` now also wants the bay level along the trailer
              (`bayGrade` 5%; kj and lb did not move). LAMPS: unlit material driven from dayFactor in pose():
              0.55 by day, 2.15 after dark while coupled, 0.12 after dark on its legs. NUMBERS (asserted): the
              14.4 t rig reaches 21 m/s (76 km/h) on the most level 900 m of cleared road (13.3 at 10 s);
              at the bare tractor's 20 kN it could not start on a 9% road, so the row has `fmaxLow` 30 kN,
              used only with a semitrailer on: standing start on 9% makes 64 m in 14 s, on the steepest 80 m
              of open road (fv888, 12.5%) 60 m in 19 s; taken at 12 m/s it never drops under 7.3 m/s.
              Not done: the triangle is not an obstacle (traffic stops for the trailer's tail, 3.5b2b1), no
              pad/touch-specific text (the toasts name no control). 0206 #5 POLISH (a car vs a trailer on its
              legs in a lay-by) stays open. Original line, kept for reference:
            jackknife = the tractor held with "jackknifed: pull forward" (today only the clamp);
            the trailer as a solid thing (walker, sled, traffic and the tractor's own cab corners stopped by it:
            circles along its length as TLXT does for traffic semis, registered with whatever the parked cars
            use); straight reversing asserted over 20 m; a coupled trailer left behind when you swap vehicles or
            sell the tractor (today `hostOf` drops it on its legs only when the record is gone); a third trailer
            (curtainsider) at Mehamn or Ifjord; coupled rig top speed and hill numbers by script; the trailer's
            marker lamps at night (they take scene light only). Asserts as listed above for jackknife, reversing
            and solidity.
    - [x] 3.5b3 Trailer freight: Freight board rows for trailer runs between the road villages (pick the loaded
          trailer up at one yard, drop it in the other's), paid by road distance and weight, Jobs app rows, compass
          to the trailer then the yard. Used tractors on Bytteboden "Vehicles". Optional: a class CE course on a
          school lorry in place of the Freight-licence gate. Split 16 Nov (lane A) into two passes:
      - [x] 3.5b3a (v241, tlx-rig v4, tlx-roads v10; `x3_rigrun.mjs`, 40 asserts) Trailer runs. The "yards" are
            the three lay-bys (`T.bay`: the middle of the 22 m of plowed room in front of the lay-by's own
            trailer; `RIG.spots[].bay` names them). `offerFor(T)`: one run per trailer, from where it stands to a
            lay-by more than `RUN.minD` 300 m away, lay-by and cargo (`CARGO` by trailer type, 2.6-4.0 t) picked
            by a hash of trailer id, day and runs done; pay = `RUN.base` $150 + `RUN.perTKm` $26 x tonnes x km
            of road (`TLXR.tripDist`, new: the trip graph's distance), to $5. Measured: kj -> lb 4.2 km $495,
            lb -> mh 8.7 km $1,010, mh -> kj 4.5 km $625. Posted in the Freight app's new "Trailer runs"
            section (licence + an owned tractor; licence alone shows a note; no licence, nothing); TAKE, one
            run at a time, GIVE UP for nothing. The cargo's kg rides on the trailer (`loadOf`: inertia, pin
            share, axle drag and brake grip). Delivered when the trailer stands uncoupled within `RUN.dropR`
            40 m of the far bay; +10% (`RUN.bonus`) with both ends `RUN.clear` 4.3 m off the road's centre
            line. `left()` no longer puts a triangle behind a trailer stood clear of the road in ANY lay-by.
            Saved in `rig`: `run { id, to, cargo, kg, m, pay } | null`, `done`, `told` (one tablet notice);
            a run naming an unknown trailer or bay loads as no run. BRIDGES (tracklayer.js, general): `jobX()`
            (api.jobx: functions returning a `jobsList()` row; a row with `auto` leads the compass when
            nothing of the base game's is on: `ax` in `updGameHud`), `appX(id)` (api.appx: `{ html(), bind(el)
            }` sections, rendered by the Freight app above "Posted"), api.payMul / licensed / fmtTime.
            Loaded numbers (17.6 t, on a rail): standing start on 9% 27 m in 14 s; on the steepest 80 m
            (fv888, 12.5%) it does NOT get away ("Too steep to climb in this snow"); taken at 12 m/s it is
            over, never under 3.3 m/s. Decision: left as is (cargo kept to 4 t so the run-up always works);
            a beta tester should try stopping on that stretch mid-run. Not done: runs do not expire or come
            due; no condition/bond; the delivered trailer never goes home by itself; the tanker and
            curtainsider were not driven loaded; no pad/touch-specific text (cards are tablet buttons, the
            legs are the existing footx provider).
      - [x] 3.5b3b (v242, tlx-vehicles v23, tlx-rig v5; `x3_usedlorry.mjs`, 42 asserts) Used tractor units on
            Bytteboden "Vehicles". `MKTV.pool` lists item `tractor` for a Freight licence holder with
            `MKT_LORRY.need` 6 deliveries, under MAX_OWNED trucks (held orders of either truck now count), none
            already paid for; weight 0.6, 0.12 once you own one. WHERE (decision): a lorry can't be dug out of
            a cabin yard and the spots `spotNear` finds are unplowed, so a used one stands in the semitrailer
            lay-by nearest its seller (`TLXRIG.bays()`, which now carry `yaw`): `MKTV.sitesFor(item, sites)`
            keeps only sellers within `MKT_LORRY.r` 1500 m of a lay-by (11 of the seller sites today: 9 round
            Kjøllefjord 136-1105 m, Lebesby 172 m, Mehamn 504 m), and `collect` stands it in the bay's line,
            facing out, at the first of `MKT_LORRY.slots` (5, -3, 8, 1 m ahead of the bay's middle) that is
            clear of obstacles (the trailers are in the obstacle grid) and 7 m from your other machines; so
            two fit, and with none free the seller says the lay-by is full (`MKTV.noRoom`) and the
            marketplace retries as for a blocked yard. You still settle up at the seller's door; the howTo
            line, the paid toast and the keys toast name the lay-by and the distance, and the lorry is on the
            Map's vehicles layer like any truck. Price from the marketplace's own formula on $11,500: seen
            $6,100-$10,300. Photo: a drawn cab-over. BRIDGES (tracklayer.js): `mktMake` asks `VEH.mkt.sitesFor`
            (no site = no listing), `mktCollect`'s no-room nag asks `VEH.mkt.noRoom`. The garage's Nordtrekk
            row and `buy` know about a paid-for used one. Measured: it pulls out of the lay-by 15.7 m in 5 s.
            NOT built (both were optional): a class CE course on a school lorry (the Freight licence stays
            the gate), runs with a due time. Not done: no pad/touch-specific work (no new control: tablet
            buttons and the existing get-in); nobody drove one home by hand from Mehamn.
  - [x] 3.5c Option "Storm closures and convoys" (`convoy`, on): when a storm shuts the fell road (TLXR seg shut on the
        Kjøllefjord-Lebesby leg), traffic queues at the barrier; once the plow opens it, a convoy leaves behind the plow
        at fixed times (the real Norwegian kolonnekjøring): semis and cars in line, 30-40 km/h, gaps 30 m. The player can
        join at the back; leaving the line before the end is allowed but flagged on the Map. Map/compass show the
        barrier and the next convoy time. Split 16 Nov (lane A) into two passes:
    - [x] 3.5c1 (tlx-convoy v1, tlx-traffic v7, tlx-roads v11; `x3_convoy.mjs`) The barriers, the queue, the convoy
          times, the line. New `tlx-convoy.js` (state id `convoy`, nothing saved: the state follows from the saved
          road snow). CONVOY ROADS: a route row with `convoy: [end name, end name]` in tlx-roads' table: `lebesby`
          and `fv888` (decision: the Mehamn road crosses the same fell). GATES: found at boot by `findGate`, the
          first spot `CV.inset` 420 m or more in from each end of the road part that is driven at full speed for
          48 m either side (falls back to 9, then 6.5 m/s), off the streets, 45 m from any other road's line, 70 m
          from a lay-by; measured: lebesby 756 m and 840 m in, 2331 m apart; fv888 684 m and 540 m in, 3753 m
          apart. STATES per road: `open` -> `shut` (a stretch between the gates at TLXR's shut level) -> `wait`
          (plowed; `at` = the next full game hour at least 0.2 h off) -> `run` (dir = the side with the longer
          queue; its gate admits for `CV.joinT` 30 s, the far gate stays down; ends when no member is left between
          the gates, or after length / 10 m/s x 1.6 + 60 s) -> a second `run` the other way if the far side has a
          queue (`back`) -> `open`. Nobody queued at the convoy time: straight to `open`. TRAFFIC (hooks in
          tlx-traffic.js): `stopAhead` asks `TLXCV.stopFor(route, s, dir)` (why "gate", 7 m short of the boom; a
          driver already past the line, or leaving from inside, is not stopped); a driver standing at a gate, or
          behind one who is, has `c.gq` and neither pulls out nor turns round nor gives up; `spawn` skips
          `TLXCV.barred` (between lowered gates, 120 m either side); a member (`c.cv`) keeps to `CV.v` 10 m/s and
          `CV.gap` 30 m behind the member ahead (a floor: more than 4 m further back it may do `CV.close` 1.2x to
          close up, but everyone slows for the bends in turn; measured 44 m between two cars after 56 s on lebesby). `stopAhead` now also returns the car it stops for (`o`). SEEN:
          per gate a cabinet, a 7.9 m striped boom on a pivot (lifts for a driver leaving from inside), two unlit
          red lamps driven from dayFactor that flash in turn while it is down, a board with a canvas face (CLOSED /
          14:00 next convoy / NOW convoy leaving / WAIT convoy coming / OPEN); drawn within 520 m. TOLD: a toast
          within 80 m of a gate, once per state; the Map legend line and a red dot per lowered gate (tlx-roads:
          `R.paintX` painters, `R.repaint()`); `R.trip` gives why "convoy" with the note when the way crosses a
          plowed road whose gates are still down (snowed in keeps its own warning). Not built here (3.5c2): the
          plow truck at the head, the player as a counted member, the Map flag for leaving the line. Not done: the
          boom is not solid and nothing checks that the player waits; a driver between the gates when they close
          carries on to the drift and turns round as before; a convoy that meets a fresh drift mid-run crawls or
          stops at it by the old rules; nobody watched a full 2.3 km crossing (the scenario moves the line up).
    - [x] 3.5c2a (tlx-convoy v2, tlx-traffic v8, tlx-roads v12; `x3_plowlead.mjs`) The plow truck at the head.
          Split 17 Nov (lane A) from 3.5c2. THE TRUCK is one more `TLXT.cars` entry per convoy road (`plow: true`,
          after the semis, so car and semi indices are unchanged): tlx-traffic's road driver drives it, tlx-convoy
          decides where it is and draws it (a cab-over, a gritter body, an angled mouldboard on a push frame that
          drops 0.32 m while it leads, steered front wheels, twin rears, work lamps and tail lamps by dayFactor, two
          amber beacons flashing in turn on duty). The bubble never places, drops or sends it home; it ignores
          drifts and barriers, stops where `c.stopD` says, keeps under `c.vcap`, turns wider and slower
          (`turnT` 10 s, `bulge` 6.5 m), is seen by others at two points and is solid as four 1.3 m circles;
          a convoy member never pulls out round its plow. `T.put(car, routeId, s, dir)` places a car without the
          test hold. RULES. `shut` -> `wait` as soon as TLXR's council plow has set out since the road shut
          (`rt.outH`, or `st.p >= 0` after a reload) and the weather on the fell is under `CV.storm` 0.8: the road
          need not be plowed first, and while its gates are down TLXR leaves the stretches between them alone
          (`TLXCV.keeps`, asked in `snowStep`). In `wait` the truck is posted `CV.plowIn` 16 m inside gate 0,
          or gate 1 if you are within `CV.plowSee` 320 m of gate 0's spot (it never appears or vanishes in
          sight unless the convoy time forces it). CONVOY TIME: weather `CV.storm` or worse with the road still
          snowed in puts it back an hour; nobody queued and the road already clear: open as before; else `run`
          from the longer queue's side if the truck is there or can be moved there unseen, otherwise from where
          it stands (the other side gets the return run). LEADING: `CV.v` 10 m/s, `CV.vPlow` 7 m/s in a stretch
          it found at `plowAt` or more; `TLXR.plowSeg(id, s)` cuts the stretch `CV.plowAhead` 6 m ahead of its
          middle and stamps the plowed hour. 16 m short of the far boom it stops, U-turns across the road and
          is posted there facing back; the run ends when the cars are out AND the truck is posted; a queue on
          that side then gets the return run behind it. A run that times out (`len / vPlow x 1.6 + 90 s`) with
          the road still shut goes back to `wait` for the next hour. Road open: the truck is `free`, drives off
          along the road like a car and is gone `CV.plowGone` 300 m from you. UNSEEN PACE: a game hour is 50 s
          of play, so a truck driven at 7 m/s would keep a road shut seven to eleven game hours where TLXR's
          council plow (5 km a game hour) took about one. So while it leads no cars and is more than
          `CV.plowFar` 900 m from you it is moved by the clock at TLXR's `plowV`, cutting what it passes, never
          to within 900 m of you, and posted at the far gate without the turn; a clock put forward `CV.skip`
          0.02 h or more in one tick moves it wherever you are. Near you, or with cars behind it, it is driven.
          `CV.plow = 0` or the traffic option off: no truck, 3.5c1's rules (x3_convoy.mjs runs that way; x3_roadsnow
          and x3_roadwarn run with the convoy option off, they test TLXR's own plow). Measured: cut with the truck 6.0 m
          short of the drift's edge, 7.00 m/s in it, 9.6 m/s after, first car never nearer than 28.7 m (centre
          to centre) nor under 5 m/s once rolling, the stop 16.0 m short of the far boom; unseen it came on 1158 m
          in 16 s of play and stopped being moved 900 m from the player. From Kjøllefjord's quay both roads were
          open 1.5 to 1.75 game hours after they shut (x3_roaddrizzle's 4 h budget holds). KNOWN: with you in
          Kjøllefjord (the gates are 355 and 404 m from the quay) the truck's first few hundred metres are
          driven, so a road opens about a game hour later than before this slice; TLXR's council plow keeps
          setting out again while the kept stretches wait (harmless). NOT built: any snow
          thrown by the blade (no plume, no windrow: the stretch is cut whole, 400 m at a time, as TLXR's
          stretches are); the truck for milestone 4 to drive (this one is the council's). Not done: nobody
          watched a whole 2.3 km crossing (the scenario moves the line up); the U-turn of a 7.4 m truck on a
          6.4 m road swings its nose over the bank; fv888's truck is built the same way but only lebesby's was
          driven.
    - [x] 3.5c2b (tlx-convoy v3, script v244; `x3_convoyline.mjs`) The player in the line. Built 17 Nov (lane A).
          WHO IS IN: in any vehicle (not on foot), within `CV.youOff` 6 m of the road's centre line, facing the
          convoy's way (`Y.f * dir > 0.3`), within `CV.youJoin` 60 m behind someone in the line (`youJoin0` 90 m
          while the entry boom is up; the truck counts while it leads): "You fall in behind the car / lorry / plow
          truck", any time during a run, not only when the boom lifts. `youOn(G)` projects you on the route every
          tick the road is not open (a full scan of its points; two roads). COUNTED: the run's end test is
          `n === 0 && !Y.in`, so the far boom stays down for the return queue until you are `CV.youPast` 15 m
          out past it ("You are through with the convoy"); the boom lifts for you driving out from inside as it
          does for a car. With nobody left ahead you have `CV.youOut` 45 s to drive out. `G.tMax` still ends a
          run whatever you do. LEFT: more than `CV.youLeave` 80 m behind the one ahead, off the road or out of
          your seat, for `CV.youT` 3 s; or past the head of the line (the one you followed is still in it, behind
          you, nobody ahead); changing places inside the line is not leaving. Between the gates that sets
          `Y.flag {x, z, h}`: a flag pin "left the convoy" on the Map app (new generic `marks` layer:
          `TABLET.addLayer("marks", fn)` -> `{ x, z, name, col, glyph }`, drawn sharp at any zoom; a first
          version painted it into the chart and read as a smudge zoomed in), a legend line "<road>: you left the
          convoy", until your place along the road is outside the gates, you fall in again, `CV.flagH` 6 game
          hours pass or the option goes off; before the entry gate it is only a toast. Not saved. QUEUE OF ONE:
          standing (under 3 m/s) on the road within `CV.youQ` 60 m outside a lowered boom, facing in, you add one
          to that side's queue at the convoy time and when a return run is decided: alone at the far gate of a
          snowed-in road the truck comes through, turns and leads a return convoy for you. HINT: new bridge
          `rideX()` / `api.ridex` in tracklayer.js (a list of functions for the riding / driving hint line, after
          the base game's own): "CONVOY to Lebesby · 24 km/h (the line: 36) · 30 m behind the car · hold it
          there" (drop back under 18 m, close up over 45 m, "close up or lose the line" over 60 m; "the line is
          through: drive on out past the barrier"). No control is named, so nothing is scheme-specific.
          DECIDED: a lowered boom stops nobody, truck or sled (the default; the drift stops a truck). Nothing
          happens to a flagged player beyond the flag (no fine): left for Lemon if he wants a consequence.
          KNOWN: a car that comes up behind you at a lowered boom pulls out round you (3.4b1's rule) and queues
          ahead; the truck's U-turn at the far gate sweeps both lanes for 10 s with you 30-60 m behind it.
          Not done: you are moved by a puppet in the scenario (placed on the lane each 16 ms), nobody steered a
          sled or a pickup through a whole convoy by hand; fv888 runs the same code but only lebesby was tested;
          on foot / in a boat untested beyond the rule; no pad or touch run (the hint names no control).

### 4. Plowing solo (`tlx-plow.js`)
- [x] 4.1 The blade (Bytteboden / garage) and the plow truck: drop it, clear a lane, leave windrows.
      Design written 18 Nov (lane A), split into three passes. Nothing below is built yet.

      **What the code gives us (read 18 Nov, main at v244).**
      - Snow is two numbers per 25 cm cell: `f` the snowpack and `d` what stands now; `pack = 1 - d/f`. A yard or a
        road leg holds its cells at `f x (1 - YARD_K x y)` (0.15 f in a yard), and `refill()` eases every loaded
        cell back to that target (1/360 a second in calm, 1/45 in a full storm; a third of that where `c.g` is set).
        Chunks are not saved: a reload starts every cell at its target. So a cut that is to last must be a LEG
        whose `Y.k` is saved by its owner (road stretches in `x.sys.roads`), not cells.
      - `pressSnow` only presses down and only round a point; nothing raises `d` above `f` today. `packOf` and the
        wheel code clamp `1 - d/f`, so `d > f` reads as loose snow that deep, which is what a windrow is. The builder
        greps every reader of `c.d` / `depthAt` once (footStep, the sled's sink, `surf`, the snow shader's pack
        channel) before relying on it.
      - A wheel reads the cell 0.42 m ahead of it and the belly reads 1.5 m ahead of `P`. A blade that cuts ahead of
        the bumper therefore removes the sink and the belly drag without touching `core()`: the truck's limit
        becomes the push on the blade.
      - `TLXV.addLoad(fn)` already feeds `core()` a `{ kg, pin, drag, brakeN, hold }` per truck uid (the semitrailer
        uses it): `drag` is taken off the push and counted in the "stuck" test, `pin` adds weight on the tyres.
        `xLoad` returns the FIRST load that answers, so two loads on one truck would need it to sum (not needed
        while blades go on pickups and trailers on tractors).
      - `VEH.cur.use()` / `useLabel()` / `useHint()` are already asked by E, pad L3 and the touch pill `#tcE` (the
        boat's handline uses them); a wheeled truck's driver has none, so E in a pickup falls through to the horn.
      - `TLXR.plowSeg(id, s)` cuts a 400 m road stretch at once, stamps the scraped hour and repaints the Map
        (3.5c2a). `TLXR.near(x, z)` gives `{ route, d, s }`: the nearest route, the distance from its line (unsigned)
        and the metres along it; `ROADS.half` is 3.2 m.
      - `api.veh.tabs` is a list: a system adds a garage tab without editing tlx-vehicles.js.

      **Decided.**
      - New `tlx-plow.js`, state id `plow` (add it to x1_save's list): `{ v: 1, blades: { truckUid: { id, cond } },
        shed: [bladeId...], m: metres cut in all }`. The blade's up/down is not saved: a reload finds it UP. A blade
        whose truck is gone (sold, an old save) moves to `shed`.
      - No `TLX.option`: the blade is milestone content, not a suggested addition. The one option in this milestone
        is 4.1b's `plowtrip` (below).
      - Control: the truck's use control (`btn("use")`: E / L3 / the touch pill, which reads BLADE DOWN or BLADE UP)
        drops and lifts it. Cost: in a truck WITH a blade the horn is gone from that control (a bladeless truck
        keeps it). No new `BTN` row. The throw side (4.1b) is a HOLD of the same control, so every scheme has it.
      - Cells for the look and the grip now, road stretches for what lasts. Off a road a cut snows in again at the
        game's own rate and a reload forgets it and the windrows: accepted for 4.1, and why 4.2's driveways and lots
        are legs with their own saved `k`, like road stretches.
      - No pay in 4.1 (that is 4.2). Canon numbers untouched; the pickup without a blade drives exactly as before
        (`addLoad` answers null).

    - [x] 4.1a The blade on the Fjellvogn: buy and fit it, drop it, cut a lane, leave a windrow, feel the push,
          open a snowed-in road stretch. Scenario `x4_blade.mjs`. Split in two when built (18 Nov):
          - [x] 4.1a1 landed v245 (`tlx-plow.js` v1): everything below EXCEPT "ROAD CREDIT". Scenarios
            `x4_blade.mjs` (mechanics) and `x4_bladectl.mjs` (control on three schemes, save, frame time, stills).
            AS BUILT, where it differs from the text below. `BLADES.z` is 3.25 m ahead of the truck's CENTRE (the
            bumper is at 2.66; the text's 1.15 m ahead of the axle would put it inside the bumper). `BL.v2` is
            0.15, not 0.035: at 0.035 the truck's 8.2 kN ran 30 cm at 36 km/h; 0.15 gives 30 cm 5.5 m/s, 40 cm
            4.5 m/s, 60 cm 3.4 m/s (measured). New `BL.over` 9000 N per m2 of snow face above the mouldboard's top:
            without it a 1.0 m drift was 5.3 kN, inside the grip, and the truck pushed through; with it the drift
            stops it 1 m in. The windrow is three rows (`BL.rows` 0.8 / 0.6 / 0.35 m over the pack, each 0.8 m
            wide), what one can't take rolling to the next: one 0.8 m row read as a wall in the stills. The face
            depth is read 0.35 m AHEAD of the blade, so the push is there at a standstill. `stillWhy` says the
            blade's own line (a load may answer `why`). A truck standing IN deep snow with its blade dropped
            is stuck where it sits (its wheels are in snow the blade never reached; with the blade up 40 cm
            creeps 6 m, with it down the extra 1.9 kN bogs it): the hint says to start from cleared ground, and
            dropping it on the move in 30 cm works. Open for Lemon: is that too harsh a first minute with the blade?
            The blade-up prompt uses the depth over what the blade would leave (8 cm+), so a plowed street doesn't
            nag. No lift sound (sound is 4.1b).
          - [x] 4.1a2 landed (tlx-plow v2, tlx-roads v13): ROAD CREDIT. Scenario `x4_bladeroad.mjs` (driven
            out and back with the keys; the counting rules by a puppet). AS BUILT, where it differs from "ROAD
            CREDIT" below. The lane is the SIDE of the route's centre line the blade's middle is on (the route's
            own segment gives the side; `near` was not needed for it), not the way you are heading: heading would
            have credited a second pass over the very same strip. 80% is asked of EACH side, not of the two
            together (together, the stretch opened three fifths of the way back). A length is marked by the blade
            passing over it down and rolling forward, whether or not there was snow left to cut there (a part
            already bare must not make a stretch impossible to finish). `TLXR.plowSeg(id, s, quiet)`: quiet keeps
            the roads' own "the plow's been round" line from being said for the player's work and resets its
            `warned` flag. The hint shows the two sides as a share of what opens the stretch (80% marked reads
            100%). State gains `opened` (stretches opened; the Plow tab's foot line shows it). Marks are wiped by
            new snow (the stretch's level 0.1 over the lowest seen since they began) or when the level is 0.
            MEASURED (Dyfjord road, snowpack about 0.9 m): a stretch at 0.5 stands 57 cm on the crown and the
            pickup plows its 400 m in 104 game s at 15 km/h, back in the same; opened 93 m short of the end of
            the way back; after it the whole 5.6 m is at d/f 0.24 or under. A stretch at 0.9 (76-88 cm) stops the
            pickup 21 m in with the blade's own line, as the design meant: that road is 4.1c's truck's. Not
            asserted at 0.9 for that reason (`DEEP=1` prints it). What the cut cells do on a still-shut stretch:
            `refill` eases them back toward the stretch's level at a third of the calm rate, so the first side is
            still clearly cut when you come back (seen in the stills), and `plowSeg` -> `replow` cuts every
            loaded cell of the width at once.
            Open for Lemon (default built): a U-turn at the end of a stretch is left to the player (the road is
            6.4 m wide; the pickup needs a three-point turn or a lay-by).
          TABLE `BLADES`: `{ id: "b23", name: "Fjellskjær 2.3", fits: ["pickup"], cost: 1450, kg: 280, w: 2.3,
          h: 0.65, ang: 0.49 (28 degrees, so it clears 2.03 m: the pickup is 1.96 wide), z: 1.15 (m ahead of the
          front axle), leave: 0.15 (of f: the yard level) }`. `BL` tunables: `face` 2600 N per m2 of snow face
          (depth x cut width), `v2` 0.035 (the face term grows by 1 + v2 x v^2), `carryN` 900 N per m3 on the
          blade, `carryMax` 1.2 m3, `rowW` 0.75 m, `rowMax` 0.9 m over f, `backN` 300 N reversing with it down.
          Reasoning for the numbers: the pickup's grip is about 7.8 kN on hard pack plus the blade's 280 kg on the
          front tyres; 30 cm of powder is a 0.61 m2 face, 1.6 kN standing and 3.0 kN at 18 km/h (steady work);
          60 cm is 3.2 kN standing and 5 kN at 14 km/h (a crawl); a 90 cm drift with a full blade is past the grip
          (take bites, or it is the plow truck's job). Tune to those three outcomes, not to the constants.
          GARAGE: a "Plow" tab (`api.veh.tabs.push`): per owned pickup "Fit the Fjellskjær 2.3" with the price, or
          "Take it off" (to the shed, refit free); the truck must stand within 60 m of the garage, and the row says
          so when it does not; no pickup: one line pointing at the Trucks tab. `api.garageRefresh()` after.
          BRIDGES. tracklayer.js: two hoisted functions beside `pressSnow`, both in `api.world`:
          `bladeSnow(ax, az, bx, bz, leave)` cuts every cell within 0.75 x CELL of the segment a-b down to
          `f x leave`, sets `c.g` (slow refill), returns the m3 removed; `heapSnow(x, z, r, vol, cap)` raises the
          cells in a disc by `vol` shared out, never past `f + cap`, sets `c.g`, returns the m3 placed. tlx-vehicles.js
          (bump its `?v=`): `TLXV.addUse({ use(R), label(R), hint(R) })` asked by a wheeled driver's new
          `use` / `useLabel` / `useHint`, `TLXV.onModel(fn(R))` called when a truck's model is built (and at once
          for those already built), `TLXV.runtimeOf(uid)`.
          EACH FRAME (tlx-plow `tick`), for the truck you are in with its blade down, on the ground, moving forward
          over 0.3 m/s: sweep the blade's line from where it was last frame to where it is now in steps of half a
          cell and `bladeSnow` each; the removed volume joins `carry`; all of `carry` that fits is laid with
          `heapSnow` just outside the blade's trailing end (the right-hand side, as the council's truck throws),
          `rowW` wide; what does not fit (cap reached) stays on the blade up to `carryMax` and the rest spills
          straight ahead of it. Lifting the blade, or stopping, drops the carry as a pile in front. The load it
          reports to `addLoad`: `kg` and `pin` 280 whenever fitted; `drag` = face term (mean depth over the cut
          line, read BEFORE the cut) + carry term while cutting, `backN` reversing with it down, 0 with it up.
          A plume off the trailing end with `api.emit`, more of it over 8 m/s.
          ROAD CREDIT. While cutting within the road's half-width of a `TLXR` route line, mark a 10 m bin of the
          stretch for the LANE you are in (`near` has no side, so the lane is the way you are heading along the
          route: up it or down it; a blade clearing 3 m or more marks both).
          A stretch with 80% of its lane-bins marked is `TLXR.plowSeg`'d (snow 0, scraped hour, Map repaint) with a
          toast naming the road. So the pickup opens a stretch by going out and coming back, and 4.1c's truck in
          one pass. Bins are not saved and are cleared when the stretch is credited or its snow rises again.
          A convoy road counts too: the convoy rules already open a road they find clear.
          SEEN: built in tlx-plow.js onto the truck's group: an A-frame from under the bumper, a lift arm and ram,
          a curved mouldboard in three strips with a steel cutting edge, two marker rods with orange tips, two plow
          lamps on a bar over the bonnet (unlit materials driven from `dayFactor`, never glowing by day or dark
          when the truck is parked). Down is 0.3 m lower, eased over 0.5 s. Parked trucks show their blade too.
          TOLD: a line on `api.ridex` in a bladed truck: blade up, standing or slow in 8 cm+ of snow:
          `keyHint("use", "drop the blade")`; down: "BLADE DOWN · 14 km/h · cutting 32 cm" with
          `keyHint("use", "lift it")`, and "the blade is full: lift it or ease off" at `carryMax`.
          ASSERTS for `x4_blade.mjs` (exit 1 on any): fresh game has the state and no blade; fitting takes $1,450
          once, refit is free, the model is on the truck; blade UP into a 40 cm field the truck stops or bogs
          within the distance x2's tests show today (base line unchanged); blade DOWN beside it, 40 m or more in
          the same game time at 3-7 m/s; behind it the centre line and both wheel tracks are at or under 0.2 f
          with `packOf` 0.9+ across 1.9 m; right of the cut, 1.2-2.2 m off the line, `d - f` is 0.10 m or more;
          left of it within 0.02 of before; volume laid within 25% of volume cut while nothing is capped; steady
          speed falls from plowed lane to 30 cm to 60 cm; a 1.0 m drift from a standstill moves it under 3 m in
          6 game s and no bog toast lies about why; one pass along a stretch set to 0.9 leaves it shut with about
          half its lane-bins, the pass back opens it (`s[i]` 0, `t[i]` stamped, status open, the toast recorded as
          it shows); blade up along another stretch changes nothing; the control under all three schemes (E, pad
          button 10 on an Xbox and a DualSense id, the pill pressed with a PointerEvent and reading BLADE DOWN /
          BLADE UP) and the hint naming `btn("use")` for each; a bladeless truck still sounds the horn; reload
          with it fitted and down: fitted and up; a save with no `x.sys.plow` loads; frame time blade down vs up
          printed, on the low preset too. Stills, looked at before landing: the truck side-on and three-quarter
          front, blade up and down, noon and night; the cut and its windrow from a tilted high camera
          (ground-relative height, 35 degrees or more off vertical) and from the cab.
          NOT in 4.1a: the throw side, a solid blade, wear, sound, the plow truck, used blades, pay.
    - [x] 4.1b Working it properly. Split in three when built (18 Nov, lane A):
          - [x] 4.1b1 landed v246 (tlx-plow v3): THE THROW AND THE BACK-DRAG. Scenario `x4_bladework.mjs`.
            AS BUILT. A press with the blade down is no longer decided at once: `toggle` notes the time and
            `tick` decides it, lifting when the control is let go inside `BL.holdT` (0.5 s, wall clock) and
            slewing once when it is held that long (`slew`: r -> l -> s -> r, a toast, saved as
            `blades[uid].throw`; what rides on the blade drops as it swings). The held state is one new api
            field, `useHeld()` (E in `keys`, a pad's L3, the touch pill's `on` class): the only tracklayer.js
            change. So a tap lifts on RELEASE, a frame or so later than before. The mouldboard is its own
            group on a pivot (`B.S`, built square, eased over `BL.slewT`); the cut, the depth line and the
            windrow use the eased angle `B.a`, so a blade in mid-swing cuts what it covers. SQUARE: holds
            `BL.carrySq` 2.4 m3 (a slewed blade 1.2), the excess off both ends in one 0.8 m row each side; on
            a stop (1.2 s) or a lift the load is a heap `BL.stackR` 0.9 m across and up to 1.2 m over the pack
            just ahead of the blade (two fifths of it over the middle, so it is a heap and not a puck; the
            design's 1.2 m3 "straight carries everything" would have filled in 2.4 m of 30 cm snow). The
            truck will not push through its own heap (the over-the-blade term): back off and stack beside it.
            BACK-DRAG: reversing over 0.3 m/s with it down cuts the cells the blade passes to `BL.backLeave`
            0.49 of the pack (a level, so a second pass over the same cell takes nothing more: "60%" as a
            share per pass would have converged on the full cut), pulls up to 1.2 m3, then rides over the
            rest; the drag is `backN` + half the face term + the carry. The pulled snow is laid when the truck
            stops, lifts or drives forward, as a heap centred 0.45 m AHEAD of the blade's line (physically it
            lies behind the blade; laid there, the front wheels would climb into it on the way out and the
            blade could not reach it: accepted simplification). Open for Lemon (default built): the pill
            still reads BLADE UP while down, with the hold named only in the hint line.
            MEASURED (30 cm field): throw left 34 m in 8 game s at 5.5 m/s, windrow crest 0.8 m over the pack
            1.45-1.95 m LEFT of the line, the right untouched, 18.8 m3 cut = laid; square fills to 2.4 m3 in
            about 5 m, then 0.5 m rows off both ends, 4.0 m/s, a 1.2 m heap on stopping; back-drag 5 m pulls
            0.62 m3, the strip behind the blade left at 0.49 of the pack, a 0.86 m heap under the blade.
            BETA FIX 0223 #1/#2 (tlx-plow v4, `x4_blademenu.mjs`): `busy()` (Settings, the garage, the god
            panel, the death card, the tablet) makes `toggle` do nothing and `tick` drop a pending press.
            Open for Lemon (default built): with the TABLET up the blade can't be worked on any scheme (touch
            already had no pill there); the other reading is to let keyboard and pad drop/lift it behind the Map.
          - [x] 4.1b2 The solid blade and its wear. Split in two when built (18 Nov, lane A):
            - [x] 4.1b2a landed (tlx-plow v5): THE CUTTING EDGE. Scenario `x4_bladewear.mjs`. AS BUILT.
              `blades[uid].cond` (100 new) loses a point every `BL.wearM` 250 m of CUTTING (forward or
              back-dragging, only while snow comes off: `vol > 0`; rolling with the blade down over a cut
              lane costs nothing). Under `BL.ragged` 30, `leaveOf` gives `BL.raggedLeave` 0.3 of the pack
              instead of the blade's 0.15 (the back-drag's 0.49 is over both, so unchanged); one toast on
              crossing 30 and " · worn edge, a ragged cut: mend it at the garage" in the BLADE DOWN hint
              from then on. Plow tab: the Take-off row gives "Cutting edge N%"; a "Mend the cutting edge"
              row appears from one whole point of wear, `BL.mend` $6 a point (0 to 100 is $600), within
              60 m of the garage like fitting, and with less cash than the whole job it mends the points
              the cash covers. The shed keeps each blade's edge in `shedC`, beside `shed` (same order;
              `tidy` keeps them in step and clamps 0-100; an old save's shed blades are whole). No
              `plowtrip` yet, so trips do not wear it. Numbers picked, not canon (open for Lemon, default
              built): 250 m a point means about 17 km of cutting from new to ragged, or six road stretches
              out and back per $100 of edge.
              MEASURED: 38.9 m cut = 0.1555 points; a good edge's lane d/f 0.157, a ragged edge's 0.303.
            - [x] 4.1b2b landed (v247, tlx-plow v6, tlx-vehicles v25): THE SOLID BLADE, ITS TRIP AND ITS SOUND.
              Scenario `x4_bladetrip.mjs`. AS BUILT. SOLID: `TLXV.addHull(fn(R))` (new, tlx-vehicles) lets a
              system add one hull circle to the truck you drive, with `pass(R, o)` and `hit(R, hit, o, nx, nz)`
              hooks; the blade's is 2.13 m across (what the slewed blade clears + 10 cm) and reaches 3.75 m
              ahead of the truck's middle (the bumper: 2.98), blade up or down. TRIP, option `plowtrip` (on):
              blade fully down, over `BL.tripV` 4 m/s, closing at 1.5 m/s or more on an obstacle flagged
              `rock`, `log` or `car` -> the truck keeps `BL.tripKeep` 0.6 of its speed, the edge loses
              2 + 0.75 per m/s over 4 (8 at most), a thud, shake, ten sparks, one line (2.5 game s apart)
              naming the thing and the speed; `B.trip` then makes the circle let rocks, logs and cars through,
              so the thing meets the BUMPER at the speed left (the truck's own dent rule applies there), the
              mouldboard is drawn folded 0.6 rad forward, cuts nothing, and the hint says to back off; it
              springs back (a clunk) 0.45 s after nothing trippable overlaps the circle. Anything else (walls,
              trees, posts, a sled, a semitrailer), a slower truck, a lifted blade or the option off: plain
              hull. NOT built: the "kerb" of the original text (Kjøllefjord's curbs carry no obstacle, so
              there is nothing to trip on; a blade down a curbed street just plows it). SOUND: one looped
              noise voice on the game's audio (`api.audio()`, as the traffic hum), gain and band by speed, by
              the snow under the edge (`B.cut`: bare = loud and high, 25 cm+ = dull) and by `TLXR.scrapeF`;
              `api.thud` clunks when the blade lands, comes up, or springs back. SPARKS: new api field
              `spark` (the sled's ski sparks); on a stretch where `TLXR.scrapeF` is over 0.05, `BL.sparkN`
              5 a metre x the scrape factor, along the edge. Also beta 0227 #1/#2: the Plow tab floors the
              percentage under 30 (29.6 no longer reads "30%: worn ragged") and `condOf` clamps 0-100.
              MEASURED: rock at 9.1 m/s: 9.10 -> 5.54 m/s, edge 100 -> 94.1, truck 100 -> 97.6% (the bumper
              at 5.5); option off, same run: stopped at the blade, edge untouched, truck 97.6 -> 91.8%. At
              3.6 m/s: stopped at the blade, nothing lost. Scrape 2.1 kHz at 1.3 m/s to 2.5 kHz at 6.6 m/s
              on bare ground (gain 0.02 -> 0.10), 1.0 kHz gain 0.03 into 26 cm, 4.2 kHz on a scraped stretch.
              Open for Lemon (defaults built): the trip numbers (4 m/s, 60%, 2-8 points) are picked; with the
              option off the blade's own hits dent the TRUCK by the ordinary rule.
          - [x] 4.1b3 Doors and used blades. Split in two when built (18 Nov, lane A):
            - [x] 4.1b3a landed (tlx-plow v7, tlx-vehicles v27): USED BLADES ON BYTTEBODEN. Scenario
              `x4_bladeused.mjs`. AS BUILT. The hook is `TLXV.addMkt(handler)` (tlx-vehicles): a handler
              `owns(item)` and then answers pool / info / why / tell / howTo / blocked / payWhy / noRoom /
              collect / pic / sitesFor for it; `MKTV` hands every question about such an item over, and
              leaves it out of the three-truck count and of `heldRefund` (a foreign item's `blocked` means
              "not right now", never "refund it"). No tracklayer.js change. tlx-plow's `MKB` lists item
              `blade:b23` while you own a pickup, have 6 deliveries, and own fewer blades (fitted + shed +
              paid for) than pickups; weight 0.7 inside Vehicles. The listing's condition IS the cutting
              edge (`edgeOf`: 0.72 = 72%), so the marketplace's own lemon rule (real 42-60% against 65-90%
              advertised) is a worn edge, its "It's 45%, not 80%" line is true of the edge, and the card
              prices the mend ("a new edge is $168 at the garage"). Asking price by the marketplace's own
              rule: about 65-76% of $1,450. COLLECTED in a truck it fits (`blocked` otherwise: "It weighs
              280 kg and bolts to a truck's frame: come in the Fjellvogn", so on the sled the Jobs app and
              the compass do not send you there): a bladeless pickup gets it bolted on at the door; a
              bladed one takes it to the shed (`shed` + `shedC`). A blade with `factory: true` (4.1c's) is
              never listed. Open for Lemon (defaults built): the blade reaches the shed at once from a
              bladed pickup (no "load in the bed, drive it to the garage" leg); a player with a blade for
              every pickup never sees one (no spare-blade collecting).
            - [x] 4.1b3b Doors: built as 4.2b2 (v252, tlx-plow v14; see there): a windrow laid across a door spur (`KIT.doors` lanes) is counted per door
              for 4.2's complaints. Nothing a player sees until 4.2 reads it, so it may be built as the
              first part of 4.2 (decide when 4.2's design is written). Scenario `x4_bladedoors.mjs`.
            ORIGINAL TEXT: a windrow laid across a door spur (`KIT.doors` lanes) is counted
            per door for 4.2's complaints; used blades on Bytteboden under Vehicles (a hook in tlx-vehicles'
            `MKTV` for foreign items: pool, info, collect at the seller's door into the truck you came in).
            Scenario `x4_bladeused.mjs`.
          ORIGINAL TEXT (18 Nov design): HOLD the use control 0.5 s with the blade down to change the throw: right ->
          left -> straight (straight carries everything and stacks it where you lift: for yards). Back-dragging:
          reversing with it down cuts at 60% and pulls the snow with it (away from a door). The blade is solid
          (one more hull circle while fitted) and, option `plowtrip` (on): at over 4 m/s a rock, kerb or parked car
          trips it: a thud, the truck checked, `cond` down. `cond` wears with metres cut and trips, shows on the
          Plow tab, is mended at the garage per point; under 30 it leaves a ragged cut (`leave` 0.3). A scrape
          sound by depth and speed, sparks on a scraped road stretch. A windrow laid across a door spur
          (`KIT.doors` lanes) is counted per door for 4.2's complaints. Used blades on Bytteboden under Vehicles
          (a hook in tlx-vehicles' `MKTV` for foreign items: pool, info, collect at the seller's door into the
          truck you came in). Scenario `x4_bladework.mjs`.
    - [x] 4.1c The plow truck. Split in three when built (18 Nov, lane A):
          - [x] 4.1c1 landed (tlx-plow v8, tlx-vehicles v28): THE TRUCK AND ITS BLADE. Scenario
            `x4_plowtruck.mjs`. AS BUILT. `VEHICLES` row `plowtruck` "Nordtrekk Brøyt 4x2": the tractor's
            chassis and cab through `buildTractor` (the fifth wheel is drawn only when the row has `fifthZ`;
            `body: "gritter"` adds a hopper, tail board, spinner and beacon bar in the council truck's
            proportions), so the first-person cab is a real room. NOT the convoy's `buildPlow` meshes exported:
            those are loose meshes with no cab interior, door or baked parts, which `runtime()` needs. No
            `fifthZ`, so nothing couples to it or treats it as a tractor unit. 9.8 t, 330 kW, 40 kN at the
            wheels, top 22 m/s, Freight licence, $16,800, one of the three trucks. `BLADES` row `b35`
            "Brøytskjær 3.5" (`factory: true`, fits it only, 900 kg, 3.5 m clearing 3.1 m, mouldboard 1.15 m,
            `z` 4.5): per-blade `rows` (four, 1.15 / 0.95 / 0.65 / 0.4 m over the pack), `carry` 3 m3 (6 square),
            `whyN` 32 kN, `mz` (where its push frame meets the truck). `tidy()` gives every owned plow truck
            its blade (also next frame after buying: `tick` re-tidies when the truck count changes) and a
            factory blade never goes to the shed; `fit` / `unfit` refuse it; the Plow tab shows it "Fitted"
            and offers the mend; `MKB.pool` already skipped `factory`. The model is the pickup's blade drawn
            K = h / 0.65 times taller on a wider frame with a push plate and no lamp bar. One pass marks both
            sides (`BL.both` 3 m against the 3.09 m it clears). No tracklayer.js change.
            MEASURED: 60 cm 7.2 m/s (26 km/h; the pickup 3.3 m/s), 30 cm 9.7 m/s (35 km/h); the 60 cm lane
            cut to 0.15 of the pack across 2.5 m+, windrow 1.14 m over the pack and 2 m wide on the right,
            left untouched, 103.5 m3 cut = laid; a 12 m drift of 90 cm met at 13.3 m/s: through, slowest
            6.9 m/s; Dyfjord road stretch at 0.9 (85 cm on the crown): driven down the middle at a mean
            5.6 m/s, opened 306 m along it in the ONE pass; blade up in 40 cm: 5.5 m in 8 s; turning circle
            11.2 m at the truck's middle (about 16 m between banks with the blade).
            Open for Lemon (defaults built): the horn is gone from the use control on this truck for good
            (its blade never comes off); the numbers (9.8 t, 330 kW, $16,800 from the design) are picked.
          - [x] 4.1c2 landed (v249, tlx-plow v9, tlx-vehicles v29): THE GRITTER. Scenario `x4_gritter.mjs`.
            AS BUILT. `BLADES` row b35 gets `hop: 3000` (kg; the hopper belongs to the truck, and the plow
            system knows the truck by its factory blade), `GRT` holds the numbers. Saved: `blades[uid].hop`,
            `grit: { "routeId:stretch": { h: [game hour each 10 m length was last gritted], s0 } }`, `gritKg`.
            The control: on a truck with a hopper a press with the blade UP is now decided like one with it
            down: let go inside 0.5 s the blade drops (on release, not on press), held it starts / stops the
            spinner; blade down, the hold slews as before (so the gritter is switched with the blade up and
            runs on while you plow). NOT the design's "the hold cycles throw -> grit": that would put the
            gritter behind three slews and stop it being used with the blade up, which is how a hard road is
            gritted. Spreading: 0.4 kg a metre rolled (over 1 m/s, wheels on the ground), stamped on the 10 m
            length under the spinner (3.4 m behind the truck's centre) when that is on a road stretch whose
            snow level is 0.3 or less, or any level with the blade down and cutting. Grip: `TLXV.addGrip`
            (new, tlx-vehicles.js: a factor on `muS` once a frame, `R.grip`), 1.35 on a fresh length, full
            for 6 h, gone at 10 h, and faded out by new snow on the stretch (+0.03 to +0.1 of its level).
            DEVIATION: "raises mu on ice and scraped stretches" is built as "raises mu on any gritted road
            length": a scraped stretch costs a truck no grip today (3.2b2 touches only sleds) and lake ice
            is not a road stretch. Hopper: filled on the Plow tab by the kilo ($50 a tonne, what the cash
            covers, 60 m rule), empty on a new truck (so 4.1c1's numbers stand), its kg ride on the truck
            (`load()`), the heap in the hopper follows the level and the disc turns (both moved from the
            baked model into tlx-plow's), grit flies as `api.muck` (new bridge: `emitMuck`). The spinner
            stops when the hopper is empty or you leave the cab; not saved. Hint: `gritHint`.
            MEASURED (Dyfjord road, hard): 172 m driven with the keys laid 69 kg (0.4 kg/m) and stamped 19
            lengths, none ahead, none beside the road; the plow truck (300 kg aboard) from 14 m/s: 20.7 m
            -> 17.9 m (13% shorter; its brakes, 52 kN, cap the gain: with a FULL hopper the gain is small);
            a pickup from 12 m/s: 15.1 m -> 12.5 m (18%); 1 / 1 / 0.5 / 0 at 0 / 5 / 8 / 10.5 h; 0.61 with
            6 points of new snow, 0 with 12.
            NOT DONE: no pay (4.2); sleds and AI traffic feel nothing; no sound for the spinner; no mark on
            the road or the Map (the hint's share is the only read-out); the council's plow does not scrape
            grit off; one grip factor for the whole truck, read at its centre.
            Open for Lemon (defaults built): the control (hold with the blade up) and the numbers (3 t,
            $50 a tonne, 0.4 kg/m, +35% for 6-10 h).
          - [x] 4.1c3 landed (v250, tlx-vehicles v30, tlx-plow v10): USED ON BYTTEBODEN by the lorry rules.
            Scenario `x4_plowused.mjs`. AS BUILT. NOT through `addMkt`: a foreign item is by definition left
            out of the three-truck count and of `heldRefund`, and the lay-by code (`baySpot`, `bayNear`) is
            tlx-vehicles' own. Instead `MKTV`'s lorry branches ask `isBig(item)` (the row's `model` is
            "tractor": too big for a yard) where they asked `isLorry` (a fifth wheel), which stays for the
            words; item `plowtruck` in the pool under the tractor unit's conditions (Freight licence, 6
            deliveries, a lay-by, none already waiting, under three trucks), weight `MKT_PLOWT` 0.3, 0.06
            once you own one. Its own `MKT_V.plowtruck` reasons and lemon tells, its own photo (the tractor's
            cab with the hopper, spinner, beacon bar and blade, drawn at 0.86 to fit). `payWhy` now also
            refuses a second lay-by truck of the SAME kind while one waits (tractor units too: the pool
            already kept it off the board, a listing already open could still be paid). The blade: `collect`
            marks the record `used: 1`, tlx-plow's `tidy()` gives such a truck its factory blade at the
            TRUCK's condition instead of 100 and deletes the mark (so a wiped plow state later gives a whole
            blade, as for any old save); the stat line says "cutting edge N%" with the ad's or the inspected
            figure. Hopper empty. No tracklayer.js change.
            MEASURED: ask $11,140 at 73% and $11,570 at an advertised 86% (new $16,800); the lemon (real
            50%) inspected: $9,835; 106 listings in 12,000 draws against 184 tractor units, all at the 11 of
            18 seller sites within 1.5 km of a lay-by; mend of a 73% edge $162.
            Open for Lemon (defaults built): the edge equals the truck's condition (no separate roll); the
            hopper is always empty; weights picked.
          ORIGINAL TEXT: A `VEHICLES` row (wheeled, the tractor's defaults): "Nordtrekk Brøyt 4x2", licence
          `freight`, about 9.8 t, its 3.5 m blade and gritter body from the factory, $16,800 new on the Trucks tab
          (above the tractor's $11,500 and the Aurora E: it is a company's capital), used on Bytteboden by the
          lorry rules (a lay-by, the Freight licence). Model: the council truck's geometry from tlx-convoy.js's
          `buildPlow`, exported and repainted, not copied. Its blade is a `BLADES` row (`w` 3.5, fits it only, not
          sold apart) and marks both lanes; the same drag terms against four times the grip give 60 cm at
          25 km/h. The gritter: a second use (the HOLD cycles throw -> grit on/off) lays grit that raises `mu` on
          ice and scraped stretches for some hours (a per-stretch value in this system's state). Counts against
          the three-truck limit. Scenario `x4_plowtruck.mjs`: one pass opens a stretch; a 90 cm drift taken at a
          run; the U-turn room it needs; all three schemes.
- [x] 4.2 Plow app: municipal routes, driveways, lots, the hotel forecourt; pay by metres and promptness; a
      contract at risk when left unplowed. Jobs app rows.
      Design written 18 Nov (lane A), split into three passes.

      **What the code gives us.** The roads keep snow per 400 m stretch (`rt.st.s[i]`), the council's plow sets
      out on a road `plowWait` h after the weather eases and clears it at 5 km a game hour, and a sleep or skip
      over 2 h finds every road plowed. The blade's road credit (`opened(r, i, sn)` in tlx-plow.js) already knows
      when the player has opened a stretch and how much snow was on it. `api.jobx` takes Jobs rows,
      `api.TABLET.register` an app, `monday(week)` the weekly settle. Off the roads nothing lasts but a leg with a
      saved `k` (4.1's "Decided").

      **Decided.** Everything stays in `tlx-plow.js` and its state `plow` (no new system id). The app is "Plow"
      (hidden until you own a blade or hold a contract). Pay is per piece of work, at once, in cash (an hour of
      plowing must beat an hour standing still); Monday only writes the statement and lets a warning lapse. No
      retainer. Convoy roads (fv888, Lebesby) are not tendered: their snow between the barriers belongs to the
      convoy's own plow truck (3.5c2a).

    - [x] 4.2a landed (tlx-plow v11, tlx-roads v14): THE PLOW APP AND THE KOMMUNE'S ROAD CONTRACTS. Scenario
          `x4_plowapp.mjs`. AS BUILT, where it differs from the text below: nothing in the rules. Bridges in
          tlx-roads.js: `TLXR.hold(id)` (set by tlx-plow, asked in `snowStep` before the council's plow sets out;
          the "drifting shut" line says "It is on your plow contract" when every shut road is held), a route's
          `convoy` flag, and a Jobs target with `isSnow` is not warned about its own snowed-in road
          (`tripWarn` / `tripNote`). No tracklayer.js change. State in `plow`: `con`, `conBan`, `conLast`,
          `conPaid`, `conH`. The clock per stretch is `due[i] = [hours, was shut]`; a jump of the game hour over
          `ROADS.skip` (2 h) is a sleep to the contract as it is to the roads. The council's truck after a warning
          is the roads' own plow with the hold let go (`cover`), so it still waits its 0.75 h for the weather.
          MEASURED: Dyfjord road 2.0 km / 5 stretches ($502 the whole road), Gamvik 2.5 km / 7 ($620), Skjånes
          5.8 km / 15 ($1,444); a stretch opened at 1 h on the clock $100, at 6 h $69.
          NOT DONE: no retainer and no penalty in cash; HAND BACK is free even with a shut stretch on the clock
          (it dodges a warning: POLISH for a later pass); the app's buttons were pressed by DOM click with the
          touch layout on, pad focus through the tablet's own `data-tf` kit was not driven; a contract road's
          Map colour is the roads' own.
          Open for Lemon (defaults built): the numbers ($0.25 a metre, 3 h / 8 h, three warnings, a week's
          ban); convoy roads are not tendered; pay is at once, not on Monday.
          BETA FIX 0246 #1/#2 (tlx-plow v12, `x4_plowfile.mjs`): the "HAND BACK is free" NOT DONE above is done.
          `conRec { routeId: { strikes, due } }` is the kommune's file on a road you no longer hold: SIGN picks
          its warnings up (and `clean` starts false, so the first Monday strikes nothing off), `conStep` keeps
          the filed clocks running until the stretch is cleared or slept through, `conQuit` gives a warning
          when a stretch has been shut `lateH / 2` (4 h) or more and the kommune's truck is not out already
          (`TLXPL.con.quitCost(id)`; the card warns first), the third by that route bans like any other and
          drops the file. Open for Lemon (default built): 4 h as the line where walking away costs a warning.
          ORIGINAL TEXT:
          Each open road that is not a convoy road (Dyfjord, Skjånes, Gamvik) is a contract in the app: SIGN with a
          blade fitted to a truck you own, HAND BACK any time. While you hold a road the council's plow stays home
          on it (`TLXR.hold`, asked in `snowStep`). A stretch is DUE at `PLC.due` (0.12) of snow; its clock runs
          only while the weather over it is under the council's own `plowWx` (nobody is asked to plow in the
          storm). Opening a due stretch with your blade pays `PLC.perM` ($0.25) a metre, $100 a full stretch, in
          full inside `fullH` (3 h) of the clock and falling to half at `lowH` (8 h); a stretch under the due
          level pays nothing (the 4.1a2 line stays). AT RISK: a SHUT stretch whose clock passes `lateH` (8 h), or
          one you slept through (the skip plows every road), is a warning: the kommune's own truck opens the road
          this once, unpaid. Three warnings and the road is taken back and not tendered to you for 7 days. A
          Monday with no warning that week strikes one off. A due stretch never shut that waits 24 h is plowed by
          the council without a warning. Told: a line when a contract road first comes due, one at half the late
          time, the warning, the pay in the opening line. Jobs app: one row per contract road with work on it
          (compass to the nearest due stretch; followed by itself only at the wheel of a bladed truck). Monday:
          a statement per road (metres, pay, warnings) in the app and a notification.
          ASSERTS: fresh game no contract and the app hidden; with a blade the app lists exactly the non-convoy
          open roads; SIGN without a blade refused; signed: the council's plow does not set out on that road and
          does on another; a stretch comes due -> line, Jobs row with its target on the stretch; opened by the
          plow truck inside 3 h pays $100 x payMul, at 6 h between half and full, cash and week's total move, the
          line names the pay; a stretch under the due level pays nothing; a road not under contract pays nothing;
          clock does not run in a storm; late: warning 1, the council's truck opens it, no pay; three warnings:
          gone, banned, SIGN refused, the council plows it again; a sleep (skip) through a shut stretch is one
          warning, not one per stretch; Monday: statement, a clean week strikes a warning off; reload keeps
          contract, clock and warnings; junk in the saved state does not throw; HAND BACK returns it to the
          council; SIGN / HAND BACK pressed in the app on a touch layout; x1_save knows no new id.
    - [x] 4.2b Driveways: door spurs (`KIT.doors`) as private customers with their own saved leg `k` that snows in,
          a per-door price, the 4.1b3b windrow count across a door and the complaint it raises, back-dragging
          from the door. Scenario `x4_driveways.mjs`. Split in two when built (18 Nov):
          - [x] 4.2b1 landed (v251, tlx-plow v13): DRIVEWAYS AS PRIVATE CUSTOMERS. Scenario `x4_driveways.mjs`.
            WHAT THE CODE SAID. A grid house's door spur is 2-3.5 m long and lies wholly inside the house's own
            yard disc, its door apron and the street (HW 2.4): there is nothing of it a truck could plow, and
            letting the door's ground snow in would undo G1's "walk to a door on hard pack" for a player who
            only delivers parcels. So the drive is its own strip BESIDE the house: 3.2 m wide, from the street's
            edge back along the wall, 6-10 m, on whichever side is clear of the neighbour's wall, sheds, wood
            piles, lamps and the spots parked cars use (`drvBuild`, grid doors only, at most `DRV.max` 8, the
            same every boot; a second drive in the same gap between two houses is skipped).
            DECIDED. (1) Only a drive you have TAKEN ON snows in: its owner shovels it until then, so a game
            that ignores plowing is unchanged, and the door apron never drifts. (2) The snow is real: one
            bridge in tracklayer.js, `DRIFTS` / `addDrift(pts, r)` (api.world.addDrift): a leg whose `k`
            (0..1) takes that share off the plowing `yardOf` gave the cells under it; kept out of `YARDS` so
            lane pickers and the curb builder never see it; `replow(legs)` after a change, as the roads do.
            The saved level is `drv[key].s`, applied in steps of 0.05, so a reload finds the snow. (3) Clearing
            is the road credit's rule in small, by marks and not by reading cells (cells of a loaded chunk
            rise to their new level only at snowfall's rate, so cells would read "clear" before any work):
            1 m lengths under the blade's middle, forward or back-dragging, 80% of them. (4) Money: $12 +
            $3 a metre ($30-42), x payMul, full inside 4 h of the clock, half at 12 h; at 12 h or a sleep the
            customer shovels it: no pay, a miss; 2 misses and he is gone 7 days; a paid clearing takes a miss
            off; DROP is free. No cash penalty anywhere. (5) One Jobs row for all due drives (`plowdrv`),
            Map pins on the `marks` layer, one Monday statement line (`conLast` entry with `n`).
            MEASURED: 8 drives 29-84 m from the quay, 9.8-10 m each ($41-42); 3 h of storm -> level 0.48,
            the mid cell settles at 33 cm instead of 9; one pass up it at 2 h pays $42, at 8 h $31.
            NOT DONE: villages (non-grid doors have no street point to measure from); the curb ribbon still
            runs across a drive's mouth (visual only: `townRoads` opens curbs for `YARDS` r <= 2.2 lanes and
            is built before the expansion boots); pad focus on the TAKE ON / DROP buttons not driven by a
            scenario (pressed by DOM click with the touch layout on); no customer walks out to shovel, the
            drive is simply clear.
            Open for Lemon (defaults built): the numbers; that only taken-on drives snow in; 8 customers.
            BETA FIX 0250 #1 (tlx-plow v15, `x4_drivemarks.mjs`): the marks of a drive part cleared are saved
            with it: `drv[key].mk` (a "0110..." string, a character a 1 m length) and `ms` (the level they
            began at). `DV.marks` is the copy in memory, read back from `mk` the first time the blade or the
            hint asks after a reload. New snow over `BL.rise`, a paid clearing, the owner's shovel, a sleep and
            DROP forget both (`drvUnmark`); `tidy` drops marks that are not a 0/1 string or sit on a drive
            with no snow, and marks of the wrong length are not believed.
          - [x] 4.2b2 landed (v252, tlx-plow v14): THE BLADE'S SNOW AT DOORS. Scenario `x4_bladedoors.mjs`.
            WHAT THE CODE SAID (a probe, 18 Nov). The original premise, "the windrow you leave across a door
            when you plow the street", does not happen in the world as built: Kjøllefjord's streets and every
            village street stay plowed whatever the weather (they never hold snow for a blade to throw), and
            of 62 lit doors only 12 stand within 10 m of a road stretch that can snow in (most on convoy
            roads). What DOES put snow on a door: a pile pushed along a street (dragged out of a drive, a
            square blade's stack) throws its windrow 1.7-3.3 m to the side, which from the right-hand lane is
            exactly the front yards' walks; a heap left where a back-drag stops; the plow truck's fourth row.
            DECIDED. (1) Count what the blade LAYS, wherever it came from: `heapAt()` tells `winLay()` every
            m3 (rows, spills, stacks, back-drag heaps). (2) Zones: every household's front walk (door to
            street edge on the grid, 4.5 m elsewhere; 1 m each side; 58 of them, the store and the church
            left out) and the first 2.6 m of each of the 8 drives. (3) The truth is the snow cells: a zone
            the blade laid in is measured as the m3 standing over what its ground settles to
            (`api.world.restCell`, new on the api); 0.3 m3 blocks, under 0.12 is clear, so any way of
            clearing it counts. (4) Within 9 m only the riding hint speaks; drive on and it is a complaint
            with a clock (3 h, stopped in a storm). Cleared: forgotten. Left or slept through: the household
            digs it out (the cells are cut), `winC`++, and a household with a drive takes it personally: a
            miss if the drive is yours (the drives' own two-miss rule), 72 h of not asking if it is not
            (`drvSulk`). Three complaints in a week: no new TAKE ON before Monday. No cash. (5) The mouth of
            your own snowed-in drive is the work site: not counted until the drive is clear. (6) Cells are
            not saved, so a complaint saves its m3 and the heap is laid again when you are next within 45 m:
            a reload does not clear a door. (7) Option `plowdoors` (on): off drops every complaint and
            counts nothing. Bridges in tracklayer.js: `heapSnow` marks its cells `c.g = 2` (a cut puts 1
            back) and `plowRefresh(legs, keep)` leaves those standing when tlx-plow's drives change level:
            before, a drive going back to plowed ground flattened every heap in the 8 m chunks it touched.
            MEASURED: a 2.1 m3 pile in the street pushed past a door from the right-hand lane leaves 0.59 m3
            across the walk; one nose-in pass from the street leaves 0.00.
            NOT DONE: a heap left in the street itself is nobody's complaint (4.2c: where the heap may go);
            the roads' own `replow` still flattens heaps beside a road stretch whose level changes; nobody
            is seen shovelling; back-dragging does not clear a walk (it leaves 49% of the pack, deeper than
            a walk's hard pack: the text tells you to nose in and cut); near a rental flat's door
            (tlx-housing) that system's line takes the riding hint and the blade's whole line, this one
            included, is not shown (first line wins in `rideXHint`: a base-game hint question, logged).
            Open for Lemon (defaults built): 3 h, three complaints a week, 72 h, that a customer's walk
            counts as a miss on the drive; that households with no drive only add to the week's count.
    - [x] 4.2c Lots and the hotel forecourt (the hotel's is a `LOTS` row the day 7.2 builds one): areas (cells counted inside an outline, saved as legs), the square
          blade's stacking, where the heap may go, pay by area and promptness. Split in two when built (18 Nov):
          - [x] 4.2c1 landed (v253, tlx-plow v16): LOTS PLOWED BY THE SQUARE METRE. Scenario `x4_lots.mjs`.
            WHAT THE CODE SAID (a probe, 18 Nov). There is no hotel yet (7.2, lane B). Of the plowed yards in
            Kjøllefjord, on 2 m squares a truck can reach: the sled park at the trailhead 67 of 88 (18 m from a
            street), the helsesenter's forecourt 35 of 60 (16 m), the garage's forecourt 50 of 124 in three
            pockets between the pumps, the shed and the sign (not a truck's work), the depot yard and the store
            and church fronts mostly street (which never holds snow). So: two lots.
            DECIDED. (1) The place lists its lots: one bridge in tracklayer.js, `LOTS` / `api.world.lots`
            (`{ id, name, who, x, z, r }`, pushed by whoever builds the yard: `sledCountry`, the helsesenter), so
            a later region or the hotel adds a row and no Nordkinn constant sits in tlx-plow.js. (2) As a
            drive: only a lot you have TAKEN ON snows in (a disc of `addDrift` over the yard, `lot[id].s` in
            steps of 0.05), due at 0.12, the clock stopped in a storm, full pay inside 4 h and half at 12 h, at
            12 h or a sleep it is dug out (no pay, a miss; 2 misses and it is gone 7 days; a paid clearing
            takes one off), DROP free, no cash penalty, blocked by the doors' three complaints like any TAKE
            ON. (3) The work is AREA, by marks and not by reading cells (4.2b1's reason): the lot is cut into
            1 m squares, kept where the ground is plowed today, 1.2 m clear of walls, posts and parked
            machines, 2.6 m from a parked car's spot and off the streets; with the blade down and moving
            (forward or back-dragging) the squares under points 0.5 m apart along the blade's edge, 0.5 m in
            from each end, are marked: a 2.3 m blade marks 2-3 columns a pass, the 3.5 m one 3-4. 80% of the
            squares clears it. (4) Pay $25 + $0.45 a m2 a truck can reach, x payMul, at once. (5) The squares
            cut are saved with the lot (`mk`, `ms`, as 0250 #1 did for drives) and new snow over `BL.rise`
            forgets them. (6) One Jobs row for all due lots (`plowlot`), a Map pin each (glyph L), one Monday
            statement line ("Lots"), a Lots section in the Plow app under the driveways (`pat:` / `paq:`), the
            share done in the riding hint and on the lot's card.
            MEASURED: sled park 274 m2 ($148), helsesenter 135 m2 ($86); 3 h of storm -> level 0.48, a square
            near the middle settles at 34 cm instead of 9; the forecourt cleared by 7 of 9 passes 2 m apart
            (the first, along its edge, marks 11 squares; 4 passes cut half); at 8 h it pays 75%.
            NOT DONE: where the heap may go (the windrows stay standing in the lot and nobody minds: 4.2c2);
            the garage's forecourt (too cluttered) and village yards; no hotel forecourt; pad focus on TAKE ON
            / DROP not driven by a scenario (pressed by DOM click with the touch layout on); nobody is seen
            digging; a lot's squares are marked once a frame, so over about 70 km/h a square could be skipped.
            Open for Lemon (defaults built): the numbers ($25 + $0.45 a m2, 4 h / 12 h, 2 misses, a week);
            that the helsesenter's forecourt, where you wake after a crash, may be one of them (a blackout
            is a sleep to the lot: its owner digs it out, a miss).
            BETA FIX 0257 #1/#2 (tlx-plow v17, `x4_dropfile.mjs`), lots AND drives (the drives had the same
            hole). DROP then TAKE ON wrote a fresh record: a miss was wiped, and a lot or drive about to be dug
            out was reset for nothing. Now: (1) a DROP while it is SNOWED IN is its owner digging it out by
            hand, a miss like the 12 h one (the card of a snowed-in drive or lot of yours warns before you
            press, "and it would be the second time" when it would); (2) misses go on file for a week
            (`lotRec` / `drvRec { key: { miss, until } }`, `fileDrop` / `fileTake` / `fileOf` / `fileTidy`):
            TAKE ON inside the week picks them up, the card of one that is not yours shows the chip; (3) the
            miss that makes two loses it for the week as any other (`lotOff` / `drvOff`). A clear one with
            no miss is still handed back for nothing; no cash anywhere. The snow itself is still cleared by
            the owner on a DROP (0257 #2's "comes back still snowed in" was not built: the owner really has
            dug it out, and that is what the miss is for).
            Open for Lemon (defaults built): that a DROP in the middle of a storm (clock not yet running)
            counts as a miss too; a week as the file's life.
          - [x] 4.2c2 Where the heap may go. Split in two when built (18 Nov):
            - [x] 4.2c2a landed (tlx-plow v18): A LOT'S HEAP. Scenario `x4_lotheap.mjs`.
              WHAT THE CODE SAID (a probe, 18 Nov). With the pickup's 2.3 m blade throwing right, passes side by
              side that throw onto ground already cut leave 9.9 m3 standing in the middle of the helsesenter's
              forecourt at the cut; the same passes worked the other way roll one windrow ahead of them (32 m3 in
              the sled park by the seventh pass) and the next pass puts it over the edge. So the rule has
              something to bite on and a way to never meet it. `plowRefresh(legs, keep)` already leaves heaped
              cells (`c.g === 2`) standing when a lot goes back to the yard's level.
              DECIDED. (1) The MIDDLE is every reachable square more than `LOT.bank` (2.5 m) in from the rim,
              or within `LOT.door` (4 m) of a door: 86 of 135 squares at the forecourt, 183 of 274 at the sled
              park. The rim band, the ground no truck reaches and everything outside is the bank. (2) At four
              fifths cut (`lotCut`) the ground goes back to the yard's level and `lotHeap` measures what stands
              in the middle more than `hEps` (12 cm) over what it settles to. Under `heapOk` (1.5 m3): clear,
              paid, exactly as 4.2c1. Over: HELD (`st.hp`, with `hv` m3 and its middle of mass `hx`, `hz`):
              a line, the riding hint (`lotLine`, blade up or down), the card (HEAP IN THE MIDDLE), the Jobs row
              ("Bank your heap in ..."), the Map pin; the clock runs on; measured again whenever the blade has
              cut or laid snow there (and every 10 s near it); under the limit it pays by the clock at that
              moment. (3) Left 12 h, slept through or DROPPED it is shifted by hand (`lotShovel`): a miss, by
              the rules a snowed-in lot already has. (4) New snow over `BL.rise` fills it in: no longer held,
              marks forgotten. (5) Cells are not saved: a held lot's heap is laid again from `hv` / `hx` / `hz`
              when you are next within 45 m (the doors' way). (6) Option `plowheaps` (on): off pays at the cut,
              and pays a lot held at that moment. No tracklayer.js change, no new state key outside `lot[id]`.
              MEASURED: the forecourt cut the wrong way: 9.9 m3 held; three passes back through it towards the
              west rim: 0.7 m3 left in the middle, 8.2 m3 standing in the bank and beyond, paid $86 in full at
              3.1 h. The sled park worked towards the rim: held at pass 7 (32 m3), clear and paid $148 at pass
              8 of 11 with no going back. `lotHeap` costs 1.1 ms on the sled park.
              NOT DONE: the bank does not know the lot's way in (a heap on the rim across the lane from the
              street is allowed); snow thrown onto parked sleds or against a wall counts as banked; the heap
              laid again after a reload is one round pile at the old middle of mass, not the old windrows; no
              warning BEFORE the cut that a heap is building (cut and uncut ground settle to different levels
              until then, so the measure would mislead); pad focus on the card's buttons still not driven by a
              scenario; `x4_lots.mjs` runs with the option off (its passes go the wrong way round by design of
              4.2c1), and the beta's `x4_lots_break.mjs` fails 2 asserts on main as well since the 0257 fix
              (it expects the old free DROP): left for the tester to rewrite.
              Open for Lemon (defaults built): 1.5 m3, a 2.5 m bank, 4 m round a door; that it is a miss when
              left, not a smaller pay.
            - [x] 4.2c2b landed (v254, tlx-plow v19): A HEAP LEFT IN THE STREET. Scenario `x4_streetheap.mjs`.
              Beta fix 0263 #1/#2 (tlx-plow v21): a length is measured and shovelled `STR.join` (2 m) into each neighbour on its
              own street (`q.t0`..`q.t1`, nothing past a street's end), `strDup()` keeps a heap on the line to one complaint, and
              the option switched on again (`SN.off`) re-measures the lengths within `STR.back` (150 m). Scenario `x4_streetjoin.mjs`.
              WHAT THE CODE SAID (a probe, 18 Nov). Kjøllefjord has 7 streets, 770 m of centre line
              (`TOWNG.lines`), plowed 0.9 out to 2.5 m from the line and never under snow, so whatever stands
              in one was laid by a blade. The real ways it gets there: a square blade's bladeful let go where
              the truck stops (2.4 m3 carried, 2.95 m3 standing with the overflow off both ends), a back-drag's
              heap, a lifted blade's pile. A blade throwing right lays its first row 2.0-2.9 m from the truck's
              centre: from the right-hand lane (0.7 m off the line) that is the verge, and a zone 2.0 m wide
              still caught the row's inner edge (1.0 m3 left after two honest passes), so the lane is 1.8 m.
              DECIDED. (1) The place lists its streets: one bridge, `api.world.streets` = `TOWNG.lines`, each
              line now `[ax, az, bx, bz, name]` (Nygata, Kaigata, Fjellveien, Skolegata, Depotgata, Kirkegata,
              Storgata); no Nordkinn constant in tlx-plow.js. (2) `strBuild` cuts each street into lengths of
              about 12 m (65 of them), `STR.hw` 1.8 m each side of the line. (3) `heapAt()` tells `strLay()`
              every m3 the blade lays; it goes to the ONE length it stands in (crossings overlap), which is
              then measured the doors' way (`strMeasure`: m3 over `restCell` + 5 cm, with the middle of mass).
              `STR.block` 0.5 m3 is a heap; under `STR.clear` 0.2 it is gone. (4) Within 9 m of it only the
              riding hint speaks; driven on it is the kommune's complaint: a line, a Jobs row (`plowstr`, its
              target the heap), a Map pin, a Streets section in the Plow app, the app's badge, and a clock of
              `STR.lateH` 2 h, stopped in a storm. (5) Left or slept through, the kommune's own truck clears
              it (`strGone`): ONE warning for all the heaps cleared in that go, on the road contract held
              longest (`conStrike` with a lead line; the third takes the road back as ever); with no contract
              `strBan` = 72 h in which `conSign` refuses every road. (6) Cells are not saved: a complaint
              saves `v`, `h` and where it stood (`x`, `z`), and the heap is laid there again within 45 m.
              (7) Option `plowstreets` (on): off drops every complaint, counts nothing, ignores `strBan`.
              State in `plow`: `str`, `strC`, `strN`, `strH`, `strBan` (built by `strTidy` for an older save).
              MEASURED: 2.95 m3 left by a square blade in Skolegata; one pass in the right-hand lane throwing
              right leaves 0.60 m3, the pass back the other way 0.00; a 1.4 m3 heap left 2 h of calm is
              cleared by the kommune (0.00 m3 after); three such with a contract held take the road back.
              NOT DONE: village streets (tlx-roads `sg.street` legs are not in `api.world.streets`); the rows
              thrown onto the verge may land on a front walk (4.2b2's complaint: that is the puzzle of where
              the heap may go, but nothing in the hint says which side is free); nobody sees the kommune's
              truck come, the heap is simply gone; a heap nobody's blade laid (none exists in play) is not
              counted; the warning does not look at which road is nearest; the street names are on no sign
              and not on the Map; pad focus on the Streets rows not driven (they are not buttons).
              Open for Lemon (defaults built): 0.5 m3, 2 h, the warning going to the contract held longest,
              3 days of no tender without one; the seven street names.
              MILESTONE 4 (plowing solo) is done with this slice. Next for lane A: 5.4 plow drivers.
            ORIGINAL TEXT: A lot is not clear while the blade's own snow stands in its
            middle: measure what stands over the rest level inside the outline (`winMeasure`'s way) less a
            bank band along the rim away from doors, and hold the pay until it is under a limit; the square
            blade's stack and the back-drag are the tools. A heap left standing in a street (4.2b2's NOT
            DONE) is the kommune's complaint. The hotel forecourt is a `LOTS` row the day 7.2 builds a hotel.
            Scenario `x4_lotheap.mjs`.

### 5. Staff (`tlx-staff.js`)
- [x] 5.1 Staff app: applicants (name, village, wage, experience; traits hidden), expiry, hire.
      Design (lane B, 14 Nov): `tlx-staff.js`, saved `x.sys.staff` = `{ seq, next, apps: [...], crew: [...], owed,
      last: [weekly statements] }`. Applicants apply for a VACANCY, not into a pool: a vacancy is a workplace you own
      with no one in its role. Until milestones 6-8 add lighthouses, inns and garages the only workplace is an owned
      Real Estate depot cabin, role "caretaker" (keeps it aired, warm and booked: +3-12% let, by real experience x the
      hidden work trait; table `ROLES` at the top of the file, later slices add rows + a `places()` source). The app
      shows once Real Estate is installed (or anyone is on the books). An applicant: name, home village (the world's
      villages + the quay town), weekly wage ($30-90, more for experience), experience in years (shown), hidden traits
      `tr: { work 0.6-1.3, temper 0-1, honest }` and `xpReal` (one in six oversell: real < shown; 5.2's interview finds
      out). Each posts for 2-5 game days then withdraws; a vacancy gets one applicant at once and another every 6-20 game
      hours, up to 3 per vacancy, 6 on the board. HIRE fills the vacancy (the others for it withdraw), LET GO frees it
      (only with no wages owing). Wages: Monday, pro rata from the hire hour; short of cash = wages owing, and staff
      owed money don't work (no bonus) until it's paid (PAY button). Summer skip: `SEASON.addBill` charges the wages.
      Not in 5.1: interviews (5.2), happiness/raises/quitting (5.3), the unpaid-wage penalty option (5.3).
      Test `x5_staff.mjs`.
- [x] 5.2 Interviews in the haggling chat; overselling about one in six.
      Design (lane B, 14 Nov): INTERVIEW on an applicant card opens a chat view in the Staff app (Bytteboden's
      `.tmkth` bubbles, a 0.7-1.6 s typing pause). Four questions, each once: experience, a cold-snap stove that won't
      draw, a reference you can ring, why this job; two offers (85%, 92% of the ask) and HIRE AT. Honest applicants
      never slip; an overseller slips with chance xp 0.3 / stove 0.6 / ref 0.85 and is CAUGHT (card: "says N years,
      really about M"; ask drops to 30 + 3.2 x xpReal + 2 if lower; +1 patience). An honest reference sets `chk`
      (chip). Tone shows temper (> 0.66 curt, < 0.3 warm); "why" shows work (>= 1.1 keen, <= 0.8 easy hours).
      Patience 3-6 turns (3 + 3 x (1 - temper)); offer >= floor (wage x (0.82 + 0.1 temper)) = deal; under 93% of
      floor costs 2 patience and a short-tempered one stops negotiating (mute: no questions/offers, HIRE stays).
      Saved per applicant: chat, pat, floor, ref, asked, caught, chk, deal, mute (5.1 applicants get them lazily);
      caught/chk ride onto the crew record. Also beta 0173 #1: null applicant/crew entries are dropped on load and
      in the board tick. Test `x5_interview.mjs`.
- [x] 5.3 Happiness, raises, praise/criticism in person, notice and quitting, Monday wages.
      Design (lane B, 14 Nov): each crew record gets `hap` (0-100, hidden as a number; the card shows a word: Happy
      >= 70, Content >= 50, Fed up >= 30, Miserable), `mood` (what you said lately, -30..+30, fades 6 a game day),
      `lowT`, `notice`, `ask`, `talk`, `push`; 5.1/5.2 crew get them lazily (hap 65). hap eases toward a target at
      8 points a game day (16 while owed and falling): 64 + wage fairness (wage vs the fair wage for their REAL
      experience, (w/fair - 1) x 90 clamped -25..+18) + mood - 10 x temper + 1 a week served (max 6) - 35 while
      wages are owed. Work: the occupancy lift x (0.5 + hap/140, 0.5..1.15), x1.2 for 3 game days after a criticism
      that landed, x0.8 while on notice. IN PERSON: PRAISE and CRITICISE work only within 30 m of their workplace
      (else the button says where to go), once per 12 game hours each person. Praise: mood +10 (+4 if praised in the
      last 2 days). Criticism: mood -(8 + 10 x temper); with hap >= 35 they knuckle down (the x1.2), under that a
      temper > 0.5 hands in notice on the spot. RAISE (anywhere): +10% (min $3), mood +12 (+5 if already paid over
      1.3 x fair). Asking: hap < 50, hired 5+ game days, no ask in 7 days, not on notice -> they ask for +12-20%
      (notification); GIVE = wage + mood +15, REFUSE = mood -(6 + 10 x temper), and a hot one under 40 hands in
      notice. Notice: 24 game hours under 25 -> one week's notice (notification); hap back to 50 withdraws it;
      at the end they leave, paid pro rata (short = owed) and the job is posted again. Option `walkout`
      ("Unpaid staff walk out", on): wages owed for 72 game hours and everyone walks out (the debt stays).
      Monday wages unchanged from 5.1 (the slip now counts the unhappy). Test `x5_mood.mjs`.
- [x] 5.4 Plow drivers: own truck or mine, present in the world, get stuck, ping; tow them, send someone, pay a tow.
      Design (lane A, 18 Nov), split in four; each part lands on its own.
      What a driver is: a `plowdriver` row in tlx-staff's `ROLES`, added by tlx-plow.js through `TLX.staff.addRole`
      (a role row may now carry its own words: `at`, `the`, `greet`, `qs`, `answer`, `note`, `tag`, `gone`), and a
      place source `TLX.staff.addPlaces`: every road contract you hold is a vacancy `plow:<routeId>`. So applicants,
      interviews (the stove question becomes a whiteout question, the answers are a driver's), wages, happiness,
      raises, notice and the walkout are 5.1-5.3's code unchanged. tlx-plow owns the work, saved in
      `x.sys.plow.pdr { routeId: { st: home | out | back, p (m along the route), w (hours waiting), n, cash } }`.
  - [x] 5.4a1 A driver with their own truck on a contract road (tlx-plow v20, tlx-staff v6). Every applicant for
        a road has a truck and blade of their own (`kit: "own"`): wage $150 + $8 a year of experience (`PDR.wage`),
        and 40% of what the kommune pays for the stretches THEY open is theirs (`PDR.cut`: their diesel, their
        cutting edge); the other 60% is paid to you at once. The work, stepped with the contract's clock
        (`pdrRun` in `conStep`): at home until a stretch of the road is due and the weather at the road's start is
        under the council's limit, then `PDR.wait` hours to get going; out along the road from its first end at
        `PDR.vRoad` over clean stretches and `PDR.v` x skill over the ones with snow (skill = (0.7 + 0.03 x real
        years, to 10) x the work trait x happiness, all from `TLX.staff.workAt`: an overseller is slow and you find
        out on the road); each due stretch is opened as they reach its far end (`TLXR.plowSeg`, `conPay` with the
        share) at whatever the stretch's clock says; a storm over them and they sit it out where they are; the
        last due stretch done, the kommune's own truck sent out (`cover`) or the road gone, they come back in.
        A slow driver still earns you warnings: the contract's rules are untouched. Owed wages: they do not go
        out. Slept through (a jump over `ROADS.skip`): a working driver has opened every due stretch they could
        have reached before its 8 h (clock + wait + the drive there), paid by that clock, and those are no
        warning; a stretch they would have been late for is the kommune's and a warning as before. The road
        handed back or taken back: the driver is let go, paid to the hour (`gone`). Words: a notification when
        they set out and when they are back (stretches, your share), the contract's card in the Plow app and the
        driver's card in the Staff app say where they are, PRAISE / CRITICISE are at the garage while they are in.
        The Staff app shows as soon as you hold a road (no Real Estate needed). Not in a1: your own truck (a2),
        the truck seen on the road (b), stuck / ping / tow (c). Test `x5_plowdriver.mjs`.
  - [x] 5.4a2 A driver in YOUR truck (tlx-plow v22, tlx-staff v7, tlx-vehicles v31). `PDR.mine` (half) of the
        applicants have no truck (`kit: "mine"`; card tag, greeting and the "why" answer say so), same wage, no
        cut: `conPay` share 1. tlx-staff: a role row may carry `acts(m, p)` / `act(m, k, p)`, its own buttons on a
        crew card (`TLX.staff.xact`); `greet(p, a)`. ASSIGN THE <TRUCK> (one per truck of yours with a blade that
        no other road's driver has) sets `pdr[road].truck`; the truck stays yours to drive while they are in.
        Setting out, `pdrKitWhy` must be "" (a truck assigned, a blade on it, you not seated in it, no trailer on
        its hitch, edge >= `BL.ragged`, tank over `PDR.spare` + 1 L), else ONE notification and they wait (the
        wait clock does not run). `pdrTake`: you on foot beside it are swapped to the sled, then
        `TLXV.setOut(uid, "with <name> on the <road>", "plow")`. tlx-vehicles: a record with `out` keeps its spot
        but is not there (not drawn, no wall to the walker, never the nearest vehicle, no hitch ball, no Map
        pin, no repair; the Trucks tab says where it is; tlx-plow refuses unfit / mend / fill). Out: the tank
        burns `PDR.lkm` [0.5, 1.2] L a km x the truck's `burn` (clean road, blade cutting), the edge wears
        len x passes / `BL.wearM` per stretch, passes = 2 for a blade under `BL.both` wide (the pickup's: half
        the plowing speed too). Fuel down to the drive home + `PDR.spare` or the edge ragged: back in, the
        reason in the notification. Back at p = 0 the truck is put on its spot once you and what you ride are
        `PDR.clearR` (6 m) away (one notification, `hold`). RECALL (out): back in and `truck = null` on arrival;
        TAKE THE TRUCK BACK (home): `truck = null`. A sleep: as a1, in your truck if `pdrKitWhy` is "" at
        bedtime, the diesel and the edge charged, stopping where the tank or the edge would; no truck free:
        the contract's own rule. Let go, the road gone, a new driver, wages owed: the truck is home at once;
        `pdrSweep` (every contract step, and in tidy) brings home any truck marked out by "plow" that no driver
        has. Saved: `pdr[road]` + `who, truck, f0, told, why, rc, hold`; the record's `out` / `outBy`. Not in
        a2: the truck's drive from its spot to the road's first end costs no time or fuel; the driver does not
        refuel; grit. Test `x5_plowdriver_mine.mjs` (73 asserts; `x5_plowdriver.mjs` sets `PDR.mine = 0`).
  - [x] 5.4b Present in the world: the driver's truck (your truck's own model, or a plow truck in their colour) is
        on the road at `p` while out (a tlx-traffic car record so cars pull out round it and the Politi ignore
        it, blade down, beacon lit, the windrow thrown as it goes), a Map pin, parked at the road's first end when
        home; PRAISE / CRITICISE within 30 m of the truck wherever it stands; a hail on the use control.
        Split in two (lane A, 19 Nov): too big for a pass once the clock's pace met the eye (below).
    - [x] 5.4b1 The truck seen (tlx-plow v25, tlx-vehicles v35, tlx-traffic v10). Design, written with the
          slice. THE MODEL is tlx-vehicles' own truck runtime in both cases, so wheels, suspension on the
          snow, lamps and the figure at the wheel are the game's: `TLXV.outPose(uid, pose)` draws a record
          that is `out` at the pose its taker hands over (your truck, 5.4a2), and `TLXV.ghost(uid, id, tint)`
          builds a runtime with no record in the save (their own: `PDR.own`, a Nordtrekk Brøyt with the 3.5 m
          blade, body paint multiplied by one of `PDR.tints` picked from the driver's id and name; its blade
          is tlx-plow's own model through `GHB`, eased here because tick's loop only knows blades you own).
          tlx-plow adds an amber beacon on the cab roof. WHERE: `pdrSee` every frame keeps `PDS[road]`: s
          eased after the clock's `p`, `TRAF.lane` right of the crown in the direction driven (out up the
          road, back down the other lane), yaw eased at 2.4 rad/s (so the turn at the far end is a turn, not
          a flip), blade down while the stretch under it is due. A driver's OWN truck stands on `pdrSpot(r)`
          while in: the first place from 14 m up the road, 3.4 m beyond the plowed edge on either side, that
          is dry, clear of obstacles, off every other road and yard and under 22% slope; `pdrPad` plows a
          strip there joined to the road, so it does not stand axle-deep. Your truck in: its own spot, as
          5.4a2. SOLID: a `led: true` record in `TLXT.extra` (tlx-traffic neither drives nor draws a led
          car; its `collide` makes it solid and its drivers see `pts` / `x, z` like any car); with the traffic
          option off tlx-plow calls `TLXT.collide` itself. The Politi only ever chase you. A `marks` pin.
          THE CLOCK'S PACE AND THE EYE: a game hour is 50 s, so `PDR.v` / `PDR.vRoad` are 80 / 240 m/s: fine
          for a line on a card, absurd for a truck you watch (3.5c2a met the same and drives its plow truck
          when you are near). Within `PDR.seeR` (600 m) of you, on the game's own running clock (a step of
          0.05 h or more is a clock put forward and keeps 5.4a's pace), the truck is held to `PDR.seen` (7
          m/s cutting, 12.5 clean) and waits `PDR.stopFor` m short of you if you stand in its lane. The hours
          that costs the driver in a step are `PDLOST[road]`, and conStep takes them off that road's due
          clocks: watched, a stretch is late by the driver's own hours, not the eye's. Decided: fuel and wear
          are per metre and need nothing; wages run on. THE CUT: within `PDR.cutR` (320 m) of you the blade
          takes its own lane down as it goes (`bladeSnow` along the blade's edge, the volume laid as a
          windrow on the right with `heapSnow`, not through `heapAt`: a driver's snow is nobody's complaint),
          so the truck stands on what it cleared; the stretch still opens whole at its far end. Nothing new
          is saved. Not in b1: your truck's drive between its spot and the road's first end (it is on the
          road at once), the hail and a word on the road. Test `x5_plowdriver_seen.mjs`.
    - [x] 5.4b2 On the road with them: PRAISE / CRITICISE within 30 m
          of the truck wherever it stands, a hail on the use control (they stop, a line says how it is
          going), your truck's drive from its spot to the road. Split in two (lane A, 19 Nov): the word and
          the hail are one thing, the drive from the spot is another (a route off the road network).
      - [x] 5.4b2a The hail, and a word beside the truck (tlx-plow v27, tlx-staff v8). Design, written
            with the slice. THE HAIL: on foot within `PDR.hailR` (30 m) of a truck that is out or heading
            in, the use control reads HAIL (an `api.footx` provider, `PDHAIL`: keyboard, pad L3, the touch
            button; it rests under the tablet, Settings, the garage, indoors). `pdrHail` sets `Z.hail`
            (seconds left, in `PDS`: session only, a reload finds the truck driving) and the truck stops
            where it is: `pdrRun`'s `held` is now "you in its lane OR hailed", so the stop is 5.4b1's own
            (the hours go to `PDLOST`, no stretch runs late for it). The driver says how the run is going
            (`pdrSay`: stretches to go and open behind them, or heading in and why in their own words,
            sitting out the weather, your truck's litres and edge, a line if they are unhappy or on
            notice). Hailed, the control reads WAVE ON (`pdrWave`); they drive on by themselves after
            `PDR.hailT` (60 s) or once you are `PDR.hailOff` (45 m) away. A WORD: `pdrPlaces` puts the
            driver's place at the truck while they are out (the seen truck, else `p` on the road), so
            tlx-staff's own 30 m rule opens PRAISE / CRITICISE there; in, with their own truck, the place
            is the garage as before plus the parked truck (a place may carry `pts: [[x, z, name]]`, other
            spots the same word is had at; tlx-staff `hereSpot` names the one you stand at). The card's
            "why not" line says where to go. Decided: a parked truck is not hailed (nobody in it); the
            hail is on foot only (seated, the use control is the horn, the blade or the winch: stand in
            its lane and it waits, as 5.4b1); a driver in your truck, in, is still found at the garage
            (your truck stands wherever you left it). Test `x5_plowdriver_hail.mjs`.
      - [x] 5.4b2b Your truck's drive from its spot to the road's first end and back (tlx-plow v28,
            tlx-roads v15). Design, written with the slice. THE LINE (`pdrWay(r, q)`, cached per road in
            `PDA`, keyed by the truck and its spot): `TLXR.tripLine(x0, z0, x1, z1)` (new: 3.2b's road
            graph, as the routes' own points) gives the way by road from the truck's spot to `r.pts[0]`;
            from the spot to that line's first point `pdrGrid` searches 3 m cells (A*, never water, never
            within 2.1 m of an obstacle or 3.4 m of another parked truck of yours, slopes under 40%,
            unplowed ground costs `PDR.wayOff` x more, so it keeps to streets and yards), then two rounds
            of corner cutting. `A.town` is the length of that first part. No line when the spot is over
            `PDR.wayMax` (800 m) from where the roads take over or walled in: the truck is on the road at
            once, as before (`PDR.wayMax = 0` is that for every truck: the older x5 scenarios set it).
            THE CLOCK: `q.a` (saved) is the metres of the line driven; `p` stays 0 until `a` is the whole
            line and `a` runs back to 0 after `p` is 0 again (`pdrWayGo`). Pace `PDR.vRoad`, diesel
            `PDR.lkm[0]`; in your sight `PDR.wayV` (5.5 m/s) on the first part and `PDR.seen[1]` on the
            roads, the hours that costs in `PDLOST` like the rest; standing in its lane and the hail stop
            it there too. The tank check and the sleep (`pdrSleep`) count the line there and back.
            SEEN: `pdrSee`'s `Z.s` runs over the line and then the road (the line's centre, no lane
            offset; the truck starts at its record's own yaw). HOME: with you on its spot it stops
            `PDR.wayStop` (16 m) short and says so once; clear, it drives the rest and is parked. Words:
            the pin reads DRIVING OUT, the cards "driving the truck out to the road" / "nearly in,
            bringing the truck back to its spot", the hailed driver "On my way out to the ...".
            Decided: the driver passes a convoy barrier and a snowed-in stretch on the way (they have a
            blade; no rule for it yet); a driver with their OWN truck has no line (it lives beside the
            road). Not done: reversing onto the spot (it arrives nose first and is then at the record's
            yaw), a line for the 5 km to another village walked through by eye. Test
            `x5_plowdriver_way.mjs`.
  - [x] 5.4c Stuck, the ping, the three ways out: in snow over the blade's height or on a grade in a storm a
        driver bogs (chance by depth, grade and 1 / skill); the truck stops at `p`, a notification with a Jobs row
        and a Map pin (the ping), the clock on the road keeps running. TOW THEM (drive there in a truck with the
        winch or tow rope, 2.6's tow, pull them 10 m onto the cut), SEND SOMEONE (another driver of yours who is
        home goes, takes the drive there + 0.5 h, costs nothing but their time) or PAY A TOW ($120 + $20 a km from
        town, there in an hour). An hour stuck in the cold is a mood hit; left 6 h they walk home and the truck
        stays until fetched.
        Split in two (lane A, 19 Nov): the bog, the ping and the way out that needs no driving are one pass;
        the two ways out that put a second truck on the road are another.
    - [x] 5.4c1 Stuck, the ping, PAY A TOW (tlx-plow v29, tlx-staff v9). Design, written with the slice.
          THE BOG: road snow is a level, not metres (`r.st.s[i]`, 0 plowed to 1 drifted level with the
          snowpack), so "over the blade's height" is: a stretch drifted past `PDR.bog.deep` (0.65) for a blade
          `PDR.bog.h` (1.15 m, the plow truck's) tall, a lower blade in proportion (the pickup's 0.65 m: past
          0.37). `pdrBogRisk` = bogs a km = `bog.km` (0.3) x (how far past that limit, 0 to 1, + `bog.hill`
          (0.6) x grade over 30 m ramped 5% to 12% x snowfall ramped `bog.wx` 0.25 to 0.55) / skill (floor
          0.4). `pdrRun` rolls it on the metres cut in a due stretch (1 - exp(-risk x m / 1000)); so the same
          odds watched or not. Never on a clean stretch, on the line from the truck's spot, heading in, or
          slept through (`pdrSleep` is unchanged: you could have done nothing about it), and never twice in
          one stretch of one trip (`q.bogI`). A stretch at 0.5 / 0.6 under the plow truck's blade with no
          snowfall has no risk at all: every older x5 scenario is in that case (and now also pins
          `PDR.bog.km = 0`).
          STUCK: `q.st = "stuck"`, saved with `sk` (hours stuck), `tow` (hours until a paid tow is there),
          `gone`, `bogI`. `pdrStuck` is the only thing that runs for that road's driver, asleep or awake,
          wages owed or not; the contract's clocks are untouched, so the stretches run late by the contract's
          own rule (the kommune's truck and a warning at 8 h). Your truck stays `out` and burns nothing. Seen
          (`pdrSee`): where it bogged, `bog.off` (1.1 m) further toward the windrow and nosed `bog.skew` into
          it, blade down, driver at the wheel, beacon and lamps on.
          THE PING: a notification (where, the tow's price, what happens if left), a Jobs row (`pdrJob`, kind
          `plowstuck`, trackable: the compass leads to the truck), the Map pin reads `NAME: STUCK` in red, the
          Plow and Staff cards (`pdrWhere`) and the hailed driver (`pdrSay`: "Bogged to the axles...") say so.
          THE COLD: each whole hour stuck is `bog.mood` (5) off the driver's mood through the new
          `TLX.staff.dent(placeId, n)` (the same decaying mood a criticism moves); at `bog.walk` (6 h) they
          walk home: `gone`, nobody at the wheel, lamps and beacon dark, no hail, a word is had at the garage,
          the pin reads `NAME'S TRUCK: STUCK`, no more mood lost. The truck stays until fetched.
          PAY A TOW: `acts` on the Staff card now shows for every plow driver while stuck (the only button
          then: no RECALL): `PAY A TOW · $N`, N = $120 + $20 a km straight from the garage, to the nearest $5;
          `tow = 1` h; the button reads TOW ON ITS WAY. Arrived with the driver in: `st = "out"`, they plow on
          (no bog again in that stretch); arrived at an abandoned truck: it is brought in (`pdrHome`: yours on
          its spot, still assigned) and the driver can go out again.
          Decided: the driver let go, the road handed back or a new driver hired while stuck brings a truck of
          yours home at once, as those did before (no tow needed: firing is not a free tow in spirit, but the
          truck must not be lost with the record); a tow comes whatever the weather; the tow truck itself is
          not drawn; the stuck truck does not sink visually (it stands on the snow like every outPose truck).
          Also in: beta 0345 #4 (POLISH), a truck record with a broken `fuel` no longer says "NaN L in the
          tank". Test `x5_plowdriver_stuck.mjs`.
          Beta fix 0538 #1 (tlx-plow v47): a place more than 1 m past the road's end counts as lost when
          `bogI` names a stretch (it was cut to the end and `bogI` read from there); with no stretch it stands at
          the end as before. A valid place and a valid but different stretch: the place still wins.
          Beta fix 0572 #3 (tlx-plow v48): the 1 m of slack is gone (float slack only, 1e-6): a place half a
          metre past the end went through to the end cut and the tow opened the last stretch.
          Beta fix 0482 #1/#2 (tlx-plow v45): a bogged record whose place or stretch is damaged is mended
          (`pdrClamp`, run at the load, at the top of every `pdrRun` and before a tow is priced). A bogged
          truck always stands inside the stretch it bogged in, so each mends the other: a lost `p` (NaN,
          null, text, below 0) goes back to the middle of stretch `bogI` (the road's start with no stretch
          to go by), and `bogI` is read from `p`. Before: "stuck NaN km along", a tow priced NaN that could
          never be paid; and with a `bogI` that named no stretch a paid tow was followed by a second bog in
          the same drift. Driving out or back, a lost `p` is the road's start. Test
          `x5_plowdriver_stuck_repair.mjs` (and the tester's `x5_plowdriver_stuck_damaged_beta.mjs`).
    - [x] 5.4c2 TOW THEM and SEND SOMEONE. Split in two (lane A, 19 Nov): the way out that runs on the clock
          and the way out you drive yourself.
      - [x] 5.4c2a SEND SOMEONE (tlx-plow v30). Design, written with the slice. WHO: another road's driver
            who is in (`st: "home"`), paid, not already away, with a truck: their own, or yours assigned and
            on its spot, nobody in it, no trailer on it, and the diesel for the drive there and back + the
            spare (`pdrAidWhy`, "" = can go; `pdrAidAble` lists them). No blade is asked for (a pull needs
            none). HOW: `SEND <NAME> · <time>` on the BOGGED driver's Staff card, one button for each who
            can go, beside PAY A TOW (`pdrActs`, k `"s" + roadId`; keyboard, pad and touch as every card
            button). No money. THE LINE: `pdrAidLine` = from where the helper's truck stands (yours: its
            spot; their own: `pdrSpot`) by road (`TLXR.tripLine`) to the bogged truck; a straight line if
            the roads do not join them. THE CLOCK (saved): on the bogged record `help` (the helper's road
            id); on the helper's `aid` (the road they went to), `aidL` (m), `aidT` (hours until the truck is
            free: `aidL / PDR.vRoad + PDR.aid.hitch` 0.5 h), `aidB` (hours of the drive back left). The
            helper's record stays `st: "home"`, and `pdrRun` does nothing for a driver with `aid` but
            `pdrAid`: their own road waits, asleep or awake. At `aidT` 0: `pdrHelped`, the bogged driver is
            `out` again and plows on (no second bog in that stretch), and `aidB` starts; at `aidB` 0 they
            are in (your truck back on its spot, waiting for you to move clear of it as after a plow run).
            YOUR TRUCK: `pdrTake` at the send (the truck is `out`), `PDR.lkm[0]` litres a km x its burn on
            both legs, `pdrFree` at home; `pdrSweep` leaves a helper's truck out; nothing to press on the
            helper's card while away. WHILE HELP IS COMING the bogged driver does not walk home (the hours
            still cost mood, to the same floor) and a tow cannot be paid on top; with a tow paid, or the
            truck abandoned, nobody can be sent. UNDONE: the bogged truck freed another way, its driver let
            go or its road handed back: the helper turns round where they are (`aidB` = the hours driven);
            the helper let go or their road handed back: the bogged driver's `help` is cleared and a
            notification says nobody is coming. TOLD: a toast at the send, notifications (moving again,
            turned round, back in, nobody coming), both cards (`pdrWhere`), the Jobs row (HELP COMING), the
            hailed driver, the ping (names SEND when someone could go), and a Map pin for the helper
            (`pdrAidPos`: GOING TO HELP / HEADING IN) that moves along the line. Decided: the helper goes
            whatever the weather, like the tow; a sleep covers the errand whole; the hitch is not skill's
            business. NOT DONE (5.4c2b): the helper's truck drawn on the road (while away a driver's own
            truck is not drawn on its spot and yours is out; only the pin shows them), reversing up to the
            bogged truck, a rope. Test `x5_plowdriver_send.mjs`.
      - [x] 5.4c2b TOW THEM, and the helper seen. Split in two (lane A, 19 Nov): what is drawn for the
            helper you sent is one pass, towing the truck out yourself (a hitch point on an outPose model,
            2.6's tow against it) is another.
        - [x] 5.4c2b1 The helper seen (tlx-plow v31). Design, written with the slice. ONE TRUCK: the
              helper is drawn through the same `PDS` entry as when they plow, under their own road id,
              with `Z.aid` set (`pdrSeeAid`, called from `pdrSee` for a record that is `home` with
              `aid`): a driver's own truck parked on its spot becomes the helper where it stands (no
              second model) and is parked again when they are in; a truck of yours is your truck's own
              model, as on a plow run. `Z.s` is metres along `pdrAidLine`, eased after the clock (`aidT`
              / `aidB`) exactly as a plowing truck's is. Blade carried, beacon, a figure at the wheel,
              a `led` record in `TLXT.extra` (solid, the traffic sees it); right-hand lane out, the
              other lane home, the lane offset fading over the first 12 m from the spot. THE LINE: its
              far end is now saved on the helper's record (`aidX`, `aidZ`: where the bogged truck stood
              at the send), so it no longer follows the freed truck down the road or vanishes with the
              bogged record (the pin used to go when the bogged driver was let go); a record without
              them (a save from 5.4c2a) falls back to the bogged truck's place. For a truck of YOURS the
              first leg, from its parking spot to where the roads take over, is 5.4b2b's `pdrGrid`
              search (not a straight hop through whatever stands there; `PDR.wayMax = 0` keeps the old
              hop, which the older scenarios set). IN YOUR SIGHT (`pdrAidNear`, `PDR.seeR`): `pdrAid`
              drives at `PDR.seen[1]` (45 km/h) instead of the clock's pace (`kv`), and not at all
              while `pdrBlocked` (you in its lane: the seen truck stops that frame, the clock at its
              next step). The hours that costs are nobody's: `PDLOST` for the helper's road, and
              through `PDAIDK` (the share of the step lost) the bogged driver's hours in the cold and
              the bogged road's due clocks (`pdrStuck`). AT THE TRUCK: it stops `PDR.aid.gap` (11 m)
              short of the line's end and turns its tail to the bogged truck; once turned, `pdrRope`
              runs a rope tail to tail (the nearer end of the bogged truck if it came the other way):
              a tube between towing eyes `hookY` over the underside of each body, hanging a little and
              lying on the snow where the snow stands higher, rebuilt only when an end moves, drawn
              while both trucks are. THE PULL: the last `PDR.aid.pull` (a quarter) of the hitch hours
              `pdrPullK` runs 0 to 1: the bogged truck comes back `PDR.aid.haul` (2.5 m) along the road,
              loses its 1.1 m toward the windrow and its skew (`pdrSee` reads it), the helper creeps
              the same 2.5 m toward home, the rope keeps its length. Free: the rope is dropped, the
              bogged truck eases forward into its lane and plows on, the helper drives in. With you on
              your truck's parking spot it waits `PDR.wayStop` short, as after a plow run. The helper's
              Map pin is the seen truck. Decided: the helper turns on the spot, like every driver's
              truck heading in (no three-point turn); no reversing up to the bogged truck; the helper
              is not hailed (their record is `home`); the hitch itself is not slowed by your sight, only
              the driving. Test `x5_plowdriver_aidseen.mjs`.
        - [x] 5.4c2b2 TOW THEM (tlx-plow v33). Design, written with the slice (the brief's "2.6's tow"
              is the sled trailer's: there was no truck rope or winch to reuse, so this is its own
              small mechanic on 5.4c2b1's rope). WITH WHAT: the truck of yours nearest the eye (any
              wheeled truck, blade or none; not the sled, not a boat; on foot tlx-vehicles makes the
              NEAREST machine current, so the rope is tied to a truck's uid, never to `curUid`); every
              truck carries the rope, there is
              nothing to buy. HOOK ON: on foot within `PDR.tow.footR` (3 m) of either towing eye of
              the bogged truck (`pdtBog`), with the nearer eye of your truck within `tow.reach` (7 m)
              of it: `PDTOWX`, an `api.footx` provider asked BEFORE the hail (at an eye the rope wins;
              everywhere else round the truck the hail is as before), so keyboard, pad L3 and the
              touch button all have it. Too far off, the same control reads TOW ROPE and says how far;
              with no truck of yours within `tow.far` (45 m: you came on the sled) it is the hail. THE ROPE: `tow.len` (8 m), `pdrRopeMesh` (split out of
              `pdrRope`), lying slack on the snow until driven tight. THE PULL (`pdtTick`): rope
              tight, you at the wheel and pulling, the rope within 60 degrees of the road
              (`tow.cone`): the bogged truck comes along the ROAD (`Z.tw`, signed metres, read by
              `pdrSee`; it loses its 1.1 m toward the windrow and its skew as it comes) at up to
              `tow.v` (1.2 m/s), and your truck is held on the rope (position and speed along it):
              it cannot leave faster than they come. Across the road nothing moves. Slack taken up
              at over `tow.snatch` (4.5 m/s): a dead stop, a thud, a word (no damage). `tow.pull`
              (10 m): OUT (`pdtFree`): `st: "out"`, they plow on, no second bog in that stretch; the
              rope is unhooked for you; a paid tow is called off (no refund), a helper turns round
              (`pdrAid`'s own rule). From the nose the truck plows on from where it was pulled to
              (`q.p` moved, never past its stretch). THE CUT BEHIND IT (`pdrCutBack`): a truck that
              bogged out of your sight had cut nothing (the stretch only opens at its far end), so
              there was no "cut" to pull it onto and a pickup could not reach it: within `PDR.cutR`
              of you the bogged truck's lane is now laid from the start of its stretch up to its
              blade, `tow.lay` (8 m) a frame, windrow and all. Decided: an abandoned truck is NOT
              towed (nobody to steer: the tow truck's job, and the eye says so); nothing is saved
              (a reload: no rope, the truck where it bogged); on the sled or in another truck the
              rope stays on the two trucks and pulls nothing;
              a keyboard's full throttle over 3 m of slack does snatch (tap the key: that is the
              crawl); the rope never breaks. NOT DONE: a winch; the driver seen getting out to
              unhook; the rope on your OWN bogged truck (2.2's stuck truck has no way out but the
              sled's winch rules). Test `x5_plowdriver_towthem.mjs`.
- [ ] Options: unpaid-wage penalty (done in 5.3: `walkout`), staff improve with time, returning applicants show their record.

### 6. Upkeep and lighthouses (`tlx-property.js`, `tlx-lights.js`)
- [x] 6.1 Real Estate sells new property types; dust and grit, sweeping and dusting, cleaning kits. Split (lane B, 14 Nov):
  - [x] 6.1a Dust and grit at the depot cabins you own (`tlx-property.js`, saved `x.sys.prop` = `{ cab: { id: { grit,
        dust } }, kit, hT }`). Both 0-100, stepped by game hour (a jump over 60 days is capped): grit +6 a game day
        while you're away (guests track it in; 0.4x while you're there), dust +4 a day. A caretaker (5.x) cleans 11 a day
        x their work (`TLX.staff.work(cab)`: work trait x happiness factor, 0 while owed). Occupancy: +3% while both are
        under 15, falling linearly to -12% at 100 (`TLX.prop.occ(id)`, a bridge in `reOcc`). By hand, inside your own
        cabin's room with a cleaning kit (Real Estate app, $40, 8 cleans; a finished sweep or a finished dusting uses
        one): SWEEP (use control) puts a broom in both hands and slows the walk (`INT.slow` 0.45, a bridge in `intStep`);
        the floor is a 0.6 m grid of free cells with grit decals, the cells under the broom head and your feet are
        swept, grit falls with the share swept, 85% swept = clean. DUST facing a piece of furniture within 0.55 m: a 2.6
        game-second wipe with one arm (you stand still), dust falls by 1/N of the pieces; all done = clean. Walking off
        stops it. The in-room hint (bridge in `intDoorHint`) and the use control read the same provider (footUse /
        footAction mirror). The RE app shows each depot's floor/shelves and the kit row. No option: it's the brief's core.
        Test `x6_clean.mjs`.
  - [x] 6.1b Real Estate sells new property types (the start of 6.2's lighthouse listing and 7's inns): a listings
        page by type, rooms with their own dirt.
        Design (lane B, 14 Nov; v235, tlx-property v3, tlx-staff v5): `tlx-property.js` keeps two tables, `TYPES`
        (depot, light, inn, hotel, garage: the app's pages, in order) and `LISTINGS`, filled with
        `TLX.prop.addListing({ id, type, name, short, sign, chip, price, rent, occ, blurb, rooms: [{ id, name, door,
        jig, build(R, K), warm }], place(W) -> { x, z, y, rooms: { id: { x, z, ry } }, sign, dress() } })`. 6.2, 7
        and 8 add theirs the same way (from their own files: `TLX.prop` exists before boot). A type shows in the
        app's strip only once it has a placed listing, so there are no empty tabs. The depot page stays
        tracklayer.js's own (bridge: `rePage()` early in the app's render, `reTabs()` under its sub-line); every
        other type's page is drawn here (yours with a row per room, statements, for sale, BUY IT).
        Each room is its own interior (`api.intAdd`, `def.prop` = listing id, `def.id` = "listing:room" = its key in
        `s.cab`), so sweeping, dusting, decals and the use control work unchanged per room (`inMine()` reads
        `cab.prop`). `allRooms()` is what the clock steps: depots (one room) + every owned listing's rooms; a
        listing's caretaker (Staff place `pr:<id>`, `TLX.staff.workAt/occAt`) cleans each of n rooms at 1.7/n of a
        depot's rate. Bought rooms start grit 12 / dust 34 (stood empty). Lets: `nights()` (from `step()`, by
        `CAL.dayIndex`, at most 3 nights per clock jump) rolls `occP` = bare + 0.12 polar night + the rooms' mean
        dirt term + caretaker, only with you > 120 m off and not in one of its rooms; `monday()` pays `acc`, files
        a statement (4 kept); the summer skip bills 50% through `SEASON.addBill`. Saved: `own: { id: { since, acc,
        nights, rented } }`, `dT`, `last` (state0 grows; 6.1a saves load with nothing owned).
        The first listing: **Slettnes lighthouse station**, $12,500, $110 a night, 46% bare (about $350 a week:
        the lamp's stipend in 6.2 is what makes it pay like the economy targets say). Rooms: the keeper's house
        (the lit door nearest the `relay` site: two beds, kitchen, soapstone stove, the keeper's desk) and the
        tower room (a door added to the foot of the tower, 5 x 5 m: iron stair, paraffin drums, the lamp bench).
        Before you buy you can walk into both ("have a look"); a for-sale sign by the house turns into SLETTNES
        FYR. Pin on the Map's depots layer. No option: it's the brief's core. `INTK` gained bed/bunk/wood/fire,
        `api.ui` gained fmtMi. Test `x6_types.mjs`.
        Left for 6.2: the lamp, oil tank and drums, Lights app, stipend, the two smaller lights (each an
        `addListing` of type "light"). Not done here: upgrades for a listing, a fuel cache at the station.
- [x] 6.2 Slettnes buyable: oil tank (about three game days), oil drums hauled from town, lamp state, Lights app,
      Monday stipend by lamp hours. Two smaller lights on other headlands. Split (lane B, 14 Nov):
  - [x] 6.2a The lamp at Slettnes (`tlx-lights.js` v1, saved `x.sys.lights` = `{ lamps: { id: { oil, store, on, lit,
        need, low } }, quay, hT, last }`; v236). `LAMPS` rows name the tlx-property listing that owns the lamp, the
        interior with the oil store, the rack and stair boxes in it, and the SITE that flashes. Tunables in `LIGHTS`:
        tank 180 L, burn 2.5 L a lamp hour (72 h = three game days of polar night), drum 60 L / $45, at most 6 drums
        on order + in store, stipend $12 a lamp hour, 45 L in the tank with the keys. The lamp burns only while
        `api.sunEl(hour) < -2` (a sun valve; new api field), stepped by game hour in quarter-hour pieces (a 24 h
        clock jump burns the same as small steps; jumps capped at 14 days). `need` counts dark hours, `lit` the
        ones it burned. Dry tank: `on` false, alert, the tower's blink and beam stop (bridge: `TLX.lights.out(id)`
        in the relay blink line; only YOUR lamp can be dark) and it stays out until there is oil AND you LIGHT it
        at the stair. Drums: `order()` takes $45 and pushes a claim `{ oil, own: "lights", lamp, from: depot, dest:
        the relay site, pay: 0 }`, so the quay pickup, parcel slots, Jobs row and compass are the parcel system's
        own; bridge in `deliver()`: loads with `j.own` for this site come off first and go to
        `TLX[j.own].land(j, site)` with no pay and no delivery counted (any later system's own goods can use it).
        `s.quay` is what's paid for and not yet at a light; `sync()` rebuilds the claims after a reload (GS.load
        isn't saved: a drum that was aboard waits at the quay again) and writes off a drum lost with the load.
        Tower room: a `footx` provider ahead of sweeping: PUMP at the rack (5 game seconds standing at it, one
        drum into the tank, use again = STOP with nothing moved), LIGHT at the stair, LAMP/OIL explain what's
        missing; keyboard, pad L3 and the touch button all read it. Lights app (hidden until you own a light,
        badge "!" while one is dark): a card per lamp (LIT / SUN VALVE SHUT / DARK, OIL LOW, tank, lamp hours left,
        this week's hours and stipend so far, oil store, drums on the way, ORDER A DRUM), the last 4 statements.
        `monday()` pays round(lit x 12) and files the statement. A save with the station owned and no `lights`
        state gets its lamp lit with 45 L. Economy at the December start: 133 dark hours a week = $1,596 stipend
        for 333 L (6 drums, $270): with the lets about $1,700 a week on $12,500. No option: the brief's core.
        Test `x6_lamp.mjs` (44 asserts A-I).
        Not done: a hand-pump prop and a climb-the-stair animation (LIGHT is a toast), the tank drawn as a gauge
        in the room, summer skip (the midnight sun burns nothing, so nothing to bill).
  - [x] 6.2b Two smaller lights on other headlands (tlx-lights v2, tlx-property v4; no tracklayer.js change).
        Design (lane B, 14 Nov): table `SMALL` in tlx-lights.js, one row a light: **Finnkirka light** ($4,400, seed
        -3740/-820: the headland at the mouth of the Kjøllefjord, 2.4 km west of the quay) and **Kinnarodden
        light** ($5,200, seed -1060/-3820: the north tip). Each row carries its region (`nordkinn`; another world
        places none), and `placeSmall()` searches 140 m round the seed for the flattest open ground with the most
        sea about it (never a Nordkinn constant beyond the seed); the door faces inland. Each is a
        `TLX.prop.addListing` of type "light" from tlx-lights.js with ONE room (`<id>:hut`, 4.2 m square: bunk,
        stove, two drums on the rack, the ladder to the hatch), let at $35 a night (28% bare), and a `LAMPS` row
        with its own numbers (`N(lp, key)`: the row's or `LIGHTS`'s): tank 80 L, burn 1 L a lamp hour (80 h, about
        four December days), stipend $6 (Finnkirka) / $7 (Kinnarodden), 20 L with the keys, 3 drums at most.
        Economy at the December start: 128 dark hours a week = $767 / $894 stipend for 128 L (3 drums, $135) plus
        about $70 in lets: five to six weeks on the price, for a ride out every four days.
        Outside: a whitewashed hut on a stone footing, pyramid roof, gallery, a banded iron column, the lantern
        (`buildSmall`, 26 meshes, one hard obstacle r 2 m), a blink sphere and an additive halo sprite at night (no
        PointLight: adding lights recompiles every material). `flash` per row: Finnkirka two 0.6 s flashes in 8 s,
        Kinnarodden occulting (4.2 s on in 6). `flashTick()` shows it unless it is YOURS and out.
        They are not SITES (nothing else should start treating a lantern hut as a village): a drum's `dest` is the
        light's own drop point (`m.drop`, 6 m inland of the hut, `type: "light"`), and `dropTick()` calls
        `api.deliver(drop)` when the active vehicle is stopped (< 4 m/s) within 22 m, so the 6.2a bridge in
        `deliver()` does the rest; the skiff can land drums too if it gets that close.
        Drums per light: each lamp record has `q` (paid for, at the quay or aboard); `order(id)`, `stock`, `land`
        and `sync()` work per lamp (sync rebuilds each light's claims after a reload, with that light's dest).
        6.2a's single `quay` count is folded into Slettnes's `q` on load and dropped from the state. App: the
        sub-line lists the rates ("$12 / $6 a lamp hour"), each card its own tank, rate and drums; the texts say
        "ladder" / "the lantern hut" for a small light. Real Estate cards say "1 ROOM" for one room.
        Test `x6_smalllights.mjs` (A-I); `x6_lamp.mjs` reads the per-lamp count.
        Not done: a chart glyph for the small lights on the Map (they pin on the Depots layer once owned), a
        plowed apron at the door, a climb animation (LIGHT is still a toast, as in 6.2a).
- [ ] 6.3 Keepers and oil drivers. Options: lens polishing, passing ships, extra upkeep tasks. Split (lane B, 14 Nov):
  - [x] 6.3a Keepers (tlx-lights v3; no tracklayer.js or tlx-staff.js change; landed 19 Nov).
        Design (lane B, 14 Nov; finished 19 Nov on 5.4a1's role API, which lane A landed in between, instead of
        the pass's own): the keeper is a `TLX.staff.addRole` row + `TLX.staff.addPlaces` source exactly as the
        plow driver is (`greet`, `qs.stove` reworded to "LAMP OUT IN A GALE?", `answer(a, q, ctx)` for experience
        / the lamp / why in a keeper's words with the reference left to staff, `note(m)`, `app: true`; no `occ` =
        no lift on lets; no `gone`: a light cannot be sold). tlx-lights.js registers role **keeper** (wage $45 + $3.6 a year)
        and one place per OWNED lamp, `lt:<lamp>` (name = the lamp's, position = the light), so hiring,
        interviews, wages, happiness, praise in person at the light, notice and walkouts are all 5.1-5.3's.
        What a keeper does (table `KEEP`): ROUNDS every 6 game hours / work (work = hidden work trait x the
        happiness factor, `TLX.staff.workAt`; 0 while wages are owed; clamped 1-30 h), counted in `rec.kT` inside
        the lamp's own quarter-hour clock, so sleeping or a clock jump runs the same rounds. A round pumps ONE drum
        from the store into the tank if the tank is under 14 lamp hours (and the drum fits), and relights a lamp
        that is out with oil in the tank. With nobody working `kT` is parked high, so a new hire (or wages paid)
        makes a round at the next step. A good keeper (round 4-6 h) always catches a low tank; under work 0.43 the
        round is longer than the 14 hours and the lamp can run dry before it (dark until that round).
        Keepers don't order or haul: an empty store is the player's (6.3b's driver's) job; "last drum pumped in"
        is notified once, the dry-tank alert and the card say what the keeper will do when a drum comes, and the
        oil-low warning is silent while a working keeper has a drum to pump. Lights card: the keeper's name and
        round, or "No keeper", or "isn't working: wages are owed". By hand everything still works.
        Economy: Finnkirka's $767 a week carries a $45-125 keeper; the ride out with drums stays the player's.
        Saved: `kT`, `kDid` on the lamp record (a 6.2b save gets kT parked; the crew record is the staff's).
        Test `x6_keeper.mjs` (29 asserts A-I).
        Not done: the keeper as a figure in the hut or on the gallery (staff are still names, as caretakers
        are); a keeper's log of the week's rounds.
  - [x] 6.3b Oil drivers: a role at the quay that hauls ordered drums out to your lights (own sled, present in the
        world on the way, can be late in a storm), so a kept light with a driver runs itself at a wage. Split (lane
        B, 19 Nov):
    - [x] 6.3b1 The oil run (tlx-lights v4; no tracklayer.js or tlx-staff.js change; landed 19 Nov).
          Design (lane B, 19 Nov): ONE driver serves every light you own. tlx-lights.js registers role
          **oildriver** (`TLX.staff.addRole`: wage $70 + $5 a year, `at: "on the"`, the whiteout question, its own
          answers, `note`, `acts` / `act` for the standing order, `app: true`) and one place `oil:quay` ("oil run",
          at the quay; it exists while you own a light, and has no position while the driver is out, so PRAISE /
          CRITICISE wait for them to be back at the quay). Hiring, interviews, wages, happiness, notice: staff's.
          Table `DRV`: cap 2 drums a trip, load 0.5 game hours at the quay, 9 km a game hour out loaded and 12 back
          empty, both x their work (`TLX.staff.workAt`, clamped 0.5-1.3; 0 while wages are owed: they stay where
          they are), trail = 1.3 x the straight line quay to light. WEATHER: `WX.at` where they are, at the hour
          being stepped. Their limit is 0.45 + 0.03 x REAL years (to 10): at or over it they do not leave the
          quay, and on the trail they sit it out where they are; under it they ride slower (down to 40% of the
          speed at the limit). A trip that took over 1.5x its clean time + half an hour is LATE and the landing
          line says by how much. State machine `s.drv` = `{ st: "quay" | "out" | "back", lamp, n, p, d, w, t,
          held, who, so, wkN, wkLate, told }`, stepped inside the lamps' quarter-hour clock (step() now runs lamps
          and driver together piece by piece, so a night slept through has the drum land and the keeper pump it in
          the right order). At the quay they take the drums that are paid for and waiting there (never the ones
          on YOUR sled) for the light with the fewest lamp hours of oil in tank + store; those claims leave the
          Jobs app. The driver's load IS saved (unlike yours): a reload mid-trip carries on; a driver who leaves
          mid-trip puts the drums back at the quay. STANDING ORDER (on by default, a button on the Staff card and
          on the Lights app's Oil run card): at the quay the driver orders drums on your account ($45 each, your
          cash) for a light whose tank + store + drums on the way are under 60 lamp hours, up to the light's stock
          limit; short of cash they say so once. They do not pump or light (the keeper's job, or yours): a light
          with a keeper and a driver with the standing order on runs itself for two wages and the oil.
          Seen: a pin on the Map app's marks layer while out or back ("<NAME> · OIL RUN"), and the Oil run card's
          line (loading / on the way with n drums, km to go / sitting out the weather / on the way back / waiting
          for the weather / wages owed). By hand everything still works; a drum you ordered can be taken by
          either of you.
          Test `x6_oildriver.mjs`.
          Not done (6.3b2): the driver as a sled and rider on the trail.
    - [x] 6.3b2 The oil driver seen in the world: a sled with drums on the rack and a rider, moving along the run
          (ground-following, the gait rule for when they stand at the light), parked at the quay between trips.
          Split (lane B, 19 Nov):
      - [x] 6.3b2a The run and the sled on it (tlx-lights v5, tracklayer.js v257: two api fields; landed 19 Nov).
            Design (lane B, 19 Nov). THE RUN: `route(lp)`, one per light, made the first time it is needed (4-12
            ms) and kept for the session: an A* over 32 m squares from the sled's place at the quay to the light
            (the sea and grades over 50% shut; cost 1 + (grade / 0.2)^2, +6 on lake ice, +0.8 in trees, +1.5 near
            anything standing; no cutting a corner of the sea), rounded twice, stepped out every 6 m, stopped 12 m
            short of the light, pushed sideways off anything it still touches (2.4 m clear) and eased again.
            Reads only `api.world`, so another region gets its own. Nordkinn: Finnkirka 2.9 km (2.4 in a line),
            Kinnarodden 3.7 (3.4), Slettnes 5.4 (5.1). `q.d` is the run's length (6.3b1's 1.3 x the straight line
            stays as the fall-back when there is no way by land); the place is `q.p / q.d` along it, so a trip
            saved under 6.3b1 carries on. The Map pin (`drvPos`) is on the run too.
            THE PACE: 6.3b1's 9 / 12 km a game hour was 180 m/s on the ground (a game hour is 50 s), which cannot
            be shown. `DRV.vOut` 720 and `vBack` 900 m a game hour = 14.4 and 18 m/s, 52 and 65 km/h: what you
            meet is the haul. Trips are now 4 game hours out to Finnkirka, 5.2 to Kinnarodden, 7.5 to Slettnes
            (x 1 / work, slower in weather). Checked: three kept lights, one driver at work 1.0, the standing
            order, ten December days, never dark (14 trips). A slack driver (work 0.5) on three lights is
            marginal by design: the lights then want a hand from you.
            THE SLED (`dsTick`, every frame, nothing saved): `api.sledCopy(id, livery)` (new: the machine's
            meshes again with the four paint materials cloned in the driver's colours, wear decals left out) of
            the Trekker in dark red, with its own bars; `api.newWalker(mats)` (now takes materials) seated with
            thighs along the seat, shins to the boards, a lean, hands on the grips by two-bone IK; a freight
            sledge (runners, plank deck, V drawbar) trailing on the run 4.2 m back and turned to the hitch, with
            one or two strapped drums by what is aboard (and while loading at the quay). q.p moves once a second,
            so the sled carries on at the pace of the last step until the next (measured: 14.2-14.6 m/s over
            half-second windows at 14.4). Height is the mean of the snow under nose, middle and tail, pitch and
            roll from the surface; within 260 m of you it presses a track (78% of the fresh snow left under the
            sled, 70% under the sledge) and marks the trail map. A headlamp glow in the dark (a sprite, no
            light). Held by weather or owed wages it stands where it is with the driver aboard. Between trips it
            is parked at `quaySpot()` (flat, clear ground 12-22 m from the quay, off the streets, scored once),
            nobody on it, solid (two obstacles, dropped when it leaves). Not drawn over 900 m from you, built
            only when first within that; 175 draw calls in view.
            Beta 0330 #5 with it: a driver hired this second no longer shows the last driver's trip (the line,
            the pin and the sled wait for the record to be theirs).
            Test `x6_oilsled.mjs` (28 asserts A-J); `x6_oildriver.mjs` runs its logic on the old fast clock and
            checks the pin against the run.
            Not done (6.3b2b and later): the driver on foot (at the quay, unloading at the light: the gait
            rule), a hail on the use control, engine sound, the moving sled as an obstacle (it is solid only
            parked), snow dust, the run drawn on the Map.
      - [x] 6.3b2b The driver on foot (tlx-lights v6, tracklayer.js v259: one api field; landed 19 Nov): stands by
            the sled at the quay, walks the drums in at the light (an unloading stop, real gait), and can be hailed
            where they are (PRAISE / CRITICISE within reach).
            Design (lane B, 19 Nov). THE GAIT is the walker's own, not a second one: `api.walkAs(g, o, dt)` (new
            bridge in tracklayer.js) takes a figure that its owner MOVES (`o.x`, `o.z`, `o.yaw` set each frame),
            reads the pace from the ground really covered, runs the phase on that distance (planted boots stay
            planted), blends the wade (loose snow) and the walk (packed snow, the quay) by the snow under it exactly
            as `footStep` does, leaves the same trench and boot holes, and poses it with `poseWalker` by lending
            FOOT the figure's state for the call (and handing it back: MNT / DMT / SWG.dirty / WIPE too). Any later
            person on foot (5.4b's plow driver out of the cab, 7's guests) can use it.
            THE STOP is part of the trip: at the end of the run `q.st = "unload"`, `q.u` of `q.uT` game hours (both
            saved with the trip), weather does not stop it, and the drums are in the store (`drvLand`, the one
            notification) when it ends. `unPlan(lp)` (kept on the run): Q beside the saddle and S beside the
            sledge, both on the side the door is; the door is the lamp room's own door ring from tlx-property
            (`listing.at.rooms`), walked on to the wall; the way from S to it is a straight line if nothing stands
            in it, else a breadth-first search over 1 m squares pulled tight (`walkWay`: Slettnes needs it, 16.3 m
            for 14.4 in a line). No door within 60 m = no stop (the drums land as before). Time (table `UN`): 1 s
            in the saddle, 3 s to the sledge, per drum 1.6 s to get it on the shoulder + the way at 1.1 m/s + 3 s
            inside + back at 1.5 m/s, 3 s to the sled, 1 s: two drums are 1.37 game hours at Slettnes, 1.89 at
            Finnkirka, 1.83 at Kinnarodden (a game hour is 50 s). `DRV.unload = false` is 6.3b2a's instant
            landing (x6_oildriver's fast-clock logic runs on it). Ten December days, three kept lights, one driver
            at work 1.0, the standing order: still never dark, 14 trips.
            WHAT YOU SEE (`dsTick`): the same clock (`unAt(un, n, seconds)`, carried on between the once-a-second
            steps as the sled's place is): seat > toS > (lift > carry > in > back) per drum > toQ > seat. A second
            figure in the driver's colours on foot (the seated one is hidden); a free drum that goes from its
            place on the sledge up to a mount on the right shoulder during the lift (position and turn blended,
            both hands down on it first), rides there while carried (right arm up over it, left out, the trunk
            held upright under the load even in the wade), and is gone with the driver through the door; the
            strapped drums on the sledge count down. The sled stands solid at the light for the stop.
            AT THE QUAY the driver stands beside the parked sled, walks the four metres back to the sledge while
            drums are going on it, and turns their head to you within 9 m.
            THE HAIL: `hailUse()` at the top of the lights' footx provider out of doors: within 3.2 m of the
            driver on foot (or of the sled when they sit stopped in weather or over owed wages) the use control
            reads TALK (keyboard, pad L3, the touch button; `keyHint`) and gets a line in their words about what
            they are at. IN PERSON: the oil run's Staff place is now where they are STOPPED (the sled's place at
            the quay, the end of the run while they carry, their sled when held); riding it has no position and
            the card says so, so PRAISE / CRITICISE wait for a stop.
            Test `x6_oilfoot.mjs` (A-J); `x6_oilsled.mjs` waits through the stop; beta 0334 #2 (its storm assert
            read the coast-down on a loaded machine) waits longer.
            Not done: climbing off and on (the figure changes from the saddle to standing beside it in one
            frame: 6.3b2c), the sled braking into the stop (it stops dead at the end of the run), the door
            opening, the drivers on foot as something solid, footsteps heard only within 14 m.
      - [x] 6.3b2c Climbing off and on: the driver's own swing between the saddle and the snow (LOOP.md's rule: no
            figure moved by its root), the sled easing to its stop at the light and at the quay (tlx-lights v7; no
            tracklayer.js change; landed 19 Nov).
            Design (lane B, 19 Nov). THE SWING is its own small body in tlx-lights.js (`SW`, `swStep` / `swPose`),
            built the way the rider's swing in tracklayer.js is (that one is tied to your sled, your walker and the
            sounds under your boots, so it is not lent out): a pelvis on a force- and speed-limited spring, yaw /
            trunk / head on springs that feel it accelerate, ankles and hands as points, planted boots pinned (to
            the snow, or to the running board in the sled's space), a boot moving only by flying an arc with the
            seat, boards and snow in its way, knees and elbows by two-bone IK. OFF: rise, the far leg back over the
            seat and down, the board boot down beside it, stand. ON: near boot up onto the board and a hand to the
            grip, drive, the snow leg thrown back over the seat, sit. It starts and ends on the SEATED figure's own
            contacts (boots, hips, hands read off that figure when the sled is built: `SW.K`), starts on the snow
            from the walker's rig as it stands, and hands back to the walker's gait through a 0.3 s blend of the
            two poses. They come down, and climb on, beside the footwell (`UN.qx` 0.72 m out, `UN.qz`), on the
            door's side at a light and on the sled's left at the quay, turned 1.3 rad to the sled coming down. The
            sled tips to the loaded board and settles. The walker's floor under the snow's top is asked of the
            gait (a dry `walkAs` call at the landing spot).
            THE BRAKE: `brakeAt` is a cubic from the sled's pace to rest over `UN.brakeD` 24 m in `UN.brake` 3.4 s
            (4-5 m/s2). The clock's run now ends 24 m short of each stop for the sled you watch (nothing changes
            in the clock or the Map pin). The sled you watch reaches that point a moment before the clock's last
            step, and brakes from there on its own timer (`DS.bt` at a light, `DS.qa` at the quay); the stop
            carries the same brake on.
            THE STOP'S CLOCK at a light (`unAt`): brake 3.4 s > seat 0.4 > off 1.9 > toS ... toQ > on 2.1 > seat
            0.5: 6.1 s more than 6.3b2b's (two drums: 1.49 game hours at Slettnes, 2.01 Finnkirka, 1.95
            Kinnarodden). The swing takes what it takes inside its window (1.45 s measured, both ways).
            AT THE QUAY nothing is in the clock: home, seen coming in, brake > a moment seated > off > standing
            (and the sled stays parked as it came in while you are about: `DS.qyaw`); leaving, `UN.lead` 7 s before
            the loading clock runs out they walk from the sledge to the saddle, get on, and sit until it goes; if
            there is nothing to haul after all they get off again.
            A stop first seen part-way through a swing shows them seated (first half) or standing: no swing from
            the middle. Nothing is saved.
            Test `x6_oilswing.mjs` (A-F); `x6_oilfoot.mjs` follows the new order of the stop.
            Not done: the pull-away (the sled still sits a second after the clock sets off, then is at full pace)
            and the turn round at either end (it still spins on the spot to face the way it leaves): 6.3b2d. A
            trip saved mid-stop under v6 ends its stop 6 s early (once). The door opening; drivers on foot as
            something solid; the swing's own sounds beyond a boot in the snow.
      - [x] 6.3b2d Pulling away and turning round: the sled gathers pace from its stop instead of sitting a second
            and then being at full pace (the sled you watch chases the clock under an acceleration limit), and it
            turns round at the light and at the quay on a loop it drives, not a spin on the spot (tlx-lights v10; no
            tracklayer.js change; landed 11 Dec).
            Design (lane B, 11 Dec). First built as "leave, then turn": the loop takes 10-12 s at a pace a bend
            allows, the clock is 200 m up the run by then, and catching that at an honest pace takes a minute. So
            THE TURN IS DRIVEN BEFORE THE TRIP LEAVES and only the last of it runs into the pull-away.
            THE LOOP (`goPlan` / `goTry`, table `GO`): a sled that cannot turn tighter than its circle is steered
            from where it stands, as it stands, onto the run in the direction it will leave: full lock to one side
            while the run is behind it, then a pursuit of a point a look-ahead on along the run; drawn in 0.25 m
            steps, tried to both sides, on circles of 5 / 3.6 / 2.8 m and look-aheads of 7 / 4 m, the first that
            touches nothing standing (1.1 m clear; where the run itself squeezes past something, as close as the
            run goes), no sea, no lake and no ground over 50%, and is under 70 m. Its last 7 m are eased onto the
            run itself (the pursuit cuts the run's own corners by a hand's width), so the hand-over to the run has
            no step. The sledge trails on the same line, which starts where the sledge stood. `GO.why` keeps why
            the last look found nothing. Nordkinn: 45 m and 4.5-4.7 rad on the 5 m circle at all three lights; from
            the quay 36 m (2.8 m circle) onto the Slettnes / Kinnarodden run and 17 m onto Finnkirka's parked side
            on, 45 m (5 m circle) as it came in; as it came in for Finnkirka nothing fits (nose to the sheds, a post behind):
            there it turns where it stands, as before.
            Beta fix 0605 #1 (tlx-lights v13, 11 Dec): "as close as the run goes" was granted wherever the run's
            nearest point had something within 1.7 m of it, however far from the run the loop was, so a loop 6-9 m
            out could pass 0.3 m from a standing thing; and the test used the place of the step before, so a loop
            leaving the run beside something went one step unchecked. Now the squeeze's allowance holds only within
            `GO.sq` (4 m) of the run, measured for the point just stepped to (sideways off the run's line, or past its end).
            `x6_oilgo` A scans 2,120 places and headings round both ends of the three runs: 3 of 1,868 loops broke
            the rule before (all at the Finnkirka run's quay end), none after (0 of 1,813 from 2,104 places in the
            last run: 16 places fewer stood clear that run, not looked into); the loops the sled drives from
            its own places are the same to the decimetre. Not found: why the tester's run gave a different loop
            from the sled's own place at the quay than every run here (36.3 m there, none here, on the same
            commit); the scan covers the rule, not that difference. Known roughness, not asserted: 9 of the
            scan's loops (places the sled does not stop at) meet the run at a bend and end 0.2-0.5 rad off its
            line (the same 9 before the fix).
            Beta fix 0611 #1 and `x6_oilsled_break` A (tlx-lights v14, 11 Dec): when the clock skipped the trip on by
            kilometres in one step (hours skipped, a test's `pass`; seen in tests only, not in play), the sled you watch took the skip for
            a pace (thousands of m/s), stood at the end of its run for 1.6 s and then went back to the clock's
            place. A step that reads as 40 m/s or more is no pace now (the limit the stop's own checks already
            use). `x6_oilswing` F put its clock 4 s on by hand, which the sled you watch runs through at five times
            the pace when a frame falls in between: the test clears the sled's key in the same step, as B and D do.
            AT A LIGHT the loop is the last part of the stop's own clock: `unAt` ends on > seat 0.5 > **turn**
            (`UN.turn` 12 s; `unTot` is 12 s longer where the light has a loop, kept on the carry plan as `un.T`:
            two drums are now 1.62 game hours at Slettnes, 2.25 Finnkirka, 2.0 Kinnarodden). AT THE QUAY nothing is
            in the clock (as with getting on): the loop is looked for from the sled as it stands (`DS.qt`) once the
            loading has 21 s left, the walk to the saddle and the swing on are 9 s earlier than they were, and the
            sled sets off round 9 s before the clock goes (`GO.qLate`). Both are paced by `goProf` (from rest, slow
            through the bend: 2.6 m/s a third of the way, still rolling at 4-5 m/s) to END 1.5 s after the trip
            leaves (`GO.over`), so the sled is never waiting at the end of its loop. A trip called off mid-loop
            (the weather, the drums taken) leaves the sled standing where it got to (`DS.qpose`).
            PULLING AWAY (`DS.go`, `goStep`): from a stop you saw (either end, or a wait in weather on the trail:
            `DS.rest`) the sled you watch has its own metres and pace: pace = the clock's + 0.5 a second per metre
            behind the clock's place, held to 1.2 x the trip's pace and to what the bend allows while still on the
            loop (3.2 m/s2 sideways), gathered at 2.4 m/s2 at most; within 0.3 m and 0.5 m/s of the clock it is the
            clock's place again (15-20 s after setting off). A clock that skipped (over 260 m off) is taken as it
            is. A stop with no loop driven (a trip saved mid-stop before this, a place nothing fits) looks for one
            as it leaves, else it is the old turn on the spot, still with the pull-away.
            Nothing is saved; the clock on the trail, the Map pin and a sled you were not watching are unchanged.
            With it: the stop's carried-on clock no longer takes a jump of the clock for a pace (`DS.uv` held to 3).
            Test `x6_oilgo.mjs` (A-D); `x6_oilswing.mjs` and `x6_oilfoot.mjs` follow the new order (on, seat, turn);
            `x6_oilsled.mjs` D's "stays on the snow" limit was on a knife edge (the run's own hummocks give 0.47 m
            where the limit was 0.45; 0.43-0.48 by which frames fall on the peak, on main too) and is 0.55.
            Not done: the run itself passes 0.3 m from the shed's corner 8-10 m out of the quay on the way to
            Finnkirka (6.3b2a's line; the loop follows it there); at the quay the loading you see at the sledge is
            9 s shorter; the drivers' sled when it stops for weather still stops in a second; engine sound.
  - [ ] 6.3c Options: lens polishing, passing ships, extra upkeep tasks. Split in three (lane B, 11 Dec), one option
        a slice:
    - [x] 6.3c1 **Lens polishing** (option `lenspolish`, "Lens polishing"; tlx-lights v11, no tracklayer.js change).
          A burning lamp soots its lens: `soot` 0-100 per lamp, +`LENS.rate` (0.5) a LAMP hour (so nothing by day or in
          a dark lamp's hours): 40% after 80 lamp hours, black after 200. An unkept Slettnes tank is 72 lamp hours, so
          a lens is only docked at a light somebody keeps in oil. Past `dockAt` (40) Kystverket pays less for the
          hour: the share lost climbs in a line to `dock` (30%) at 100, summed per piece of the clock into `dim`
          (lamp hours' worth docked this week; the stipend is on `lit - dim`, on the card, in the long-absence note
          and on Monday, whose statement and note carry `dock` $ when there is any). One note as it passes 40%
          (not with a working keeper; inside a long catch-up it is part of the one note). BY HAND: at the foot of the
          stair / ladder (where a dark lamp is lit, and after LIGHT when it is out) with the lens at `askAt` (15) or
          more the use control reads POLISH: `polT` (8) game seconds standing at it with both hands on the rails,
          use again = come down with nothing gained, walking off stops it, done = soot 0, a toast, saved. Keyboard,
          pad L3 and the touch button all read the same footx provider. A KEEPER wipes a lens at `keepAt` (30) or
          over on a round (`kDid` gains "polish"; silent), so a kept light with a working keeper is never docked and
          a keeper owed wages lets it soot. SEEN: a small light's halo is up to 55% dimmer and smaller with the soot
          (`vis.k`). The Lights card: "lens clear / sooting up (N%) / sooted (N%), stipend docked N%", a LENS
          SOOTED chip, "($N docked for the lens)", a paragraph of how it works; the keeper's line gains "and keeps
          the lens polished". OFF: no soot gained, no dock (hours docked earlier in the week are paid in full), no
          POLISH, no lens words, full glow, a polish under way lets you go; the soot number is kept for when it is
          on again. Saved per lamp: `soot`, `dim` (older saves: 0). Economy: Slettnes kept in oil with no keeper
          and never polished loses about $42 of $1,596 in its first week and about $410 in its second (worked from the
          line at 133 dark hours a week, not played through); with a keeper nothing. Test `x6_lens.mjs` (A-J); `x6_lamp.mjs` G and H clear the lens first (their earlier sections'
          lamp hours sooted it past the POLISH offer and, in H, to the dock).
          Not done: the Slettnes tower's own flash and beam do not dim (they are tracklayer.js's: a bridge for
          6.3c2 if wanted); the climb and the lantern room are not shown (as with LIGHT); the Staff card's keeper
          note does not mention the lens.
    - [ ] 6.3c2 **Passing ships** (option). Split in two (lane B, 11 Dec): the log and the money first, the ships
          you can see second.
      - [x] 6.3c2a **The ships' logs** (option `shiplog`, "Passing ships"; tlx-lights v12, no tracklayer.js change).
            THE TRAFFIC is nobody's: `passes(lp, D)` gives the ships that pass a headland on game day D, made from
            the day and the light alone (a seeded draw: the same ships at the same hours in every game, whoever owns
            the light), `SHIPS.perDay` on an average day (Slettnes 2.2 on the shipping lane, Kinnarodden 1.7 round
            the cape, Finnkirka 1.3 into the fjord; 0-4 in a day), each an hour, a name and a trade from a fleet of
            fourteen (MS coasters and freighters, MK trawlers and fishing boats; invented names from the coast).
            THE LOG: a ship that passes one of YOUR lights while the sun is down (the lamp's own dusk, `dark(h)`; by
            day and under the midnight sun nobody steers by it) logs it as she finds it. LIT: `okH` (0.75) lamp
            hours' worth of that light's stipend, in whole dollars ($9 Slettnes, $5 Finnkirka and Kinnarodden). DIM
            (lens polishing on and the lens at `LENS.dockAt` or over): nothing. DARK: `darkH` (2) lamp hours' worth
            withheld ($24 / $12 / $14) and ONE note per dark spell (her name, trade, the hour, the money; `sTold`
            until the lamp burns again). THICK WEATHER (`WX.at` at the light >= 0.5 at that hour): both double.
            Stepped with the lamps' clock (`shipsLog` from `step()`, each piece of the clock its own window), so a
            night slept through is logged ship by ship, and a catch-up over 36 h tells them in the one long note
            ("Ships that passed: 3 logged it lit") and counts them in the stipend waiting. MONDAY pays the week's
            sum with the stipend, never taking the statement under zero; the statement row keeps `ships` ($) and
            `sn` ([lit, dim, dark]) and the note says both. THE APP: each lamp's card says the week ("7 logged it
            lit, 2 found it dark (+$11 on Monday)"), names the next ship due in the dark and her hour, wears a SHIPS
            COMPLAINED chip after a dark pass; a "Ships' logs" list of the last six passes (when, who, where, how she
            found it, the money, a LIT / DIM / DARK chip); a paragraph of how it works with your lights' own sums.
            OFF: nothing logged, said or paid (a week's log so far is dropped on Monday unpaid). Saved per lamp:
            `sOk`, `sDim`, `sDark`, `sPay`, `sTold`; `ships` (the last six) beside the lamps; older saves: none.
            Economy, worked not played: a week of polar night at Slettnes kept lit is about 15 ships, +$135 on a
            $1,596 stipend (8%); a night dark there costs about one ship, $24, on top of the dark hours.
            Test `x6_ships.mjs` (A-I, 47 asserts). The older lights scenarios that count Monday's money to the dollar
            switch the option off at their start (their sums are the stipend's).
            Not done: nothing is seen at sea (6.3c2b); no horn or radio call; the news bus does not hear of a
            complaint; a keeper or driver does not speak of the ships.
      - [ ] 6.3c2b **Ships seen** : the ships of `passes()` as hulls with running lights that cross the sea off the
            headland at their hour (a few minutes either side), seen from the light and from the fell. Design not
            written: it needs a hull (the steamer's, or tlx-boats' / tlx-ferry's kit), a sea lane per light that
            stays in deep water, and a look at what lane C's boats already draw out there.
    - [ ] 6.3c3 **Extra upkeep tasks** (option): the station's other jobs (whitewash, the fog signal's clockwork,
          the gallery rail after a storm). Design not written.

### 7. Lodging (`tlx-lodging.js`)
- [ ] 7.1 Two village inns: rooms, bookings, cleanliness, walk-up-and-hold tasks, Lodging app, upgrades.
- [ ] 7.2 The Kjøllefjord hotel: manager who hires and schedules, extra floors.

### 8. Workshops and mechanics
- [ ] 8.1 A garage to own; mechanics with specialties and an honest experience rating; repair and upgrade queue.
- [ ] Options: mechanics gain experience, outside repair work.

- [x] 9 Four seasons (9.1 snow-free world: bare ground, green summer, gold/autumn, frost; 9.2 mud-season roads: grip/rolling changes; 9.3 playable summer: calendar skip; 9.4 four-wheelers/side-by-sides/golf carts — tlx-seasons v1)
- [x] 9.1-9.4 landed (v260; see Status). Snow-free world (bare ground, heather, open lakes, streams, birches in leaf) without the snow shader's
      cost; autumn colour and frost. 9.2 Mud-season roads. 9.3 Playable summer and autumn; the skip from the
      Calendar on any later day, settling staff and property for the skipped weeks. 9.4 Four-wheelers,
      side-by-sides, golf carts. Year-round parcels and freight.

Built (v260, `tlx-seasons.js`): bridges in tracklayer.js are three: `meltU.uTint` (a vec3 multiplying the bare earth in both terrain
shaders), `api.season = { tint, trees: {birch(), pine()}, refreeze }`. tlx-vehicles v38 gained `TLXV.addRoll` (mud's rolling resistance), a
row `opt` (rows behind an option) and `open` (spec line). Not done, said honestly: streams (no stream geometry exists), a bespoke open-frame
model for the three light vehicles (they wear the pickup's body, its door and its seat), summer-only freight pricing (the board already
keeps half its parcels in summer), vehicle wear beyond the skip (nothing wears while you play a summer).
### 10-13
- [ ] 10 Stores and gear: gun shop, clothing, winter store, outdoor store grown from Nordkinn Fisk & Friluft;
      clothing layers that matter; camping gear; provisions (option). Lane D. Slices (design below):
  - [x] 10.1 Clothing layers that matter (`tlx-gear.js`): base + mid layer under the riding kit, sold on new tabs at
        Fisk & Friluft; sweat from on-foot work, damp layers chill, down loses loft wet, stoves dry you. `x10_layers.mjs`.
  - [x] 10.2 The winter store (v225, `x10_store.mjs`): a walk-in clothing / winter store in Kjøllefjord (INT room, door ring, shop counter) that
        sells the riding kit (GEAR, today garage-only; the garage keeps its Kit tab) and the layers, plus spare
        gloves/socks (a dry pair swaps out damp ones on the trail: carried count, used from the tablet or a key).
  - [ ] 10.3 Camping gear at Fisk & Friluft (outdoor tab): tent, sleeping bag, a camp stove + fuel. Pitch the tent
        off-grid on foot (footUse branch), crawl in to thaw and dry (warmth cap by the bag's rating), sleep to pass
        the night (CAL skip to morning, blocked within N m of a site). Carried on the sled (a cargo slot or the rack).
  - [ ] 10.4 Provisions (option "provisions", Decision 3 default: a light food-and-water need, off-grid only):
        rations and a water flask carried, bought at the store; off-grid they refill the tlx-survival bars on the
        spot (a key / tablet / touch), so hunger and thirst only bite on long trips. Off = today's quay refill only.
  - [ ] 10.5 The gun shop (Kjøllefjord, a small INT room): the shell milestone 11 fills; built with 11.1.

#### Design notes for 10 (lane D, 14 Nov)
- Every store is a counter panel in the icefish shop style (`.ifpanel`, tabs, cards, `panelFocus` for pads): reuse that
  look. Fisk & Friluft grows by `TLX.shopTabs` (a list of `{ id, label, note, render(cash), bind(root, rerender) }`
  that icefish.js `renderShop` appends to its tabs); new stores get their own panel built the same way.
- Layers (10.1): `LAYERS.base/mid` table at the top of `tlx-gear.js` (warm, wick, dry, fade, sweat). Warmth goes into
  `stats()` (ST.warm); the wet chill multiplies the cold drain (`TLXG.coldK()`), so it costs nothing while dry. A new
  game's free layers add 0 warmth: a player who never shops plays today's game. Sweat only from on-foot exertion
  (`FOOT.dig`, wading `FOOT.strain`, jog `FOOT.runW`), so riding parcel routes never wets you.
- Store (10.2): `api.intAdd(def)` adds a walk-in room from a tlx system (beacon + `def.build(R, K)` with the int* kit,
  `def.hint()`, `def.enter()`, `def.jig`); `api.shop(store, tab)` opens icefish.js's shop panel as another store
  (`TLX.stores[id] = { eyebrow, title, foot }`; a shop tab lists its `stores`, default `["fisk"]`); `api.kit` buys/wears
  GEAR. The gun shop (10.5 / 11.1) should use the same three: its own room via intAdd, its panel via `api.shop("guns")`.
  Sport & Vinter takes the lit town door nearest 30 m from the depot, >= 14 m from Fisk & Friluft (seeded town: the
  same house every game). Spares: $24 a pair, 4 carried, DRY PAIR (footx) offered on foot outdoors at wet >= 0.2,
  takes 0.3 off the wet.
- [ ] 11 Firearms and hunting: weapons, ammunition, seasons and quotas, butcher; people can never be shot.
      Options: hunter's licence school, game warden. **Lemon, 14 Nov: wants Tarkov-style depth** — "guns and
      gun customization, and gun parts/upgrades like scopes, magazines, better ammos, grips to hold, longer
      barrels, stocks, different handles, different frames... Tarkov customization with streamlining for on
      the go quick customization." Elevated ahead of 10.2-10.4 in lane D's queue (Owner note in LOOP.md);
      build 11 before finishing the rest of 10. Slices (design below): 11.1 core weapon model + gun shop
      shell (fills 10.5) + a hunting loop; 11.2 the quick-customize wheel (THE centerpiece of this ask); 11.3
      ammo variety; 11.4 more part variety + a second frame; 11.5 the original milestone's seasons/quotas/
      game warden/butcher. 11.1-11.2 were built in an ad hoc session pass (not lane D) on 14 Nov — check
      Status before starting either so lane D doesn't duplicate it.
  - [x] 11.1a (tlx-guns v1, lane D) The model and the shop. No ad hoc `tracklayer-guns` pass ever landed (no worktree, no
        branch, no tlx-guns.js on origin when lane D checked, 14 Nov), so lane D built it. FRAMES (bolt-action .308,
        $1,450), PARTS 3 per slot (barrel std22/carb18/heavy24, stock walnut/synth/adjust, grip plain/rubber/bipod,
        magazine int3/det5/det10, sight iron/red1/scope39; slot 0 = the free stock part), `stats(gun)` (spread MOA,
        recoil, handling, kg, noise, range, cap, zoom), `fit(slot,id)` = the free swap 11.2's wheel calls. Gun shop
        Jakt & Våpen: INT room via api.intAdd (door ~55 m from the quay, >= 14 m from every other ring; rifle rack,
        glass case, antlers, ammo shelf, stove, counter), panel `api.shop("guns")` with tabs Licence / Rifles / Parts
        (stat-delta chips per card) / Ammunition ($38 for 20, 120 max). Option `huntlic` (on): the course ($180) gates
        buying a rifle. Saved x.sys.guns {owned, cur, parts, ammo, licence}, sanitized on load. Test x11_gunshop.mjs.
  - [x] 11.1b (v231, tlx-guns v2, lane D) In the field: shoulder, aim, fire, dress, sell. `btn("rifle")` (L / pad A on foot /
        touch RIFLE-LOWER) shoulders it on foot outdoors, refused within townR + 40 m of the depot or 70 m of a site.
        Shouldered = first person down the rifle (view model built from the fitted parts; irons / red-dot window / scope
        ring + fov 52 / zoom), boots planted, the walk controls swing the aim (readInput hands FOOT.turn / fwd to AIM), sway
        that settles in ~2 s still and scales with the spread stat and breath. Trigger = the use control (footx FIRE).
        Bolt cycle 0.95 s x recoil, auto top-up from the pack a round at a time. Shot = ray + spread, stops at the first
        hill, takes the first live WILD animal whose chest it crosses; inside stats.range it drops, past it a miss that
        says why. Noise: herds within 420 m x noise flee (bears don't). PEOPLE NEVER: `unsafe()` refuses the shot (no
        round spent, toast, ON SAFE) with a rider / rescue case / the dog / a traffic car within 6 m + 3% of the line out
        to 700 m, or the town, a site (45 m) or a lit door (22 m) on it. DRESS at the carcass (footx), tally
        x.sys.guns.game, 260 kg carried, sold on the shop's Game tab (reindeer $230, moose $620, fox $85, hare $22; a
        grizzly / lemming / ermine pays nothing: 11.5's warden decides what a grizzly costs you). Bridges: BTN.rifle + its
        key / pad / touch, the aim capture in readInput, api.wild / people / crack. Test x11_hunt.mjs.
  - [ ] 11.1c The rifle seen on you: slung across the walker's back and on the sled's rack while you own one (third
        person), trees stopping a bullet (today only hills do), and mouse-look aim for keyboard players (today A / D / W / S).
  - [ ] 11.1 Core weapon model + gun shop shell. New `tlx-guns.js` (`TLX.register({id:"guns",...})`, state
        `x.sys.guns = { owned: [...], parts: [...] }`). A **frame** (`FRAMES`: start with one, a bolt-action
        hunting rifle, `id, name, slots:["barrel","stock","grip","magazine","sight"], base stats`) is the
        base weapon; an owned gun instance is `{frame, parts:{barrel,stock,grip,magazine,sight}, ammo}` with
        every slot filled by a default (free, stock) part so a bought rifle works immediately. Carry it on
        the sled rack (reuse the existing rack/cargo-slot pattern from camping gear/skis) or holstered on
        foot. Gun shop: a small INT room in Kjøllefjord (the 10.5 shell), counter panel in the icefish/`.ifpanel`
        style, sells the frame and starting parts. Hunting: fire (keyboard/pad/touch, through `btn(action)`)
        at the existing wildlife (`quadMake` reindeer/moose/hare/fox — reuse `WILD`, don't fork a new animal
        system), a clean hit drops the animal for a pelt/meat sale; people can never be targeted (gate fire
        input off entirely when aimed at a human-shaped target, no exceptions). Hunter's licence school
        option (Settings > Options, on by default per G4 rule) gates hunting until taken, a short tutorial
        card like the existing school courses.
  - [x] 11.2 (landed v232, tlx-gunwheel v1, calls `TLXGUN.fit`; built in an ad hoc session on top of lane D's 11.1a/b) The quick-customize wheel (the ask's centerpiece: "streamlining for on the go quick
        customization"). A radial/wheel overlay bound to one key/button/touch gesture (hold, don't tap — like
        a weapon wheel in other games) that opens INSTANTLY over gameplay (no tablet app, no deep menu,
        works on foot or on the sled, pauses nothing): five slot icons (barrel/stock/grip/magazine/sight)
        around the rifle's own silhouette in the middle; picking a slot shows only the parts the PLAYER
        ALREADY OWNS for that slot (bought at the gun shop ahead of time — swapping is instant and free,
        buying is still a shop trip) as a short horizontal strip, pick one and it snaps on with a sound/haptic
        and the wheel closes. Stat deltas (accuracy spread, recoil recovery time, handling/ADS speed, weight
        -> sled cargo weight, noise -> animal spook radius) apply live and show as small +/- bars while a
        slot is open, same idea as a sled part's garage card. Adaptive prompts throughout (`btn()`, no
        hard-coded key names); works on keyboard, pad (face buttons round a wheel) and touch (tap the slot
        then the part, since there's no analog stick to spin on all touch devices). This is purely a swap of
        ALREADY-OWNED parts; the gun shop remains the only place to buy a new part outright.
  - [x] 11.3 Ammo variety. 2-3 cartridge grades for the rifle's calibre (e.g. budget/standard/premium: price
        vs. accuracy spread and clean-kill chance at range) bought at the gun shop, loaded into the magazine
        slot's capacity (a bigger magazine part = more rounds before reload, a real Tarkov-style trade-off:
        more capacity usually costs more and weighs more).
        As built (v233): `AMMOS` in tlx-guns.js, four loads, 20 a box: soft point $38 (the standard), surplus ball
        $24 (spread +0.6 MOA, reach x0.8), match $74 (spread -0.5, reach x1.15, recoil +0.05), subsonic $58 (noise
        x0.4 so herds bolt within 168 m not 420 m, reach x0.55, recoil -0.3). A load's `d` is a part-style delta
        with `*stat` multipliers, applied last in `stats()`. `gun.ammo` = the ONE load in the magazine; `loadAmmo`
        empties the magazine back into the pack and it refills from the new load; `feed()` moves on to the next
        load carried when one runs dry (never mixes into a part-used magazine). Pack: 120 rounds all loads
        together; saved `s.ammo` (soft points, as before) + `s.alt {id: n}`, sanitized. Counter: one card per load
        with delta chips and "Load these"; wheel: sixth slot Ammo (carried loads + counts). Test x11_ammo.mjs.
        Not done: rounds weigh nothing, and wind/drop are not modelled (reach is a clean-kill cut-off).
  - [ ] 11.4 Part variety + a second frame. 3-4 real options per slot with genuine trade-offs (short/long
        barrel: handling vs. range and noise; bipod-grip vs. standard: steadier aim vs. slower ADS; wood vs.
        synthetic stock: weight vs. cold-weather grip feel; iron sight/low-power scope/long-range scope: FOV
        vs. effective range). Add a second frame (e.g. a lever-action carbine or shotgun) with its own slot
        set so "different frames" (Lemon's words) is real, not just skins.
  - [ ] 11.5 The original milestone: hunting seasons and species quotas (tie into the Calendar), a game
        warden option who can fine/confiscate over quota or hunting a protected/out-of-season species, and a
        butcher step (dress the animal for meat/pelt value, time cost on foot, a knife item if one doesn't
        exist yet).

- [ ] 12 Fire watch and trails: towers, fire finder, smoke reports, care packages, trails laid by walking
      (option), hikers, parking lots.
- [ ] 13 Birch sap and berries; first balance pass; property table + cadence scenario in LOOP.md.

### 14-15
- [ ] 14 Boats and docks: skiff first, docks, sea and lake handling, water deliveries, open-water fishing, Boats
      app, boatyard. Options: rowboat, canoe, ferry as a passenger. Slices (lane C, written 14 Nov):
  - [x] 14.1 (v224) The skiff and the small-boat jetty (`tlx-boats.js`). A 4.6 m aluminium skiff with a 20 hp tiller
        outboard (Kjøllefjord Båt & Motor, $2,600: about the Sprint-to-Summit rung), bought from a Boats tab in the
        garage and moored at a new timber jetty (småbåthavn) on piles off the lowest stretch of shore near the quay
        (the concrete quay stands ~9 m above the water: no one climbs into a skiff from that). The jetty is a
        `DOCKS` record ({x, z, yaw, len, wid, y}); the walker walks out along it (`VEH.floor(x, z)` in `walkFloor` and
        past the sea wall in `footStep`, the only tracklayer.js hooks besides a map glyph). The skiff is a vehicle like
        the pickup (owns `P` while you're in it, a parked record otherwise) through a small kind registry in
        tlx-vehicles.js (`TLXV.addKind(row, impl)`: runtime / driver / tick / dist / reset), so swap, save, reload,
        the nearest-vehicle rule, mount key and hints work unchanged; boats don't count against the forecourt's three
        trucks. Water model: displacement hull with a planing hump (power-limited thrust, drag ~ k v^3 at speed so
        20 hp tops out near 9-10 m/s with one aboard), keel damping on sideways slip, tiller yaw that needs flow
        (thrust or speed), reverse at 40%, waves from the weather (0.1 m crest to trough calm, ~0.7 m in a storm; the hull
        heaving, pitching and rolling over the swell, slamming at speed in a sea), the shallows ground it (bow depth
        under the 0.32 m draft: stops, a scrape, damage above 2.5 m/s; back off with reverse), lake ice and land are
        land. Getting in or out: from the jetty or any low shore (dry ground within 2.6 m of the gunwale, under 1.3 m
        above the water): walk to the gunwale, step down in, weight across, second foot, turn aft, sit at the tiller
        (and the reverse), the boat heeling as you step. A reset or a bad pose that puts it on land puts it back on its
        last water. Open boat: 1.25x the cold of the sled's baseline. 25 L tank, burn against throttle, 4 parcels in
        the boat (they ride along; coastal deliveries are 14.2). Saved in `x.vehicles` with the trucks. Test
        `x14_skiff.mjs`.
        As built: the coast near Kjøllefjord stands 2-4 m above the water almost everywhere, so the jetty root is a
        gangway with a handrail at ~1:3 from the shore (4.1 m up, 90 m from the depot) down to a level deck at 0.95 m,
        15 m long over 5.6 m of water, a berth each side of the outer end (`siteDock`: shore 0.25-4.5 m, a straight run
        of sea to 1.6 m depth). Measured (x14_skiff, gameClock): 7.5 m/s at 3.5 s, 8.7 m/s (19 mph) at 9 s and still
        creeping up; tiller 1.8 rad in 3 s at speed; reverse stops her from 8.7 m/s in 3 s, then 2.3 m/s astern; she
        floats within +-0.1 m of the waterline in calm. Most of this shore is too high to step onto (the steep shore
        grounds her bow on the rocks in deep water): Q there says so and keeps you aboard. `TLXV.addKind` impls:
        init (run first in the vehicles init, so a reload straight into the boat works), runtime, driver, tick, reset,
        dist, tab. Not done: no mooring lines; the walker's sled hint/pin shows "B" on the Map only; the ferry ignores
        the skiff (no collision); the boat isn't in Bytteboden's used market.
  - [x] 14.2 Docks at every village harbour (same jetty, sited by the same low-shore search) and water deliveries:
        parcels for a coastal site hand over at its dock; a few sea jobs on the board for skiff owners; Jobs row.
        Split (lane C, 14 Nov) into:
    - [x] 14.2a (v228, tlx-boats v2) Village jetties and handing over at a jetty. At boot every village and the lighthouse gets the same
          jetty `siteDock` builds for the quay (search 30-260 m from the site, then out to 520 m for a harbour set
          back from the shore, avoiding other jetties), kept only if a sea flood fill (16 m cells, 4-connected) joins
          its outer end to the quay jetty's, so every jetty can be reached by water. `D.site` = the SITES record
          (the quay jetty's is the depot), `D.name` = "<place> jetty". Seated in the boat, slower than 2.5 m/s and
          alongside a jetty (from its root to 4 m past the end, within ~4 m of the planks), the jetty works as the
          site: parcels for that site are delivered through the game's own `deliver(site)` (pay, lateness, fragile,
          the backhaul and the fuel top-up all unchanged), pickups waiting there load through `collectClaims(site)`,
          and the quay jetty takes depot-bound backhauls and loads the quay's claims. Arriving with nothing to do
          there says the jetty's name once. The compass, in the boat only, aims at the target's jetty when it has one
          ("· to its jetty"), or says "no jetty there" when it hasn't; the tablet's Map draws every jetty as an anchor
          pin (label when zoomed in). New boats still moor at the quay jetty. Bridges: `api.deliver`,
          `api.collectClaims`, an `aim` line in `updGameHud`, a `docks` map layer. Test `x14_docks.mjs`.
          As built: only Dyfjord, Lebesby and Ifjord get a jetty. The Nordkinn's land runs to the map's north and south
          edges, so the east coast (Mehamn, Gamvik, Skjånes, Slettnes) is a second sea the quay's water never joins
          (flood fill: 42,019 cells from the quay; Mehamn also has no low shore within 520 m). Their jetties wait for a
          way to get a boat there (a boat trailer behind the pickup, 14.4/14.5) or for 16's streaming. Beta 0178 #1
          fixed in the same landing: the game's drown test skips P while the current vehicle `floats` (a storm at speed
          dipped the hull to -0.41 m and called the sea rescue).
    - [x] 14.2b (v230, tlx-boats v3) Sea jobs on the board for skiff owners, a BY BOAT tag, the warmth of a village when
          tied up at its jetty. Design (lane C, 14 Nov): a sea job is an ordinary parcel with `j.sea` (so pay, fragile
          knocks, the Jobs row, the compass and the hand-over are the game's own), `from` and `dest` both places with a
          jetty. tlx-boats.js posts them from its tick once a skiff is owned: up to 2 on the board, 90 game s between
          postings, the first from the jetty nearest the boat, never the same pair twice, at most a boatful (4) posted
          plus claimed. The board is rebuilt wholesale by the game (new day, roaming drop-off, ferry freight), so
          untaken sea jobs are remembered and put back; `tabWork` refills the ordinary board when only sea jobs are
          left on it. Boat only: taking one is always a claim (its own cap of 4, not the sled rack's), and
          `collectClaims` / `deliver` skip `j.sea` unless the current vehicle floats (`afloat()`), so it loads and hands
          over only through `dockWork` alongside a jetty. Pay = (45 + 130 per sea km) x cargo, x1.35 when
          `TLXR.tripWarn(from, dest)` names a snowed-in or winter-shut road at posting (`j.shut`, chip ROAD SHUT +35%).
          Sea km: a 4-connected count over the quay's sea flood fill from jetty to jetty, x0.8 for the diagonals, never
          under the crow's line (`TLXB.seaKm`). `VEH.cur.shore()` = the site whose jetty the boat is tied up at (seated
          alongside, or stood on its planks with her moored there): the warmth tick treats it as a village, and the
          quay jetty also fills the tank like the quay. In the boat the compass no longer appends road warnings.
          As built (x14_seajobs): quay-Dyfjord 2.1 km, quay-Lebesby 5.8, quay-Ifjord 8.2, Lebesby-Ifjord 3.3 by sea;
          quay to Ifjord pays $1,420 with the Ifjordfjellet road shut for the winter ($1,065 open). Not done: sea jobs
          are not saved while posted or claimed (no parcel is); a sea parcel cannot be moved from the boat to a truck;
          on foot on the planks the compass still gives no cue (0182 #2).
  - [x] 14.3 (v234, tlx-seafish.js v1, tlx-boats v4, icefish v42) Open-water fishing from the boat (jig and handline;
        the Fiskemottak buys; reuses icefish.js's catch). Design (lane C, 14 Nov): its own file, plugged into the
        skiff through `TLXB.addOn({ init, tick, use, useLabel, useHint, grab, stop, pose })` (tlx-boats.js calls
        them; the driver gains `use / useLabel / useHint / grab`), no TLX.register and nothing of its own saved.
        Seated, under 0.8 m/s, 4 m+ under the keel, storm under 0.65: the use control (E / L3 / the touch pill, which
        reads FISH then STOW) puts a handline over the side. tracklayer.js bridges: E and L3 fall through
        `FISH.ctx()` to `VEH.cur.use()` before the horn; the touch pill takes `VEH.cur.useLabel()`; the ride hint
        takes `VEH.cur.useHint()`; `readInput` offers gas and brake to `VEH.cur.grab(thr, brk)` and zeroes them when
        it takes them (so the motor, and its sound, get nothing). Line: brake pays out 3 m/s to the bottom, gas
        hauls 1.5 m/s; a lift after a drop or a pause is a jig stroke (+0.4 "worked", decaying 0.22/s). Six species
        added to icefish's `SPECIES` through the new `TLFish.addSpecies` (never in a lake's mix): saithe, cod,
        haddock, wolffish, redfish, halibut, each with the bottom depths it lives over, how far off the bottom it
        feeds, how hard it wants the pilk worked, price per kg and pull. Bites per second = 0.045 x the takers'
        weights x (0.3 + 1.4 x the mark) x time of day; the marks are a fixed value-noise pattern over the sea
        (`TLXSF.markAt`). A tug gives 1.5 s to haul. The fight: the fish runs for 1.1-2.2 s between rests; hauling on
        a run takes the line past its limit and 1 s of that parts it (pilk gone, 5 s to tie on another); slack for
        3.5 s may shake the hook; under 0.5 m it is aboard. The catch is a cooler row like any lake fish
        (`{sp, kg, cm, v, t, lake: "the fjord off <place>"}`), counted in the logbook; a full cooler (10) logs it and
        lets it go. icefish.js: the buyer's board lists the sea prices, the logbook gains "From the boat" once
        there is a sea best, `TLFish.coolerMax()`. The helmsman half turns on the thwart and hauls hand over hand
        (phase from the line's speed), a line runs from the hands over the gunwale into the water, the fish comes
        over the gunwale on it. Test `x14_fishing.mjs` (52 asserts).
        As built: off the quay the fjord is 21 m deep (cod, haddock, wolffish, saithe); the 40 m+ water for
        redfish is further out (the sea runs to 75 m). On the best mark near the quay jetty a tug came after 9
        and 22 game s of jigging; a 9 kg cod is 92 cm and $38, a cooler of ten mixed fish is about $150-250
        (a 30 kg halibut alone is ~$390). Not done: no tackle to buy (the handline comes with the boat; better
        lines / a gaff can go with the boatyard in 14.4); no fish box model in the boat; the marks are not shown
        (no gulls, no sounder); fish are not sold from the boat at the quay jetty (walk or ride to the pier).
  - [x] 14.4 Boats app (your boats, fuel, where they're moored, a tow home for a fee) and the boatyard at the quay
        (hull repairs, condition from groundings, winter haul-out). Split (lane C, 14 Nov) into:
    - [x] 14.4a (v237, tlx-boats v5) The Boats app and the tow home. Design: a tablet app registered from
          tlx-boats.js's init (`TABLET.register`, hidden until a boat is owned, a "!" badge while one has a dry tank),
          no TLX.register and nothing new saved. A card per boat: chips ABOARD / MOORED / AFLOAT, NO FUEL / LOW FUEL,
          HULL n% once dented; where she lies ("at the Dyfjord jetty", "afloat, 930 m off the quay jetty") and how far
          that is by sea from the quay jetty; fuel and the range it gives flat out (from the burn in `core`); what the
          dents cost (the 25% of power `core` already takes at 0%); parcels aboard. MARK ON MAP (not aboard) puts the
          Map's marker (`WP`, bridge `api.mark`) on her, so the compass leads to her when nothing else is tracked.
          TOW HOME: the harbour boat brings her to a free berth at the quay jetty for $40 + $30 per km by sea
          (`TLXB.seaKmAt(dock, x, z)`: the sea jobs' flood-fill distance, now from a jetty to any point), x1.5 with
          the storm over 0.5. Refused at the quay jetty, with no free berth there, mid-step in or out, in the school
          or a rescue, or without the cash. Not aboard: she is moved at once and you make your own way. Aboard: the
          handline comes in, the tablet goes down, the screen fades (`#tlxbFade`), she and you are on the berth and
          the clock has moved on by km / 11 km/h. Parcels aboard stay aboard. An empty tank at sea: the game's
          warning reads "for a tow to the quay jetty ($n)" and the help control calls this tow instead of sending a
          fuel sled over the water (bridges: `VEH.cur.help()` in `callForHelp`, `VEH.cur.helpText()` in the warning),
          lenient: it takes what cash you have and never refuses for want of it. Under the cards, every jetty with its
          distance by sea from your first boat, what it gives (fuel and berths / warmth) and the sea jobs waiting on
          it. Test `x14_boatsapp.mjs` (47 asserts).
          As built: Dyfjord to the quay is 2.0 km and $100; Lebesby 5.8 km and $215; a tow from Dyfjord aboard moves
          the clock 13 game minutes; a full tank reads 42 km flat out. Not done: the tow is a fade, no harbour boat is
          seen; a boat fetched while you stand beside her just goes; warmth is not charged for the time under tow; the
          app does not show the fishing marks or the cooler; no repair here (14.4b).
    - [x] 14.4b (b1-b3 landed) The boatyard at the quay: a slip and a shed by the quay jetty, hull repairs there ($ per condition
          point like the garage's, the boat within reach of the slip), a REPAIR line on the Boats card that says where
          to bring her, tackle for the handline (14.3's "not done"), and the winter haul-out (a fee to have her
          lifted out and stored: no storm wear while she is out; storm wear on a boat left afloat is part of this
          slice and ships as an option). Split (lane C, 14 Nov) into:
      - [x] 14.4b1 (tlx-boats v6) The yard itself and hull repairs. Design: `siteYard(D)` puts the yard beside the
            quay jetty at boot (nothing saved). The shore there is a bank 4-9 m high (a first cut with the shed on the
            bank came out with its floor at 9.9 m and a 43 m slip on stilts: thrown away), so the yard is a naust on
            piles over the water's edge: a strip parallel to the jetty, 9.5 m or more to one side, the floor one
            step (0.25 m) above the jetty's deck, starting where the bank has dropped clear of the floor and the
            jetty's deck has levelled. The shed is 6.4 x 9.6 m, falu red, snow on the roof, double doors and a sign
            ("BÅT & MOTOR · SLIPP") to seaward, a window and a lamp on the jetty side that light as the day goes
            (emissive by `api.dayFactor`, set in a mesh's `onBeforeRender`: boats.js has no tick without a boat).
            From the doors two rails on timber bents run down at 1:4 to 0.8 m under water (1 m+ of depth at the
            foot, nothing of the sea bed in the way), with a cradle on them and a hull on the cradle, bow to the
            shed. A plank walk on piles with a rail each side crosses from the jetty's deck to the shed's side door,
            landward of the berthed hulls; `floorAt` (so `VEH.floor`) makes it walkable. `yardPush` (after
            `dockPush` in `core`) keeps the skiff out of three rectangles in the jetty's frame: the shed, the slip
            down to where the rails are 0.35 m under, the walk. Repair: `YARD.perPt` $8 a point of hull (least $20;
            a wreck is $800 against $2,600 new), back to 100% at once, with the boat within `YARD.reach` 45 m of the
            slip's foot (the quay berths are 15 and 18 m from it) and nobody sat in her. Two ways to order it: the
            Boats app grows a "Boatyard · hull repair" card under a dented boat (AT THE SLIP / NOT HERE, the price,
            REPAIR HULL, the reason when it can't) and at the shed's door the on-foot use control (an `api.footx`
            provider: use key, pad L3, the touch button) reads REPAIR with the price when a dented boat of yours is
            in reach, otherwise BOATYARD and says what the yard does or where to bring her. No bridge in
            tracklayer.js. Test `x14_yard.mjs` (50 asserts).
            As built: the yard took the side away from the depot, 9.5 m off the jetty; the shed starts 6.9 m along
            it over 5.9 m of water, the slip is 8 m, its foot in 8.6 m of water, the walk is 5.3 m. Not done: the
            repair takes no time and nothing is seen of it (she is not hauled out: the hull on the cradle is
            scenery); no pin on the Map (it sits on the quay jetty's anchor); the walker can't go inside; the other
            jetties have no yard; parked boats are not pushed, only the one you drive.
      - [x] 14.4b2 (tlx-seafish v2, tlx-boats v7) Tackle at the boatyard for the handline (14.3's "not done": a stronger line, a gaff, a second
            pilk), sold at the shed door through the store panel (`api.shop`), saved with the boat's state.
            Design and as built (lane C, 19 Nov): the tackle is the player's, not one boat's, so it is its own saved
            system `x.sys.seafish` `{ line, pilk, lines: {id: 1}, pilks: {id: n}, gaff }` (registered from
            tlx-seafish.js; `tack()` makes any state sane: an unknown or unowned line / pilk falls back to the
            frame's own, counts clamp to 0-3). Tables `LINES` / `PILKS` / `GAFF` at the top of the file; row 0 of each
            is free and is 14.3's numbers, so a player who never shops fishes exactly as before. Lines (bought once,
            one on the frame): tarred (lim 1, parts after 1.0 s over it, bites x1), 0.9 mm mono $55 (lim 0.86, 0.8 s,
            bites x1.25), 1.6 mm heavy $90 (lim 1.3, 1.4 s, bites x0.85). Pilks (3 of a kind carried): plain 200 g
            (3.0 m/s, stroke 0.4), 120 g svenskepilk $32 (2.0 m/s, stroke 0.5, saithe x1.6, cod x1.15), 400 g
            bergmannpilk $38 (4.6 m/s, stroke 0.3, redfish x1.35, halibut x1.4, wolffish x1.25). A parted line takes
            the bought pilk tied on; the next of its kind goes on, after the last the plain one. Gaff $65: a fish of
            3 kg+ is landed from 3 m down while hauling and not running. The counter is a store of icefish's shop
            panel (`TLX.stores.boat`, tabs Lines / Pilks / Gaff): the door's BOATYARD use control (key, pad L3, the
            touch button) still says its line about the hull and, with a boat owned, opens it; REPAIR keeps the door
            while a dented boat lies at the slip. Away from the yard the Boats app has a "Handline tackle" card
            (through two new add-on hooks in tlx-boats.js, `appCard` / `appBind`) with CHANGE LINE / CHANGE PILK;
            no change with the line over the side. The handline's panel names the tackle ("HEAVY LINE · 120 g ·")
            and its bar is relative to the line's limit. Also closes beta 0194 #1/#2: the panel hides under the
            tablet and the tablet up takes gas and brake off the line. No bridge in tracklayer.js. Test
            `x14_tackle.mjs` (75 asserts). Not done: the tackle has no meshes (the pilk and gaff aren't seen); a
            dented boat at the slip with no cash for the repair keeps the counter shut (the door reads REPAIR); the
            line doesn't wear; 0194 #3 (a ghost `F.fish` after a swap, harmless) was not looked at.
      - [x] 14.4b3 (tlx-boats v8) Winter haul-out and storm wear: a fee to have her lifted out and stood on the cradle / the hard
            by the shed (no wear while she is out, launched again from the app or the door); storm wear on a boat
            left afloat in a blow ships as an option (`TLX.option`), on by default.
            Design and as built (lane C, 19 Nov). Storm wear, option `stormwear`: by the game clock, from the tick of
            a new small system `x.sys.boats` `{ wh }` (the hour last reckoned; tlx-boats.js had no tick of its own,
            and the vehicles' tick skips a boat over 500 m from the camera, which is exactly when a storm should
            cost her). Rate = sstep(0.5, 0.9, GS.storm) x 0.5 points of hull an hour on a berth (`dockAt`), 1.5
            lying off; never under 30%; not while you are sat in her (or stepping in or out); a clock jump counts
            6 h at most, at the weather after it. One tablet notification a blow (reset under storm 0.3) when the
            blow has cost a full point. Haul-out: `HARD.fee` $120 flat, the launch included (no weekly storage:
            that needs a Monday hook and a debt rule, left for 19's balance pass). Same reach and rules as a
            repair, plus nothing aboard. The record carries `hard` (1 = the cradle on the slip, where the yard's
            scenery hull is hidden while yours is there; 2 = inside the shed, not drawn) and takes the cradle's
            place, so the Map pin, MARK ON MAP and the jetty list are right. A boat on the hard is never the
            current vehicle: hauling the one you last stepped out of calls `TLXV.swapTo(null)` first (the sled is
            your machine again), and `dist` returns out of reach so the nearest-vehicle rule never swaps to her.
            (`r.out` was taken: 5.4a2 uses it for a truck out with a driver.) Launch: free, onto `freeBerth`,
            refused only with both berths taken. Ordered from the Boats app (a "Winter haul-out" card with HAUL
            OUT under every boat afloat, an "On the hard" card with LAUNCH under one that is out) or at the
            counter: a "Yard" tab in the `boat` store's shop panel, added after the tackle's tabs so the counter
            still opens on Lines. No sea jobs are posted while every boat is on the hard. No bridge in
            tracklayer.js. Test `x14_haulout.mjs`. Not done: the lift is instant and unseen (no winch, no cradle
            run); the outboard hangs down on the cradle; the shed boat is simply not drawn; the store's panel is
            still titled "Handline tackle" over the Yard tab; a dented boat at the slip still makes the door read
            REPAIR, so the counter (and its Yard tab) waits for the repair or the app; wear takes no account of
            which side of the jetty is the lee; the other jetties have no yard.
  - [ ] 14.5 Options: rowboat (oars, no fuel), canoe (lakes once they open), ferry as a passenger (the coastal steamer
        between quays for a fare). Split (lane C, 19 Nov) into three, each its own `TLX.option`:
    - [x] 14.5a (v258, tlx-ferry.js v1, tlx-boats v9) The ferry as a passenger, option `ferrypax`. Design and as
          built (lane C, 19 Nov). The steamer only ever calls at Kjøllefjord, so "between quays" needs a second
          port: Mehamn, the next call north on the real coastal route, 3.4 km over the fell and on the east sea
          the skiff cannot reach (14.2a). The timetable is the game's own (bridge `api.steamer` = `steamerCalls`,
          `steamerAt`, the pier): the NORTHBOUND boards at the pier while she is alongside (08:15-09:30) and is at
          Mehamn `PAX.north` 1.75 h after she sails; the SOUTHBOUND calls at Mehamn `PAX.south` 2 h before she is
          due at Kjøllefjord, boards for `PAX.call` 0.75 h (17:00-17:45) and lands you on the pier as she comes
          alongside (19:45). Delays shift it, a cancelled call does not sail; the other two legs leave the map.
          Ports: a boarding sign on the pier's slab (first clear spot toward the ship), and at Mehamn a landing on
          the first level dry ground in from the nearest sea (as built 434 m north of the village, 1.1 m up, 12 m
          from the water): a sign, a three-walled red waiting shelter with a bench and a lamp (solid), two
          bollards, a plowed lane from the village and a turning yard, a Map pin (`marks` layer, glyph F).
          Boarding: on foot, the use control (an `api.footx` provider: key, pad L3, the touch button) within 4.5 m
          of a sign; FERRY outside a call (a toast with the next sailing and both fares), BOARD during one; the
          first press quotes, a second inside 8 s goes aboard (a stray press never spends money or hours). $35 a
          head, +$45 for the sled as deck cargo when it is your current machine and within 40 m of the sign (a
          truck or boat stays; `towSnap` brings what the sled tows). Short of cash is refused, except a foot
          passenger at Mehamn (takes what you have). The passage is a fade (`#tlxfFade`): the clock steps 1 h
          every 130 ms to her arrival (so roads, mail and the steamer see hours pass, not a sleep), then the
          walker stands at the other sign facing inland, the sled 3.2 m off on clear ground, the fare is taken
          (on arrival: a reload mid-passage costs nothing), `x.sys.ferry.n` counts it. Nothing under the tablet,
          the shop panel, a room, the help panel or the school. Option off: no prompt, shelter hidden and not
          solid, no pin (the plowed lane stays). Also closes beta 0332 #5 / 0336 #2 (POLISH): the boatyard
          door's use control does nothing while the tablet is up. Test `x14_ferrypax.mjs` (43 asserts).
          Not done (14.5a2, next): the ship is not seen at Mehamn (no quay or hull there: you board from the
          shelter into a fade); no gangway or walk aboard at Kjøllefjord either; a truck as deck cargo; the
          passage costs no warmth, hunger or thirst; the touch hint reads only "tap BOARD" (the fare comes with
          the quote); the Calendar app's ferry list does not show the Mehamn times; a tour passenger or a rescue
          on the sled is not checked; stranded at Mehamn on foot between calls you wait or walk.
    - [ ] 14.5a2 The ship at Mehamn: a timber quay off the landing, the steamer drawn alongside during her
          southbound call (and passing northbound), a gangway to walk at both ports instead of boarding from the
          sign, trucks as deck cargo (fare by vehicle), the Mehamn times in the Calendar app. Split (lane C,
          11 Dec) into three:
      - [x] 14.5a2a (v339, tlx-ferry.js v2) The pier and the ship. Design and as built (lane C, 11 Dec).
            The water at the landing is the head of an inlet about 130 m wide, so the ship cannot lie along the
            shore: the PIER runs straight out from the landing (6 m of planks on piles, 64 m as built, its deck
            level and 8 cm clear of the highest ground between the landing and the water: 1.98 m over the sea,
            a plank ramp up onto it) and she lies along its side, bow to the open sea, 0.9 m off, on the first
            berth whose whole hull and a margin is over water. Walked on through `VEH.floor` (tlx-ferry chains
            in front of the boat jetties' function; beside the planks is the sea wall). A red and white boom at
            the waterline is solid with a 1.75 m gap for people: the game has no deck a sled could ride, so
            sleds and trucks stay ashore. Edge timbers, tyre fenders and bollards on her side, lamps on the other,
            a lifebuoy, snow along the edges. The SHIP is the game's own steamer drawn a second time: bridge
            `api.steamer.mesh()`, cloned the first time she is due (by then `K.bake` has merged her: 15 meshes
            on the steamer's own geometry and materials, her own sprite and wake materials). Her calls are
            the passenger timetable's: southbound alongside open..dep (17:00-17:45), northbound from the
            minute a passenger lands (dep + `PAX.north`, 11:15) for `SHIP.ncall` 0.5 h; `SHIP.sail` 0.45 h
            each way, which never overlaps her being in sight at Kjøllefjord (checked over four days). In:
            bow first from up to 1560 m, a half turn where three 52 m circles on her line are all sea
            (320 m off the pier), then astern to the berth; out: bow first, a wake. Lines (stern, breast,
            head) drawn while alongside, funnel smoke, nav lights by night. Within 1.5 km of Mehamn a toast
            when she is alongside (till when, and where she boards) and when she casts off, her horn by
            distance; the arrival toast of a northbound passage adds "She lies at the pier here until 11:45".
            A cancelled call does not come, a late one shifts. Option off: no ship or lines; the pier stays.
            Also fixed (a 14.5a defect found here): the waiting shelter's two solid circles stood 11 m from
            the shelter, mirrored across the sign (the group's local +x is (dz, -dx), the code used the other
            hand): a walk-through shelter and an unseen wall on the far side. Test `x14_ship.mjs` (31 asserts;
            stills s1-s7). Pitfall for the next ship: a clone's Euler comes back from the quaternion as
            (-PI, y, -PI) when the source's y is past ±PI/2, so set all three (`rotation.set(0, yaw, 0)`), or
            she lies mirrored across the pier.
            Not done: no gangway and nothing to walk aboard (14.5a2b); she is not solid (only the pier can
            be stood on beside her); no crew or passengers on the pier; the base ship's blunt prow and flat
            stern are the Kjøllefjord model's; nothing was measured of the frame cost while she is in sight.
      - [x] 14.5a2b (v341, tlx-ferry.js v3) The gangway. Design and as built (lane C, 11 Dec). While she is
            "in" at a port (and the option is on) a gangway is out there: 1.4 m between the rails, aluminium
            side beams, a cleated tread, stanchions with a hand rail and a knee rail, navy canvas dodgers,
            wheels at its foot, and at its head an open door in her side (a plate in her own paint that
            covers the windows behind it, white frame, the leaf swung back with its port, a dim passage with
            a lamp that brightens at night). KJØLLEFJORD: the slab stands 8.9 m over the sea, level with her
            upper deck (probed; her main deck is 4 m below the quay), so it is a 5.0 m near-level bridge
            (12 cm rise) from the slab over the 2 m gap and her promenade to the deckhouse wall, 5 m aft of
            the sign's line, clear of the lifeboats by 3.6 m. Its foot is 1.4 m in from the slab's edge
            because the walker's sea wall (`isSea`) begins before the concrete ends. MEHAMN: 2.9 m from the
            pier's planks across the 0.9 m gap to a shell door in her hull (25 cm rise), midway between two
            bollards, 21 m aft of midships, the door under her white strake. Each is a FLOOR (`gangFloor`,
            asked before the pier's in tlx-ferry's `VEH.floor`); beside it there is none, so the sea wall is
            its rail. The slab's seaward edge is shut to walkers by the base game's two rows of big circles
            and her hull by its own: one bridge field, `QUAY.edge` (the edge rows, kept as a list), lets the
            gangway take out the three in its way while it is out (two edge, one hull) and put ten small ones
            along its rails, where the slab ends and the ground 6 m below is not yet sea; they all go back
            when it comes in. BOARDING is walking: stepping onto it from the foot arms it (the lower 45%),
            and within 0.8 m of her door you are aboard if `block()` has no objection; if it has (the fare,
            or she is the boat that takes nobody from here: the southbound at Kjøllefjord, the northbound at
            Mehamn) it is said once and you must go back down to try again. The sign's use control (and the
            same within 3.4 m of the gangway's foot or on it) reads FARE during a call and only quotes,
            ending "Walk up the gangway to go aboard"; outside a call FERRY as before. A passage ENDS at the
            head of the other port's gangway, in her door, facing down it, not armed (the sled is craned off
            by the sign as before). If she sails while you stand on it you are put at its foot with a line.
            A port whose gangway cannot be built (no ship at Mehamn, no `QUAY.edge`) or is out of use
            (`gang.off`, which the test sets) boards from its sign with two presses as in 14.5a and lands
            you at the sign. Also fixed: switching the option off during her call at Mehamn said "The
            ferry's cast off". Tests `x14_gangway.mjs` (41 asserts; stills g1-g8), `x14_ferrypax.mjs` and
            `x14_ship.mjs` follow (they go aboard with `TLXF.board`; ferrypax I keeps the two-press path
            with the gangways out of use).
            Not done: nobody else uses it (no crew at its head, no other passengers); you do not walk on
            into the ship; a 3.4 cm step where the bridge leaves the slab (the slab's own floor wins under
            it); the touch run was not walked (touch has no control of its own here: the walk is the
            stick's), the hint at 640x360 was not looked at; trucks and the Calendar are 14.5a2c.
      - [ ] 14.5a2c Trucks as deck cargo (fare by vehicle; at Mehamn the boom lifts for one), and the Mehamn
            times in the Calendar app's ferry list. Split (lane C, 12 Dec) into two:
        - [x] 14.5a2c1 (tlx-ferry.js v4, tlx-vehicles.js v54; no change to tracklayer.js) Trucks as deck
              cargo. Design and as built (lane C, 12 Dec). What ships is THE MACHINE IN HAND within 40 m of
              the sign (`cargoOf`): the sled as before, or the truck you came in. On foot the nearest
              machine you own is already the current one (tlx-vehicles), so "the truck beside the sign"
              needs no new rule, and `P` is that truck, so setting it down is setting `P`. Fare by size, on
              top of your own $35: `PAX.truck` $90 (the pickup), `PAX.lorry` $160 (a freight-licence
              chassis: the tractor unit, the plow truck). A truck must stand alone: a rig on its ball, the
              sled trailer, or a semitrailer on the fifth wheel (`TLXV.loadOf(uid)`, the one bridge: tlx-
              vehicles' `xLoad` made readable) keeps it ashore, and so does standing more than 40 m off;
              the quote then says "the pickup stays here (unhitch what is on its ball to ship it, $90)".
              A blade bolted to the truck (`own`) rides with it. A boat never ships. The sign's hint
              ("$125 with the pickup"), the quote ("$35 for you and $90 for the pickup on deck: $125"),
              the refusal for want of cash and the sign's timetable line ($35 / $80 / $125 / $195) name
              it. Set down (`truckSpot`): the first place 7-31 m round the other port's sign that is dry,
              within 0.9 m of the sign's own height at its middle and both ends (never the shelf under
              the Kjøllefjord slab's edge, never the shore bank), plowed if any is, level, clear of solid
              things by half its length and 0.6 m, 7 m clear of your other machines and of the gangway's
              foot, and at Mehamn out of the way onto the pier; four headings tried. As built: 7.0 m
              inland of Mehamn's sign behind the shelter, and on the Kjøllefjord slab 15 m from the
              gangway's foot. No room: the truck stays where it was, you pay for yourself only and the
              arrival line says so (not reached in the test). The sled, when the truck ships, stays
              where it stood. Test `x14_deck.mjs` (29 asserts; stills d1-d3): both trucks, both ways, the
              refusals, a second truck landing clear of the first, standing still two seconds on, the
              reload.
              Not done: the boom at Mehamn does not lift and no truck is seen going aboard or on her
              deck (the pier's deck is a floor for walkers only, wheels would fall through it: the
              crane is a fade, as for the sled); a truck with a trailer of any kind does not ship; the
              four-wheelers (9.4) pay the pickup's fare, untested; a truck out with a driver (5.4) is
              not yours to ship; pad and touch read the same hint through the same provider but were
              not run here; no stills at 640x360 of the longer hint.
        - [x] 14.5a2c2 (v364, tlx-ferry.js v5) The Mehamn times in the Calendar app's ferry list and the
              Weather app's "Ferry today" line. Design and as built (lane C, 12 Dec). One bridge in
              tracklayer.js, `FERRYX` (`api.ferryx`, read through `ferryX(call)`): a list of functions that
              take a ferry call `{ dir, arr, dep, state, delay }` (hours absolute) and return a short note
              for it, "" for none; called with null they return one sentence for under the list. A
              provider that throws is passed over. tracklayer.js names no second port. tlx-ferry.js puts
              `callNote` on it: a northbound call reads "Mehamn about 11:15" (`dep + PAX.north`), a
              southbound one "boards at Mehamn 17:00–17:45" (`arr - PAX.south - PAX.call` to
              `arr - PAX.south`): the same arithmetic as `sailings()`, so the apps and the signs agree.
              In the Calendar the note is a small second line under the row's own times (`.tfx`, spanning
              the row from its second column, so it cannot push the chip). TODAY's rows are handed the
              posted call, so a delay moves the note with the row's times, and a cancelled call's note is
              struck through; a LATER day's row is handed the timetable's times (as the row itself
              shows) and is never struck: the chip beside it is only the forecast. Under the list one
              more sentence says what the times are and the foot fare. In the Weather line the note goes
              in brackets after "on time", inside the brackets of a late call ("running 2 h late (sails
              11:30, Mehamn about 13:15)"), and a cancelled call gets none. Option `ferrypax` off, or a
              land with no second port: both apps read as before. Test `x14_calferry.mjs` (22 asserts;
              stills c1-c5).
              Not done: the Map's corner ferry widget and the minimap ring say nothing of Mehamn; the
              timetable posted at the quay (the board) is unchanged; a forecast delay on a later day does
              not move that day's Mehamn time (the row's own times do not move either).
    - [ ] 14.5b The rowboat, option `rowboat`: a second row in the Boats tab (a 4.2 m færing, about $450, no tank):
          oars instead of a motor (gas = a stroke cycle, thrust in pulses on the catch, about 1.6 m/s cruising,
          2.4 flat out, tiring like walking; brake = back water), the rower facing aft with a full stroke
          (catch, drive, finish, recovery; realistic-animation rule), same jetties, berths, yard, parcels (2)
          and handline as the skiff. Needs `tlx-boats.js` to stop assuming one hull (`ROW` is read in 36 places):
          the first pass is that refactor with the skiff unchanged, the second the færing. Split (lane C, 13 Dec):
      - [x] 14.5b1 (tlx-boats v16) **More than one hull.** Landed 13 Dec. As built: `HULLS` is the table of
            boats the file sells, floats and berths, the skiff its first row. A row now carries what differs
            from boat to boat: the vehicle numbers, the water numbers (power, fmax, top, draft, burn), her box
            (`hb`, `hl`, `floor`, `bw(z)`, `seat`, `plant`) and the garage's words (`spec`, `how`, `blurb`),
            and may bring a model of its own (`build(r, d, kit)` returning the runtime; without one she gets
            the skiff's). Each hull is a tlx-vehicles kind of its own sharing one implementation
            (`implOf(d)`; `init` runs once); a record's hull is `defOf(r)`, a runtime's `R.def`. Per boat now:
            the stats on boarding, mass, eye, seat, the step-in keys (`kfOf(d)`), the plant spot, the
            gunwale spots to stand at, the hull box for reach and for the jetty's and the yard's walls, draft,
            cold, range, the garage row and lines, the app's and the yard tab's names, the crossing's line.
            One size still, because it is the PLACE's: the berths, piles and slip are sited at boot for the
            berth box (the skiff's 0.85 x 2.3 m; `addHull` cuts a bigger hull down to it), `MAX_BOATS` (2)
            counts all hulls together, and the tow, repairs, haul-out, storm wear and the crossing take any
            hull. The sea board posts no more jobs than the roomiest boat afloat carries. `TLXB.addHull(row)`
            adds a row (missing fields are the skiff's); `TLXB.buy(id)` buys a named hull (no id: the skiff).
            Test `x14_hulls.mjs`: part A holds the skiff's fingerprint (row, range, step-in keys, hull box,
            garage row, app card, fees, berth, top speed) against main's own numbers (`BASE=1` on a
            `git archive` of main prints them); part B adds a test dinghy at run time and checks all of the
            above for a second hull.
            Left for 14.5b2, each still the skiff's: the handline's frame and pose read `K.ROW.seat`
            (tlx-seafish.js, two places: use `R.def`), the cradle's 0.8 m keel height and the yard's own
            hull on it, "Their Fjordsnekka 460 is sold from the garage" at the yard door, the garage row's
            "L tank" wording for a boat with no tank, `core`'s fuel test and burn (oars need neither), and a
            runtime-added hull is not known to a reload (the færing registers at load, so hers is).
            Found on the way, not changed: flat out the skiff settles at 8.73 m/s on main, not the 10.8 its
            row and the 14.1 notes say (measured the same before and after; `x14_hulls` holds 8.73).
      - [ ] 14.5b2 **The færing.** A `HULLS` row through `addHull` (4.2 m, about $450, `fuel: 0`, 2 parcels,
            her own clinker double-ender from `build`), option `rowboat` (off: the row is not sold; one
            already owned stays yours). Oars in `core` behind `d.oars`: gas = a stroke cycle (catch, drive,
            finish, recovery, about 26 strokes a minute at a cruise), thrust in pulses on the drive, about
            1.6 m/s cruising and 2.4 flat out, steer = pull harder on one oar (turns on the spot with one
            oar backed), brake = back water; tiring like walking (the walker's own stamina numbers). The
            rower faces aft, hands on the looms, IK from the oar handles, legs braced: judged from a
            0.1 s strip side-on and from astern. No tank: the app and the garage say "oars, no tank", no
            NO FUEL chip, no fuel hose line at the jetty, the empty-tank tow call becomes "too tired to
            row" (the help control still calls the tow). Asserts for `x14_rowboat.mjs`: bought and berthed
            beside a skiff; rows at 1.4-1.8 m/s on a held gas and under 2.6 flat out on all three schemes;
            speed rises on the drive and falls on the recovery; a turn with one oar; back water stops and
            reverses her; no fuel is burnt and none is asked for; two parcels; the handline works from her
            thwart; yard, tow, haul-out and crossing as the skiff; option off hides the row; `x14_hulls`
            part A still holds.
    - [ ] 14.5c The canoe, option `canoe`: lakes only, and the lakes are ice until milestone 9's summer. Waits on
          9; when open water exists, a canoe is a third boat row carried on the sled or the pickup to a lake.
- [ ] 15 Aircraft and Bush Mail: bush plane (floats / skis / wheels), flight model on all three control schemes,
      Mehamn airfield, plateau strip, quay seaplane dock, Bush Mail / Aircraft / Hangar apps. Options: pilot's
      licence school, preheating, own airstrip, inspections.

### 16-19
- [ ] 16 World streaming, proven on a bare test region; the Nordkinn loads and plays exactly as before; sea west.
      Lane A (claimed 1 Dec). Design written 1 Dec, split into 16.1a / 16.1b / 16.2 / 16.3a / 16.3b / 16.4 / 16.5
      below. 16.1a landed 1 Dec (v311); 16.1b split into 16.1b1 (landed 1 Dec, v312) and 16.1b2; 16.1b2 split into
      16.1b2a (landed 1 Dec, v313), 16.1b2b and 16.1b2c; 16.1b2b split into 16.1b2b1 (landed 1 Dec), 16.1b2b2
      (landed 1 Dec, v315) and 16.1b2b3; 16.1b2b3 split into 16.1b2b3a (landed 1 Dec, v316) and 16.1b2b3b
      (landed 1 Dec); 16.1b2c split into 16.1b2c1 (landed 1 Dec, v317) and 16.1b2c2 (landed 1 Dec, v318): 16.1b and 16.1b2 are done; 16.2 split into 16.2a (landed 1 Dec, v319), 16.2b, 16.2c
      and 16.2d (all landed by 2 Dec: 16.2 done); 16.3a split into 16.3a1 (landed 7 Dec, v331), 16.3a2 (landed 7 Dec, v332) and 16.3a3; 16.3a3 split into 16.3a3a (landed 7 Dec, v333), 16.3a3b (landed 8 Dec, v334) and 16.3a3c (landed 8 Dec, v335): 16.3a done; 16.3b split into 16.3b1 (landed 8 Dec, v336), 16.3b2 and 16.3b3; next 16.3b2.

#### Design notes for 16 (lane A, 1 Dec 2026)

**What the world is today** (read from the code and measured with `~/.hermes/cache/scratch/tlloop/m16d/probe.mjs`
on main at feec608, v310, headless):
- One square, 8192 m a side, fixed at load: `WORLD` / `HALF` / `GN` = 2049 nodes a side on a 4 m grid. Five whole-map
  arrays (`ground`, `freshG` Float32; `bio`, `lakeId`, `lakeT` Uint8), about 46 MB, filled once by `genWorld()` from
  `baseH(x, z)` (0.44 microseconds a sample, so about 1.9 s for the 4.2 million nodes; a 2 km strip is about 0.46 s).
- `boot()` builds everything once and never takes anything down: 1,616 scene children, about 9,560 objects, 7,470
  meshes, 3,965 plowed yards and lanes, 20 sites, 33 tlx systems. Title to a playable frame is about 11 s here.
- The far terrain is one 8 m mesh over the whole square (`buildFar`; `farRefresh()` costs 95 ms). The fine snow is
  already streamed: 8 m chunks made on demand by `getChunk`, 49-51 alive at a time, in a table sized for the square.
- The edge is a clamp: `P.x`, `FOOT` and the cab stop at `HALF - 24` with no word said. East and west edges are sea
  along their whole length (400 of 400 samples), the north edge 342 of 400, the south edge 135 of 400 (the rest is fell).
- The square's size is written into the code 175 times as `HALF` in tracklayer.js (17 in tlx files), `GN` 50 (36).
- Position is not saved: every load starts on the sled at the quay (the 6.1b finding). So "arriving" in a region
  needs no saved position either: you land at its landing.
- The Nordkinn's fingerprint after boot (FNV-1a over the arrays' 32-bit words / bytes, the same on two runs):
  ground `8448a19c`, freshG `ef41096f`, bio `8d258bbe`, 20 sites with sum(3x + 7z) = -97304.756, depot (-1300, -385),
  3,965 yards. **This is what "the Nordkinn loads and plays exactly as before" means in a test**: every slice of 16
  asserts these numbers, plus smoke and x1_save.

**Decided here** (each a default; Lemon can overturn any of them):
1. **One region is loaded at a time, and changing region is a save and a clean reload**, not a live swap. Nothing in
   46,000 lines has a teardown, and a live swap would have to give one to 9,500 objects and 33 systems; the reload
   is the path the save slots already use (v286, with a lock so the old game cannot write over the new one), it
   costs about the 11 s a journey screen wants anyway (the ship's crossing, later the flight), and it leaves the
   Nordkinn's own boot untouched, which is the cheapest way to prove it plays as before.
2. **Inside a region that is bigger than the square, the square is a window that moves.** World coordinates stay
   absolute (a house at x = 14,200 is always at 14,200; saves, seeds and the Map never see the window); only the
   grid index maths learns an origin, `WO = { x, z }`, a multiple of 2048 m. The Nordkinn has `stream: false`, its
   origin is (0, 0) for good, and `x - 0 + HALF` is the same float as `x + HALF`, so its arithmetic does not change.
   Rejected: a floating origin (shifting every position when the window moves): every system that holds a place
   would need a shift hook, and positions in a save would mean nothing.
3. **The window moves a chunk (2048 m) at a time**, when the player is more than 1536 m from its centre on an axis:
   there is always at least 2.5 km of built land ahead. The new strip is generated ahead of time in slices of at most
   4 ms a frame into a spare buffer, then committed in one frame (a `copyWithin` of the kept three quarters, the
   strip copied in, the far mesh's heights from a second buffer filled the same way).
4. **"Wilder the further out"** is one number, `wild(x, z)` 0..1, from the distance to the region's settled core:
   it scales relief, tree and rock density, animal density, and at 1 there are no roads, no cabins and no radio.
5. **A region has an extent and edges** (Decision 9): past the extent the land goes on as drawn, the radio warns at
   400 m, and a rider who carries on is turned back at a cost (the default: what `blackout()` charges a
   rider who goes down out there today; 16.4 reads that rule and names the number). The Nordkinn's square keeps its silent clamp until 16.4, which gives it the same warning.
6. **"Sea west"**, as read here: the Nordkinn's west edge is all sea already, and that sea is the way out (the ship
   in 17, Decision 8); every later region is laid out with open sea on the side you arrive from. In 16 nothing
   sails: the only door to the test region is the mod menu's Travel page and the test harness.
7. **The test region is `proving`** ("the proving ground"): bare seeded fell, 16 km a side, sea along its west
   side, one landing (a jetty, a fuel drum, a hut) and nothing else. It never shows in normal play. It stays in the
   build after 16 as the place every later region slice is tested first.
8. **Money, the calendar, the rider, the options and what you own are one game across regions.** Weather and the
   sun are the region's own (its latitude; `WX` seeded by region). Things that stand somewhere carry the region
   they stand in.

**Slices** (each lands with its `x16_*.mjs`, smoke and x1_save; the fingerprint assert is in every one):

- [x] **16.1a The region table, with only the Nordkinn in it** (a pure refactor, proven by the fingerprint).
      **Landed 1 Dec (v311, tlx.js v3).** As built: `REGIONS` and `RG` sit under `SPAWN` in tracklayer.js with a
      block comment; the row holds `LOBES` / `FJORD` / `BAYS` / `SHELF` / `LAKES` / `landF` / `baseH` /
      `computeSites` / `SPAWN` by reference. `regionPeek()` reads the save at the top of `boot()`;
      `TLX.peekRegion(x)` is the pure check against `TLX.regionIds` (filled from the table's keys, so an id that is
      a property of every object, "constructor", is unknown too). `TLX.region()` now answers the region the game is
      IN (an unknown saved name plays as `nordkinn`: beta 0295 #4), `TLX.regionSaved()` the name as it came, and
      `dump()` writes that back. Through `RG` today: `genWorld` (land, base, lakes), `RG.sites()`, the landing, and
      `boot()`'s calls for stations, schools, re, town (+ signs + `townRoads`), npcs, fish (+ `initFishing`),
      hospital, lanes, rocks. **Left for 16.1b to find**: `build.villages` is in the row but read by nothing (the
      villages are built inside `buildSites` / `buildTown`); `baseH`, `landAt`, `LAKES`, `SHELF` are still read by
      name outside `genWorld` (the melt, the lakes' water, `api.world.LAKES`); `lat` is in the row but the sun
      still reads `LAT` / `CAL_LAT` (16.5). Corrections to the asserts as written below: the scene's child count
      is not steady enough for "1,616-1,619" (1,598 on main and 1,612 on this build 1.5 s into a fresh game in two
      runs minutes apart, 1,495 after a reload of a played save), so the test compares a fresh game against main's
      in the same session within 25; and boot time is compared as `genWorld` itself (median of three calls, the
      only code on the boot path this slice touched: 2,222 ms against main's 2,196 ms, +1.2%), with the wall time
      from navigation to play logged beside it (9.7 s both).
      `REGIONS` beside the world constants in tracklayer.js: `{ id, name, lat, stream, extent, seed, lobes, fjord,
      bays, shelf, lakes, land(x, z), base(x, z), sites(), landing, wild(x, z), build: { town, villages, stations,
      schools, re, npcs, fish, hospital, lanes, rocks } }`. The Nordkinn's row is the constants and functions that
      exist, by reference. `RG` = the current row, picked at the top of `boot()` from a peek at the save's
      `x.region` (`TLX.peekRegion()`: read-only, never throws, unknown id = home). `genWorld`, `computeSites` and
      the `build*` calls in `boot()` go through `RG`. `api.world.id` reads `RG.id`. No second row yet.
      Asserts (`x16_region.mjs`): the fingerprint above to the last digit on a fresh game and on an old save (the
      no-`x` save x1_save plants); `TLX.region()` is `nordkinn`; a save whose `x.region` names a region the
      build does not know boots the Nordkinn, says nothing, and writes the same id back untouched (a newer build's
      save is not damaged by an older one); scene children and yard count within the run-to-run scatter (1,616-1,619
      children, 3,965 yards exactly); boot time within 10% of main's on the same machine in the same run
      (`git archive origin/main` + `TL_SRC`).
- [x] **16.1b1 The proving ground boots** (the first part of 16.1b, split 1 Dec once it had been booted).
      **Landed 1 Dec (v312, tlx.js v4).** As built: the second row, `proving`: `provingLand` (a shore running
      north-south near x = -3000 that wanders by a few hundred metres, sea west of it), `provingBase` (a plateau that
      climbs east to about 495 m, seeded fbm on top), no lobes, fjord, bays, shelves or lakes, every `build` flag
      false. `provingSites` empties `SITES` in place (it is handed out by reference) and puts in one row, the landing
      (`type: "depot"`, so `depot` is the landing and its readers hold; `flatSpot` within 260 m of (-2700, 0) found
      (-2707, 28), 11 m up, 228 m from the shore); the garage's record stays but has no place (`garageSite.x`
      undefined). **What fell over without a town: one thing.** The first boot ran with no page error; the only
      crash was the ferry posting freight to a village that was not there (`steamerJob`), a day in. So the guards
      are few: two new `build` flags, `quay` (no pier pressed into the ground, and `steamerCalls` /
      `steamerNextCall` answer nothing, which stills the ferry, the mail clock and every "next sailing" readout
      through their own null handling) and `boards` (`makeJobs`, `roamJobs`, `makeContracts`,
      `postSteamerFreight` post nothing; `mktTick` does not run, so the Nordkinn's listings wait as saved;
      Parcels and Bytteboden say "Nothing here. The Nordkinn's board is a crossing away."). The row also carries
      what the game says: `town`, `quayName`, `badge` (the arrival toast, the place line, the compass title and the
      HUD badge read them; the T key says there is no garage). **Systems by region** (tlx.js): `TLX.here(d)`,
      `d.on`; a system away from its lands gets no `init`, no `tick` and no `save()` call, and its state is written
      back as loaded; `monday` runs for a system that is on or says `mondayAway`. A system may name its own
      `regions`; until each file does, tlx.js holds the list of the ones that go with the rider (`RIDER`: hud,
      survival, wounds, vehicles, gear, guns, gunwheel, seasons, haptics, camera, paths); the other 22 are the
      Nordkinn's. **Differs from the design above**: the list is in tlx.js rather than in eleven system files (one
      shared line instead of eleven version bumps while other lanes land; a file's own `regions` wins); `post` and
      `look` are not registered systems, so they need no entry; `YARDS` is 1, not 0 (the landing's own yard); the
      landing is the base game's depot hut with its pump, not yet a jetty, a drum and a hut of its own.
      Asserts (`x16_proving.mjs`, 44 checks): boots with no page error; the row, TLX and the api say `proving`;
      the landing on land, the sea along 60 of 60 west-edge samples, fell along 60 of 60 east-edge samples, no
      lake; one site, no door, road, quay, ferry, station, school, cabin, rider or garage, 210 scene children; the
      11 rider systems on, the 22 others off with their saved state equal to the planted save's; boards post
      nothing and say the line, the market's listings unchanged; every tablet app (17) opens with no page error;
      nothing said names Kjøllefjord or a ferry; the sled rides 320 m and leaves a trench (pack 1.0 against 0.5),
      the rider gets off, walks and gets on by keyboard; 36 h of clock with no ferry and no error; save and reload
      stay in the proving ground; planted back to `nordkinn` the fingerprint holds and all 33 systems run.
- [x] **16.1b2a Mondays abroad** (the first part of 16.1b2, split 1 Dec: its seven parts are three passes).
      **Landed 1 Dec (v313, tlx.js v5, tlx-staff v10, tlx-property v5, tlx-police v4).** As built: `TLX.register`
      gains `away(api)`, called instead of `init` for a system that is off in this land and says `mondayAway`: it
      takes the api and checks its saved books, builds nothing and registers no app (`start(d)` in tlx.js, used by
      `boot` and by a late `register`). Three systems say it. **staff**: wages fall due by the hour as at home
      (`wageDue` is pure); the statement's note points at no app abroad; moods, notice, the walk-out clock and the
      applicants' board wait (`crewTick` catches up to 168 h on the return). **prop**: `away` hooks `nights()` to
      the midnight (`api.CAL.onDayChange`), so the lets are counted night by night and banked on Monday; you are
      away from every listing (its `at` is unset there); the rooms' dirt and the caretakers' rounds wait for
      `step()` on the return (it catches up `PROP.skipH`); a save that had never counted a night starts its count
      on arrival. **police**: an unpaid fine's 10% a week. **The base game's depot cabins**: their midnight count
      called you "not away" abroad (the distance to a cabin with no place is NaN), so they never let: a cabin with
      no place in this land now counts as far; the Map's depot layer skips it.
      **The audit of every `monday`** (seven systems have one):

      | System | Its Monday | Abroad |
      |---|---|---|
      | staff | wages by hours since `paidTo`, debt when short | **runs** (16.1b2a) |
      | prop | banks the nights `nights()` counted | **runs**, nights counted at midnight (16.1b2a) |
      | police | 10% on an unpaid fine | **runs** (16.1b2a) |
      | base depot cabins (not a tlx system) | rent in, fuel cache out | **runs**, lets fixed (16.1b2a) |
      | lights | stipend for the lamp hours its tick counted | **does not**: the lamp, the oil, the keeper and the oil driver are a simulation in `tick` (`step`, capped at `LIGHTS.skipH` = 14 days on a jump). 16.1b2b: run `step()` from an away hook once a game hour with the scene parts guarded, or let the first `step()` at home catch up and pay late; measure which a kept light needs |
      | plow | road contracts' week (`conMonday`), drives, lots, the two window clocks | **does not**: the pay is for snow cleared, by you or a hired driver, on roads whose snow is tlx-roads' (off abroad). 16.1b2b: decide per part; a hired driver's wage is already paid by staff abroad, so their contract must earn or the trip only costs |
      | trails (`loyper`) | week's pay by skier-km, the lamps' power | **does not**: needs `X.ready` (built at init) and `catchUp()`. 16.1b2b |
      | housing | empty `monday() { }`: the flat's rent is settled in its own tick ("Monday D") | **does not**: rent on a flat stops abroad. 16.1b2b |

      Asserts (`x16_monday.mjs`, 25 checks): one save (Fjellbu, Slettnes station, a caretaker at each on $60 and
      $70, a $100 fine) played through the same two Mondays at home and in the proving ground on the same clock
      with every night let: wages $12 then $130 in both; the listing 8 nights and $880 in both (banked plus
      pending: a Sunday night lands on either side of the statement); the cabin's two statements identical ($385
      rent, $35 cache for the full week); the fine 100 -> 121 in both; cash moved +$1,108 in both once the lamp's
      stipend at home ($216, the lights row above) is taken off; three notes abroad, none naming the quay or a
      ferry; the three systems off and no app of theirs on the tablet; all tablet apps open with a cabin and a
      listing owned elsewhere; the other Nordkinn systems' state untouched after two weeks; home again: the
      fingerprint, every system on, both statements kept.
      **Seen and left for 16.1b2b**: Real Estate abroad lists Fjellbu as "NaN km from you" with its fuel-cache
      card; a plow driver on the payroll is paid abroad while their contract earns nothing (the plow row).
- [x] **16.1b2b1 The four books** (the first part of 16.1b2b, split 1 Dec: the books, the words and the site-id
      audit are a pass each). **Landed 1 Dec (tlx-plow v38, tlx-housing v3; no change to tracklayer.js).** The
      four "does not" rows of the table above, each decided. Three of the four are simulations of the Nordkinn's
      own ground (the roads' snow, a ski track's segments, a lamp's oil run over the fell) and cannot be stepped
      in a land where that ground is not loaded, so the default written here first ("an hourly away step with the
      scene guarded") was not buildable for them; what was built:

      | System | Abroad, as built | On the return home |
      |---|---|---|
      | housing | **runs**: `away` hooks `dayStep` to the midnight: rent and the property charge on Mondays, arrears, the late fee, notice to quit and eviction, the landlord's repairs and new faults, all as at home; a save made before the first day was counted starts its count on arrival | the tick's `dayStep` finds the day counted: nothing twice |
      | plow, a road with a working driver | **earns its record** (`conAway`): each Monday the mean of what the driver's own stretches brought you over the statements on file for that road (three weeks at most; a line carries that sum as `dc` from this build, an older line gives it from its metres and the driver's count). A driver in a truck of yours burns its diesel and wears its edge for the record's metres and does the share the tank allows; dry, ragged or no truck assigned: nothing. A clean week strikes a warning off. The line says "while you were away, by the road's record" | the long sleep to `conStep` (its own rule, once); the next week is on the snow's clock again |
      | plow, a road with no driver (or wages owed) | **waits**: no pay, no clock, no warning added and none struck off; the line says "you were away: nothing earned" | the long sleep applies the contract's rule once ("lay shut while you were away" if a stretch was); since 16.2d3b3 the snow of the trip's last three days then lies on the road, yours, on a new clock |
      | plow: drives, lots, the two window clocks | **wait**: they pay for snow you moved; their week stays open | carry on |
      | lights | **waits**, then is paid in full: the lamp, the oil, the keeper and the oil driver need the run over the fell | `step()` catches up the hours away (`LIGHTS.skipH`, 14 days at most) on the first second home and the stipend for them is paid on the next Monday there. Measured: a full tank burns 72 lamp hours and pays $864 both at home over three Mondays and away for two then home for the third |
      | trails | **waits**: nobody sets the track, nobody is counted on it, the lamps' power is not billed | `catchUp()` steps the last 72 hours. Measured at home in the same two weeks: +$368 (pay less power), so a trip costs a held trail its income |

      Asserts (`x16_books.mjs`, 32 checks): one save (Strandgata 3 rented at $62, Slettnes and its lamp with a
      full tank, the lysløype held, the Gamvik road with a driver on $200 and a record of $300 and $500, the
      Dyfjord road bare with one warning) played through three Mondays at home, and through two abroad and the
      third at home: five systems settle abroad (housing, plow, police, prop, staff); the rent is taken on the
      same Mondays; the driver's road pays $400 then $400 with the line marked; the bare road's warning stays one
      (at home a clean week strikes it off); wages the same; the kommune's note is told and names no quay; the
      rest of the cash moves the same to the dollar (-$342 in both); the lamp's and the trail's clocks do not
      move abroad; 17 other systems' state untouched; a driver in your truck: $433 for 8.3 L and 7 points of
      edge, and nothing on a dry tank, a ragged edge or no truck; home again: the fingerprint, nothing settled
      twice, 72 lamp hours caught up, $864 on the third Monday against $864 at home, the road back on the
      snow's clock ($0 in a week with no snow).
      **Left open, listed for 16.2** (travel and what stays where): the trucks go with the rider (`vehicles` is
      a rider system), so a driver can plow at home in a truck that is abroad with you; a trip over 14 days
      loses the lamp hours beyond the cap; the road's record is risk-free income (no bog, no storm) for as long
      as you stay away.
- [x] **16.1b2b2 The proving ground's words.** **Landed 1 Dec (v315, tlx-paths v2, tlx-boats v10).** As built:
      three ways for text to be right in another land, written as a block comment above `awayPage` in
      tracklayer.js. (1) The row's words: `tab` (the tablet's own title, on the DOM tablet and the dash one, and
      the met office's eyebrow: NORDKINN / PROVING GROUND), `at` ("the quay" / "the landing": the forecast's
      "reaches ...", Jobs' auto line, the mail row, the logbook's heading and a remark, four blackout cards), `on`
      (the Calendar's coming-up heading), and the older `quayName` / `badge` now also on the Map's chart and the
      contract cards. (2) Left out by the build flag: without `build.quay` the forecast's ferry chips and its
      last sentence, the Map's sailing and mail-sack rows, the Calendar's ferry dots, legend and FERRY DAYS (one
      line instead: "Nothing calls here. The coastal ferry and her timetable are a crossing away."), the hidden
      clock line's ferry part. (3) `awayPage(el, eye, title, line)`: Freight, Trail Crew (no `build.boards`),
      Rescue (no `build.schools`), Real Estate (no `build.re`: the line counts your cabins and says they let on
      without you, the statements are still listed) and the App Store (nothing on sale) each draw their head and
      ONE sentence ending "a crossing away", the only sentence that may name the Nordkinn there. `reBuy` refuses
      a cabin with no place in this land and `storeGet` sells nothing without the boards (Freight's and Rescue's
      pages offered a school "0.00 km from you" there). Bytteboden's eyebrow drops "· NORDKINN" abroad. Paths
      (tlx-paths v2, through the new `api.world.has(flag)`): the paths lived on the Nordkinn keep their "where
      you stand" line and say "This path is lived on the Nordkinn, a crossing away."; Courier, Machines and
      Money read as at home; the today card offers nothing that needs a board or a village.
      **Found by the test, beyond the words, and fixed**: (a) a blackout in the proving ground put the sled at
      `SPAWN`, which was still the Nordkinn's quay: 2,683 m from the landing on open fell. `provingSites` now
      sets `SPAWN` to the landing, which also rights the summer's return, the reset's fallback and the mod
      menu's depot row. (b) `buildViews` ran in every land: the Nordkinn's three aurora lookouts (cairn, bench,
      beacon) stood on the proving fell, the Map drew their names, and under an aurora tourists climbed on at
      the landing for "Ifjordfjellet ridge". New flag `build.views` (13 flags now); no lookouts, no tours
      posted, none boarded. (c) The Map's chart and the dash tablet's strip painted "KJØLLEFJORD QUAY" and
      "NORDKINN" on canvases, which no text check sees: the test now records every string painted on a 2D
      canvas. (d) tlx-boats names its first jetty "quay jetty" on the Map: "jetty" where there is no quay.
      **Beta 0415 #4 confirmed**: the "X isn't installed" toasts are the save's App Store state (and Boats'
      "no boat"), not the region. **Not done here, carried**: the Boats app's own pages still say "quay jetty"
      throughout for a rider who owns a boat (see 16.1b2c: the jetty); "the met office in Vardø" and "TIMES IN
      THE FJORD" are left as the Nordkinn's words in the rider's own log; the arrival toast for a hidden app
      still points at the App Store, which sells nothing there.
      Asserts (`x16_words.mjs`, 39 checks): at home eight apps still say their Nordkinn phrases, before and
      after; in the proving ground with a played save (every store app, a cabin owned) all 17 apps open, none
      blank, none with Kjøllefjord / Nordkinn / quay / ferry / NaN outside an "a crossing away" sentence; the
      store's four product pages; two days of notes and toasts; the tablet's home page, the compass and the
      hint line; every string painted on a canvas (39-44 a run) with no Nordkinn place name; five blackout cards name the landing and the
      last puts you 6 m from it; a cabin and an app cannot be bought there; no lookout, no tour; home again
      the fingerprint, three lookouts and two tours under an aurora, "back to the quay".
      The design as first written:
- [ ] (text kept for reference, built above) The apps that still speak of the Nordkinn there: Weather
      ("MET · NORDKINN", "reaches the quay", and the met office's daily note, which is told abroad), Map (the
      "NEXT SAILING" strip shows a dash, the mail sack row), Calendar ("FERRY DAYS"), Trail Crew ("lines out from
      the quay", its locked rows), Jobs ("the quay"), Paths ("The quay board has freight waiting"), the App
      Store's cards, the blackout card ("back to the quay"), Real Estate's "NaN km from you" for a cabin in
      another land (beta 0418 #3: hide the distance or say "a crossing away"; its test step 5 fails until then),
      Bytteboden's eyebrow "· NORDKINN" (beta 0415 #3), "Freight off the ferry" notes: each says the away line or
      reads the row's names. Beta 0415 #4 ("X isn't installed" toasts for Freight, Rescue, Real Estate, Boats
      when every app is opened): confirm it is the fresh save's App Store state and not the region.
      Asserts (`x16_words.mjs`): every tablet app opened in the proving ground, and two days of notes and
      toasts: no text contains "Kjøllefjord", "Nordkinn", "quay", "ferry" or "NaN"; the Nordkinn's own text
      unchanged; the fingerprint.
- [x] **16.1b2b3a The site-id audit of the base game.** **Landed 1 Dec (v316).** Split from 16.1b2b3 (the
      boat kind is a second system's file and its own decision: 16.1b2b3b). The test was written first and failed
      13 lines on main. As built, four rules (block comments at `tutHold`, `sarHere`, `rareSpots`, the region
      table's header):
      (1) **The first ride is the Nordkinn's.** `tutHold()` (called from `load` and `newGame`): without
      `build.town` a save whose tutorial is unfinished plays as a plain ride (`TUT.stage` 99 while the page lives)
      and `TUT.held` keeps the stage it came with, which is what `save()` writes; at home it picks up where it
      stopped. Before: stage 0-1 parked the sled at `garageSite.x` (undefined there: sled, rider and camera at NaN,
      a blank screen), stage 3 posted the package from the landing to the landing, delivered it at once and called
      the tutorial done (the save came home with `tut: 99` and one delivery it never made). `tutRestart` says the
      first ride is a crossing away.
      (2) **Rescue is dispatched from its base.** `sarHere()` = `build.schools`: `sarDispatch`, `sarOffer` and
      `sarCallIn` do nothing without it. The duty switch is not touched: it rides in the save and you are on duty
      again at home. Before: a licensed rider on duty there was paged ("rolled their sled near The landing").
      (3) **Santa's nine were lost on the Nordkinn.** New row flag `build.rare` (14 flags): `rareSpots()` is empty
      without it, so no harnessed reindeer stands on another land's fell, Jobs lists no team to find, and the
      found ones and the sleigh stay the rider's. Before: the Nordkinn's seed laid nine spots over the proving
      fell, and catching one there counted at home.
      (4) **The mod menu's Career page leaves out what the land lacks**: Fresh jobs and "Bytteboden: new listings"
      (`build.boards`; the second emptied `GS.mkt.list`, the Nordkinn's listings that wait as saved, and nothing
      refilled it), Rescue callout now (`sarHere`), Restart tutorial (`build.town`). Teleport already listed only
      the land's own sites; its depot row goes to the landing since 16.1b2b2's `SPAWN` fix.
      Audited and found sound, no change: `rejoinRide` (no jobs, so no roll), the welcome toast (the row's
      `town`), `teamTick` (the team in harness goes with the sleigh), Jobs' Bytteboden rows (skip a site that is
      not there), `nearestSiteName`, the mod menu's other 188 rows (sleds, parts, trucks, weapons, cash, rider,
      cheats, time and weather: each pressed).
      Asserts (`x16_audit.mjs`, 34 checks): at home nine spots, the Jobs row, the four Career rows; in the proving
      ground no spot, no row, three found kept; on duty and licensed, `sarOffer`, a forced kind, six dispatch
      rolls with the dice held at 0 and a call-in all give nothing, no note, duty still in the save; every one of
      the 192 mod menu rows pressed: none throws, nobody at NaN, no job, contract, call-out or tutorial parcel,
      the market's list byte for byte, no toast naming Kjøllefjord, the Nordkinn, a quay, a ferry or a garage; a
      save at tutorial stage 3 and one at stage 0 each boot at the landing with no card, the sled shown, and
      write their stage back; home again the fingerprint, the tutorial at stage 0 with the sled at the garage,
      the same nine spots, a call-out, the Career rows working.
      **Not done, carried**: a claimed parcel, mail, a tour or a rescue case in progress carried into another land
      (16.2: what stays where); a new game started from the title menu while abroad (16.2 decides whether that
      is offered: today it would write a Nordkinn save from a page showing the proving ground).
- [x] **16.1b2b3b The boat kind abroad.** **Landed 1 Dec (tlx-boats v11, tlx-seafish v3; tracklayer.js not
      touched).** The test was written against main first: 25 failing lines there, and it died at home again
      (on main the Nordkinn's boatyard was built at the proving ground's landing whenever a spot was found: a
      skiff was mended and hauled out "at the quay jetty" there, and a boat carried over on the Nordkinn's
      hard could be launched there, which put her afloat at the proving ground's coordinates in the save she
      goes home with). As built (block comment at `landHas` in tlx-boats.js):
      (1) **The land is asked thing by thing.** `init` always takes the api (the kind's `runtime`, `dist` and
      `tick` need it for every owned boat). The first jetty is sited at the land's depot as before; the village
      jetties only with `villages` (the sea's flood fill still runs: tows and distances read it); the boatyard
      (shed, slip, counter, the Yard tab, repairs, the haul-out) only with `town` (`yardHere()`).
      (2) **Its words read the first jetty's own name** (`homeJ()`: "quay jetty" at home, "jetty" at a
      landing): the tow's toasts and refusals, the berth count, the app's foot, the help line, the launch, the
      yard's cards. "The jetty below the quay" is "the jetty at the landing" there, the quay's hose "the fuel at
      the landing". What is the yard's says where the yard is, in one sentence ending "a crossing away": the
      dented boat's card in the Boats app (one line, no REPAIR HULL), `repairBlock`, `haulBlock`, the aground
      toast, the garage tab's note (which also drops "N villages have a jetty" where there are none).
      (3) **A boat on the yard's hard stays there.** In a land with no yard a hauled-out boat is not drawn, not
      launched and not moved: her record is written back as it came, `launchBlock` says she stands on the hard in
      Kjøllefjord, a crossing away, and at home she is on the cradle as she was left.
      (4) **tlx-seafish** (it plugs into the boat, so it runs abroad too): the tackle card says tackle is sold at
      the boatyard in Kjøllefjord, a crossing away; the two cooler toasts say the Fiskemottak is a crossing
      away where the land has no `fish`; a personal best's place reads the land's `at`.
      Asserts (`x16_boats.mjs`, 46 checks): at home four jetties, the yard, its tab, "quay jetty" in the app and
      the garage tab, a skiff hauled out; in the proving ground one jetty named "jetty" 0.3 km or less from the
      landing with its end over deep water, no yard, no Yard tab; a skiff bought there lies afloat at it; the
      Boats app (sound, dented, with two carried boats), the garage's Boats tab, the yard's refusals, a tow from
      500 m off and its toast, the tackle card, the on-foot hint and every string painted on the Map: none of
      Kjøllefjord / Nordkinn / quay / ferry / NaN / undefined outside an "a crossing away" sentence; the mount
      key steps you aboard (she floats) and off again onto the planks; a save carrying a boat on the hard keeps
      her so through an hour of clock and a save; home again the fingerprint, the same four jetties and the
      yard, she is on the cradle and the launch puts her on a berth at the quay jetty.
      **Not done, carried**: (a) a boat left AFLOAT at home keeps her home coordinates in another land: in the
      proving ground that is a hull lying on dry fell 1.7 km from the jetty ("afloat, 1.7 km off the jetty"),
      and a tow would bring her to this land's jetty. Vehicle records need a region (16.2: what stays where;
      the same holds for trucks and trailers). (b) "The harbour boat" tows at a landing with no harbour: left,
      16.2 decides who fetches a boat in a land. (c) The HUD minimap's panel still reads "NO FERRY" in the
      proving ground (seen in this slice's stills; `x16_words` does not read that element): for 16.1b2c.
      (d) The aground toast's away wording was read, not triggered. (e) Pad and touch aboard/off there
      (16.1b2c). The design as first written:
      tlx-boats' `init` runs in every land because it plugs in through
      `TLXV.addKind` and vehicles go with the rider. It cannot simply be skipped: the kind's `runtime`, `dist`
      and `tick` read the file's `api`, and tlx-vehicles calls them for every owned boat record, so a rider who
      owns a skiff would throw each frame. Default to build: `init` always takes the api, and asks the land
      thing by thing through `api.world.has`: the first jetty at the land's depot is built wherever the shore
      allows (it is the landing's way in; 16.1b2c dresses it), the village jetties only with `villages`, the
      boatyard, its counter, its shop tab and the haul-out only with `town`. The Boats app's pages, toasts and
      cards read the first dock's own name instead of "quay jetty" (about eight strings: aground, the tow, the
      Boatyard card, `repairBlock`, `haulBlock`, the app's foot), and a page that is the yard's draws one line
      ending "a crossing away".
      Asserts (`x16_boats.mjs`): in the proving ground with a skiff bought there: one dock, no yard
      (`TLXB.yard()` null), no yard tab in the shop; the Boats app's pages, the garage's Boats tab and a tow
      toast say none of the words; the skiff floats at the jetty, gets you aboard and off (keyboard); at home
      four docks, the yard, "quay jetty" as before; the fingerprint.
- [ ] (16.1b2b3 as first written, for reference; split into 16.1b2b3a and 16.1b2b3b above) **The site-id audit.** (Aurora tours: done in 16.1b2b2, `build.views`.) Also found there and
      left for this slice: tlx-boats' `init` runs in every land because it plugs in through `TLXV.addKind` and
      vehicles go with the rider, so a jetty (and the boatyard, if a spot is found) is built at the landing and
      the Boats app is registered there: decide whether a kind's `init` asks `TLX.here` first. The Map's
      "Depots" layer and the camera's place names were checked: both skip a thing with no place.
      SAR call-outs, aurora tours, the tutorial's replay, wildlife's Santa spots
      (`rareSpots`), the mod menu's travel and "Fresh jobs" rows: audit each for a Nordkinn site id and guard it.
      Asserts (`x16_audit.mjs`): each of them called in the proving ground with no page error and nothing
      posted to a site that is not there; the fingerprint.
      16.1b2b as first written, for reference:
- [ ] **16.1b2b The proving ground's books and words** (split into 16.1b2b1, 16.1b2b2 and 16.1b2b3 above) (was 16.1b2 (a)'s remainder, (b) and (c)). The four "does
      not" rows of the table above, each decided and built (default: lights and trails catch up through an hourly
      away step with the scene guarded; plow contracts held by a hired driver earn by the driver's own clock, your
      own lapse by their rule; the flat's rent runs). The apps that still speak of the Nordkinn there: Weather
      ("MET · NORDKINN", "reaches the quay"), Map (the "NEXT SAILING" strip shows a dash, the mail sack row),
      Calendar ("FERRY DAYS"), Trail Crew ("lines out from the quay", its locked rows), Jobs ("the quay"), Paths
      ("The quay board has freight waiting"), the App Store's cards, the blackout card ("back to the quay"), Real
      Estate's "NaN km from you" for a cabin in another land, Bytteboden's eyebrow "· NORDKINN" (beta 0415 #3):
      each says the away line or reads the row's names. SAR call-outs, aurora tours, the tutorial's replay,
      wildlife's Santa spots (`rareSpots`), the mod menu's travel and "Fresh jobs" rows: audit each for a
      Nordkinn site id and guard it. Beta 0415 #4 ("X isn't installed" toasts for Freight, Rescue, Real Estate,
      Boats when every app is opened): confirm it is the fresh save's App Store state and not the region.
      Asserts (`x16_proving2.mjs`): the Monday sum of x16_monday with a kept light, a held trail, a road contract
      with a driver and a rented flat added; no app text contains "Kjøllefjord", "quay", "ferry" or "NaN" in the
      proving ground; the fingerprint.
- [x] **16.1b2c1 The other two ways to ride, and what the Nordkinn left behind.** **Landed 1 Dec (v317).** Split
      from 16.1b2c (the landing's look is world content and its own pass: 16.1b2c2). The test was written against
      main first: 6 failing lines there (a wood of 263,303 ground cells, 26,000 birches and 22,000 pines in the
      proving ground; "NO FERRY · MAIL empty" under the dial), and a planted mail sack vanished at the landing.
      As built (tracklayer.js only):
      (1) **`woods` in the region row** (block comment at `NORDKINN_WOODS`): `shelter(x, z, h)` (genWorld's birch
      wood, bio 2), `birch(x, z, h)` and `pine(x, z, h)` (may a stray one stand outside the wood), `pineZ` (the
      pines' sampling floor). The Nordkinn's are its old numbers in the old order of evaluation and of `rnd()`
      calls; the proving ground's is null: no wood, no tree, and the snow is no longer thinned by 10% where the
      accidental wood stood (its `freshG` and `bio` hashes changed; nothing asserts them).
      (2) **The minimap's line** (`updMailHud`): with no `build.quay` it names no ferry and no empty sack, and with
      nothing to say it is `display: none`; a sack you carry still shows as "MAIL n $v".
      (3) **Mail at a landing**: `mailHandIn` runs only with `build.quay`. On main the landing is `depot`, so a
      sack carried over was handed in and paid there on arrival, with no post office and no boat.
      (4) **Pad and touch**: nothing needed building. The ride, the trench, the brake, off, walk and on work by an
      Xbox pad (the line reads "LB: get on the sled", "L1" after a DualSense press) and by touch (the GAS and BRAKE
      pedals, GET OFF, the stick pushed up, GET ON; the line reads "tap GET ON"); the skiff at the landing's jetty
      is boarded and left by LB and by the GET ON button and GET OFF pill.
      Asserts (`x16_ways.mjs`, 42 checks): at home the ground's fingerprint and the trees' (25,560 birches hash
      `31bd63ba`, 14,291 pines hash `59829fa4`, over every instance matrix: read off main before the change) and
      "FERRY" on the panel; in the proving ground 0 wood cells, 0 birches, 0 pines, the snow a number at 200+
      spots; the panel empty and 0 px high, then "MAIL 3 $40" with a sack planted, the sack still in hand and the
      cash unchanged at the landing; pad: 150 m+ on the trigger, pack over 0.5 behind, the left trigger stops, LB
      off, the line names LB and none of the words, 2.5 m walked, L1 on a DualSense, back on; touch: the same on
      the pedals, pill, stick and button, no key or pad name in the line; the skiff by both; home again both
      fingerprints and the ferry back on the panel.
      **Not done, carried to 16.1b2c2**: (a) aboard the skiff on touch the HOP, LEAN and WHEELIE chips still show
      (still `04_touch_aboard`; the same at home: lane C's boat kind, noted for a tester). (b) The Switch pad's
      name was not pressed here (`x2_btn` covers the table). (c) The touch tests dispatch pointer events on the
      controls; no real finger and no phone-sized viewport.
- [x] **16.1b2c2 The landing's own look.** **Landed 1 Dec (v318).** The test was written against main first: 22
      failing lines there. What main had: the "landing" was the Nordkinn's red depot shed (9 x 12 m, fuel pump on
      the wall) on a shelf 11 m up, 227 m from the tideline; the boat kind's jetty stood 202 m away down the hill.
      As built (tracklayer.js only; block comment "the landing's own look"):
      (1) **Where it stands**: `landingSpot` (the proving ground's own: the shore is west) walks each line across
      the shore to the tideline and stands as near it as the ground is 2.2 m over the sea, where the footprint is
      flattest: 81 m back here. `benchGround` then cuts a level bench into the shore (27 m flat, blended out by
      60 m; the sea's nodes untouched). The bench is not decoration: on the shore's own 4% a sled left idling at
      the landing's spot with its rider aboard ran 49 m toward the water in 19 s (found from a still whose
      speedometer read 5 mph; the old shelf was 3.3%, just inside what the track holds).
      (2) **The hut**: a site with `look: "landing"` gets buildSites' own house at 4.6 x 6 m, tarred, white trim,
      no pump; `landingDress` adds firewood along the seaward wall, fish boxes by the door, a lamp, a seamark (a
      6 m timber tripod with a red diamond) and the door: `intAddRoom` id `landinghut`, a 5.2 x 4.4 m room (bunk,
      stove, table under the window, chart). Inside you warm up wherever the sled stands (a `WARMX` entry).
      (3) **The drum**: a 200 L drum on a trestle 6 m out in the yard, two standing by it. `depot.drum`: the free
      fill a depot gives is given within `DRUM_REACH` (6.5 m) of it, not anywhere in the 22 m yard; a line when
      the tap opens and when the tank is full; the arrival line, the panel and the low-fuel warning point at it.
      The sled's own spot is 5.6 m from it, so an arrival fills where it stands. The quay at home is unchanged.
      (4) **The jetty** stays the boat kind's (dressed, not rebuilt): `landingJetty`, called after
      `initExpansion`, lays a lane (three legs, 68 m) from the door round the hut's end down to its root, snow
      stakes on alternate sides of the open leg, and a lamp at the root. With the landing on the shore tlx-boats
      sites the jetty 70 m from it with no change of its own.
      Asserts (`x16_landing.mjs`, 41 checks): at home the fingerprint, no drum, no hut door, the quay fills a
      tank anywhere in its yard; there the landing 45-125 m from the tideline on dry level ground, the depot
      shed's footprint free, the jetty within 130 m with 1.6 m+ of sea off its end, drum, seamark, one door
      ring, two lamps, a sled idling 12 s at its spot moves under 1 m, stakes; the door's line, in by the ring,
      the room clear to walk, warmth rising with the sled 420 m off, out by the doorway in front of the door;
      nothing fills 18 m from the drum, a tank beside it fills to the brim for nothing with its two lines and
      then silence, the low warning names the drum; the lane trodden over every sample, never in the sea or
      through the hut; home again the fingerprint and the quay. `x16_proving` step 3 now allows the path's three
      legs beside the yard (`yards <= 4`, was `<= 1`).
      **Looked at and left**: (a) the fell's skyline from the landing at noon (`05_fell_skyline`) shows no 8 m
      steps; the still that showed them (`04_fell_1km_in`) was taken 1 km in: look again from there in 16.4.
      (b) The lane does not read as a trodden line in the stills (the whole yard is plowed white); the stakes are
      what shows the way. (c) The street lamp is the town's white post; a landing wants its own. (d) White lumps
      far out on the shore and the sea (`04_from_the_water`, left edge) still not identified.
      **Not done, carried**: beta 0432 #3 (a boat record with `cond` null) to 16.2 with the other boat-record
      items; the touch chips aboard the skiff (lane C's). Not tried: the hut's door and the drum by a pad or by
      touch (the ring and the fill need no button; the lines were read on keyboard only), a truck at the drum,
      the low preset, summer (the seasons' snow-free look on the bench and the lane).
      As first written: A jetty out to the water (16.1b2b3b sites the boat kind's plain jetty
      there: dress it or build the landing's own and hand the boats its dock), a fuel drum, a hut (the depot hut
      stands in until then), with stills at noon and at night that show it; the hut's door ring works. The far
      terrain's skyline shows 8 m steps on the plateau's long even slopes (still `04_fell_1km_in`): look at it
      once the landing is dressed. Beta 0432 #3 (a boat record with `cond` null reads as is) can ride along.
      Asserts (`x16_landing.mjs`): the jetty reaches water; the hut's door ring works; the drum fills a tank; the
      fingerprint.
- [ ] (16.1b2c as first written, for reference; split into 16.1b2c1 and 16.1b2c2 above) **16.1b2c The landing, and the other two ways to ride** (was 16.1b2 (d)-(g)). The ride, off, walk, on by
      a pad and by touch. The landing's own look: a jetty out to the water, a fuel drum, a hut (the depot hut
      stands in until then), with stills at noon and at night that show it. `genWorld`'s birch shelter test still
      reads the Nordkinn's x/z bounds (it gives the proving ground a wood by accident): move it into the row. The
      far terrain's skyline shows 8 m steps on the plateau's long even slopes (still `04_fell_1km_in`): look at
      it once the landing is dressed.
      Asserts (`x16_landing.mjs`): pad and touch ride/off/walk/on; the jetty reaches water and the hut's door
      ring works; no birch from the Nordkinn's bounds; the fingerprint.
      16.1b2 as first written, for reference:
- [ ] **16.1b2 The proving ground, finished** (split into 16.1b2a, 16.1b2b and 16.1b2c above) (what 16.1b1 left). (a) No `mondayAway` is declared yet, so a Monday
      in the proving ground pays no wages and takes no rent: go through every system with a `monday` (staff, prop,
      lights, plow, housing, boats...), mark the ones whose Monday is pure bookkeeping, and make each safe to run
      with no `init` (assert: a Monday abroad moves cash by the same amount as the same Monday at home, same seed).
      (b) The apps that still speak of the Nordkinn there: Weather ("MET · NORDKINN", "reaches the quay"), Map
      (the "NEXT SAILING" strip shows a dash, the mail sack row), Calendar ("FERRY DAYS"), Trail Crew ("lines out
      from the quay", its locked rows), Jobs ("the quay"), Paths ("The quay board has freight waiting"), the App
      Store's cards, the blackout card ("back to the quay"): each either says the away line or reads the row's
      names. (c) SAR call-outs, aurora tours, the tutorial's replay, wildlife's Santa spots (`rareSpots`), the
      mod menu's travel and "Fresh jobs" rows: audit each for a Nordkinn site id and guard it. (d) The same ride,
      off, walk, on by a pad and by touch. (e) The landing's own look: a jetty out to the water, a fuel drum, a hut
      (the depot hut stands in until then), with stills at noon and at night that show it. (f) `genWorld`'s birch
      shelter test still reads the Nordkinn's x/z bounds (it gives the proving ground a wood by accident): move it
      into the row. (g) The far terrain's skyline shows 8 m steps on the plateau's long even slopes (still
      `04_fell_1km_in`): look at it once the landing is dressed.
      Asserts (`x16_proving2.mjs`): the Monday sum; no app text contains "Kjøllefjord", "quay" or "ferry" in the
      proving ground; pad and touch ride/off/walk/on; the jetty reaches water and the hut's door ring works; the
      fingerprint.
      The design as first written, for reference:
- [ ] **16.1b The proving ground boots.** (split into 16.1b1 and 16.1b2 above; this text is the original design) The second row. Its `base()` is seeded fbm on a plateau that climbs from
      a west shore; no lobes, fjord, bays, shelves or lakes; `build` all false. What the base game needs to stand
      up without a town is found by booting it and is each a guard on `RG.build.*`, not a fake town: `depot` is the
      landing (so the 207 readers of `depot` hold), `SITES` is the landing alone, the Parcels board, contracts,
      NPC riders, SAR call-outs, tours, Bytteboden and Real Estate post nothing and their apps say "Nothing here.
      The Nordkinn's board is a crossing away." `TLX.register` gains `regions` (default `["nordkinn"]`; `"*"` for
      the systems that go with the rider: vehicles' own machine, gear, guns, gunwheel, seasons, haptics, camera,
      paths, post, look): a system outside its region gets no `init` and no `tick`, its state rides in the save
      untouched, and its `monday` still runs if it declares `mondayAway: true` (wages and rent do not stop because
      you are abroad; such a `monday` may not touch the scene, and 16.2's audit checks each). Entry: the harness
      (`reload()` on a save with `x.region = "proving"`) only.
      Asserts (`x16_proving.mjs`): boots with page errors none; ground under the landing is land, the sea is west;
      no house, lamp, road or yard in the scene (`KIT.doors` empty, `YARDS` 0, `TLXR.routes` absent or empty); the
      sled rides 300 m, presses a trench (`packOf` > 0.5 behind it), the rider gets off, walks, gets on, on
      keyboard, a pad and touch; every tablet app opens without a page error; a Monday passes; save, reload: still
      the proving ground; a save planted back to `nordkinn` gives the fingerprint. Stills: the landing at noon and
      at night, the fell 1 km in.
- [ ] **16.2 is split in four (1 Dec)**; the text as first written is kept below them for reference.
- [x] **16.2a The crossing.** **Landed 1 Dec (v319; tracklayer.js only).** As built (block comment "the
      crossing" beside the save slots, `modTravelPage` in the mod menu): as designed below, with these numbers and
      differences. `sail` is 0 for the Nordkinn and 6 for the proving ground, so the crossing is 6 hours either
      way; the mod menu's door has no fare (`CROSS_HOW.mod`; a fare you cannot pay is a refusal). The card is the
      blackout's black screen for 3.2 s ("THE CROSSING. To the proving ground. By the mod menu's door: no fare, 6
      hours on the clock. You land Mon 2 Nov, 03:04."); the controls are dead under it (`GS.dead`) and the save is
      already locked, so nothing done in those seconds is kept. The arrival line reads the land's own words ("The
      landing: Mon 2 Nov, 03:04. 6 hours on the crossing."). `titleLaunch(auto)` skips the full-screen request,
      which needs a tap. The Travel row says nothing on the first press (the mod-menu audit presses every row
      once in the proving ground and fails on a toast that names the Nordkinn). `TLX.travel` / `TLX.travelWhy`
      are the same functions.
      **Seen and left**: (a) with an aurora up at night the quay's auto-board puts tourists on the sled while you
      stand there; a crossing loses them with no word (16.2c: what you leave behind). (b) The card fades in over
      0.8 s, the blackout's own animation: readable for about 2.4 s of the 3.2. (c) Not tried: the Travel page by a
      pad or by touch (it is the mod menu's own row walk, pressed here through `modGo`), a crossing from on
      foot, a crossing in June (the summer skip would run from the `CAL.tick` before the save), a save too big to
      write (the "no room" branch was read, not triggered), a phone.
      **Beta fix 0442 #2 (1 Dec, v320)**: a script lost on the crossing's own load (nobody at the title menu to
      notice) put you into play with a system silently absent. index.html's first script now lists every script
      that fails to load; tracklayer.js asks `__tlRetry()` before it does anything and, with one missing and a try
      left, does nothing at all (the crossing's note is not spent) while the page loads again, twice at most (count
      in sessionStorage, cleared by a whole load). Still missing after that: the game runs without it, `LOADMISS`
      names the file in a line 4 s into the ride, and the system's saved state rides in the save untouched. It
      holds for every load, not only a crossing's, and for tracklayer.js itself (the page's `load` asks).
      `x16_loadretry.mjs` loses a script on purpose through CDP's Fetch domain (`cdpHooks` in lib.mjs).
      The design as written first:
- [ ] (16.2a as designed, for reference; built above) `travel(id, how)` in tracklayer.js beside the save slots (the base game owns the save,
      the lock and the reload; `TLX.travel` is the same function for the ship in 17). In order: refuse with a line
      (`travelWhy`: no such land, you are there, a change of game under way, dead, a course running, indoors, a
      crash or a swing in progress, and for now at the wheel of a truck or a boat: 16.2b gives the records a land);
      the fare; the clock moves on by the crossing's hours (`sail` in each land's row: hours of sea from the
      Nordkinn) and `CAL.tick()` runs at once, so a midnight passed on the way fires the day hooks in the land you
      leave, where every system that settles is running or says `mondayAway` (`lastDay` is not saved: a day that
      passes with no tick is never settled); `TLX.setRegion`, `save()`, read the save back (no room = the crossing
      is off, the fare returned), the slot lock, a note for the next boot (`tracklayer.cross.v1`), the card on the
      black screen (where, how, the fare, the hours), the reload. The next boot reads the note once: no title menu,
      straight into the ride, an arrival line in place of the welcome, no "already on the move" roll. The door: the
      mod menu's Travel page, one row per other land, pressed twice (the first press arms it for 8 s: a reload
      loses what is in hand, and a test that presses every row once must not leave).
      Asserts (`x16_travel.mjs`): the Travel page lists the other land only; each refusal says its line and
      changes nothing; one press arms and does not leave; the second saves the other land's name, locks the save,
      shows the card with the hours and asks for one reload; out: the proving ground, in play with no title
      press, the arrival line naming the landing and none of the Nordkinn's words, cash, deliveries, rank,
      licences, gear, options and every Nordkinn system's state equal, the clock on by the hours; a second plain
      reload shows the title menu; a crossing over a Monday midnight pays the same wages as that Monday at home
      and does not pay them again on arrival; back: the fingerprint, the same equalities, every system on.
- [x] **16.2b1 Each land has its own machines** (the first part of 16.2b, split 1 Dec: what stays, then what
      crosses). **Landed 1 Dec (v321, tlx-vehicles v42, tlx-boats v12, tlx-paths v3).** As built (block comment
      "machines have a land" in tlx-vehicles.js). Not a field on every record, as first written, but one SET of
      records per land: `state.land` names the land the live fields (`owned`, `haul`, `rig`, and `cur` / `sled`)
      are of (missing = the Nordkinn: every older save), `state.lands[id] = { owned, haul, rig }` holds every
      other land's set exactly as it came. `landIn()` runs first in `init`: booted in another land than the live
      set's, it files that set under its land's name and takes this land's out (or an empty one); you arrive on
      the sled. So every reader in every file (the Map pins, the walker's walls, the nearest-vehicle rule, the
      plow's trucks, parked-car avoidance, `TLXB` boats) sees this land's machines only, with no rule of its own,
      and a trailer's `on` and a rig's `on` always name a truck of the same set. `LAND` is read once at init: a
      crossing names the next land before its save, and that save must still file the machines under the land
      they stand in. `seq` is one counter for all lands. A land this build does not have keeps its set untouched
      ("in another land"); junk in `land` / `lands` is the Nordkinn's set and nothing lost.
      The crossing: `VEH.crossWhy()` (at the wheel; the sled strapped on its trailer: "take the straps off
      first") and `VEH.crossOut()` just before the save: on foot beside a truck that truck is `cur`, which the
      base game used to refuse as "Get out first"; now the sled is made yours again, the truck's record is closed
      where it stands, and you cross.
      The lists: `TLXV.far()`. The garage's Trucks tab adds a line per truck elsewhere ("88% condition, 37 of
      60 L, parked on the Nordkinn, a crossing away.") and the trailer's row reads "Owned", locked, "Yours stands
      on the Nordkinn, a crossing away."; `buyHaul` and Bytteboden's pool keep it to one trailer in all. The
      Boats tab and the Boats app ("In other lands": the app now also opens when your only boats are elsewhere)
      say "Afloat / Hauled out on the Nordkinn, a crossing away." with no tow, mark or launch. The Paths app
      counts machines in every land. `api.world.landOn(id)` gives the words from the land's row.
      This closes 16.1b2b3b (a) (a boat afloat at home was a hull on dry fell abroad) and makes its "boat on the
      hard abroad" branches unreachable (left in place). `x16_boats` section 5 was rewritten for the new rule.
      Asserts (`x16_machines.mjs`, 41 checks): the refusals; from on foot beside the pickup the crossing goes
      and the save files pickup (spot, 37 L, 88%), trailer and skiff under the Nordkinn; in the proving ground
      none is built, drawn, pinned or a wall, the set rides byte for byte, the three lists and the refusal of a
      second trailer; a pickup and a skiff got there are that land's through a save and a reload; home by the
      game's own reload: the fingerprint, each at its spot with its fuel, drawn, the pickup got into, the two
      abroad listed "in the proving ground"; junk fields and an unknown land.
      **Found**: the base game saves no sled fuel (every load fills the sled's tank), so "the sled's fuel
      crosses" is not a thing to keep; a save made at a truck's wheel and booted in another land starts on a
      full sled like any load. **Seen and left**: (a) the garage's Trucks tab names "Kjøllefjord golf cart" in
      its own row text; no land but the Nordkinn has a garage to show it. (b) A rig (groomer drag, toboggan)
      left off the sled at home reads as on the sled abroad: `state.rig` is in the set but the part is
      `GS.own.parts.hitch` (16.2b2). (c) tlx-seasons' summer storage bill and skip wear run over the land you
      are in only (16.2d). (d) Not tried: pad and touch (no new control), a boat as the machine you stand
      beside, a truck out with a plow driver at the crossing.
- [ ] **16.2b2 is split in two (1 Dec)**: the truck you drive aboard (16.2b2a), then boats, the blade, the plow
      driver and the rig left off the sled (16.2b2b). The text as first written is kept below them.
- [x] **16.2b2a The truck you drive aboard crosses with you.** **Landed 1 Dec (v322, tlx-vehicles v43, tlx-plow
      v39).** As built (block comment "the truck you drive aboard crosses with you" in tlx-vehicles.js). At the
      wheel of a wheeled truck `crossWhy()` no longer refuses; `crossOut(to)` leaves `state.carry = { uid, to }`
      and the save is made as it stands (you in the truck, the sled a parked record, the set still the land's you
      leave). On the next page `landIn()` files the old set as before and keeps the note; `carryIn()` (in `init`,
      once this land's own records are in order) takes that record out of the set it was filed in and puts it in
      this land's, at `landSpot()`: 8 m+ from the landing, plowed ground first, never water or an obstacle, room
      behind for what it tows, four headings tried. Tank, condition and parcels as they were; `bog`, `safe` and
      `out` are the other land's and go. The sled trailer on its ball (`haul.on`) and a rig on its hitch
      (`rig.on`) move by the same rigid move, so the coupler is still on the ball; a strapped sled is on the deck.
      The sled is yours in every land: its record is put at the landing with the tank it had. `s.cur` is set and
      the lines of `init` that put you back in a truck after any reload do the rest. The note is taken away on
      every boot, whatever it says (a truck that is not there, a boat, another land, junk: you land on the sled
      and nothing moves). `crossBack()` takes it away when the crossing's save did not fit.
      Said: the card ends "The pickup and the sled trailer behind it, your sled strapped on, cross with you." and
      the arrival line "... came across with you: your sled stands beside it." (`VEH.crossSay` / `crossLine`).
      Still refused, each with its line: a boat ("Get out first: a boat does not make the crossing yet."); a
      truck wearing a plow blade (the plow says so through the new `TLXV.addStay(f)`; a blade's record is the
      Nordkinn's and `tidy()` would send it to the shed when its truck is gone: 16.2b2b); a truck whose
      `xLoad` carries weight (a semitrailer on the fifth wheel); the sled strapped on a trailer that is not behind
      the truck you are in.
      Asserts (`x16_carry.mjs`, 40 checks): the four refusals change nothing; out at the wheel with the trailer
      coupled and the sled strapped: the card, the save's note; in the proving ground at the wheel 8 m from the
      landing on dry clear ground with the tank and the 88%, the coupler on the ball, the sled on the deck, the
      other pickup and the skiff listed at home and not the first; off the straps the sled can be taken and the
      pickup got back into; a plain reload carries nothing twice; home in the pickup with a cargo trailer on its
      hitch and the sled trailer left abroad: the fingerprint, the pickup by the quay and not at its old spot, the
      rig 2.75 m behind the ball, the others where they stood, the trailer listed in the proving ground; four
      bad notes. `x16_machines` section 1 now refuses at the skiff's tiller (the pickup's wheel is allowed).
      **Seen and left**: (a) a truck assigned to a plow driver that you drive abroad reads to the plow as "the
      truck is gone" and the driver loses the assignment without a word (16.2b2b). (b) The rig that crossed on a
      truck and is left abroad is on the sled again at home (the same fault as 16.2b1 (b): the part is one, the
      record is per land). (c) At the quay the nearest plowed spot can put the truck's nose on the bank of a
      hut's yard (still: `03_home_arrived`); it drives off. (d) Beside the quay's pump the tank fills while you
      stand there, so "its tank" is a floor, not an equality. (e) Not tried: pad and touch (no new control), the
      lorry and the four-wheelers (same row code), a bogged truck at the crossing, driving off through the proving
      ground's snow.
- [ ] **16.2b2b is split in two (1 Dec)**: the boat you steer aboard (16.2b2b1), then the blade, the plow driver
      and the rig left off the sled (16.2b2b2). The text as first written is kept below them.
- [x] **16.2b2b1 The boat you steer aboard crosses with you.** **Landed 1 Dec (v323, tlx-vehicles v44, tlx-boats
      v13).** As built. A vehicle kind may say how it crosses: `impl.cross = { why(r), spot(), line(spot) }` in
      `TLXV.addKind`. `carryWhy` asks `why` (a kind without `cross` keeps the old refusal); `carryIn` has a branch
      for kinds: `spot()` is asked once the land's own records are in order (the kind's `init` has built its
      jetties by then), the record moves from the filed set to this land's at that spot with tank, hull and
      parcels as they were, the sled's record is put at the landing, `s.cur` is set and the same lines of `init`
      that put you back in a boat after any reload float her (`reset`). No spot: she is left in the set she was
      filed in, where you left her, you land on the sled and the arrival line says there is no water for her
      (`CAME.stay`). tlx-boats: `crossWhy` refuses under tow; `crossSpot` is `freeBerth()` at the first jetty
      (the berths a bought boat gets), else on the jetty's line beyond its end in 0.5 m+ of water and 5 m clear
      of your other boats (tried every 5 m to 40 m out), else null (no jetty); `crossLine` is the arrival's words
      from the land's own names. Decided, 16.1b2b3b (b): in a land with no harbour it is "the boat from the
      landing" that tows, at the same rates (`towB()`, seven strings). Beta 0432 #3: a record's `cond` that is
      null or junk is 100 from `init` on, for every machine (it was kept as null, and the next save wrote 0).
      `whereOf` says "afloat, just off the jetty" under 15 m (it read "afloat, 0 m off the jetty").
      Asserts (`x16_carryboat.mjs`, 39 checks): at the tiller the crossing is allowed, under tow refused with
      nothing changed; the card "The skiff crosses with you."; the save's note; in the proving ground at her
      tiller on a berth of the jetty in 3 m of water with her tank and her 64% hull, not in the Nordkinn's set,
      the pickup and the other skiff listed at home, the sled at the landing on dry ground, the arrival line with
      no word of home, the landing's boat tows there (the block line, the crossing's refusal, the Boats app); the
      sled taken and the boat boarded again; a plain reload carries nothing twice; home at her tiller: the
      fingerprint, the free berth of the quay jetty 4.2 m from the other skiff, the others as they stood; both
      berths taken: she lies off the end 8.7 m clear of both, and the line says so; a `cond` null record reads
      and saves 100. `x16_carry` and `x16_machines` no longer expect the tiller's refusal, and `x16_carry`'s
      "a note for the skiff" now expects her to come.
      **Seen and left**: (a) tied at a land's first jetty she fills (the quay's hose at home, and the same rule
      at the landing): she left with 19.6 L and read 25 on her berth. An existing rule of 14.2b, so "her tank"
      is a floor, as with the truck by the pump. (b) Not triggered: a land with no jetty (`CAME.stay`: read
      only, every land has one today); a boat with parcels aboard (16.2c); the handline out at the crossing (a
      page load ends it as any reload does). (c) Not tried: pad and touch (no new control); a crossing from
      far out at sea (the same code: she is put on the berth).
- [x] **16.2b2b2 is split in two (2 Dec; both landed)**: the blade and the driver (16.2b2b2a), then the rig left off the sled
      (16.2b2b2b). The text as first written is kept below them.
- [x] **16.2b2b2a The blade and the driver.** **Landed 2 Dec (v324, tlx-plow v40, tlx-vehicles v45).** Decided:
      abroad the blade is ON the truck (it is bolted to the frame, and the plow truck's is part of the truck), as a
      model with its weight and its hull circle, lifted, with no control and no cut: the plow is the Nordkinn's.
      As built (block comment "a bladed truck that is not on the Nordkinn" in tlx-plow.js). The plow no longer
      holds a bladed truck back (`TLXV.addStay` has no user now), and its load on the truck says `own` so
      `carryWhy` does not take the blade for something coupled. `blades[uid]` just stays: `tidy()` leaves the
      blade of a truck that stands in another land alone (`farTruck(uid)` from `TLXV.far()`; it read "the truck is
      gone" and shedded it), `tick()` steps over it (it called `tidy()` and returned, every frame, so no other
      blade would have worked), `tidy()` does nothing at all in another land. `away(api)` hangs model, load and
      hull on the trucks of the land you are in. `TLXV.addSay(f(uid, to))` adds a sentence to the crossing's card
      and the arrival line: "Its Fjellskjær 2.3 rides lashed up: there is no road of yours to plow over there.
      Ole has no truck for the Gamvik road until it is back." The driver: `pdrRec` reads the NORDKINN's trucks
      from whichever land you are in (`homeTrucks()`), `truckAway(uid)` says where a truck that is not there is;
      `pdrTidy` keeps the assignment, `pdrKitWhy` is "the Fjellvogn you gave them is in the proving ground" (the
      "cannot go out" note, the Staff card, the Plow app's line), the card offers the trucks that are at home;
      `conAway` pays nothing for that road, wears nothing, and its week waits (`aw` -1; the statement's line is
      marked `noT`: "you were away, and so was your driver's truck: nothing plowed, nothing earned"). The
      garage's Plow tab has a line for a blade that is abroad with its truck.
      **Found and fixed on the way**: since 16.2b1 a driver in a truck of yours earned NOTHING on a Monday you
      spent abroad on foot or on the sled (`pdrRec` looked for the truck among the land you were in; `x16_books`
      4b had been failing on main since v321 with "no driver, record or truck" and was in no gate): they earn the
      road's record again on the truck's diesel and edge, and `x16_books` reads the truck from the Nordkinn's set.
      Asserts (`x16_carryblade.mjs`, 44 checks): at the bladed pickup's wheel the crossing is allowed; the card;
      the save; in the proving ground at the wheel with the blade's model on the truck, lifted, solid, the two
      records as they were (63% left, 91% right), nothing in the shed, no Plow tab; the arrival line; a Monday
      there with the driver's pickup there too: $0, no diesel, no wear, no warning, the line marked; with the
      pickup that stands at home: $267, 3.1 L, 8.5 points; a reload; home on the sled with the pickup left
      abroad: the fingerprint, the blade not in the shed, the other blade still slews, the driver's three texts,
      ASSIGN for the pickup at home, the Plow tab's line; snow on the road for four hours: in, nothing opened or
      paid, the note; given the other pickup they set out; a save and a reload; back for it and home at its
      wheel: the same edge and throw, the driver's pickup back, and the use control drops the blade.
      `x16_carry` no longer expects the blade's refusal.
      **Seen and left**: (a) with your only blade abroad the kommune still tenders you a road and the drives and
      lots still hire you (they ask "any blade record", not "a blade here"). (b) A bladed truck abroad has no
      line saying the use control is the horn there; the card and the arrival line are the only words. (c) The
      plow truck (factory blade) and a hopper with grit were not driven across in the test (the same code; the
      grit's kilos ride in the record). (d) Not tried: pad and touch (no new control), a truck abroad whose
      driver's save says it is out (a damaged save: the driver comes home with "the truck is in the proving
      ground").
- [x] **16.2b2b2b The rig left off the sled.** **Landed 2 Dec (v325, tlx-vehicles v46).** The rig is one thing:
      left off the sled in one land it is not on the sled in another (16.2b1 (b), 16.2b2a (b)). `state.rig` is per
      land, the part is `GS.own.parts.hitch`.
      As built (block comment "the rig is one thing in every land" in tlx-vehicles.js). Decided: a rig that STANDS
      in a land (`rig.on` null = on its jack, or a truck's uid) is in that land only, and the PART comes off the
      sled while you are anywhere else: `rigLands()`, once in init after the carried truck is in, sets
      `GS.own.parts.hitch = "none"` and marks the standing record `left: 1`; landing where a `left` record stands
      with nothing on the hitch gives the part back and `rigRestore` puts it where it stood. So every reader of
      the hitch (bays, the tow step, the job gates, the model) needs no rule of its own. `partsOwned` keeps it, so
      the rule at a counter is written out: the SAME rig as the one left is refused (`VEH.rigFarWhy(id)` in
      `fitPart`, `heldWhy` for a seller's trailer or drag, and `rigNeed` says where yours is instead of "yours is
      at the garage"); ANOTHER rig goes on and the one left is in the shed again (`rigTick` on a change of rig
      drops the far record with a line, as at home fitting a rig takes the standing one back; not during a school
      course, which lends its own rig). The card (`crossSay` -> `rigStays`): "Your trailer stays here, on its
      jack: it will not be behind the sled over there." / "on the pickup's hitch"; the arrival (`crossLine`):
      "Your trailer stayed on the Nordkinn, on its jack: it is not behind the sled here." / "Your trailer is
      where you left it." Damaged and old saves: two standing records keep the one in the land you are in; a save
      from before this rule (abroad, the rig drawn on the sled, a standing record at home) loses the copy on the
      sled; a standing record of another rig than the part, or with no part taken off for it, is dropped.
      Asserts (`x16_carry2.mjs`, 39 checks): a trailer unhitched at home with the use control; the card; in the
      proving ground hitch none, no trailer in the world, no bays, nothing to unhitch, the home record marked at
      its spot, the arrival line, the garage's fit refused at no cost, a seller's trailer refused and a seller's
      drag not, `rigNeed`; a plain reload (no line twice); home: the fingerprint, the trailer 0.00 m from where
      it stood, the part back, the line, the tongue's hint; across on a pickup's hitch (nothing left at home),
      the pickup left and home on the sled: hitch none, the record on the pickup's uid marked, the card and the
      line; the same trailer refused at home, a groomer drag fitted: the far record gone with its line, then the
      trailer fits from the shed; the save; four planted saves (two standing records, a save from before the
      rule, a junk record, a rig that does not exist), no page error.
      **Seen and left**: (a) a sled lands at the quay, so a rig stood on its jack AT the quay has the sled put
      down 1.1 m from it on the return (still `02_home_trailer_stands`): it looks parked on top of it, and whether
      the two push each other was not checked. (b) The garage's Parts card still shows the rig as owned
      with its fit button; the refusal is a toast. (c) The Map has no pin for a rig standing free, in any land
      (it never had one). (d) Not tried: pad and touch (no new control: the fit and the use control are the old
      ones), a rig left in a third land (one `left` record is kept, the code is the same), a school course taken
      while the rig is abroad (the drop is skipped while `api.busy()`).
- [ ] (16.2b2b2 as first written, for reference; split into 16.2b2b2a and 16.2b2b2b above) **16.2b2b2 The blade, the driver, the rig.** A bladed truck crosses with its blade's record kept for its
      return (the plow is the Nordkinn's: abroad the blade is on the truck as a model only, or stays in the shed:
      decide there), and `tidy()` no longer sheds the blade of a truck that is abroad. A plow driver whose truck
      is abroad plows nothing, is not paid for it and says so. The rig is one thing: left off the sled in one
      land it is not on the sled in another (16.2b1 (b), 16.2b2a (b)).
      Asserts (`x16_carry2.mjs`): the bladed pickup comes home with the same edge; a driver whose truck is abroad
      plows nothing and is not paid for it; a rig left standing at home is not behind the sled abroad; the
      fingerprint.
- [ ] (16.2b2b as first written, for reference; split into 16.2b2b1 and 16.2b2b2 above) **16.2b2b Boats, the blade, the driver, the rig.** The boat you are at the tiller of crosses and lies off
      the landing's jetty (who tows a boat at a landing with no harbour, 16.1b2b3b (b); a boat record with `cond`
      null, beta 0432 #3). A bladed truck crosses with its blade's record kept for its return (the plow is the
      Nordkinn's: abroad the blade is on the truck as a model only, or stays in the shed: decide there), and
      `tidy()` no longer sheds the blade of a truck that is abroad. A plow driver whose truck is abroad plows
      nothing, is not paid for it and says so. The rig is one thing: left off the sled in one land it is not on
      the sled in another (16.2b1 (b), 16.2b2a (b)).
      Asserts (`x16_carry2.mjs`): the skiff you steer aboard is afloat at the other landing with her fuel and not
      at home; the bladed pickup comes home with the same edge; a driver whose truck is abroad plows nothing and
      is not paid for it; a rig left standing at home is not behind the sled abroad; the fingerprint.
- [ ] (16.2b2 as first written, for reference; split into 16.2b2a and 16.2b2b above) **16.2b2 The machine you are in crosses with you.** The truck or boat you are at the wheel of moves from
      the set you leave to the set you land in (its record, its tank, its `mod` flag), set down at the landing's
      forecourt spot; a sled trailer on its ball and what is strapped on it come too, and so does a rig on its
      hitch; what it carried in parcels is 16.2c's. The plow's blade on a truck abroad (`blades[uid]`, the plow
      is the Nordkinn's) and a hired plow driver's truck that is abroad with you: it does not plow at home, the
      driver says so. A rig left off the sled at home is not on the sled abroad ((b) above). Who tows a boat at
      a landing with no harbour (16.1b2b3b (b)); a boat record with `cond` null (beta 0432 #3).
      Asserts (`x16_carry.mjs`): the truck you drive aboard arrives with its fuel and is not at home; home
      again it is at the quay, not at its old spot; the trailer follows its truck; a driver whose truck is
      abroad plows nothing and is not paid for it; the fingerprint.
- [ ] (16.2b as first written, for reference; split into 16.2b1 and 16.2b2 above) **16.2b Machines have a land.** Every vehicle record (truck, trailer, boat, the parked sled record) gets `rg`
      (missing = `nordkinn`): drawn, listed and reachable only in its own land, "on the Nordkinn" in the lists
      elsewhere; the machine you are in or on crosses with you, its trailer and load with it; a boat afloat at
      home is not a hull on dry fell abroad (16.1b2b3b (a)), who tows a boat at a landing ((b)), a boat record with
      `cond` null (beta 0432 #3); a hired plow driver's truck that is abroad with you does not plow at home.
      Asserts (`x16_machines.mjs`): the pickup left at the depot is there on return at the same spot with the same
      fuel and is not in the proving ground; the truck you drive aboard arrives with its fuel; the fingerprint.
- [x] **16.2c What you leave behind** (landed 2 Dec, v326, tlx-vehicles v47). As first written: jobs, claims, mail,
      tourists, a rescue case in hand, each handed back or failed by its own rule before the save, the Travel
      row showing what that is; a new game from the title menu while abroad starts on the Nordkinn with a reload.
      **As built** (`crossLeave` in tracklayer.js, block comment "what you leave behind"; `VEH.crossLoads` in
      tlx-vehicles.js; `titleWipe`). Two things in the first wording were wrong and the build follows the code:
      (1) "none of it is saved" is not true of loads: tlx-vehicles saves the load of every truck record and of
      the parked sled's record. So what is "in hand" is defined as what CROSSES: the load of the machine that
      makes the crossing (the sled; or the truck or boat you are at the wheel of AND the parked sled's, whose
      record goes with the truck: its parcel used to be read against the other land's sites on arrival and
      dropped with no word). A truck left parked keeps what lies in it. (2) Mail is saved and every land's
      landing takes it: it comes with you, nothing is said.
      The rules: a load goes back to its shipper unpaid, its bond returned unless it is under 30% condition or a
      priority run (the rule `deliver` itself keeps a bond by); a Bytteboden crate goes back to the seller's shed
      (`state = "wait"`, blackout's rule); a claim and an aurora booking are let go free; tourists aboard get a
      lift back, no fare; a grooming job and a recovery call are given up; a rescue case goes to the next crew,
      reputation -4 (`sarHandOver`'s rule). The line ("You leave behind: ...") is under the Travel row before
      any press (the row wraps: it was cut at the panel's edge with an ellipsis on the first still), on the
      crossing's card, in the boot note (`left`) and said once more 1.3 s after the arrival line. `crossLeave(true)`
      runs after `VEH.crossOut` and before the save; `.undo()` puts everything back when the save does not fit;
      `.done()` (case and recovery out of the world) only once the crossing is certain. `TLX.travelLeaves()` is
      the read for the ship in 17. "Back on the board at home" is NOT literal: the boards are not saved and are
      dealt fresh on every boot, so a handed-back job is not the same card on return (the assert is "the board
      has work again"). A new game abroad: the save and the slot's copy are taken away under the slot lock and
      the page loads again (no save = the Nordkinn and a first game, as an empty slot); at home `newGame()` as
      before. Also 0451 #1: a free door with cash below zero no longer says "The fare is $0."
      Asserts (`x16_leave.mjs`, 54 checks): empty hands say only the hours; a booking alone; hands full (a
      parcel, three bonded loads whole / broken / priority, a crate, a claim, tourists, a grooming job, a real
      rescue case from `sarOffer`): bonds back $40, kept $80, reputation 4, every part of the line, the row
      wrapped and not clipped, one press changes and says nothing; a save that does not fit puts all of it back;
      the crossing's save holds the bond money, the rescue record and the crate at its seller's, the card and
      note carry the line; abroad hands are empty and the line is said again; back home hands empty, the board
      dealt, the crate waiting, nothing said; at the wheel: the truck's and the sled's parcels handed back, the
      parked pickup's parcel still in it for its door after out and back; a new game abroad: the lock, no save,
      the title menu on the Nordkinn's fingerprint (depot, 20 sites), RIDE starts the tutorial on the Frontier;
      a new game at home writes in place with no reload.
      **Seen and left**: (a) expansion jobs listed through `jobX` (a semitrailer run, a convoy place, a plow
      contract's due clock) are not in the line: their systems are the Nordkinn's and ride in the save untouched;
      whether each resumes sanely after days away is 16.2d's audit. (b) The quay's auto-board takes a booking the
      moment you stand at the quay with an aurora up, so a booking and tourists aboard cannot be staged together
      (the booking line is asserted alone). (c) The case's props and the tourists on the seat are still drawn
      for the 0.8 s the card fades in. (d) Not tried: pad and touch on the Travel row (the mod menu's own row
      walk, no new control); the 640x360 embed with the wrapped row (the list scrolls); a boat with parcels
      aboard (the same `GS.load`); the tutorial package (`tut` loads are left out of the line and lost as on any
      reload: the tutorial cannot be mid-way with the mod menu's door in real play, but it is not refused).
- [ ] **16.2d is split in three (2 Dec)**; the text as first written is kept below them for reference.
- [x] **16.2d1 A crossing longer than a day** (landed 2 Dec, v329, tlx-property v6). **Found**: `travel()` moved
      the clock on in one jump and called `CAL.tick()` once, and the tick fires the day hooks once for a change
      of day however many days went by, with the day it is now. Measured with the proving ground's `sail`
      stretched to 80 hours, leaving Sunday 21:00: one hook, for Thursday; Monday's wages not paid, no cabin or
      property statement, the fine's interest not added, one cabin night counted for four (the hooks ask "is
      today a Monday": `TLX.monday`, the depot cabins' statement, `newWinter` on 1 Nov). Nobody could meet it:
      the two lands lie 6 hours apart. The ship in 17 and Greenland in 18 will.
      **As built**: `clockOn(hrs)` in tracklayer.js beside `crossHours` (block comment there): the clock walks
      to each midnight on the way and ticks there, so each day's hooks run once, in order, with their own date
      and with `GS.hour` inside that day; the hours add up to `hrs`; no hours, hours below zero and junk move
      nothing. `travel()` calls it in place of the jump. Any later jump of the clock by days (a ship, a hospital
      stay) should go through it; the mod menu's "Skip a day" is 24 hours and one midnight, as before.
      One system counted its days from the frame only: tlx-property's `nights()` ran from `step()` at home (and
      from a day hook abroad, 16.1b2a), capped at `PROP.nightsMax` = 3, so a four-day walk with no frame between
      the midnights left the Monday statement short and lost the nights past three. Its `init` now hooks
      `nights()` to the midnight at home too (it keeps its own day count: nothing twice). Housing already walks
      its own days (`dayStep`, up to 21).
      Asserts (`x16_longway.mjs`, 37 checks): the control (the 80 hours lived at home a day at a time): four
      days, one Monday, wages, both statements, every night counted, the fingerprint; one jump and one tick: one
      hook and no Monday; `clockOn`: 0, negative, NaN, text, nothing and Infinity move nothing; 2.5 hours and no
      midnight; 3 hours landing on the stroke of midnight settles that Monday; 80 hours: four hooks in order,
      each inside its own day at 00:00, the hours exact, the books equal to the control's; 120 more: nine days,
      a second Monday with its own wages and seven-night statements; the crossing itself at 80 hours: the row
      and the card say 80 hours and Thu 5 Nov, the save that crosses holds the settled books; landed: Thursday,
      the arrival line, nothing settled again; back at the row's own 6 hours: no hook, the fingerprint, the
      books as they were.
      **Seen and left**: (a) a crossing that the save refuses (no room) puts the fare and your hands back but
      not the clock or what the days settled (as before this slice, now for more days). (b) Lights, trails and
      the plow's roads do not settle on a day hook: they catch up on the first frames at home by their own caps
      (16.2d3). (c) The weather hook queues one "Tomorrow: ..." note per day walked; the page reloads 3 s later,
      so none is seen. (d) A crossing through June to October meets the summer skip at its first midnight; NOT
      tried. (e) Not tried: pad and touch (no new control), the 640x360 embed (the card's text is one line
      longer by two characters).
- [x] **16.2d2 The audit table** (landed 2 Dec; a test and this table, no game code changed, no script bump).
      All 33 registered systems, read off the running game by `x16_sysaudit.mjs` (flags, lands, every `{x, z}` in
      the saved state) and off each file's clock code. "Rider" = on in every land (`RIDER` in tlx.js); "home" =
      the Nordkinn's: off abroad, no `init`, no `tick`, no `save()`, its state rides in the save as it came.
      Nothing to fix was found. A system with no row, a new `monday`, a new `mondayAway` or a saved position in
      a system this table says holds none FAILS the scenario: write the row here and in its `TABLE`.

      | System | Lands | Weekly books (`monday`) | Its clock between Mondays | Saved positions |
      |---|---|---|---|---|
      | hud, gunwheel, haptics, paths | rider | none | none (no saved state) | none |
      | survival, wounds, gear, guns | rider | none | the frame (hunger, wounds, wet clothes); nothing catches up | none (`guns.game` holds kinds only) |
      | seasons | rider | none | a day hook (`newWinter` on 1 Nov) | none |
      | vehicles | rider | none | none | `owned[]`, `haul`, `sled`: ONE SET PER LAND (`land`, `lands[id]`, 16.2b1); a boat's record may lie on the water |
      | camera | rider | none | none | `roll[]` x, z of each photograph: written, never read back (no pin, no "where"); a photo of home carried abroad is harmless |
      | boats | home | none | its own hour count `wh` (storm wear), a jump counts 6 h at most | none (the boats are vehicle records) |
      | seafish, ferry, traffic, convoy, radio | home | none | none saved (ferry: a count) | none |
      | news, folk, gifts | home | none | NOT read for this table | none found in a fresh save |
      | roads | home | none | its own hour count `h`; a jump over 2 h has the plow go round as you leave and then walks its last 72 h (`ROADS.walk`) by each hour's own weather (16.2d3b3; every road bare until then) | none (keyed by road stretch) |
      | cars | home | none | its own hour count `h` | none (keyed by parked-car index) |
      | rig | home | none | NOT read | `t.<yard>`: three trailers at their yards |
      | armed | home | none | its own day count `day`: the board is re-dealt each day | `offers[].from / .to / .spot`, `active` |
      | raids | home | none | its own week count `week` | `sites[]` |
      | gram | home | none | its own hour count (`gen`); how far it catches up was NOT read | `posts[].rc`, `reels.list[]`: picture recipes |
      | lights | home | yes, WAITS abroad | its own hour count `hT`, a jump counts 120 days at most (`LIGHTS.skipH`; 14 until 16.2d3b1), each day by its own sun, told in one note; the stipend for the trip is paid on the first Monday home (`x16_books` step 5) | none (keyed by light) |
      | trails | home | yes, WAITS abroad | its own hour count `h`, a jump is walked 120 days at most (`TR.away`; the last 72 h only until 16.2d3b2), each hour by its own date, the Mondays in it settled in the walk (`mD`, `mW`), the last 72 h (`TR.hours`) told as ever and the rest in one note | `rescue` (a skier down), only while a call is open |
      | plow | home | yes, `mondayAway` | hour counts `conH`, `drvH`, `winH`, `strH`, `lotH`, each from the last frame at home | `str[key]`: a heap left on a street, only while one stands |
      | police | home | yes, `mondayAway` (a fine's interest) | the frame | `lk` (where you were last seen): only in a save made mid-chase, cleared at boot when the mode is clear |
      | housing | home | yes, `mondayAway` | its own day count `dT` on a day hook at home AND abroad, 21 days at most | none (keyed by flat) |
      | staff | home | yes, `mondayAway` | its own hour count `hT`, a jump counts 168 h at most | none |
      | prop | home | yes, `mondayAway` | dust by its own hour count `hT` (60 days at most); the nights by its own day count on a day hook, home and abroad (16.2d1) | none (keyed by property) |

      Sums: 11 rider, 22 home. Seven have weekly books: five settle abroad (`x16_books` runs exactly these five
      with money in them: that IS all of them), two wait and catch up at home by their own caps (16.2d3 looks at
      the caps). Nine can hold a position; of the rider systems only vehicles holds positions that are read, and
      it keeps a set per land.
      Asserts (`x16_sysaudit.mjs`, 30 checks): (1) every system has a row and no row is stale; the systems with a
      `monday` and with `mondayAway` are the table's; each `mondayAway` system has a `monday` and an `away()`, no
      other has an `away()`. (2) At home, a save with a pickup, the sled trailer, a skiff and a photograph: 125
      positions, all in the table's systems, finite, inside the square, on land unless the row says it may be
      afloat. (3) Abroad: 11 on, 22 off as the table says; every off system's state is byte-equal to the save;
      home's machines are filed under `lands.nordkinn` where they stood; `TLX.monday` runs plow, police, housing,
      staff and prop once each and neither lights nor trails, none throws or logs an error, the scene's children
      and the tablet's apps do not change; the 17 off systems with no Monday abroad are untouched by it; no Map
      layer pins a point of home's state; an hour of the clock, a save: untouched still. (4) Home again: the
      fingerprint; every machine, trailer, raid site and photograph where it was, the ground under each machine
      the same to a centimetre; every position in the state is of the table's systems and on the Nordkinn's
      ground; the Map pins the machines again.
      **Seen and left**: (a) the rows for plow's street heap, the police's last sighting and the trails' rescue
      are from the code: none was in the test save (each lives minutes), so their positions were not carried out
      and back; abroad they are covered only by "an off system's state is untouched", whatever it holds. (b) The
      Monday abroad in this scenario moved no money (nobody hired, nothing rented): the sums are `x16_books`'s
      and `x16_monday`'s. (c) `news`, `folk`, `gifts` and `rig`'s clocks were not read; a fresh save shows no
      position in the first three. (d) Beta 0469 #2 (POLISH): `clockOn` walks 800 days at most and adds the rest
      in one jump; no crossing is years long; left listed.
- [ ] **16.2d3 is split in two (2 Dec)**: the road record (16.2d3a, a rule and a decision), then the three
      clocks that catch up at home (16.2d3b, a measurement first). The text as first written is kept below.
- [x] **16.2d3a The road record's income has an end** (landed 2 Dec, tlx-plow v43). **Found**: `conAwayEst` is
      the mean of what the driver's stretches brought over the statements on file (three weeks at most), and a
      week paid by the record is itself a statement, so the record fed itself: measured with a two-week record
      ($300, $500) and seven Mondays abroad it paid $400, $400, $433, $411, $415, $420, $415 = $2,894, and would
      for ever. A driver in their own truck costs a wage ($200 here) and nothing else, so a player could leave
      the Nordkinn for good and be paid for roads nobody watched. (A driver in a truck of YOURS runs its tank
      dry in a few weeks and stops by that.)
      **As built** (the default from the split, now a rule): `PDR.awayWk` = 4. `s.awN` counts the Mondays in a
      row settled in another land (`conAway`). Mondays 1 to 4 pay as before; the fourth's note adds "the last
      week the kommune pays on the record: 4 weeks away is its limit". From the fifth a worked road waits as a
      road with no driver does: nothing paid, no warning struck off or added, no diesel burned or edge worn on
      a truck of yours, its line marked `long` ("you were away more than 4 weeks: the road waited, nothing
      earned"), and the kommune says so once (a warn note on the fifth, silence after). The count goes back to
      0 only when a Monday is settled at home (`conMonday`), NOT on the first frame at home: otherwise a
      minute at the quay every fifth week would buy four more. A `long` week is left out of the record's mean
      (it says nothing of the driver), so the next trip pays by the last weeks that were worked. The driver's
      wages are the Staff system's and go on all the while; that is the cost of staying away.
      Asserts (`x16_awayrecord.mjs`, 27 checks): the limit lifted pays seven Mondays of seven; the build pays
      the same first four and says the fourth is the last; the fifth pays nothing, its line is `long`, the bare
      road's line is as before, no warning moves, no working field stays on a contract, the wage is paid, the
      note is told once and names no place of home; six and seven: nothing, no note; the count rides in the
      save; a driver in your truck on the fourth Monday burns diesel and wears the edge, on the fifth neither;
      a damaged count (NaN, negative, text, null, 1e12) is read as a number; home: the roads still held, the
      Plow app's statements say why; a call home with no Monday, then abroad: still nothing (count 8); a
      Monday settled at home: count 0, and the next trip pays the week worked at home ($350), not a mean
      dragged down by the waiting weeks.
      **Decision, for Lemon to overturn** (listed under Decisions): four weeks. **Seen and left**: (a) the
      player is told at the fourth and fifth Monday, not before leaving: the crossing card says nothing of
      the limit. (b) A week at home with no snow writes a $0 line, and three of those empty the record; that
      was so before this slice. (c) A truck of the driver's that crossed with you (`noT`) still counts its
      Mondays toward the four.
- [ ] **16.2d3b is split in three (2 Dec)**, one clock a slice, each measured before it is decided: the lamp
      (16.2d3b1), the ski trails (16.2d3b2), the roads' snow (16.2d3b3). The text as first written is kept below.
- [x] **16.2d3b1 The lamp over a long absence** (landed 2 Dec, tlx-lights v8). **Measured** (`x16_awaylamp.mjs`,
      Slettnes with a full tank from 1 Nov, a keeper and an oil driver on the standing order, still weather):
      30 days lived at home (the lamp's clock stepped six hours at a time) burn 619 of 619 dark hours ($7,428 of
      stipend), 26 drums ordered on the account ($1,170), 51 notes told over the month. The same month in one
      jump with the 14-day cap: 315 of 315 hours, 13 drums: the last fortnight only, $3,780. With nobody hired
      the cap changed no money (the tank's 72 hours burn either way), only the dark hours counted against you.
      **Found beside it**: `dark()` asked `api.sunEl`, which takes TODAY's date, so every day of a catch-up
      burned by the sun of the day you came home (1 Nov's noon sun stands at +4 degrees, 1 Dec's at -2.9: a
      return in December would have counted all 720 hours dark). And each dry tank, drum and round of the
      stretch was told at once on the return.
      **As built**: `LIGHTS.skipH` = 120 days (the cap stays as a guard for a damaged clock; a jump of 400 days
      walks 120 in 39 ms). `sunAt(h)`: the sun by the date of the hour being walked (`api.CAL.dec(h)`,
      `world.lat`); at today's noon it is the game's own to 0.1 degree. A catch-up over `LIGHTS.quietH` (36 h:
      past a night's sleep) is silent (`hush`, through `tell()`, which the lamps, the keeper and the driver now
      use for the tablet) and ends in ONE note, "Kystverket · the last 30 days": per lamp the hours burned of
      the dark hours, how often it ran dry, dark or low now; the drums the driver ordered (with the sum) and
      hauled; the stipend waiting for Monday. `monday`: `s.mT` (saved) is the hour of the last statement; a
      statement more than 10 days after it carries `days`, its row reads "· 30 days" and its note "30 days to
      Mon ..." instead of "week to". This also changes the summer skip and any other long jump at home: the
      autumn nights of a skip are burned and paid up to 120 days back, not the last 14.
      Asserts (24 checks): the saves; the lamp's noon sun is the game's today and the date's a month on; the
      control; the old cap burns under 60% of it; the build burns the control's hours to 1%, buys the same
      drums, holds the same oil, ends at the hour; one note with the sums of the books, the month's 51 notes
      not told; the Monday pays the trip and says 30 days, the next statement carries no count, the Lights app
      row says so; a lamp nobody keeps: 72 hours at home and in one jump, nothing bought, the note says it ran
      dry once and is dark; 400 days count as 120 and take under 1.5 s; a damaged clock or Monday mark (NaN,
      text, null, nothing, 1e12, -1e12) never throws; a real trip (the save booted in the proving ground,
      `clockOn(720)` there, five Mondays, the lamp's state byte-equal, nothing told of it; home again: the 30
      days walked on the first frames, the dark hours the control's, one note on the tablet and none of the
      month's beside it, the drums paid on the return).
      **Decision, for Lemon to overturn** (listed under Decisions): a kept lamp earns for the whole trip, as it
      does when you stay home and do nothing; the plow road's four-week limit was for money nobody worked for.
      **Seen and left**: (a) the oil of a trip is paid in one sum on the return and the stipend in one sum on
      the next Monday; short of cash on the return the standing order waits and the lamp went dark for the
      rest of the stretch, where at home the weekly stipend would have kept the account up. (b) The keeper's
      and the driver's work rate through the walked hours is today's (wages owed NOW stop the whole stretch;
      a driver who quit last week never worked). (c) Staff's own clock still counts 168 h at most on a jump.
      (d) The real-trip run's weather was not stilled before the catch-up ran; it gave the still-weather
      numbers this time. (e) The 640x360 embed with the longer statement row was NOT looked at; pad and touch
      have no new control. (f) A lamp bought after a long stretch with no lamp starts its day count from the
      last Monday you had none (set each Monday), so it cannot read months.
- [x] **16.2d3b2 The ski trails over a long absence** (landed 2 Dec, tlx-trails v7). **Measured**
      (`x16_awaytrails.mjs`: Lysløypa and Mehamn familieløype taken on and freshly set on 1 Nov, nobody grooming
      after, the game's own weather, ski rescue calls off; the numbers move by a tenth from one new game to the
      next, these are one run's): 30 days lived at home hour by hour with each Monday's hook: 106 visits, 288
      skier-km, five Mondays (the first two pay, the last three are the lamps' power alone, −$46 to −$53 each),
      $233 in the end, both tracks not prepared. The same month in one jump with the 72-hour catch-up: the three
      days to 1 Dec stepped from the track AS YOU LEFT IT: 46 visits, 109 skier-km, $674, the tracks snowed
      under. So the old clock paid more than the whole month for a track that had in truth been dead for weeks
      (1.5 to 3 times it in four new games: $461 to $734 against $224 to $318).
      **As built** (tlx-trails.js only). `TR.away` = 120 days is the longest stretch walked; `TR.hours` = 72 is
      now the END of a catch-up that is told as it happened. In `catchUp()` the hours before the last 72 are
      walked with `hush` set: no post to the news bus (`post()`), no toast (`toast()`), no rescue call raised,
      no save or note per event; `openOv` answers `isOpen()` for the hour being walked by its own date
      (`openAt`: closed May to September and from 25 April, `TR.meltD`; today's melt is not asked). A Monday
      whose first hour is walked is settled there (`settle(d, H)`: the pay rate and the track's word are that
      hour's) when the day's own hook cannot have done it: a day already past, or a long stretch (a return
      from another land fires no hook). `s.mD` (saved) is the day of the last settlement and `s.mW` says the
      walk made it: the hook skips a Monday the walk settled, the walk skips one the hook settled. One note at
      the end, "Løypelaget · the last 30 days": visits and skier-km, what the Mondays in it paid and the lamps'
      power, the week in hand, how each track stands now (`tellLong`, `TLXSK.long()` for scenarios). Nothing
      kept: nothing walked. A Monday or a skidag settled in the walk rounds the track's numbers as the save
      at home does at that moment (`tidy()`, the save hook's own rounding): without it a rounding of a
      thousandth flipped one skier's choice in some new games and the dice ran apart (95 visits walked
      against 87 lived, seen once in two runs; with it the walk was the month lived in every run since).
      `x16_books.mjs` step 5 now expects the trail's Mondays of the trip in the cash on the return (it
      asserted "the cash as the trip left it"): this overturns 16.1b2b1's "a held ski trail earns and bills
      nothing while you are away" as far as the return goes (abroad itself nothing moves, as before).
      Asserts (27 checks): the save; the control; the old catch-up moves other money than the control; the
      build is the control to the dollar, the visit, the statement line, the dice, and the track to 0.01 (at
      home each Monday's save rounds the segments); the clock at the hour; one note with the books' sums; the
      bus hears none of the walked days' posts (control's count = the walk's unposted count); walked in under
      4 s (measured 0.1 s); the next Monday at home is the hook's, a week on; the Løyper page lists the
      Mondays with the lamps' line; a return ON a Monday is settled once and the hook adds nothing; a night
      over Sunday midnight is left to the hook; a Monday slept past (31 h, no hook) is settled under its own
      date and a late hook adds nothing; open or closed by date over 400 days; 400 days count as 120, one
      note; a damaged clock or mark (NaN, text, null, nothing, 1e12, -1e12) never throws; rescue calls on at
      400 times the odds: none raised for a walked hour; a real trip (booted in the proving ground,
      `clockOn(720)`, the trails' state byte-equal there; home: 30 days walked on the first frames, the money
      moved is the note's, the tracks as after the month at home).
      **Decision, for Lemon to overturn** (listed under Decisions): a trail you keep goes on as you left it,
      lamps included: nobody grooms it, it wears out in about a week, and the lamps burn on your bill until
      you hand the trail back or switch them off.
      **Seen and left**: (a) also at home, a Monday slept past in one jump (no hook fires for it) is now settled
      by the catch-up; before, its week ran on into the next. (b) A skidag bonus earned in a walked stretch is
      paid at today's rate (`api.payMul()`), not the day's. (c) The track's state is kept over the summer (a
      trail set in spring opens "freshly set" in October): so before this slice, seen in the 400-day run, NOT
      changed. (d) The walked April is closed by date (the 25th), where the game closes by the melt of the
      year. (e) Complaints and rescues need you there: a walked stretch has none. (f) The Lamps card says "$1
      an hour" (the rate is $0.75, rounded by the cash format): POLISH, not touched. (g) NOT tried: the
      640x360 embed with the note; pad and touch (no new control); a trip in spring across the melt; seven
      trails at once (two here).
- [x] **16.2d3b3 The roads' snow over a long absence** (landed 2 Dec, tlx-roads v17, tlx-plow v44). **Measured**
      (`x16_awayroads.mjs`: a fixed weather seed, the Skjånes road on contract with nobody driving it, the other
      four roads the council's; two trip lengths picked from that weather, 669 h ending in a storm and 632 h
      ending after a quiet half day). Lived at home a quarter hour at a time, the 669 h end with 51 of 51
      stretches shut; the council's plow set out 78 times and a road lay shut somewhere for 53.5 of the 669
      hours. The bare contract road at home: a warning at 30.5 h, a second at 149.8 h, taken back at 171.8 h.
      The same trip in one jump with the old rule: 0 of 51 shut in the middle of that storm, nothing waiting on
      the contract road, no warning.
      **Found**: road snow has a short memory. The plow clears a road within hours of a storm easing, so the
      roads at any hour depend only on the weather of the days before it. Walking the last 72 hours from bare
      roads gave the control's roads exactly (largest difference 0 in both trips; the hour each stretch was
      last plowed equal too, 36 stretches).
      **As built**: `snowLong(dh, H)` in tlx-roads.js replaces the wipe on a jump over `ROADS.skip`. The plow
      goes round as you leave (every stretch bare; a stretch that had snow is marked cut at the START of what
      is walked, it was "an hour ago"), then the last `ROADS.walk` = 72 h (all of a shorter jump) are stepped
      `ROADS.walkStep` = 0.25 h at a time through `snowStep(dh, HW)`, which now takes the hour being walked for
      `WX.at` (the plow's hours `t` and `outH` are that hour's). 288 steps, 5 to 6 ms. A road you hold the
      contract for is left to you in the walk (`R.hold`), as at home. `R.long` = the last jump, `R.snowTick` for
      scenarios. A damaged roads clock (NaN in a running game) no longer steps the snow by NaN. In `conStep`
      (tlx-plow.js) a jump first drops every stretch due BEFORE it (a shut one of them is the warning, "lay shut
      while you were away", as ever): the council took that snow as you left. The snow lying after the walk is
      new, on a clock from 0, and after a jump the warning no longer sets `cover`, so that snow is yours to
      plow and to be paid for. This is one rule for every jump: a night's sleep through a storm now wakes to
      snowed-in roads (they were bare, then refilled), and a still night leaves the cut 8 h old (it was 1 h).
      Asserts (30 checks): the save and the two trips; the control; the old rule (walk 0) finds every road
      bare; the build's council roads are the control's stretch by stretch, 288 steps, the clock at the hour;
      the contract road waits (15 stretches, clock 0, no warning, not covered) and the toast says it is yours;
      a stretch shut at the leaving is one warning with the away wording and the new snow is still yours, in a
      storm and in quiet weather; the quiet return: open in control and jump, the plow's hours equal; a night
      in a storm: all shut in the morning; a still night over snowed roads: open, cut 8 h ago, the shut
      contract stretch a warning as before; 400 days walk 72 h in under 1.5 s (5.7 ms); a damaged clock (NaN,
      text, null, nothing, 1e12, -1e12, -5; the plow's `conH` too) never throws and leaves no NaN; a real trip
      (booted in the proving ground, `clockOn` to the same hour, the roads' state byte-equal there; home: the
      walk on the first frames, the roads as in the jump to 0.002, the contract road waiting, no warning).
      **Decision, for Lemon to overturn** (listed under Decisions): a contract road with nobody on it costs at
      most ONE warning for a whole trip (a stretch lying shut as you leave), where the same month ignored at
      home loses the road in a week. Unchanged from 16.1b2b1 ("waits"); what is new is that its snow waits too.
      **Seen and left**: (a) in the storm trip every stretch was full (1.0) in control and jump, so that
      compare is of saturated roads; the quiet trip (51 stretches with a little snow, none shut) is the one
      that tests the walk. (b) A driver's sleep work (`pdrSleep`) opens the stretches due before the jump and
      `plowSeg` then also clears what the walk laid on those stretches; the others keep the walk's snow. NOT
      tested with a driver here. (c) Drives, lots, the windrow and the street heap have their own `slept`
      rules and snow: not looked at. (d) The walk uses the convoy barriers and `cover` as they stand now. (e)
      The summer skip ends in the last 72 h of October's weather. (f) Stills: the Plow app card reads "15
      stretches to open ... 8 h on the clock before a warning" (whole); on the Map still the toasts cover the
      top and the road lines are too fine at that zoom to tell blue from orange: the legend says "snowed in 5".
      NOT looked at: 640x360; pad and touch (no new control).
- [ ] (16.2d3b3 as first written, for reference) **16.2d3b3 The roads' snow over a long absence.** One long sleep: every road open on the return. Measure
      what `conStep` then does to a contract road with no driver (the plow's `conH`), and whether a storm in
      the last days of a trip should still lie on the roads. Asserts: the roads and a bare contract after 30
      days away against 30 days at home.
- [ ] (16.2d3b as first written, for reference; split into 16.2d3b1-3 above) **16.2d3b The clocks that catch up at home.** Measure first, then decide per clock: the lamp hours past
      the 14-day cap (`LIGHTS.skipH`: a 30-day trip burns and pays 14 days), the trails' 72-hour catch-up
      (`TR.hours`: 27 days of wear, visits and lamp power never happen), the roads' snow (one long sleep: every
      road open on the return, and what `conStep` then does to a contract road with no driver). Asserts: 30
      days away against 30 days lived at home for one save holding a kept lamp, a held trail and a road.
- [ ] (16.2d3 as first written, for reference; split into 16.2d3a and 16.2d3b above) **16.2d3 Long absences.** What a trip of weeks does to the systems that wait: the lamp hours past the
      14-day cap (`LIGHTS.skipH`), the trails' 72-hour catch-up, the plow roads' one long sleep, and the road
      record's risk-free income while away (default: the record pays for at most four Mondays away, then the
      road waits like one with no driver; logged as a decision). Asserts: 30 days away against 30 days at home
      for one save holding all of them.
- [ ] (16.2d as first written, for reference; split into 16.2d1-3 above) **16.2d The audit, and long absences.** The table of every tlx system's `regions`, `mondayAway` and saved
      positions; each `mondayAway` system's `monday` run in the proving ground by the scenario; a crossing longer
      than a day (several midnights: one hook call per day, as the season skip settles weeks); the lamp hours past
      the 14-day cap; the road record's risk-free income while away.
- [ ] (16.2 as first written, for reference; split into 16.2a-d above) **16.2 Going between regions, and what stays where.** `TLX.travel(id, how)`: saves, sets the region, shows
      the crossing card (name, how you went, the fare, hours on the clock), reloads under the slot lock. The mod
      menu's Travel page lists regions (the only door in 16). What you take: the machine you are on or in, its
      trailer and load (Lemon, 10 Nov: "the ship carries vehicles"); the clock moves on by the crossing's hours and
      every skipped Monday settles (milestone 9's skip settles bills on a jump of days: read it and reuse it, or write
      the settlement here if it is tied to the season skip). What stays: every other
      vehicle record gets `rg` (missing = `nordkinn`) and is drawn, listed as "on the Nordkinn" and reachable only
      in its own region; base-game place state that is saved (claims in hand, an accepted job) is handed back or
      failed by its own rule at the gangway, with a card that lists what you are leaving before you confirm.
      The audit: every tlx system's `regions`, `mondayAway` and saved positions are listed in a table here, and each
      `mondayAway` system's `monday` is run in the proving ground by the scenario.
      Asserts (`x16_travel.mjs`): out and back leaves cash, rank, licences, gear, options, the calendar (plus the
      crossing hours), staff and property state equal; the sled and its sledge arrive, the pickup left at the
      depot is there on return at the same spot with the same fuel; a Monday abroad pays the same wages and rent
      as one at home (same seed, same week); an accepted parcel job is on the "leaving behind" card; a reload
      mid-crossing lands in the destination; the fingerprint on return.
- [ ] **16.3a is split in three (7 Dec)**: the coarse grid and the edges (16.3a1), the fine cells and their chunk
      table (16.3a2), the buckets, the rasters and the tlx files (16.3a3). Why: read line by line, the 181 lines
      of tracklayer.js that name `HALF` are four different things, and only the first is the plain index refactor
      the slice was written as. The text as first written is kept below them.
      **Decided 7 Dec** (a default like the others): the FINE grid stays absolute. A 25 cm cell's index is
      `round((x + HALF) / CELL)` in every land and for every origin, and so are a chunk's `cx`, `cz`: a moved
      window then leaves every live chunk, trench and track print where it is, and the ~100 lines that turn a
      place into a cell (stamps, prints, the patch) do not change at all. What must change for the fine grid is
      only (a) the clamps to `0 .. FN - 1`, which become the window's bounds, and (b) the chunk table, a
      1024 x 1024 array indexed by `cz * CPR + cx`, which becomes a `Map` keyed by the absolute pair (16.3a2).
      The COARSE grid (the five whole-map arrays, the coast grid, the melt grid) is the window: its index maths
      takes the origin (16.3a1).
- [x] **16.3a1 The coarse grid and the square's edges learn an origin.** **Landed 7 Dec (v331).** tracklayer.js,
      block comment "the grid's origin": `WO = { x, z }` (0, 0); `gU(x)` / `gV(z)` = metres from the square's
      west / north edge (`x - WO.x + HALF`; divide by a grid's step for an index), `gX(i)` / `gZ(j)` = a 4 m
      node's place, `inWorld(x, z, m)` (strictly inside, `m` a margin) and `outWorld(x, z, m)` (strictly outside:
      the two hand-written forms were `<` with `&&` and `>` with `||`, and each call keeps its own). 67
      expressions on 45 lines went through them, by a script that names each line and asserts the count
      (`~/.hermes/cache/scratch/tlloop/a163a1_refactor.py`, may be pruned): `sampleG` (so `groundAt`, the snowpack
      and everything that reads them), `bioAt`, `landAt` and the coast grid's fill, `genWorld`'s two loops,
      `wlvAt`, `farMeshY`, `buildFar`'s vertex places, `benchGround`, `landingSpot`, the melt grid (`meltGridG`,
      `meltMul`), the lakes' node boxes, `iceThin`, `iceBreak`, the quay's levelled ground; and the edges: the
      clamp that holds the sled, the walker, the skier and a thrown rider 24 m inside (`WO.x - lim .. WO.x + lim`), the
      NPC riders' 200 m, and thirteen "not within n m of the edge" tests (rocks, tours, wildlife, SAR, the school,
      NPC starts, fallen riders). `genWorld` now clears `lakeId` / `lakeT` first (it only ever wrote a lake's
      nodes: a second run from another origin kept the first run's lakes; at boot they are zero anyway).
      `api.world`: `origin()` (a copy), `inWorld`, `outWorld`; `half` unchanged. No tlx file changed.
      Asserts (`x16_origin.mjs`, 29 checks): the fingerprint; `groundAt`, `bioAt`, `landAt`, `wlvAt`, `farMeshY`,
      `yardAt`, `depthAt`, `freshAt` and `surf` at 20,000 seeded points over the whole square hash to main's to
      the bit (the nine hashes are written in the scenario, measured on main at 5146c08 four times;
      `X16_WRITE=<file>` on a `git archive` of main writes them again, `X16_BASE=<file>` also checks that main
      still gives them); the helpers against the hand-written expressions at 20,000 points and six margins, and
      strict at the edge itself; with the origin moved inside one call the depot's node is 512 west and 1024
      south in the arrays and the edge tests move; a walker and the sled put past the south edge are held at
      z = 4072; 2 million `groundAt` in 12-14 ms against main's 11.5 and 200,000 `surf` in 108 ms against 106
      (limit +15%); LAST, the proof that the origin is honoured: `genWorld()` with `WO` = (2048, -2048) gives
      the same land (6,000 points of the overlap: ground, biome, coast, water level and the far mesh's height
      equal, worst difference 0), the 1,731 sampled nodes only the moved square holds are the land's own height
      function to the bit, a read at (6000, -6000) is that function, and back at (0, 0) all five arrays hash as
      before.
      **Found, left for 16.3b** (the test counts these points apart, 84 of 6,000 beside 5 lakes, worst 11.2 m):
      a lake's level is the lowest of ten heights on a ring 1.1 r round it, read through `landAt`, whose coast
      grid stops at the square's edge (clamped). A lake whose ring pokes out of the window gets another level
      there, and its basin another shape. A streamed land needs each lake's level fixed once (from `RG.land`,
      not the window's grid) before the window moves. The Nordkinn's five lakes near its own edges are as they
      always were (the fingerprint).
      **Not done as the slice was first written**: the frame time on the quay ride (p10 within 0.2 ms of main)
      was not measured: with other lanes' browsers on the GPU that number scatters by 1-2 ms, so the cost of the
      two hot readers is measured instead (above). Of the slice's regression list, run on the landing tree:
      smoke, x1_save, x16_region, x16_proving, x16_landing, x16_ways, x4_bladeroad and the ones named in
      PROGRESS; `x3_roadbed` FAILS one line ("houses/boulders near the roads stand where they did, max ground
      change 1.875 m over 687") and fails the same line with the same number on main at 5146c08: not this
      slice's (LOOP.md backlog); `g3_trackprint` line A fails on main (beta 0580 #1) and was not run.
- [x] **16.3a2 The fine cells and their chunk table.** **Landed 7 Dec (v332).** tracklayer.js, block comment "The
      chunk table": `chunks` is a `Map` keyed by `ckey(cx, cz)` = `(cz + 16384) * 32768 + cx + 16384` (measured
      before choosing: the key stays a small integer, a string key was not tried; good for 131 km each way from
      the Nordkinn's north-west corner, a wider land needs a wider key and the comment says so); `chunkOf(cx, cz)`
      and `cellChunk(ix, iz)` read it, `chunkPut(c)` / `chunkDrop(c)` are its only writers; `cellChunk` remembers
      its last lookup (hit or miss), which the two writers forget: without it a miss cost 10 ns more than the old
      array's empty slot and `surf` on cold cells about 10% more; with it a read on a live chunk is faster than
      main's. The window's bounds for a fine index: `fX0()` / `fX1()` / `fZ0()` / `fZ1()`, `fClX(ix)` / `fClZ(iz)`
      (clamp), `fIn(ix, iz)`, all `WO * 4` with no rounding (so `WO` must be a whole number of cells: it is a
      multiple of 2048 m in a streamed land). 57 expressions on 38 lines went through them, by a script that
      names each text and asserts its count (`~/.hermes/cache/scratch/tlloop/a163a2_refactor.py`, then
      `a163a2_fix4.py` / `fix5.py`; may be pruned): `yardOf`, `plowRefresh`, `addPlow`, `yardAt`, `getChunk`,
      `depthAt`, `freshAt`, `fillPrint`, `printAt`, `fillCell`, `recenter`'s clamp of the patch, the track stamp,
      `stampAt`, the walker's and skier's stamps, the blade's cut, `heapSnow`, `crater`, `pile`, `xcGroove`,
      `bootHole`, the lake-melt hole, `meltRefreeze`, the refill's drop. `CPR` is gone. The cell maths itself is
      untouched, by the decision above. No tlx file changed (none reads the table). Scenarios that read the
      table by hand now use `cellChunk` / `chunkOf` / `chunkDrop`: `g3_mudprint`, `g3_mudprint_tracks_beta`,
      `g3_trackprint`, `x3_roadsnowdepth`, `x16_origin` (which still runs on an archive of main).
      Asserts (`x16_fine.mjs`, 25 checks, 26 with `X16_BASE`; `X16_WRITE` / `X16_BASE` as in x16_origin): the fingerprint; the bounds
      are 0 .. 32767; every live chunk is in the table under its own pair; a trench at a seeded open spot
      (211, -2753): a crater, a pile, two boot holes, a ski groove, a pressed disc, a blade heap, then a yard and
      a lane plowed over the live chunks, the lane drifted to 0.2 and plowed again: after each of the six steps
      the 16,384 cells round it (depth and snowpack) hash to main's (written in the scenario, measured on main at
      aeca6ea twice, and equal to main's copy run beside it); cost, best of 7 against main in the same minute:
      2 M `depthAt` on live chunks 19 ms against 25.5, 200 k `surf` on cold cells 121-129 ms against 130, 2 M
      lookups of a different empty chunk each time 39-45 ms against 7.4 (the worst case for a Map with a
      one-entry memory; nothing in play reads like that); origin moved 8 m inside one call: the live chunk is
      found at its place with the same 1,024 cells, a cell west of the window reads the window's edge cell (32),
      one past its east edge the last (32,799), `yardAt` clamps the same; origin at (2048, -2048): bounds
      8192 .. 40959 / -8192 .. 24575, a boot hole south of the Nordkinn's square makes one chunk in row -113,
      found by cell and by pair and no other pair's (the old key gave it another chunk's slot), six stamps
      outside the window make nothing, a pile on the west edge stops at it; 40,000 pairs decode from their keys,
      none shared; then the sled ridden 60 m by the trench (a chunk under it, cells pressed, table and live list
      agree) and a refreeze (both empty together).
      **Not done as written**: "a trench pressed at the quay" is at an open spot 600 m+ from the rider instead
      (at the quay the pump, the traffic and the rider press snow too, a different set each run). `recenter`'s
      clamp with a moved origin is not asserted (it redraws the patch). Regression on the landing tree: see
      PROGRESS (g3_trackprint, g3_mudprint, x2_haul, x4_bladeroad pass; x3_roadbed fails its one known line, the
      same number as on main).
- [ ] (16.3a2 as first written, for reference) `chunks` becomes a `Map` keyed by the absolute chunk pair
      (`cx`, `cz` may be negative or past `CPR` in a bigger land: key them as `cz * 65536 + cx` after an offset,
      or a string; measure `depthAt` before choosing, it is the hottest reader after `sampleG`), `c.key` with it;
      `yardCache`, `plowRefresh`'s and `addPlow`'s key sets the same; every `clamp(ix, 0, FN - 1)` /
      `Math.max(0, ...)` / `Math.min(FN - 1, ...)` on a fine index (about 30 lines: `yardAt`, `depthAt`,
      `freshAt`, the stamps at the lines that say `HALF) / CELL`) becomes the window's bounds through two
      helpers (`fLo()` / `fHi()` per axis, or `fClampX(ix)`); the cell maths itself (`(x + HALF) / CELL`,
      `ix * CELL - HALF`) stays as it is, by the decision above. `x16_origin.mjs`'s way of setting the live
      chunks aside (`chunks[c.key] = undefined`) changes with the table.
      Asserts (`x16_fine.mjs`): the fingerprint; `x16_origin`'s nine hashes unchanged; a trench pressed at the
      quay reads the same depth cell by cell before and after (dumped from main in the same run); `depthAt` /
      `surf` cost within 10% of main's; with `WO` moved by one chunk inside one call a live chunk is still found
      at its place and a cell outside the moved window clamps to the window's edge cell; `g3_trackprint`,
      `g3_mudprint`, `x4_bladeroad`, `x2_haul`, `x3_roadbed` as on main.
- [ ] **16.3a3 is split in three (7 Dec)**: the buckets' keys (16.3a3a), the rasters and the Map's clamps
      (16.3a3b), the tlx files (16.3a3c). Why: the three have nothing in common but the letters `HALF`. The
      buckets are a key and nothing else (below); the rasters are five pictures of the square, one of them read
      by a shader, each of which must also be redrawn when 16.3b moves the window; the tlx files are 38 lines in
      11 files of four lanes (roads 15, plow 7, roadkit 3, boats, lights, police, raids, rig 2 each, armed,
      trails, vehicles 1), each a judgement between "the square's edge" and "an absolute place". The text as
      first written is kept below them.
- [x] **16.3a3a The buckets' keys.** **Landed 7 Dec (v333).** tracklayer.js, block comment "the buckets' keys"
      (beside the origin). Three tables sort things by place into square buckets: `obGrid` (obstacles, 16 m),
      `YBK` (plowed yards and lanes, 64 m) and the pine / birch draw cells (512 m). **Decided** (as for the
      fine cells): a bucket's column and row stay absolute, `floor((x + HALF) / size)` in every land and for
      every origin, so a moved window leaves every bucket where it is and none of the 25 places that turn a
      place into a column changes. What was wrong for a land that is not the Nordkinn's square was the key
      only: `j * 514 + i`, `j * 1000 + i`, `j * 16 + i`, the Nordkinn's own widths, where a column under 0 or
      past the width is a column of the row beside it. The key is `j * BKW + i` with `BKW` = 32768 for all
      three: every pair within 16,384 buckets each way has its own, and it stays a small integer (262 km each
      way in 16 m buckets; a wider land needs a wider key, the comment says so). **Not done as written**
      ("one key function each" at every site): `OBW` is `BKW`, so the 17 reader loops that say
      `obGrid.get(j * OBW + i)` (and the ten older scenarios that say it by hand) keep their text and their
      cost; only the six places that key a single place go through `obKey(x, z)` (`addOb`, `dropOb`, a felled
      tree put back, a rock dropped, the school's park), the yards through `ybk(i, j)` as before, the two
      tree builders through `pineKey(x, z)` (their `NC` is gone). 13 lines, by a script that names each text
      and asserts its count (`~/.hermes/cache/scratch/tlloop/a163a3a_refactor.py`, may be pruned). No tlx file
      changed (none reads the tables).
      On main the fault can be shown: an obstacle 40 m west of the west edge (column -3) is handed to a reader
      standing at the east edge (column 511 of the row above); the test asserts main still does and this tree
      does not.
      Asserts (`x16_buckets.mjs`, 18 checks, 20 with `X16_BASE`; `X16_WRITE` / `X16_BASE` as in x16_origin):
      the fingerprint; `obNear` (5 m) and `obstaclesNear` (20 m, the count point by point) and `yardAt` at
      20,000 seeded points, the place of each of the 38,970 trees, rocks and logs, the snow round 300 pines (81
      cells each: all 300 have a well at the trunk, `freshBase` reads `obGrid`), the 72 pine and 73 birch draw
      cells (how many trees each, where): all hash to main's (written in the scenario, measured on main at
      faa25a9 four times, and equal to main's copy run beside it); `obNear` at 3,000 points with reaches of 2
      to 40 m, 600 of them within 30 m of the square's edge, agrees with a search of all 74,856 obstacles, and
      `obstaclesNear` misses none in reach; every obstacle is in the bucket `obKey` names and its key decodes
      to its column and row; all 3,965 yards are in the bucket of their own place; 40,000 pairs decode from
      their keys, none shared; an obstacle put at (-9000, 12000) is found there, in one bucket, not 40 m away
      and not where the old key put it; with the origin at (2048, -2048) a tree's key is the same and it is
      still found; taken out again the table is as it was; cost, best of 7, three pairs of runs against main:
      300 k `obNear` 70-77 ms against 67-80, 300 k `obstaclesNear` 44-46 against 42-46, 300 k `freshCell` 42-45
      against 40-47 (no difference to be seen through the scatter; limit +15% + 2 ms); the walker walked at a
      lone obstacle and is held off it.
      **Not asserted**: the minimap and Map pixels of the slice as first written (they belong to 16.3a3b, whose
      rasters they are); the yard table with a yard outside the square (`yardAt` clamps its cell to the
      window, so the bucket is tested by its key, not through a read).
- [x] **16.3a3b The rasters and the Map's clamps.** **Landed 8 Dec (v334).** tracklayer.js, block comment "the
      window's rasters" (above `farU`). Five pictures hold a pixel per so-many metres of the SQUARE, and each now
      indexes by `gU` / `gV` and places a pixel at `col * step - HALF + WO.x`: the trail texture (`markTrail`,
      `routeGroom`, and the far terrain's shader, which takes a `uWO` uniform set by `rasterOrigin()`), the
      minimap's source (`buildMapBg`, the shift in `drawMap` and the dash tablet's map, the groom job's dots,
      `markMap`, the other riders' lines on `mapTrail`), the chart (`ctX` and a new `ctZ`: one function served
      both axes; `ctNode`, `ctPath`'s node places, `ctRaster`, `tabView`'s source rectangle, the melt's walk over
      the route grid's nodes), the weather radar (the field's sample places, its box, its view, and the fronts:
      a front is drawn when its line is within 1.5 half-widths of the WINDOW's middle and the line is drawn
      through its point nearest that middle) and the melt overlay (its fill and its box on the Map). The views
      of "the whole map" centre on `WO` (radar, the Map app zoomed out, the Parcels plotter), the Map's pan and
      the tapped marker clamp to the window's edges (until 16.5 gives the Map the region's extent), and the last
      hand-written edge test (`Math.abs(px) < HALF - 100`, the helper's landing run) is `inWorld`. 40 texts on
      39 lines, by a script that names each and asserts its count
      (`~/.hermes/cache/scratch/tlloop/a163a3b_refactor.py`, may be pruned). `nx = x / HALF` in `landF` was read
      and stays: it is the land function's own scale, absolute. The prop scatter is left for 16.3b as written.
      No tlx file changed.
      **None of the five is redrawn when `WO` changes**: 16.3b's move must call `rasterOrigin()` and rebuild or
      shift the rest (`buildMapBg`, `mapTrail`, `trailData`, the chart through `ctBuild`, the melt overlay). The
      block comment says so.
      Asserts (`x16_rasters.mjs`, 30 checks, 38 with `X16_BASE`; `X16_WRITE` / `X16_BASE` as in x16_origin): the
      fingerprint; against main (written in the scenario, measured on main at e6f4dc5 twice, and equal to
      main's copy run beside it): the minimap's relief rebuilt (1024 px, to the byte), the chart's paper, `ctX`;
      with the trail texture emptied and 8,000 seeded marks plus a packed line made: its bytes, `routeGroom` to
      every place and between 60 pairs, the route search's cost, parent and trail factor at all 66,049 nodes,
      `ctNode` at 3,000 points, the plotted line to every place (1,788 points); the numbers `drawMap`, the dash
      tablet's map and `markMap` hand the canvas (read by wrapping the context's methods: a pixel hash of a
      drawn minimap changes with the riders on it); the radar's field from a seeded storm, its box, its view
      and a front's line; the Map app's view box and paper rectangle at five zooms and pans, markers tapped past
      both corners; a melt at k = 0.5 through `meltStep` and its sweep: the route grid, the overlay's bytes
      (66,676 px), every place's route state, the overlay's box on the Map, then the refreeze and the
      fingerprint again; the far terrain's two programs that read the trail texture have `uWO`; with the origin
      at (2048, -2048) inside one call: `ctX` / `ctZ` (the window's middle is 350, 350), a trail mark at the
      window's middle is texel (1024, 1024), one outside lands on the edge texel, `routeGroom` reads a packed
      line where it lies, `ctNode` gives the middle and corner nodes, a view of the whole window takes the whole
      paper, the Map zoomed out is centred on the window and zoomed in stops at its edges, a marker is held at
      (6144, 2048) / (-2048, -6144), the radar samples x -1991 .. 6087 and draws the front 6.0 km from the
      window but not the one 6.0 km from the Nordkinn's middle, the uniform follows; cost, best of 7 against
      main: 150 `drawMap` 3.7-4.6 ms against 3.8, 1 M `markTrail` 10.7-12.9 against 10.1, 300 k `ctNode` 64-89
      against 82 (limit +15% + 2 ms); played: the sled ridden 61 m, the trail texture packed and the minimap's
      trail drawn under all 74 places sampled, and all 48 lines drawn on the minimap's trail meanwhile (the
      sled's, the other riders') start and end at a rider's own pixel; LAST: `genWorld()` + `buildMapBg()` from
      (2048, -2048) is the Nordkinn's relief moved 256 px (99.42% of the overlap's 589,824 px equal, the rest
      beside the lakes of 16.3a1's finding and on the window's rim; unmoved 0%), and back at (0, 0) it is the
      picture it was.
      **Not done as written**: the minimap and Map canvases are not compared pixel by pixel with main's (other
      riders, the clock and road snow painted by tlx-roads change them between two runs of main itself); the
      numbers handed to the canvas and the bytes of each source raster are compared instead. "A route from the
      depot to Dyfjord" is every place's line. The melt overlay and `ctRaster` are not rebuilt at a moved origin
      (`ctRaster`'s origin cancels by construction: it reads the window's own arrays by pixel).
      **Found, for 16.3a3c**: `api.world.map` hands tlx-roads the minimap's canvas and `M2SRC`, and it paints
      road snow there with `W.half` (tlx-roads.js 584-596): a raster in a tlx file, one of that slice's lines.
      **Found, base game** (LOOP.md backlog): a marker tapped on the Map lands short of the finger when the
      tablet is drawn scaled (0.67-0.74 at 1280 x 720): the tap's screen pixels are divided by the chart's
      unscaled width.
- [ ] (16.3a3b as first written, for reference; line numbers are v332's) The trail texture (`TR`: `trailMark` and the line at
      "tx = clamp(((x + HALF) / px)", and its shader's `(vWxz + HALF) / WORLD`, which takes a `uWO` uniform),
      the minimap source (`M2SRC`: the three translate lines, the NPC trail canvas, the groom job's dots), the
      chart and its route grid (`CT`, `ctX`, the route nodes' `i * st - HALF`, `tabTown`'s pixel loop at 7756),
      the weather radar's and the melt overlay's `w2c(-HALF, -HALF)` box and their fill loops (5315, 5002,
      4277, 4927): each takes `gU` / `gV` / `gX` / `gZ`, and 16.3b redraws them on a move. The Map app's pan
      and waypoint clamps (`-HALF .. HALF` at 8951, 9030, 9062) become `WO.x - HALF .. WO.x + HALF`: the
      window's until 16.5 gives the Map the region's extent. Also the last hand-written edges in tracklayer.js
      (`x > WO.x - HALF + 200` forms are done; `Math.abs(px) < HALF - 100` at 16854 is not) and `nx = x / HALF`
      at 245 (read it first: it may be the land function's own scale, which is absolute and stays). The prop
      scatter's `(rnd() * 2 - 1) * (HALF - n)` is left alone: 16.3b replaces it with per-chunk props.
      Asserts (`x16_rasters.mjs`): the fingerprint; with the weather pinned and the rider parked at the quay,
      the minimap canvas, the Map app's chart canvas at two zooms, the radar and the melt overlay hash to
      main's (or differ by no pixel in a `getImageData` compare run beside main's copy); the trail texture's
      bytes after a 60 m ride puppet are main's; a route from the depot to Dyfjord has main's nodes; with the
      origin moved inside one call `ctX`, the trail mark and the Map's clamps move with it; cost of `drawMap`
      within 10% of main's.
- [x] **16.3a3c The tlx files.** **Landed 8 Dec (v335).** Read line by line, the 38 lines sort into four kinds.
      (1) EDGE TESTS, through `api.world.outWorld`: where an armed post may stand (tlx-armed), a raid site
      (tlx-raids, 320 m rim), a small light (tlx-lights), a semitrailer's saved spot (tlx-rig), a truck's saved
      place (tlx-vehicles `soundRecords`, about `world.origin()`); the truck's and the boat's hold at the edge are
      `api.world.clampX / clampZ(v, margin)` (new; no object made per frame). (2) GRIDS LAID OVER THE SQUARE, each
      keeping the origin it was laid at: the roads' route search (`G.ox / G.oz`, `cx / cz / wx / wz`), the roads'
      bed in the 4 m ground (`Hx / Hz`), the ski trails' search (`OX / OZ`, `ci / cj / cx / cz`), the oil run's
      search (per call), the sea's flood fill (`O`). One function served both axes in four of them: each has a
      z twin now. (3) PAINTERS of the minimap's chart: `api.world.map` gains `u(x)` / `v(z)` (a place's pixel),
      tlx-roads' `line`, the convoy's booms and the ski trails use them; `TLXR.paintX` functions are handed the
      map as a fourth argument. (4) LEFT ALONE, read and absolute: every `(x + half) / cell` fine-cell index in
      tlx-plow (4), tlx-rig (1) and tlx-vehicles (8) (fine cells keep absolute indices, 16.3a2), and the many
      `ROADS.half` (the road's half-width). `api.world` also gains `gU` / `gV`. 57 texts in 10 files, by a
      script that names each and asserts its count (`~/.hermes/cache/scratch/tlloop/a163a3c_refactor.py`, may
      be pruned). tlx versions: vehicles 51, boats 14, roads 18, rig 6, convoy 5, lights 9, armed 3, raids 2,
      trails 8 (other lanes' files, touched for these lines only).
      Asserts (`x16_tlxedge.mjs`, 20 checks, 29 with `X16_BASE`): the fingerprint (the ground's hash is taken
      after the roads cut their bed); against main (written in the scenario, measured on main at 8cfa628 twice,
      and equal to main's copy run beside it): every road's line (6 routes, 25 legs, 4,300 points), the 51
      stretches with their runs, the nearest road at 3,000 points, the 7 ski trails (1,007 points), the oil run
      to each of the three lights, the sea's fill (42,019 cells, its bytes, `seaLinked` at 4,000 points, the
      cell of 7 places, 4 jetties), the 8 armed posts' spots, `spotOk` at 4,000 points (800 by the edge) and the
      week's raid sites, the semitrailers' 3 spots, and every number the three painters hand the chart's canvas
      (85 moveTo, 6,275 lineTo, 4 arcs with a convoy road shut); the new helpers are the old sums to the bit at
      5,000 points; with the origin at (2048, -2048) inside one call: the helpers move, the painters' numbers
      move by exactly 256 px each way (radii unchanged), a raid site is refused by the moved edge, the sea's
      fill keeps the origin it was made at, and back at (0, 0) the chart is painted number for number as it
      was; played: a pickup set down past the east edge is held at x 4072.
      **Not asserted**: the four grids and `soundRecords` at a moved origin (they are built once at boot from
      the world as generated; a moved origin with the Nordkinn's arrays is not a world). They are right by
      construction and by the Nordkinn reading as main.
      **For 16.3b** (a move must redo these; none is redone when `WO` changes): the sea's fill (`SEA`), the
      roads' grid `G` and the chart's road paint (`R.mapBase` is a copy of the chart at the old origin), the
      ski trails' `CC` / `HH`, the oil runs' cached `routes`. And `soundRecords` reads "off the land" as "off
      the loaded square": in a streamed land a truck parked outside the window is NOT off the land, so 16.3b
      must give it the region's extent before it runs there.
- [ ] (16.3a3c as first written, for reference) The 38 lines in 11 tlx files that read `half` / `HALF` take
      `api.world.inWorld` / `outWorld` / `origin()`; each lane's file is touched by lane A here only for these
      lines. Read each line first: an edge test goes through the helpers, a bucket or a cell index stays
      absolute (as in tracklayer.js), a raster follows 16.3a3b. One raster is known: tlx-roads paints road snow
      into the minimap's canvas through `api.world.map` (`canvas`, `scale`) with `W.half` (lines 584-596 at
      v334): give `api.world.map` the two functions a painter needs (`u(x)`, `v(z)` = `gU` / `gV` times the
      scale) rather than have a tlx file do the sum.
      Asserts (`x16_tlxedge.mjs`): the fingerprint; `TLXR.routes` (count, length and a hash of the points) and
      the road snow table are main's; the whole x2 / x3 / x4 / x5 gate that reads those files.
- [ ] (16.3a3 as first written, for reference; split above) (a) The hash buckets keyed on `floor((x + HALF) /
      size)` with `j * W + i` (`obGrid` / `OBC` / `OBW` at about 25 call sites, `YBK`, the pine cells): absolute
      and collision-free for negative and large indices (one key function each: `obKey(x, z)`), no origin. (b)
      The window's rasters: the trail texture (`TR`, and its shader's `(vWxz + HALF) / WORLD`), the minimap
      source (`M2SRC`), the chart and route grids (`CT`, `ctX`), the weather radar and the melt overlay: each
      takes `gU` / `gV` (a uniform for the shader), and 16.3b redraws them on a move. (c) The Map app's pan and
      waypoint clamps (`-HALF .. HALF`): the window's until 16.5 gives the Map the region's extent. (d) The prop
      scatter's `(rnd() * 2 - 1) * (HALF - n)` (pines, birches, rocks, boulders): left alone, 16.3b replaces it
      with per-chunk props. (e) The tlx files: the 23 files that read `half` / `HALF` (plow 23 uses, roads 18,
      vehicles 17, roadkit 11, trails 10, ...) take `api.world.inWorld` / `outWorld` / `origin()`; each lane's
      file is touched by lane A here only for these lines.
      Asserts (`x16_buckets.mjs`): the fingerprint and the nine hashes; `obNear`, `obstaclesNear`, `yardAt` at
      20,000 points equal main's; an obstacle added at (-9000, 12000) is found there and nowhere else; the
      minimap and the Map draw the same pixels as main's at the quay (a hash of the two canvases, weather
      pinned); the whole x2 / x3 / x4 gate.
- [ ] (16.3a as first written, for reference; split into 16.3a1-3 above) **16.3a The grid learns an origin** (a pure refactor again). `WO`, and three helpers that replace the roughly
      280 hand-written index and edge expressions: `gI(x)` / `gJ(z)` (node index), `fI(x)` / `fJ(z)` (fine cell), and
      `inWorld(x, z, margin)` for every `Math.abs(x) > HALF - n`. The fine chunk table becomes a `Map` keyed by
      absolute chunk coordinates (it is a 1024 x 1024 sparse array today). `api.world` gains `origin()`, `inWorld`
      and `half` stays the window's. tlx files take the same helpers through the api (53 uses).
      Asserts: the fingerprint; `groundAt`, `surf`, `depthAt`, `bioAt`, `farMeshY`, `yardAt` at 20,000 seeded points
      equal main's to the bit (dumped from a `git archive` of main in the same run); frame time p10 on the quay
      ride within 0.2 ms of main; the whole gate list of milestone 2-4 (`x2_*`, `x3_roadbed`, `x4_bladeroad`,
      `g3_trackprint`, `g3_mudprint`, `rd1_roads`) still green, since they read the grid hardest.
- [x] **16.3b1 The move itself** (the first part of 16.3b, split 8 Dec: the arrays and the pictures of the square
      first, by hand; then what calls it and how it is spread over frames; then the props).
      **Landed 8 Dec (v336).** As built: block comment "the window moves" above `windowMove` in tracklayer.js.
      `WIN = { step: 2048, n, ms, edits }`. `genWorld` is three passes over a rectangle of nodes (`genLand` the
      16 m coast grid, `genGround` height / sea / lake ice, `genSnow` the snowpack and the birch wood) and runs
      each over the whole square as before (the Nordkinn's fingerprint holds). `windowMove(dcx, dcz)` (false
      unless `RG.stream`; the proving ground's row says true now, the Nordkinn's false for good): `gridShift`
      moves the kept part of `ground`, `freshG`, `bio`, `lakeId`, `lakeT`, `landG` (row-wise `copyWithin`), the
      strip is generated, then **the result is made independent of the way the window came**: a node on the east
      or south edge has its own height (`landAt` clamps at `LGN - 1.001` there), so the old and the new edge
      line are generated again; `genSnow` reads the slope to a node's neighbours, one-sided on an edge, so it
      runs one node round everything regenerated and along all old and new edge lines (it resets a wood node
      before deciding, so a second run is the first's result); a ground edit (`benchGround` records each in
      `WIN.edits`; `benchApply` lays one) whose rectangle touches any of that is taken back to raw ground whole
      and laid again. The canonical world at an origin is therefore `genWorld()` + every edit, which is what
      `boot()` gives. Then: the melt's thresholds rebuilt if they had been built, `farFill` (buildFar's loop,
      now a function) refills the far mesh's four attributes in place + normals + bounding sphere, the sea's
      plane is centred on `WO`, `rasterOrigin()`, the trail texture and `mapTrail` shifted (the dropped part
      cleared), `buildMapBg()`, `ctBuild()`, the chart's paper / routes / melt copy dropped, a melt under way
      swept again. Fine chunks, the track print, the buckets and every saved place are absolute and untouched.
      **Decided**: the order pass 1, pass 2, edits is the canon (as boot has it), so the snow on a bench is the
      raw shore's (no change at the landing). **Cost**: one chunk 475-1,120 ms headless with ten other Chromes
      running (1.05 M nodes; two chunks or a diagonal 2.1 M), in one call: far too long for a frame, which is
      16.3b2's staged strip.
      Asserts (`x16_window.mjs`, 52 checks): at home the fingerprint, three refusals, `WO` (0, 0), no edit on
      record; the proving ground boots streamed and canonical (0 of 4.2 M x 5 + 0.5 M values differ from
      `genWorld` + edits; the compare finds one height and one biome byte changed by hand); a tour of eight
      moves (east with the landing leaving the window, south, west, a diagonal out and back, north, west of
      home, home) and nine more with two test edits (one across x = 2048, one on the east edge line: straddled,
      cut off, old edge line under it, two chunks at once, a jump further than the square): after each the
      arrays are the canonical world's value for value, 300 points of the shared part read the same ground,
      biome, snow, coast and far height (worst 0), 1,500 strip nodes are `RG.base` to the bit, the far mesh's
      sampled vertices are the arrays', its normals finite, its sphere on the window, the sea and `uWO` on
      `WO`; back at (0, 0) the hashes are the booted ones and the bench is level at 2.30 m; a trail mark in the
      kept part moves with the land and one in the dropped part is gone (texture and minimap trail), the relief
      is the old one 256 px west (over 99.5%) and byte for byte after out and back, the route grid 64 nodes
      west, the route search runs, the chart's paper is dropped; played: the sled ridden 45 m at the landing,
      the window moved west under it: on the snow in every read, the trench's 169 cells unchanged across the
      move, the game runs on with no page error; the melt's thresholds rebuilt and byte for byte after out and
      back. Stills (`tlloop/a163b1/s1/`): the same fell with the window at home and a chunk east (more land
      ahead, no hole or seam), the ride before and after the move.
      **Not done here, for 16.3b2**: nothing in play calls it; the boot origin (the landing at x -2707 is 2.7 km
      from the window's middle: a streamed land must boot with `WO` on the chunk nearest its landing, which
      moves the proving ground's boot window to (-2048, 0) and with it the x16 tests' edge samples); the tlx
      files' own grids are not told (the boat kind's sea fill `SEA`; roads, trails and lights are the
      Nordkinn's): `api.world.onWindow(fn)`; `soundRecords`' "off the land"; the extent (`RG.extent` is still
      the square: the window must stop at the land's edge); beyond the window's edge the sea's plane shows
      where land should (a coarse skirt, or fog to the far line); a rider outside the new window is pulled in
      by the edge clamp (the trigger never lets that happen). **For a land with lakes** (none streamed yet): a
      lake's level and `LKS` cells are the window's at boot (16.3a1's finding stands); `genGround` reads
      `L.lv` as `genWorld` last set it.
- [x] **16.3b2a Where the window boots and where it may go** (the first part of 16.3b2, split 8 Dec: the boot
      origin moves every proving-ground test's window, so it lands alone; the trigger without the staged strip
      would be a half-second freeze in play, so those two land together as 16.3b2b).
      **Landed 8 Dec (v337, tlx-boats v15).** As built: block comment "where the window boots and where it may
      go" above `windowMove`. `RG.extent` is half the land's side round (0, 0): the Nordkinn's `HALF`, the
      proving ground's 8192. `windowLim()` = how far `WO` may sit from the middle on an axis, in whole chunks
      (0 at home, 4096 there). `windowHome()` at the top of `boot()`, before `genWorld`: `WO` = the chunk
      nearest `RG.landing`, clamped (the proving ground: (-2048, 0); the landing found by `landingSpot` is at
      (-2870, -8), 84 m from the tideline as before); after `buildFar` the shader's origin and the sea's plane
      are set. `windowMove(dcx, dcz, any)` refuses a move past the limit unless `any` (the tests' own: the land
      function has no edge, and x16_window's far jumps try the mover's arithmetic out there). `windowWant(x, z)`
      -> `[dcx, dcz]` or null: more than `WIN.edge` (1536 m) from the middle on an axis asks one chunk that way,
      0 on an axis the extent forbids, null while `WIN.hold` (a test's switch) or in a land not streamed; after
      the move the asker is 511 m the other side, so it does not ask back. `api.world.extent`, `.stream`,
      `.onWindow(fn)`: `fn({ x, z }, dcx, dcz)` after every move; tlx-boats fills `SEA` again from the first
      jetty's end and drops each jetty's distance field. The four scatters of `buildProps` / `buildRockField`
      that sampled `(rnd() * 2 - 1) * (HALF - n)` add `WO` (+ 0 at home: the trees' and rocks' fingerprints
      hold), so the proving ground's 6,500 rocks stand in the booted window, not 2 km east of it.
      Asserts (`x16_home.mjs`, 32 checks): at home the fingerprint, limit 0, nothing wanted at any edge, three
      refusals, no listener called; the proving ground boots at (-2048, 0) canonical (0 values differ from
      `genWorld` + the bench at that origin), far mesh, sea and `uWO` on it, 0 of 6,513 obstacles outside; the
      window goes to the land's west and south limits and is refused past them five ways, canonical in the
      corner; `windowWant` on each axis, both, at the extent, held, not asking back; a point walked 7.5 km east
      and back with the window following: 3 moves each way (374-616 ms each), the ground under it the same
      across every move and at 151 places on the way back, never over 1,532 m from the middle; a listener hears
      each move; the sea fill 100,941 -> 166,477 -> 100,941 cells, the jetty's end on it throughout; the sled
      ridden 62 m from the landing. `x16_window.mjs` asserts the new boot origin, then takes the window to
      (0, 0) by hand and holds it for its tours. Stills (`tlloop/a163b2a/s1/`): the landing, and the fell 700 m
      from the east edge (no hole, seam or sea showing).
      **Cost to a player, until 16.3b2b**: in the proving ground (mod menu > Travel) the loaded fell ends at
      x 2048, 4.9 km east of the landing, where it ended at 4096; the edge clamp holds the rider there.
      **Found**: with the land 16 km a side and the boot window at -2048 there are three chunk moves east, not
      four (16.3b2b's "9 km, four moves" is rewritten below). A toast in the proving ground still says "The
      garage sells warmer kit" (no garage there: a words finding for 16.5's regression, not this slice).
      `soundRecords`' "off the land" still means the loaded square: left for 16.3b3 with the parked records.
- [x] **16.3b2b1 The trigger in play and the staged move** (the first part of 16.3b2b, split 11 Dec: the far line,
      (e), is a picture question of its own and lands as 16.3b2b2).
      **Landed 11 Dec (v338).** As built: block comment "the trigger in play and the staged move" above `stageView`
      in tracklayer.js. `windowTick()` runs once a frame in a streamed land (`frame()`, before the input): with no
      move under way it asks `windowWant` for the rider's place (`P` on the sled, in a cab or a boat; `FOOT` on
      foot) and an answer starts a move. **The move is `windowMove`'s move, to the bit, over many frames**: one
      plan (`windowPlan(di, dj)`, lifted out of `windowMove`, which now calls it too) and four phases.
      "copy": the six arrays into a spare set (`WIN.sp.w`, 46 MB, made on the land's first move), shifted there, an
      array a frame. "stage": inside each slice `stageView` points `GEN` (what `genLand` / `genGround` /
      `genSnow` / `benchApply` / `landAt` / `farFill` / `mapBgRows` / `ctMake` write and read: `LIVE` otherwise)
      at the spares and `WO` at the new origin, and takes both back before the slice returns, so nothing else in
      the frame sees them; the plan's rectangles are generated a few rows at a time until the frame's `WIN.budget`
      (4 ms) is spent; then the far terrain's five attributes into spare attribute arrays (`WIN.sp.f`, 55 MB), the
      normals and bounding sphere by three's own arithmetic; then the minimap's relief into a spare ImageData and
      the chart's contours and route grid (`ctMake`, a generator `ctBuild` now runs through). "commit", one frame:
      the spares copied over the live arrays, `WO` moved, the far mesh's attribute arrays swapped for the staged
      ones (the old ones are the next move's spares), sea, shader origin, trail texture, minimap trail, relief and
      chart put in. "after": `windowTell`. A hand `windowMove` drops a staged move. `WIN.auto = false` is a test's
      switch (x16_window and x16_home set it: they park the rider and move the window by hand); `WIN.hold` still
      silences the question. `WIN.last` = the last staged move's cost (frames, slices, per step, the commit).
      **Decided**: (1) the spare set is a whole copy, not the strip alone: the commit is then six `set` calls and a
      pointer swap (3-6 ms measured), and the staged result is canonical by the same compare as the one-call
      mover's; the price is 101 MB held in a streamed land after its first move (nothing at home). (2) By the
      canon the world at an origin is `genWorld()` + the land's edits, so the copy taken up to ten seconds before
      the commit is the window whatever the frames between did; a land whose ground can change in play (lake
      holes in a thaw, a road bed) must record those as edits before it is streamed. (3) In a thaw (`MELT.grid`)
      the far terrain is not staged: the commit rebuilds the thresholds and refills in one go (a long frame, once;
      no streamed land has a summer yet). (4) `genSnow` of the strip is staged with the rest (the design's "if
      the commit is over 30 ms" is moot: nothing but copies is left in the commit).
      **Measured** (headless, 10-18 other Chromes running, so the frames before a move are themselves 20-75 ms
      median and up to 280): a chunk is 85-170 frames, 3.3-10 s from the trigger to the last frame; slices median
      4.1 ms, nine in ten under 4.3-8.6; steps on a quiet stretch (frames / ms): copy 13/7, ground 28/113, snow
      8/32, far 3/9, normals 10/40, minimap 34/140, chart 7/28, commit 1/3, told 1/0.2; in `renderer.render` the
      commit's frame and the next cost 8-9 ms against 2.8 median (the 55 MB upload), 84 once under a load burst.
      The same move in one call was 475-1,120 ms. The trigger leaves 2.5 km to the window's edge: 45 s at 200 km/h.
      Asserts (`x16_stream.mjs`, 34 checks, 38 when the frame times can be judged): at home the fingerprint, the rider a second at each edge of the
      Nordkinn: no move, no spare array, `WO` (0, 0); the proving ground: `WIN.hold` and `WIN.auto = false` each
      keep the window still with the rider past the line; on foot past the line (the sled left at the landing) a
      move starts and finishes, and the window follows the walker home (hash as booted); the sled ridden under
      its own power over the line: on the ground in every frame through stage and commit, never over 0.1 m off
      the snow's top, the ground under the last frame's place read again each frame steps 0 m; a puppet at 200
      km/h east to 7.5 km from the landing (the land's limit, nothing more asked) and back, six moves in all with
      the ridden one: across each, 200 points both windows hold read the same ground, snow and biome, the arrays
      are canonical (`__canon`: 0 of 21.5 M values), the far terrain is the arrays' and the staged attributes,
      normals and sphere are what `farFill` + three's `computeVertexNormals` / `computeBoundingSphere` give (0
      values differ), the staged relief and chart are `buildMapBg` / `ctBuild`'s (0 pixel bytes, 0 of six
      tables), the window never leaves the extent, nothing is asked after; home again the hash is the booted one
      and 200 points read as at boot, and again on a second boot; a listener hears a staged move once, the boat
      kind's sea is filled again with the jetty's end on it; a hand `windowMove` mid-stage finds the live window
      untouched, drops the staged move and is canonical. Timing: the slices' median within 2 ms of the budget
      and the commit's own work under 40 ms are asserted always; "no frame over 120 ms" and "median frame within
      a 16.7 ms step of the ride before" only for a move whose ride just before had no frame over 120 ms itself
      (else printed, "NOT JUDGED": on this shared machine that is most runs). `x16_rasters`' radar line fails on
      main itself since 8 Dec (the same two hashes on an archive of origin/main): not this slice's, to be found. Stills (`tlloop/a163b2b1/s3/`):
      the fell from the saddle before and after a move, and 7 km out: no hole, seam or sea showing.
      **Not asserted as designed**: "p10 frame time within 0.3 ms" (a headless frame comes in 16.7 ms steps and
      the machine is shared: replaced by the slice budget, measured in the page); "a skiff afloat still finds the
      sea" is the sea fill and the jetty's end, as in 16.3b2a, not a boat sailed.
      **Found, for later slices**: east of the booted window (x > 2048) the fell has no rocks, logs or boulders
      (the scatter is the boot window's: 16.3b3's props by chunk); a trench, a parked truck or the sled left
      behind when the walker's window moves on is outside the window (16.3b3); at the commit the far terrain
      grows 2 km at the leading edge and loses 2 km behind in one frame, with nothing drawn beyond the window's
      edge: 2.5-4.6 km off, in haze in the stills, but it is the pop 16.3b2b2 is for.
- [x] **16.3b2b2 The far line** (streamed lands; was 16.3b2b (e); split again 11 Dec: the jump of more than a
      chunk is 16.3b2b3 below).
      **Landed 11 Dec (v340).** As built: block comment "the far line" above `SKIRT` in tracklayer.js.
      **Measured first** (the same view drawn before and after a move in one task, nothing else changed, 240 views
      from the hilltops and hollows of all four trigger lines of two windows): the fog alone does not do it. A
      point at the window's edge is never nearer than 2560 m and keeps 0.9% of its own colour at the clearest noon,
      so the GROUND out there is hidden; but the sky above the horizon is not the fog's colour, so land standing
      over the skyline is a haze-coloured shape against it at any distance, and that shape stopped at the square.
      Looking up the fell from low ground a band of skyline 3 to 7 px deep (of 720) and up to 600 px wide came in
      at a commit, 82 of 255 where the low sun stood behind it; east and west over the flat plateau nothing.
      **Built**: a sheet of the land past the window, 257 x 257 nodes 64 m apart, centred on the RIDER (the sled,
      a cab, a boat or the walker), not on the window. Heights from the row's own `beyond(x, z)` (the proving
      ground's: `provingH` with the coast field itself instead of `landAt`'s grid, which the window owns), so a
      node never depends on where the window or the rider has been. `skirtTick()` (from `windowTick`): when the
      rider's 64 m cell changes the heights are shifted and the uncovered rows and columns read (a few hundred
      reads, 0.9-3.9 ms a step measured; the whole sheet 8-14 ms at boot and after a jump of more than its
      width). One draw call, 131,072 triangles, a shader of its own: the fragments inside the window's square
      are thrown away (`uWO`, the far terrain's own uniform, set in the commit's frame: the far terrain and the
      sheet change hands in one frame, with a 16 m lap), and what is left is written in the sky dome's own fog
      colour the way the dome writes it (display values, alpha 0 into the post chain's target).
      **Decided**: (1) the skirt, not "the fog drawn in": the measurement above. (2) Centred on the rider, not
      a ring round the window: a ring's own outer rim would step 2 km at a commit and be the next pop; the
      rider's sheet slides 64 m at a time. (3) The fog's colour, not fogged snow: first built as a snow-coloured
      material with the scene's fog, and through the post chain it showed as a bright line on the horizon (the
      chain lays fog on from the depth buffer, takes anything past 10 km of view depth for sky, and at a pixel an
      outline only partly covers the depth sample may be the sky's, so the sheet's own colour came through). Out
      there the air leaves nothing else of the ground anyway. (4) The sea's plane rides with the rider too, by
      whole quads of its own mesh (136.5 m; a chunk is fifteen of them, so every vertex stands where one stood and
      the swell is unchanged): it was the window's, and its far rim, a thin dark line in the haze, stepped 2 km
      at a commit. `x16_window`, `x16_home` and `x16_stream` asked for the plane on the window: they now ask for
      it under the rider. (5) The Nordkinn has no sheet and its sea plane is where it was: nothing here runs
      where `RG.stream` is false.
      Asserts (`x16_farline.mjs`, 30 checks, 31 when the GPU timer is steady): at home the fingerprint, no sheet
      built, nothing of its name in the scene; the proving ground boots with it, centred on the rider's cell,
      every one of 66,049 nodes the function's value, and at 278 land points along the window's four edges it
      stands where the far terrain stands (median 0.07 m, worst 0.60); 14 views across a move (noon and dusk,
      three of the four ways, eye at 2.2 and 7 m), each drawn before, after and stepped back: drawn straight to
      the canvas no column changes over more than 2 px with the sheet (worst pixel 42 of 255, 748 px over 6 of
      255 in all) against up to 6 px (82; 6,894 px) with it hidden; through the post chain 3 px (82; about
      1,400 px) against 7 px (about 6,400); stepped back every view is the frame it was; the sheet's uniforms are
      the dome's, and what it adds to ten still views is the fog's colour to within 10 of 255 at 88% of the
      pixels (the rest its edge); the sea's plane shows nowhere up the fell (seven views, 0 px with it hidden);
      in play, a puppet at 200 km/h over a staged move: the sheet's middle within a cell of the rider in every
      frame, the shader's window the window in every frame (the commit's too), the sea's plane under the rider on
      whole quads in every frame, 34 steps and no whole fill, every node still the function's; it follows the
      walker; a jump of more than its width fills it whole; one draw call.
      **Not asserted as designed**: "the skyline's row moves by no more than 2 px in any column" holds drawn
      straight to the canvas (the low preset's way) and is 3 px through the post chain in 2 of the 14 views. What
      is left there is not the outline: the chain's fog misses the pixels a far outline only partly covers, so
      the far terrain's own skyline carries a rim one pixel deep of unfogged snow or shade that the sheet has not,
      and the rim comes and goes along the stretch that changes hands (the same rim is on every far ridge of the
      Nordkinn today). Curing it is a change to `tlx-post.js`'s composite (fog an edge pixel by its neighbours'
      depth), which is the picture's own file (G8) and changes every skyline in the game: not done from here,
      listed in PROGRESS for whoever has that file next. "The skirt's draw cost under 0.3 ms p10": measured by
      `rd1_perf`'s timer, shown against hidden three times each, the best p10s 0.2 ms and under apart, but the
      same picture scatters 1.6-4 ms between runs on this shared machine: printed NOT JUDGED, asserted only when
      the scatter is under 0.3 ms.
      **Found, for later slices**: a short thin dark line in the haze out to sea (the sea plane's far rim,
      6.5 km off, the same edge-pixel miss) is there with or without the sheet, and on main before this; at the
      land's own edge (16.4) a rider who reaches the window's edge sees the sheet close to, a flat haze-coloured
      ground, and the sheet shows fell past the extent (the land function has no edge).
- [x] **16.3b2b3 The jump** (streamed lands; was the second half of 16.3b2b2). **Landed 11 Dec (v342).** A rider put down outside the
      window (a blackout's return to the landing from 7 km east, the N reset, the mod menu's depot row) is brought
      in by a chain of staged moves today, three or four of them, ten to thirty seconds standing on ground read
      clamped at the window's edge. Build: in `windowTick`, a rider more than a chunk past the trigger line
      (within 512 m of the window's edge, or outside it), where the window may still go, is one `windowMove` of
      as many chunks as it takes, in that frame, behind the fade the callers already show where they have one;
      then the rider is set on the real ground (`P.y` / `FOOT.y` from `surf`, speeds zero, `recenter`). By riding
      that line cannot be reached (the trigger leaves 28 s at 200 km/h and a staged move is 3-10 s).
      Asserts (`x16_jump.mjs`): from the landing to 7 km east in one step: one move, no staged job, the arrays
      canonical, the sled on the snow within 0.3 m in the next frame and still there a second later; back by
      `SPAWN` the same; on foot the same; a rider one chunk past the line by riding still gets the staged move;
      at the land's extent no move is asked for again and again (`WIN.n` still after a second at the edge); the
      Nordkinn never moves.
      **Built** (`windowJump()`, block comment "the jump", called from `windowTick` before the staged trigger;
      `WIN.jumps` counts): the line is `WIN.edge` + a chunk from the window's middle on an axis (3584 m: 512 m
      inside the edge). On an axis past it the window goes to the chunk nearest the rider that the extent allows;
      an axis NOT past it is left alone, so the staged trigger brings it afterwards (decided: otherwise a ride
      along the land's own edge, which is past the line for good, would turn every staged move on the other axis
      into a one-call move). One `windowMove`, which drops a staged move under way and tells the tlx files; then
      the sled is set on `rideSurf` + 0.3 with its speeds and tilt zero (when it is inside the new window and not
      on the sea), the walker on `surf`, the snow patch recentred, the camera started again. `WIN.hold` and
      `WIN.auto = false` stop it as they stop the staged trigger.
      Asserts (`x16_jump.mjs`, 43 checks): at home the fingerprint and no move at the edges; the sled put 7 km
      east: one move of three chunks in the next frame, no staged job in any frame, canonical, far terrain /
      shader origin / far line / sea plane / minimap / chart the window's, the tlx files told once, the ground
      under it the land's own (471.0 m; it read 467.1 there before, the window's edge), on the snow in that frame
      (0.25 m over it) and a second later (0.00); back by `resetSled()`: one move, the arrays hash as booted; the
      walker the same both ways; 100 m short of the line the staged move, not a jump; put down far mid-stage: the
      staged move is dropped, one move, canonical, and a staged move works after; at the east edge and 300 m
      past it nothing is asked again; hold and auto off; both axes at once; one axis past the line and the other
      past the staged trigger only: the jump moves the one, the staged move the other.
      **What it costs**: the frame of a jump is long. Headless on this shared machine 2.1-5.1 s for three
      chunks, where ONE chunk in one call cost 1.0-2.2 s in the same minute (the minimap, the chart and the far
      terrain are rebuilt whole whatever the distance), so about a boot's worth of ground; not measured on a
      quiet machine. Behind the blackout's card it is not seen. The reset (N) and the mod menu's rows have no
      fade: there it is a pause. Against it: ten to thirty seconds on ground that is not the land's.
      **Found, for 16.3b3** ("what is let go"): a sled left OUTSIDE the window while the rider walks is dragged
      to the window's edge by the ride's own bounds (`collide`'s clamp to the window less 24 m): the walker put
      7 km east left the sled at the landing and it was at x 24 after, 2.9 km from where it was parked. Plain
      walking 4 km from the sled presumably does the same (not tried). A machine left behind needs to keep its place (a parked
      record, as the trucks have) rather than be clamped in. Also for whoever wants it: a one-frame veil before a
      jump from the reset or the mod menu, so the pause reads as a cut.
- [ ] (16.3b2b as first written, for reference; split into 16.3b2b1 and 16.3b2b2 above) **16.3b2b The trigger in play and the staged strip** (streamed lands). (b) The trigger of decision 3: each
      frame the rider's place (sled, foot, cab, boat) goes to `windowWant`; an answer starts a move unless one
      is under way. (c) The staged strip: the strip's `genLand` / `genGround` rows go into
      spare buffers at no more than 4 ms a frame (about 250 frames for a chunk at today's cost: the trigger
      fires with 2.5 km in hand, 45 s at 200 km/h), then one commit frame: the shifts, the spare rows copied
      in, the edge lines and `genSnow` (count them: if the commit is over 30 ms, `genSnow` of the strip is
      staged too, against the spare ground), `farFill` in slices behind an `updateRange` per frame with the
      old mesh shown until the last, the rasters in later frames (`buildMapBg` in bands, `ctBuild`, the melt),
      `WIN.fns` last. (e) The far line: what is drawn past the window's edge. Tests that park the rider far
      from the middle of a hand-moved window set `WIN.hold`.
      Asserts (`x16_stream.mjs`): a puppet ride 7.5 km east from the landing crosses three window moves (the
      land's limit); no step over 0.3 m under the sled between frames, `P.gnd` never false for more than 3
      frames; `groundAt` at 200 fixed absolute points the same before a move, after it and after riding back,
      and on a second boot; no frame over 120 ms during a move and p10 frame time within 0.3 ms of the ride
      before it; the arrays canonical after every move (`__canon` of x16_window); the window never leaves the
      extent; a skiff afloat at the landing still finds the sea after a move; the Nordkinn never moves (`WO`
      (0, 0) after a ride to each edge, the fingerprint). Stills: the horizon before and after a move from the
      saddle.
- [ ] (16.3b2 as first written, for reference; split above) **16.3b2 The trigger and the staged strip** (streamed lands). (a) Boot: `WO` = the chunk nearest the
      landing, clamped to the extent; the proving ground's `extent` becomes 8192 (16 km a side, as decision 7
      says) and the x16 proving tests' edge lines are re-read. (b) The trigger of decision 3: the rider (sled,
      foot, cab, boat) more than 1536 m from the window's middle on an axis asks for a move of one chunk that
      way, unless the extent forbids it. (c) The staged strip: the strip's `genLand` / `genGround` rows go into
      spare buffers at no more than 4 ms a frame (about 250 frames for a chunk at today's cost: the trigger
      fires with 2.5 km in hand, 45 s at 200 km/h), then one commit frame: the shifts, the spare rows copied
      in, the edge lines and `genSnow` (count them: if the commit is over 30 ms, `genSnow` of the strip is
      staged too, against the spare ground), `farFill` in slices behind an `updateRange` per frame with the
      old mesh shown until the last, the rasters in later frames (`buildMapBg` in bands, `ctBuild`, the melt).
      (d) `api.world.onWindow(fn)`; the boat kind's sea fill rebuilt on it; `soundRecords` reads the extent.
      (e) The far line: what is drawn past the window's edge.
      Asserts (`x16_stream.mjs`): a puppet ride 9 km east from the landing crosses at least four window moves;
      no step over 0.3 m under the sled between frames, `P.gnd` never false for more than 3 frames; `groundAt`
      at 200 fixed absolute points the same before a move, after it and after riding back, and on a second
      boot; no frame over 120 ms during a move and p10 frame time within 0.3 ms of the ride before it; the
      arrays canonical after every move (`__canon` of x16_window); the window never leaves the extent; a skiff
      afloat at the landing still finds the sea after a move; the Nordkinn never moves (`WO` (0, 0) after a
      ride to each edge, the fingerprint). Stills: the horizon before and after a move from the saddle.
- 16.3b3 is split in three (11 Dec; the first-written text is kept below for reference):
- [x] **16.3b3a Rocks by chunk** (landed 11 Dec, v343) (streamed lands; the Nordkinn's scatters are untouched, to the bit). Design:
      the booted-window rock scatter of `buildProps` is not laid in a streamed land. Instead `PROPS` holds one
      record per 2048 m chunk the window covers (4 x 4; a chunk's column is `floor(x / 2048)`, absolute, and the
      window's edges always lie on chunk lines). A chunk's rocks come from `mulberry32(propSeed(cx, cz))` (the
      land's seed in it): 5000 tries, every try draws all its numbers whether or not it is kept (so a try does not
      depend on the ones before it), at most 1100 kept, by the old rule (22% over 160 m, 45% on the tideline, 3%
      between, no sea, no lake ice, 24 m clear of a site): the density the booted window had round the landing.
      Tries stay 16 m inside the chunk's edges: a node on the window's edge line has its own height and the node
      beside it its own snow (16.3b1), so a rock nearer than that would stand at a height that depended on where
      the window was when its chunk came in. One `InstancedMesh` per chunk with its own copy of the 60-vertex
      geometry (shared attributes cannot be disposed one chunk at a time in r128: the other chunks' vertex array
      objects keep the deleted buffer) and its own culling sphere; each rock an `addOb({ rock: true })`.
      Boot builds the 16 at once. After a move (`windowTell`) `propsSync()` drops the chunks the window left
      (obstacles out of `obGrid`, emptied buckets deleted, mesh off the scene and disposed) and queues the new
      ones nearest the rider first; `propsTick()` (from `windowTick`, never inside the staged view) builds one a
      frame. `api.world.onChunk(enter, leave)`: `enter({ cx, cz, x, z, size })` for every chunk the window holds
      (those already there when the listener registers too), `leave` before one is dropped.
      Not in this slice: birches, pines and logs by chunk (no streamed land has woods yet: with 16.4 / 17, when
      one does; `buildProps` still lays them round the booted window).
      Asserts (`x16_props.mjs`): at home no chunk record and the rock obstacles are main's (count and hash); in
      the proving ground 16 chunks, the window's, every rock inside its chunk less the margin, none outside the
      window, mesh instances = obstacles; a second boot gives the same rocks (hash per chunk, heights included);
      a move east by hand: four dropped, four built, the twelve kept are the same objects, listeners told, rocks
      now stand east of the booted window's edge (16.3b2a's finding), no obstacle outside the window; the move
      back: the boot's hashes, the same obstacle count, the renderer's geometry count the same; a chunk reads the
      same from three different windows; 7 km out by the jump and back by the reset: the window's 16 within the
      frames it takes, counts back; the longest build frame printed.
- [x] **16.3b3b The machine left behind keeps its place** (landed 11 Dec, v345). The sled (and a truck or boat that is `P`'s other
      record) left outside the window while the rider goes on by foot is not clamped to the window's edge by
      `collide`'s bounds (16.3b2b3's finding: 2.9 km dragged): it is a parked record at its own place, not drawn,
      not stepped, and is the machine again when the window covers it; the compass still points to it. Parked
      trucks and boats (`tlx-vehicles`) outside the window: records, not meshes.
      As built: `LEFT` / `leftTick()` in tracklayer.js (block comment "the machine left behind"), asked first in
      `physStep`. Left = a streamed land, on foot (not mid-swing), `P` outside the window less 23 m (`collide`'s
      own bound is 24 m, so a sled ridden to the land's edge and got off there is never left); back = inside the
      window less 40 m, or the rider no longer on foot: set on the ground the window has there (`VEH.settle` from
      tlx-vehicles for a truck or boat, as `swapTo` sets one down). Not drawn: `sledGone()` in `tutTick` (also the
      sled's parked record `VEH.sled` outside the window while a truck is in hand), `VEH.left()` in tlx-vehicles'
      tick. Parked trucks that are not in hand were already not drawn past 500 m. "The compass" is what the game
      already had for a sled on foot: the on-foot line (`sledWhere`), the yellow column and the Map's pin all read
      `P`, which is now the true place. `mount()` while left says how far it is.
      Not in it: the rig hitched to a machine left behind (its own record, still drawn where it stands); the drawn
      tilt of the left machine (not held, not drawn); where a streamed land's machines stand after a reload.
      Asserts (`x16_left.mjs`): the walker put 7 km east leaves the sled where it stood (0.0 m), and it is there,
      on the snow, on the return; a truck left 5 km behind is a record and a truck again; Q far from it says so.
- [x] **16.3b3c Fine snow let go** (landed 11 Dec, v347). Fine chunks further than 3 km from the player are let go, their trenches
      with them (said in the README); `soundRecords`' "off the land" reads the extent.
      As built: `LETGO` (tracklayer.js, block comment "fine snow let go"), asked in `refill()` as it comes round the
      table (30 chunks a frame): in a streamed land a chunk whose middle is more than 3000 m from the rider (the
      walker on foot, else the machine) is dropped whatever is pressed into it, its plow map with it. Nothing new
      at home: the Nordkinn's chunks live until the snowfall has filled them, as before. The minimap's orange line
      and the far tint are left to their own fade. tlx-vehicles (v53) `soundRecords`: in a streamed land "off the
      land" is past `world.extent` round (0, 0), not off the booted window, so a truck saved 5 km out keeps its
      place through a reload (a record until the window covers it); water is judged only under the window.
      Not in it: the walker's own place after a reload far from the landing (beta 0618 #3: he comes back at the
      landing); a boat saved outside the window.
      Asserts (`x16_letgo.mjs`): a trench pressed at the landing is still there after 2 km out and back, and gone
      after 9 km; on foot it is the walker's distance; the same 9 km of pressed snow with the switch off holds
      every chunk, on it none beyond the line; the fine chunk count and the texture count after a second round
      trip within 5% of the first; a pickup saved 5 km out keeps its place through a reload and is a truck there.
- [ ] (16.3b3 as first written, for reference; split above) **16.3b3 Props by chunk, and what is let go.** Trees, rocks and boulders per 2048 m chunk from
      `mulberry32(hash(seed, cx, cz))`, built on entry in slices and dropped on exit (instanced pools per
      chunk); `api.world.onChunk(enter, leave)`; fine chunks further than 3 km from the player let go (their
      trenches with them: said in the README); parked vehicles outside the window are records, not meshes.
      Asserts (`x16_props.mjs`): a chunk's props are the same on a second visit and a second boot; geometry
      and texture counts back to within 5% after 9 km out and back; a trench pressed at the landing is still
      there after 2 km out and back, and gone (said so) after 9 km; a truck left 5 km behind is a record, and
      a truck again on the return.
- [ ] (16.3b as first written, for reference; split above) **16.3b The window moves** (streamed regions only; the proving ground turns `stream: true`). The staged strip
      and commit of decision 3; props (trees, rocks, boulders) per 2048 m chunk from `mulberry32(hash(seed, cx,
      cz))`, built on entry in slices and dropped on exit (instanced pools per chunk); `api.world.onChunk(enter,
      leave)` for systems that place things; wildlife, the fine snow and the track print follow the player as they
      do now; fine chunks further than 3 km from the player are let go (their trenches with them: said in the
      README). Parked vehicles outside the window are records, not meshes.
      Asserts (`x16_stream.mjs`): a puppet ride 9 km east from the landing crosses at least four window moves; the
      ground under the sled is continuous across each (no step over 0.3 m between frames, `P.gnd` never false for
      more than 3 frames); `groundAt` at 200 fixed absolute points reads the same before a move, after it, and
      after riding back (the land is the same land); the same points on a second boot (seeded); no frame over
      120 ms during a move and p10 frame time within 0.3 ms of the ride before it; arrays' memory unchanged
      (`performance.memory` where present, else geometry and texture counts back to within 5% after out and back);
      a trench pressed at the landing is still there after 2 km out and back, and gone (said so) after 9 km; the
      Nordkinn never moves its window (fingerprint, `WO` (0, 0) after a ride to each edge). Stills: the horizon
      before and after a move from the rider's view (no pop of the far line).
- 16.4 is split in three (11 Dec; the first-written text is kept below for reference): the edge first, because it is
  the part a player on the Nordkinn meets, then `wild()` in the ground, then in what stands and lives on it.
- [x] **16.4a The edge of the land** (landed 11 Dec, v348). Decision 5 built, in every land by the same rule.
      As built: `EDGE` / `edgeTick()` in tracklayer.js (block comment "the edge of the land"), once a frame. The
      rider (the walker on foot, else the machine) on land, within 400 m of the extent, where the edge ahead (the
      point 24 m inside it on his line) is land too: warned once per approach, armed again after 520 m clear. At
      home with the radio on the warning is a news-bus post of kind `edge` that tlx-radio (v2) airs as a safety
      cut-in on every station (and keeps out of the hosts' talk); with the radio off, the news option off, or in a
      land with no radio, a toast that names the Map through `btn("tablet")`. Either way the compass (`updGameHud`,
      last in the chain) points back inland and reads "Edge of the mapped land · N m to the edge · turn round ·
      past it a rescue crew brings you back, $60"; `TLX.hud.compass` takes a sixth argument, `hold`, so the label
      stays up although the way back is behind the rider (tlx-hud v2). At 40 m (the clamps stand at 24 m, as the
      backstop) he is turned back: the blackout's card ("TURNED BACK"), `rescueFee()` charged once (the rule
      `blackout()` itself now reads: $60 plain, $100 a tow, $140 the water, less the rescue kit's share; the edge
      charges the plain one, **the number decision 5 asked 16.4 to name: $60**), set down 560 m inside on the first
      dry, gentle, clear place on the way in, facing inland; load, jobs and claims untouched. On foot the walker
      is turned back and the machine stays. Nothing where the rider or the edge is sea, in a boat, in a crash, a
      school course, indoors, at the ice hole or in the first-ride tutorial. Nothing saved. `EDGE.off` for tests.
      Not in it: the Map drawing the line (16.5 gives the Map the extent); a spoken line in a land without a radio
      (17 decides whether the county has a station); `wild` (16.4b, c).
      Asserts (`x16_edge.mjs`): the fingerprint; the fee is blackout's rule; 600 m from the Nordkinn's south edge
      nothing; at 390 m with the radio on a cut-in through the bus and no toast, the compass held on screen with
      the metres and the cost and its arrow turned inland; once while he stays; radio off: a toast; carrying on:
      the card, $60 once, 560 m inside facing inland, load and jobs as they were, not charged again, the kit's fee
      $42; on foot the walker goes and the sled stays; the east (sea) edge says nothing; in the proving ground the
      toast 400 m from the east edge in keyboard, pad and touch wording, the turn-back once, the window holds.
- [x] **16.4b Wilder ground** (landed 11 Dec, v351). As built: `WILDG` and `provingH` in tracklayer.js (block
      comment "Wilder ground further out"). `provingWild` measures from the row's own constant (-2700, 0), not from
      `RG.landing`: `provingSites` moves that onto the shore after the first ground is made (the landing stands at
      (-2870, -8), 170 m from the seed), so a rule hung on it would give a chunk two heights. The relief gain is
      `k = sstep(0.06, 1, wild)`: 0 within 360 m of the seed (the landing, its bench and the shore `landingSpot`
      read are main's ground to the bit), 0.45 at 3 km, 1 from 6 km. It lays hills over the fell it was: one smooth
      field (`vn`, 900 m to a cell, so a hill every kilometre or two), up to 200 m above and below the old ground
      at wild 1, and only inland (`sstep(0.3, 1, b)`: nothing where the land is under about 60 m).
      `provingBeyond` is the same function, so the far line follows. The Nordkinn's `wild` is 0, its ground `baseH`.
      Two earlier rules were tried and dropped: widening the fell's own octaves plus a ridged octave 420 m apart
      gave the same slopes but a busy country, not a big one.
      Measured (60,000 seeded places over the land): mean slope 0.109 / 0.155 / 0.215 in the three bands (with
      the rule off 0.109 / 0.136 / 0.119); far out half the ground is under 0.20 and 4.9% is steeper than 0.45.
      **The far line's hand-over (`x16_farline` section 2) is held 1 px looser**: 3 px drawn straight, 4 through
      the post chain (they were 2 and 3, and main stood exactly on them). Hills up to 200 m taller stand on the
      skyline, and where a window move takes one from the sheet (the fog's flat colour) into the far terrain (lit)
      a column changes over 3 px in five of fourteen views. With the sheet hidden the same views went from 6 px
      to 16. All three rules tried cost this pixel; a finer sheet (32 m nodes) would be the way to win it back.
      **One assert changed from the plan**: "a puppet ride never leaves the ground for more than 3 frames" cannot
      be read off a puppet (carried level at 2.8 m a frame it reads off the ground on every falling slope, on
      the old fell too: over half its frames). It became two: the puppet's line has no hole, wall or step, and a sled
      ridden under its own power at wild 0.9+ is never off the ground for more than 3 frames.
      Not in it: rocks, trees and animals by `wild` (16.4c); a second streamed land's own gain (17, 18 give their
      rows their own numbers; `WILDG` is the proving ground's).
      Asserts (`x16_wild.mjs`): the fingerprint and wild 0 at home; wild 0 at the seed, 0.25 / 0.5 / 1 at
      1.5 / 3 / 6 km, independent of `RG.landing`; the landing's place and height and all 22,701 ground nodes
      within 340 m of the seed are main's (hash recorded with `X16_WRITE` on main at 76822e9); the three bands
      rise by 20% or more each, and do not with the rule off; 200 fixed points the same after a window move, far
      out after two moves away and back, and on a second boot; the loaded ground against the rule at the east
      limit (worst 0.04 m: the 4 m grid); the puppet and the ridden line above; the README. Stills: the fell at
      wild 0.2, 0.5 and 0.9 from the saddle, in March light.
      **The ridden line changed on 11 Dec (beta 0625 #4, a test fix, no game change)**: since 16.4c1 put about
      four times the rocks far out, the unsteered sled, which wanders across a side slope (9 m in 80 m), rode
      into a boulder 9 m off its line and was thrown, every run. The line is now clear of rocks 18 m either side
      (it was 5), searched from a fixed place (3000, the landing's z) so every run rides the same one (it stands
      at (3269, 220), wild 1.00), and ridden 75 m, not 110. A thrown or dismounted run prints why and where.
- [x] (16.4b as first written, for reference; built as above) `wild(x, z)` drives relief amplitude in a streamed land's `base()` (the proving
      ground's fbm: more amplitude and a rougher octave as `wild` climbs), seeded and absolute so a chunk reads the
      same from any window and on a second boot; `provingBeyond` (the far line) from the same rule; the Nordkinn's
      `wild` stays 0 and its ground to the bit.
      Asserts (`x16_wild.mjs`): mean slope rises with `wild` in three bands (0-0.3, 0.3-0.7, 0.7-1), each band's
      number logged; `groundAt` at 200 fixed points the same after a window move and on a second boot; the landing
      and its bench unchanged; a puppet ride out to `wild` 1 never leaves the ground for more than 3 frames; the
      fingerprint. Stills: the fell at wild 0.2, 0.5 and 0.9 from the saddle.
- 16.4c is split in two (11 Dec): rocks and animals now, trees by chunk after (no streamed land has woods, so that
  part needs a test woods row and the three tree scatters moved out of `buildProps`: a slice of its own).
- [x] **16.4c1 Wilder life: rocks and animals** (landed 11 Dec, v352). As built: `WLIFE` and `wildLife(x, z)` in tracklayer.js (block
      comment "Wilder life further out"): `sstep(0.06, 1, RG.wild)`, 0 round the landing, 1 from 6 km, and 0 in a
      land that is not streamed (the Nordkinn's scatters and spawner are untouched).
      Rocks (`propsBuild`): a try's odds are times (1 + 1.5 k) plus 0.05 k (so the open fell between the tideline
      and 160 m, 3% at the landing, gets boulders), a kept rock up to 1.35 times the size, a chunk's cap times
      (1 + 0.7 k at the chunk's middle): 1870 at most, so the fullest window (16 chunks at the cap, 29,920) holds fewer rocks than the Nordkinn (2200 was tried: 34,242 in the window at the east limit). Every try still draws all its numbers and the rule reads the
      try's own place, so 16.3b3a's "the same rocks from any window and on any boot" holds (`x16_props`).
      Animals (`wildTick`, `wildSpawn`), by k at the rider: `wildMax()` = `WILD.max` times (1 + 0.7 k) groups alive
      (6 at the landing, 10 far out; `WILD.max = 0` still stops the spawner, which 12 scenarios rely on), the herd
      kinds (reindeer, lemmings) times (1 + 0.6 k) a group, bear drawn (1 + k) and moose (1 + 0.5 k) times as often.
      **Two asserts changed from the plan**: the scenario is its own file, `x16_wildlife.mjs` (`x16_wild.mjs` already
      runs four minutes); and "frame time at wild 1 within 1 ms of wild 0" is logged but not held (a headless
      tab's frames scatter 17-95 ms run to run): what is held is that the far country with its
      full complement of animals draws fewer calls than the quay at home (139 bare, 158-730 with a fill by which animals are in view: about 15 calls an animal with its shadow; the quay about 1,690), and that no window holds more rocks than the Nordkinn's 30,503.
      Asserts (`x16_wildlife.mjs`): the fingerprint, the Nordkinn's rock hash, `wildLife` 0 and six groups at
      home; rocks per square km of land by band rise 30% or more a band and far out stand 50% over the rule
      switched off; mean radius rises; a chunk dropped and rebuilt, three moves out and back, and a second boot
      give the same rocks; groups and head from the spawner run to its fill 40 times at wild 0.2 / 0.5 / 0.95 rise
      band to band, bigger herds and more bears far out, the rule off reads like the landing; the README. Stills:
      from the saddle near the landing and in the far country, facing a herd.
- [x] **16.4c2 Trees by chunk** (landed 12 Dec, v355). As built: `WOODS`, `treesBuild(c)` / `treesDrop(c)` in tracklayer.js
      (block comment "trees by chunk"), called from `propsBuild` / `propsDrop`: where a streamed land's row has
      `woods`, a chunk's birches, pines and fallen logs come and go with it, from the chunk's own seeded stream
      (the rocks' seed, salted: the rocks' draws are not touched), every try drawing all its numbers. `buildProps`'
      three scatters round the booted window are skipped in a streamed land (the Nordkinn's are untouched).
      Where the wood is: genSnow's own rule read from position (`woodFd`), not from the bio grid. Odds are
      `buildProps`' (in the wood by the 300 m field, pines by their groves, stragglers outside by the row's
      `birch()` / `pine()`); a row may give `line`, its tree line (the Nordkinn's 175 / 165 / 130 m are fractions
      of 175). By `wildLife` k: a try's odds times (1 + 0.8 k), a chunk's caps times (1 + 0.6 k): 1000 birches and
      850 pines at a landing, 1600 and 1360 far out (the fullest window, 47,360, holds fewer than the Nordkinn's
      48,000), 24 to 38 logs. Drawn as the Nordkinn's are: 512 m cells, the far geometry past the LOD distance,
      hidden past the tree distance; a chunk owns a copy of the tree geometries so it can be disposed whole. A
      tree's obstacle holds its cell (`o.cref`), so swaying, shed snow, felling, the winch and tree wells work.
      The tests' switch is `WOODS.test(on)`: it hangs `PROVING_TEST_WOODS` (patches of wood, no tree line) on the
      booted streamed row, makes the window's snow again by it (the wood marked on the bio grid, the snow under
      it thinned) and rebuilds the chunks. Nothing a player can reach: no land's row has woods until 17.
      **One assert changed from the plan**: "trees per square km rise with wild in the three bands" is held as a
      rise band to band AND a rise of the ratio to the same land with the rule off (1.02 / 1.24 / 1.54): the
      test row's wood is not spread evenly, so the bare count (361 / 598 / 641 a km2) says less than the ratio.
      A first test row with a tree line at 400 m read 361 / 637 / 232: the far country stands above it. A land's
      own tree line outweighs the rule, as it should.
      Asserts (`x16_woods.mjs`): the fingerprint and every birch, pine and log of the Nordkinn main's to the bit;
      no tree in the proving ground as it ships; with the switch on the same rocks in the same places, every tree
      on dry ground with its foot on it and clear of the landing, obstacles, drawn cells and counts agreed, over 80% of
      the trees on the grid's own wood nodes (measured 92%); the bands; the caps; a chunk rebuilt, three moves east and back and
      a second boot the same trees to the bit; the switch off leaves nothing; a hit sways a tree, its chunk leaving
      mid-sway throws nothing, a pine digs its well, `clearTree` fells one, far cells on the far geometry, the
      renderer's geometry count level over on / off cycles. Stills from the saddle in the wood near and far.
      For 17 to know: seasons' `capsOf()` caches the first cell's snow material once, and a streamed land has no
      cell until a chunk with trees is in (the chunk cells share one material per kind, so one late read is
      enough); SAR's forest search reads bio 2, which a row with woods marks.
- [x] (16.4c2 as first written, for reference; built as above) Birches, pines and logs by 2048 m chunk where a land has `woods` (built against a
      test woods row on the proving ground behind a tests' switch), density by `wildLife`, dropped with the chunk
      like the rocks. Asserts (`x16_woods.mjs`): trees per square km rise with `wild` in the three bands; a
      chunk's trees the same on a second visit and boot; the Nordkinn's tree obstacles main's to the bit.
- [ ] (16.4c as first written, for reference; split above) **16.4c Wilder life.** Rock density by chunk from `wild` (16.3b3a's 1100 a chunk is the landing's figure),
      trees by chunk where a land has `woods` (none in the proving ground: built against a test woods row), and
      the animals: `WILD`'s spawn odds and group size by `wild` at the rider's place.
      Asserts (`x16_wild.mjs`, more sections): rocks, trees and animals per square km rise with `wild` in the same
      three bands, each logged; a chunk's props the same on a second visit and boot; frame time at wild 1 within
      1 ms of wild 0; the fingerprint.
- [ ] (16.4 as first written, for reference; split above) **16.4 Wilder further out, and the edges.** `wild()` drives relief amplitude, prop and animal density by
      chunk; the extent's warning and turn-back of decision 5 (radio line through the news bus where the radio
      system is on, a toast and the compass otherwise; the cost on a card), in the proving ground and, as the same
      rule, at the Nordkinn's two land edges (north tip 58 samples of 400, south 265 of 400) in place of the silent
      clamp; the sea edges stay the boats' business (14).
      Asserts (`x16_wild.mjs`): mean slope, trees and animals per square km rise with `wild` in three bands (0-0.3,
      0.3-0.7, 0.7-1), each band's numbers logged; the warning shows 400 m from the extent on keyboard, pad and
      touch wording; carrying on turns the rider back at the stated cost once, not every frame; at the Nordkinn's
      south edge the same, and the fingerprint.
- 16.5 is split in three (12 Dec): the sky is a change to three constants and the weather's seed, the Map's chart
  per window is a rebuild of `buildMapBg` with a record of visited chunks, and the regression is a run of every
  scenario: each is a pass of its own.
- [x] **16.5a The sky of the land you are in** (landed 12 Dec, v357). As built: `skyLat()` in tracklayer.js (block
      comment "the sky of the land this page is"), called from `boot()` right after `regionPeek()`. `CAL_LAT`
      (degrees, the calendar's), `LAT` (radians, `skyDir`'s) and `POLE` (the stars' axis) were constants holding
      70.9; they are set from `RG.lat`. Everything else already read those three or `api.world.lat` (built in
      `initExpansion`, after boot's first line), so nothing else changed: `CAL.noonEl / sunTimes / isPolarNight /
      season`, `payMul`, `sunEl`, `dayFactor`, `updSky`, the day-change toast, the Seasons app's strip (no POLAR
      NIGHT band where there is none), tlx-lights' sun valve, tlx-trails' and tlx-gram's sun.
      The weather: `WX.key()` is what the fronts (`dayFronts`), the forecast's noise and the aurora's nights are
      drawn from: `WX.seed` at home (the region's seed is 0), `WX.seed ^ imul(RG.seed, 0x9e3779b1)` elsewhere. The
      save still holds one `wx` seed; a land's weather is a function of it. `AUR.lat()` scales an active night's
      odds by latitude (1 from 67 N, 0.58 at 62 N, never under 0.15).
      Found on the way, a base-game fix: `CAL.midnightEl` had the declination's sign wrong (lat - 90 - dec), so
      `isMidnightSun` was true from late November to late January and false in June. Its one reader is the
      forecast's `dark`: the Weather app showed no "Aurora:" line through the polar night and showed one under
      the midnight sun. Now lat - 90 + dec.
      Measured (`x16_sky.mjs`, 27 checks): home 21 Dec noon -4.34 deg (polar night, 64 days of it in the year),
      21 Jun noon 42.54 and midnight 4.33 (midnight sun, 78 days); the proving ground 21 Dec noon 4.56 deg, a day
      of 5.1 h, 21 Jun noon 51.44, midnight -4.57, a day of 19.7 h, 0 days of polar night and 0 of midnight sun;
      the calendar's figure and the sky geometry's agree to a hundredth of a degree. Home's fronts and aurora
      nights over 80 days are what main's rule gives from the save's seed; the proving ground's are its own (110
      fronts against 102 from the same seed in one run), the same on a second look, 24 active aurora nights of 80
      against home's 52. With the clock put on 21 Dec noon there: key light 1.9, day factor 1, pay x1, "Early
      winter", no toast naming the polar night, fog luma 0.73 against home's 0.31; midnight dark.
      Not in it, for 17: a land's own climate (`WX_MEAN` fronts by month and `WX.temp` are Finnmark's in every
      land; the thaw's dates are the calendar's), the words "Barents polar low" in a front's origin, and a system
      settled from abroad (`away(api)`) that reads the weather reads the land's you are in, not home's.
- [x] **16.5b The Map's chart per region and window** (landed 12 Dec, v359). As built: `CHART` and `chartView` in
      tracklayer.js (block comment "the chart of a streamed land"). A streamed land is cut in 256 m squares (64 x
      64 in the proving ground); every 20th frame the squares whose middle is within 900 m of the rider are
      marked seen (decided: squares and a radius rather than the window's 2 km chunks, which read as slabs; 512 m
      squares were tried first and looked like blocks). The save holds one base64 string a land that has any
      (`chart`, 684 characters for the proving ground; nothing for the Nordkinn; a land this build does not know
      keeps its string). `tabView` hands a streamed land to `chartView`, so the Map, the dash tablet, the radar,
      the plotter and the job cards all get it: the blank sheet over the land's square, then the SHEET (one 2048
      px canvas for the whole land, 8 m a pixel, a seen square at a time from `RG.beyond`: sea, shore, 25 m
      contours), then the window's fine paper clipped to the seen squares, then the edge of the mapped land dashed
      at `RG.extent`. A seen square the window has left behind is drawn from the sheet.
      The Map: `mapSpanMax()` is the land's width (it was the window's), the pan and the tapped marker are held
      to the land's edges, the widest view is centred on the land's middle; a wider land opens 8 km tall round the
      rider, not on a sheet that is mostly blank. At home every one of these is the number it was (WO is 0 and the
      extent is HALF): `x16_rasters` holds main's Map views and passes.
      Found on the way: `TABLET.plain` (the apps' paper) was never dropped when the window moved, so after a move
      the Map drew the old window's picture at the new window's place. `windowCharts` drops it; it is made again
      when a chart is next drawn (116 ms, once: not staged, see below).
      Decided: the edge line is drawn in streamed lands only (at home the chart's own edge is the line, and the
      Nordkinn's picture stays main's); the minimap keeps the window's relief (the rider's squares are always seen).
      Measured (`x16_chart.mjs`, 33 checks): 37 squares seen at the landing, 75 after a ride 3.5 km inland; over
      the seen squares the picture's sea is where `isSea` says at 99.5% of 4,217 points, the same after a window
      move (the paper is the new window's), and 99.4% against `RG.land` once a second move has put the landing
      outside the window (the sheet); a square never seen is blank at every point; all of it again after a
      reload. A square of the sheet takes 0.4 ms; a view 3.7 ms.
      Left: the paper made again after a move is one 116 ms frame if a chart is on screen then (the dash tablet in
      first person): stage it with the move's other pictures if 16.5c's frame times show it. For 17: the sheet
      knows height only (a land with lakes or woods needs them on it); the proving ground's shore is a step in its
      height function (-3 m to 0.6 m), so the paper's coast line there is a 16 m staircase beside the sea's edge;
      the paper's 1 km grid is laid from the window's corner, 48 m off the kilometre after each move.
      (As designed:) A streamed land's chart is drawn for the chunks you have
      been in (fog of war on a blank sheet; the proving ground starts with the landing's chunk; the visited
      chunks are saved per land); `MAP_SPAN_MAX`, the pan clamp and the tapped marker's clamp from the region's
      extent, not the window's (the notes of 16.3b1, 16.3b2a and 16.3b2b name the clamps left at `-HALF .. HALF`);
      the edge line of 16.4a drawn on the chart.
      Asserts (`x16_chart.mjs`): chart pins at absolute coordinates land on their places after two window moves;
      an unvisited chunk is blank and a visited one is drawn, also after a reload; the Map pans and marks to the
      land's extent; the Nordkinn's chart is main's (the source raster's hash right after `buildMapBg`).
- 16.5c is split in six (12 Dec): "every scenario" is 837 files at 40 to 120 s each, about 20 hours of browser
  run end to end, and a pass is an hour or two. The tool is `tools/playtest/regress.py` (its docstring is the
  manual): it runs a list of scenarios three at a time, runs anything that did not come out clean again ALONE
  (a dozen browsers at once fail lines that pass by themselves), and writes a row a scenario into one table,
  `loop/regress/16.5c.tsv`, the moment its result is known, so each pass adds its batch to the same table and a
  cut-off run carries on where it stopped. States: PASS, LOAD (failed beside the others, clean alone), FAIL
  (failed alone too). `regress.py base <table> <older checkout>` then runs every FAIL on the tree from before
  16 with that tree's own copy of the scenario and writes pass / fail / absent beside it: the tree is
  `git archive f9884d3` (v310, the commit under 16.1a's). **Reading a row**: FAIL with older `fail` or
  `absent` is not 16's (an old failure, or a test written since: its owner's lane or a beta note); FAIL with
  older `pass` is a suspect, and the pass after it finds which landing broke it (16's, or another lane's
  between 1 and 12 Dec) before any new batch: 16's are lane A's BUGs, the others are written to their lane.
  The table is the Nordkinn's: every scenario boots home unless it says otherwise.
- [x] **16.5c1 The runner, and milestones 1 and 2** (`smoke`, `x1_*`, `x2_*`: 120 files). Landed 12 Dec, on
      main at 06975a8 to c86974c (v359 to v361): **95 PASS, 2 LOAD, 23 FAIL**. Every FAIL was run three times
      (beside two others, alone, and once more with `regress.py recheck`, added because the first 85 rows were
      written in a pass that died and "alone" is only alone in this tool) and failed each time. On the tree
      from before 16 (`f9884d3`): **19 fail there too** (old: beta scenarios whose finding was
      never fixed or whose test went stale, e.g. `x2_boardword_beta`, `x2_pickupbreak` "empty tank: no drive",
      `x2_hitchpad`'s page error), **2 are absent there** (`x2_shopuse`, added 1 Dec with 38520ae, and
      `x2_deck_shopnear_beta`, 3 Dec: both say the use control beside the trailer's deck by the tackle shop
      opens the shop instead of strapping the sled, so either 2.6b's fix was undone or the door moved), and
      **2 passed there: the suspects**, `x2_haulbreak` ("haul = true / 5 / []: null") and
      `x2_haulslope_pad_break` ("pad LT brakes the rig to a stop": 1.3 -> 0.3 m/s before 16, 0.3 -> 0.4 today,
      so perhaps only a threshold on a rig that had already stopped). Logs:
      `~/.hermes/cache/scratch/tlloop/regress/16.5c/<name>.re.log` and `.base.log`.
- [ ] **16.5c1b The four rows that are lane A's to answer, before any new batch.** (a) the two suspects: run
      each on `git archive` of landings between f9884d3 and main (halving) to name the one that broke it; 16's
      is fixed here, another lane's is written to that lane's list; a stale test gets a new number with the
      reason beside it. (b) the shop pair: run `x2_shopuse` on 38520ae (it passed when it landed), then find
      what changed. The 19 old failures are listed in the table for whoever owns each; they are not 16's and do
      not hold milestone 16.
- [ ] **16.5c2 Milestone 3** (`x3_*`: 155 files).
- [ ] **16.5c3 Milestone 4** (`x4_*`: 143 files).
- [ ] **16.5c4 Milestones 5 to 15 and the other goals' systems** (`x5_*` `x6_*` `x9_*` `x10_*` `x11_*` `x14_*`
      `x15_*` `xH_*` `x_*`, and `a*` `b1_*` `h*` `i*` `gram_*` `mod_*` `ui_*` `rd*` `r1_*` `r2_*` `p1_*`
      `w*` `town3d_*` `steam_*`: about 160 files).
- [ ] **16.5c5 The base game** (`g1_*` `g2_*` `g3_*` `g5_*` `g7_*` and the unprefixed few: about 185 files).
- [ ] **16.5c6 16's own files and the close** (`x16_*`: 72 files; then frame time and draw calls on the default
      and the low preset on `f9884d3` against main, draw calls, triangles and the p10 of alternated runs; the
      words findings left open (16.3b2b's "garage sells warmer kit"; beta 0632's three POLISH on the wide
      land's Map: filter chips under the hint pill at whole-land zoom, seams between seen squares, a place
      label cut by a pin on it); the README's section on regions; the
      table of what is left for 17 (the ship, the county's content, a land's own climate); the whole table's
      counts written into PROGRESS; 16.5c and milestone 16 ticked).
- [ ] (16.5c as first written, for reference; split above) **16.5c The full regression.** The README's section on regions; the whole gate list of every landed
      milestone on the Nordkinn (every scenario, exit, fails: the table written into PROGRESS), frame time and
      draw calls on the default and the low preset before and after 16 as a whole, the words findings left open
      (16.3b2b's "garage sells warmer kit"), and the table of what is left for 17 (the ship, the county's
      content, a land's own climate).
- [ ] (16.5 as first written, for reference; split above) **16.5 The Map, the sky and the full regression.** The Map app's chart is built per region and per window
      (a streamed region's chart is drawn for the chunks you have been in: fog of war on a blank sheet; the
      proving ground starts with the landing's chunk); `MAP_SPAN_MAX` and the pan clamp from the region's extent;
      the sun, the polar night and `WX` from `RG.lat` and the region's seed (the proving ground sits at 62 N so a
      December day has a sun, which also tests that nothing assumed the Nordkinn's dark); the README's section on
      regions; then the whole gate list of every landed milestone on the Nordkinn, frame time and draw calls on the
      default and the low preset before and after 16 as a whole, and the table of what is left for 17 (the ship,
      the county's content).
      Asserts (`x16_chart.mjs` + the regression run): chart pins at absolute coordinates land on their places after
      two window moves; an unvisited chunk is blank; noon sun elevation matches the latitude within a degree in both
      regions on 21 Dec and 21 Jun; the regression table (every scenario, exit, fails) is written into PROGRESS.

**Order and size.** 16.1a and 16.3a are refactors over a 46,000-line file with no player-facing change: each is one
pass if it stays mechanical, and each must land alone (no feature riding along) so a regression is easy to pin.
16.1b is the unknown: its size is the number of base-game readers that fall over without a town. If the first boot
shows more than a pass can guard, it splits by subsystem (jobs and boards / NPCs and SAR / the apps) and the split
is written here. 16.3b is the largest slice and will split at the props (terrain window first, props and `onChunk`
second).

**Not in 16**: the ship and its timetable to another region, any content of the county or Greenland (17, 18), a
second player-reachable region, aircraft range (15), boats crossing a window edge (the skiff stays a Nordkinn
machine until 17 says otherwise).
- [ ] 17 The Maine-style county. 18 Greenland. 19 Final balance pass and full regression.

## Economy targets

Depot cabins cost $3,800 to $6,800. Inn above them, lighthouse above that, hotel at the top, past the $14,500
Aurora E. First boat about a mid-ladder sled; first aircraft in the range of the hotel. A well-run, fully staffed
property pays back in four to six game weeks; by hand it earns more per week and eats time. Wages and upkeep
continue when income stops. An hour of active work always clearly beats an hour standing still.

## Decisions

**Decided by Lemon, 10 Nov.** Birch sap and berries on the Nordkinn, sugar maples in the Maine-style county.
Every applicant shows experience; interviewing is optional. Flying west reaches Greenland, further west America;
the ship carries vehicles. The two new regions change the "Norwegian Finnmark setting" canon on purpose (it still
holds for the Nordkinn).

**Open, with the default being built** (ask nothing else):
1. Fire this far north: fire watch on the Nordkinn tied to dry, windy spells; the bigger game in Maine.
2. Firearms never harm people.
3. Provisions: a light food-and-water need, off-grid only.
4. Year length: keep the 20-minute day, rely on the skip.
5. Nordkinn counts: three lighthouses, two inns, one hotel, three fire towers.
6. Regions gated only by an aircraft with the range or the ship's fare.
7. Invented settlements on a real-feeling Greenland coast; an invented county that is Maine in all but name.
8. Maine first, by ship; Greenland follows and opens the flight west.
9. North, east and south edges: sea or fell to the horizon, a radio warning, turned back at a cost.
10. Planes only; no helicopters yet.
11. Nordkinn Skuter & Service stays public and is not for sale; a garage I buy is a separate building.

**Decided while building** (reasons in PROGRESS.md):
- Expansion files are `tlx.js` + `tlx-<system>.js`; state rides in save key `x` (milestone 1).
- Options are stored with the save, not with the look-and-sound settings, because they change the game's rules.
- Milestone 16 (1 Dec, defaults, Lemon can overturn): one region is loaded at a time and changing region is a save
  and a clean reload; a region bigger than 8.2 km is that square as a moving window over absolute coordinates;
  "sea west" is read as: the Nordkinn's western sea is the way out and every region is entered from open sea; the
  test region (`proving`) is reachable only from the mod menu. Reasons in "Design notes for 16".
- 16.2d3a (2 Dec, a default, Lemon can overturn): a plow driver's road pays by its record for four Mondays in a
  row while you are in another land (`PDR.awayWk`), then waits until a Monday is settled at home. Before, it paid
  for ever.
- 16.2d3b1 (2 Dec, a default, Lemon can overturn): a lamp earns for the whole of a trip to another land (up to
  120 days), walked on the return hour by hour with its keeper, its driver and its oil bill, as it would have
  at home; a kept Slettnes with a driver nets about $5,600 a month either way. Before, a trip paid its last 14
  days. To limit it instead, lower `LIGHTS.skipH`.
- 16.2d3b2 (2 Dec, a default, Lemon can overturn): a ski trail you keep goes on as you left it for the whole of
  a trip (up to 120 days), walked on the return: nobody grooms it, the villagers stop coming within a week or
  two, and Lysløypa's lamps burn on your bill ($46 to $53 a week) until you hand it back or switch them off.
  Before, a trip counted its last three days from the track as you left it (and paid more than the month).
- 16.2d3b3 (2 Dec, a default, Lemon can overturn): a plow contract road with nobody driving it costs at most
  one warning for a whole trip to another land (a stretch lying shut as you leave); the same month ignored at
  home loses the road within a week (two warnings, then taken back, in the test). The snow of the trip's last
  three days waits on it for you. To make absence cost what neglect costs, count the storms of the trip in
  `conStep`'s jump branch.
