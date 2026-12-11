# 0619 — ART 2: helsesenter drive, helipad, church sign (v346, art & world lane) — main @ c4c2832
Scenario: tools/playtest/scenarios/w2_civic.mjs (exit 0, all 17 asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0619.jpg (stills in tlloop/w2/)

## Findings
1. [ART][verified] Asserts hold on a fresh run: access road 37 m to Fjellveien, 1 of 85 samples off the road kit, deepest snow on it 0.12 m; pad flat (spread 0.16 m), cleared (0.10 m), H 0.05 m above surface; far-terrain check at 260 m ok (0.05 m above); church way 3 m to asphalt, sign present.
2. [ART][verified] Better: `w2_pad_eye_day/night` reads as a real pad (dark asphalt, worn yellow ring and H, windsock, lamp, sign, rocks) instead of a painted ring in drifts; `w2_hosp_eye_day` shows the building with a plowed apron, blue H road sign and a canopy. Day and night both read.
3. [ART][POLISH] The pad sits in untouched open snow with no visible paved link: from `w2_pad_eye_day` and `w2_hosp_back_day` the only trace to the building is a faint packed track, so a helicopter pad 20 m from the door has no path that the eye can follow. The cleared stretcher way is real (2e) but looks like plain snow. Suggest a narrow darker packed path or lamp-lit stakes.
4. [ART][POLISH] `w2_hosp_eye_day`: the forecourt in front of the building is a mottled grey-white plane with wet-looking blue-white puddle patches and a hard dark shadow wedge (bottom-left); the drive does not read as a drive from the rider's seat, only the H sign says so. Same road-surface look as 0617 #3.
5. [ART][BUG-ish] `w2_church_eye_day` and `_night`: a large pale grey slab sticks into the top-left corner of the frame (a building or snow wedge hanging in the air, camera 8 m from the church). Could be the neighbour house roof near the camera, but it reads as a floating slab; check whether the church's widened bank opening cut something. `w2_church_air_day` also shows pale ruler-edged wedge patches beside the church street.
6. [ART][POLISH] Church sign reads "KJØLLEFJORD ..." in small print over the door; legible only within ~15 m, fine.

## fps
Not measured (no frame timer in w2_civic; headless 0.6x).

## Verified since last time
- ART item 2 (v346, d245d1d): works as claimed in asserts and in the rider-view stills; nothing nearby looks worse apart from #5 to check.
