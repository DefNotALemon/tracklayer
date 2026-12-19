"""Game assets from the cleaned TRACK logo (track_logo.png, made by key.py):
- track-logo.webp / .png for the title screen (1600 px wide)
- icon-180/192/512.png: the central peak (the A) on the night-sky navy, for the home-screen / app icon
- icon-1024.png for the desktop build"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

out = sys.argv[1]
logo = Image.open("track_logo.png").convert("RGBA")
W, H = logo.size
g = logo.resize((1600, round(1600 * H / W)), Image.LANCZOS)
g.save(os.path.join(out, "track-logo.webp"), quality=90, method=6)
g.save(os.path.join(out, "track-logo.png"), optimize=True)

# apex: top-most solid pixel
A = np.asarray(logo.getchannel("A"))
ys, xs = np.where(A > 200)
top = ys.min()
ax = int(np.median(xs[ys < top + 6]))
print("logo", logo.size, "apex", ax, top)

def icon(size, crop_w, cx_off=0):
    S = 1024
    bg = Image.new("RGBA", (S, S))
    d = ImageDraw.Draw(bg)
    for y in range(S):  # night navy gradient, as the old icon's sky
        t = y / (S - 1)
        c = (int(14 + 18 * t), int(22 + 26 * t), int(34 + 34 * t), 255)
        d.line([(0, y), (S, y)], fill=c)
    # soft aurora-ish glow behind the peak
    glow = Image.new("L", (S, S), 0)
    ImageDraw.Draw(glow).ellipse([S * .12, S * .18, S * .88, S * .9], fill=90)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    bg = Image.composite(Image.new("RGBA", (S, S), (70, 170, 150, 255)), bg, glow)
    x0 = ax - crop_w // 2 + cx_off
    c = logo.crop((x0, 0, x0 + crop_w, H))
    sc = (S * 0.96) / crop_w
    c = c.resize((round(crop_w * sc), round(H * sc)), Image.LANCZOS)
    # fade the sides so cut letters do not end on a hard edge
    m = np.ones((c.height, c.width), np.float32)
    f = int(c.width * 0.24)
    ramp = np.linspace(0, 1, f)
    m[:, :f] *= ramp
    m[:, -f:] *= ramp[::-1]
    a = (np.asarray(c.getchannel("A")).astype(np.float32) * m).astype(np.uint8)
    c.putalpha(Image.fromarray(a))
    bg.alpha_composite(c, ((S - c.width) // 2, (S - c.height) // 2 + 40))
    return bg

ic = icon(1024, 1040)
ic.save(os.path.join(out, "icon-1024.png"), optimize=True)
for s in (512, 192, 180):
    ic.resize((s, s), Image.LANCZOS).convert("RGB").save(os.path.join(out, f"icon-{s}.png"), optimize=True)
