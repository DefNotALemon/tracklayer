"""TRACK logo cut-out (v4): keyed logo over its own soft dark shadow plate.
The mountain faces and letter sides are as dark as the screenshot's background, so no key can tell them apart.
Instead: (1) key the logo off black (brightest channel lo..hi, colour un-mixed from the bg colour) and
(2) put a soft near-black plate under it, shaped like the logo's silhouette and fading out over `fade` px.
On black it looks exactly like the original; on bright art the dark faces keep their weight and the edge is a
clean drop shadow instead of a rectangle."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

lo, hi, T, grow, fade, plate = [float(v) for v in sys.argv[1:7]]
a = np.asarray(Image.open("up_x4plus.png").convert("RGB")).astype(np.float32)
bg = np.array([4.0, 5.0, 7.0], np.float32)
L = a.max(2)

def big(mask, n):
    lab, k = ndi.label(mask)
    s = ndi.sum(mask, lab, range(1, k + 1))
    mx = np.array(ndi.maximum(L, lab, range(1, k + 1)))  # mist never reaches a snow highlight
    return np.isin(lab, 1 + np.where((s > n) & (mx > 150))[0])

body = big(ndi.binary_closing(L > T, iterations=4), 6000)
sil = ndi.binary_fill_holes(ndi.binary_closing(body, iterations=int(grow)))
pl = ndi.gaussian_filter(sil.astype(np.float32), fade)
pl = np.clip((pl - 0.15) / 0.55, 0, 1) * plate  # solid inside, fades past the edge

key = np.clip((L - lo) / (hi - lo), 0, 1)
key = key * key * (3 - 2 * key)
near = ndi.gaussian_filter(ndi.binary_dilation(body, iterations=10).astype(np.float32), 8)
key = key * np.clip(near * 1.5, 0, 1)
key[key < 0.02] = 0
K = key[..., None]
col = np.clip((a - bg * (1 - K)) / np.maximum(K, 1e-3), 0, 255)

# over: logo (col, key) over plate (bg colour, pl)
P = pl[..., None]
outA = K + P * (1 - K)
outC = (col * K + bg * P * (1 - K)) / np.maximum(outA, 1e-3)
outA = outA[..., 0]
outA[outA < 0.01] = 0
im = Image.fromarray(np.dstack([np.clip(outC, 0, 255), outA * 255]).astype(np.uint8))
bb = im.getchannel("A").point(lambda v: 255 if v > 3 else 0).getbbox()
pad = 8
bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad))
im = im.crop(bb)
im.save("track_logo.png", optimize=True)
# letters-only version (no plate), for use over dark art where the plate is not wanted
im2 = Image.fromarray(np.dstack([col, key * 255]).astype(np.uint8)).crop(bb)
im2.save("track_logo_noplate.png", optimize=True)
print(im.size)
W, H = im.size
sheet = Image.new("RGB", (W, H * 4))
bgimg = Image.open(sys.argv[7]).convert("RGB") if len(sys.argv) > 7 else None
for i, c in enumerate([(235, 240, 248), (120, 130, 145), (20, 40, 80), None]):
    if c is None:
        if bgimg is None:
            continue
        t = bgimg.resize((W, int(W * bgimg.height / bgimg.width))).crop((0, 0, W, H)).convert("RGBA")
    else:
        t = Image.new("RGBA", (W, H), c + (255,))
    t.alpha_composite(im)
    sheet.paste(t.convert("RGB"), (0, H * i))
sheet.resize((W // 3, H * 4 // 3)).save("test_sheet.jpg", quality=88)
