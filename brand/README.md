# TRACK brand

Lemon's logo (made in ChatGPT, 19 Dec 2026), cleaned up for the game and the Steam page.

| File | What |
|---|---|
| `track-logo-source.png` | The screenshot as it came in (974x288, on black) |
| `track-logo.png` | **Master.** 4x upscale (Real-ESRGAN x4plus), black background removed, transparent, 3783x1065. Carries its own soft dark plate under the mountain so the dark peak faces keep their weight on bright art |
| `track-logo-noplate.png` | Same cut without the plate: only for use over dark art |
| `track-icon-1024.png` | App / home-screen icon: the central peak on night navy (`icon-*.png` in the repo root are made from it) |
| `../track-logo.webp` | The title-screen wordmark (1600 px wide) |

Remake: `make_logo.py` then `make_assets.py` (run in a folder holding `up_x4plus.png`, the upscale of the source:
`realesrgan-ncnn-vulkan -i track-logo-source.png -o up_x4plus.png -n realesrgan-x4plus`).
`python3 make_logo.py 26 62 75 14 10 0.92` are the settings used: key ramp 26-62 on the brightest channel,
plate silhouette from pixels above 75, closed 14 px, faded 10 px, plate opacity 0.92.

Why a plate: the mountain faces in the screenshot are as dark as its background, so no key can tell them apart.
The logo is keyed off black (colour un-mixed from the background so the edges carry no black fringe) and laid
over a near-black plate in the logo's own silhouette. On black it is the original; on snow or sky it reads as a
clean logo with a drop shadow.

Name rule: the game is **TRACK** (all caps as a word mark). Internal names (`tracklayer.js`, `tracklayer.*` save keys,
`app://tracklayer/`, the repo and website URL) keep the old name so saves and links keep working.
