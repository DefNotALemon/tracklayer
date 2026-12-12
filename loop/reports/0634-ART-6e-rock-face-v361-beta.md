# 0634 — ART 6e: a rock face from a metre off (v361, art & world lane) — main @ 81caf0b
Scenario: `tools/playtest/scenarios/w6e_face.mjs` (exit 0, all 8 asserts ok, "page errors: none")   Sheet: ~/.hermes/cache/scratch/tlloop/reports/0634.jpg (stills in tlloop/w6e/)

## Findings
1. [ART][verified] 0631 #3 is fixed: close faces (face0/1, seat) read as grey stone with grain, bedding seams and ragged snow ledges instead of smooth black drip lobes. Asserts: edge width median 0.01-0.03 m, grain step 3.5-5.4 (main 1.1-2.1), far (34 m) still bedded rock; night face darker than the snow above.
2. [ART][POLISH] face0_day/face1_day from 1-3 m: snow patches are stretched, horizontal, very high-contrast white on dark grey, and the grain is smudgy noise rather than stone blocks. Better, but like a camouflage print up close.
3. [ART][BUG] seat_day/seat_night (near the pier): in the foreground the snow ground ends in big soft-edged dark grey tongues/blobs (left of frame), the old blobby look, right beside the new ragged edge on the face. Suggest the same ragged mask on flat/gentle ground.
4. [ART][POLISH] off0_day (mid range): regular vertical bands every few metres along the bluff, reads as a pleated curtain.
5. [ART][POLISH] seat_day sun bloom is strong and washes the pier; face0_day has a dark vertical smear where the face turns a corner.
6. Nothing nearby made less sensible: village and pier unchanged.

## fps
Not measured (no frame timer; headless ~0.6x).

## Verified since last time
- ART 6e (8656f4c): near rock face holds up; remaining near defects are #2-#4.
