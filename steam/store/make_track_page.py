#!/usr/bin/env python3
"""TRACK Steam store page (19 Dec 2026): the page Lemon picked on 27 Nov (option F, "From one sled to a company", night
aurora capsule) redone under the new name and logo.

Writes into steam/store/track/:
  capsules/  every graphic Steam asks for, at its exact size (store capsules, library set, page background, icons)
  page.md    the text to paste into Steamworks (name, short description, About this game, tags)
  page.html  a plain HTML+CSS mock of the store page (no script) and preview/page.jpg rendered from it by the caller

Art: the game's own frames in ../src (HUD hidden) and the cleaned logo in ../../../brand/track-logo.png.
Run from anywhere: python3 steam/store/make_track_page.py"""
import os, html
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(HERE, "src")
OUT = os.path.join(HERE, "track")
CAP = os.path.join(OUT, "capsules")
os.makedirs(CAP, exist_ok=True)
LOGO = Image.open(os.path.join(REPO, "brand", "track-logo.png")).convert("RGBA")

def frame(name):
    return Image.open(os.path.join(SRC, name + ".jpg")).convert("RGB")

def cover(im, W, H, fx=0.5, fy=0.5, zoom=1.0):
    """crop im to W:H around the focus (fx, fy), zoomed in by `zoom`, and resize to W x H"""
    iw, ih = im.size
    s = max(W / iw, H / ih) * zoom
    cw, ch = W / s, H / s
    x0 = min(max(fx * iw - cw / 2, 0), iw - cw)
    y0 = min(max(fy * ih - ch / 2, 0), ih - ch)
    return im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))

def grade(im, top=0.55, bottom=0.0, side=0.0):
    """darken the top (where the logo sits) and optionally the bottom/sides so the white logo reads"""
    W, H = im.size
    m = Image.new("L", (1, 256))
    for y in range(256):
        t = y / 255
        a = top * max(0.0, 1 - t / 0.62) ** 1.4 + bottom * max(0.0, (t - 0.7) / 0.3) ** 1.5
        m.putpixel((0, y), int(255 * min(a, 1)))
    m = m.resize((W, H), Image.BICUBIC)
    if side:
        sm = Image.new("L", (256, 1))
        for x in range(256):
            u = abs(x / 255 - 0.5) * 2
            sm.putpixel((x, 0), int(255 * side * max(0, (u - 0.55) / 0.45) ** 1.5))
        sm = sm.resize((W, H), Image.BICUBIC)
        m = Image.fromarray(__import__("numpy").maximum(__import__("numpy").asarray(m), __import__("numpy").asarray(sm)))
    dark = Image.new("RGB", (W, H), (6, 10, 18))
    return Image.composite(dark, im, m)

def logo_at(im, width, cx, cy, glow=True):
    """paste the logo `width` px wide centred on (cx, cy) (fractions of the canvas)"""
    W, H = im.size
    lg = LOGO.resize((int(width), int(width * LOGO.height / LOGO.width)), Image.LANCZOS)
    x, y = int(cx * W - lg.width / 2), int(cy * H - lg.height / 2)
    base = im.convert("RGBA")
    if glow:  # a soft shadow so it lifts off bright snow
        sh = Image.new("RGBA", lg.size, (0, 0, 0, 0))
        sh.putalpha(lg.getchannel("A").point(lambda v: int(v * 0.55)))
        pad = int(width * 0.05)
        shc = Image.new("RGBA", (lg.width + 2 * pad, lg.height + 2 * pad), (0, 0, 0, 0))
        shc.alpha_composite(sh, (pad, pad))
        shc = shc.filter(ImageFilter.GaussianBlur(width * 0.018))
        base.alpha_composite(shc, (x - pad, y - pad + int(width * 0.012)))
    base.alpha_composite(lg, (x, y))
    return base.convert("RGB")

def save(im, name, q=92):
    p = os.path.join(CAP, name)
    if name.endswith(".png"):
        im.save(p, optimize=True)
    else:
        im.convert("RGB").save(p, quality=q, subsampling=0)
    return p

# the art: the night aurora run (Lemon picked the night aurora capsule)
SIDE = frame("night_a50_h23_y270_lowside")     # sled side-on, aurora across the sky
FRONT = frame("night_a50_h23_y0_lowfront")     # sled coming at you, powder off the track
REAR = frame("night_a50_h23_y180_rearleft")    # sled from behind-left, trail
TOWN = frame("night_town_street_up")           # the town at night

made = {}
# Header capsule 920x430: top of the store page, recommendations
im = grade(cover(SIDE, 920, 430, 0.56, 0.6), top=0.62)
made["header_capsule_920x430.jpg"] = save(logo_at(im, 640, 0.5, 0.34), "header_capsule_920x430.jpg")
# Small capsule 462x174: search results, lists; the logo is the whole job here
im = grade(cover(SIDE, 462, 174, 0.5, 0.3), top=0.5)
made["small_capsule_462x174.jpg"] = save(logo_at(im, 400, 0.5, 0.5), "small_capsule_462x174.jpg")
# Main capsule 1232x706: front page carousel
im = grade(cover(SIDE, 1232, 706, 0.56, 0.58), top=0.6)
made["main_capsule_1232x706.jpg"] = save(logo_at(im, 820, 0.5, 0.3), "main_capsule_1232x706.jpg")
# Vertical capsule 748x896: seasonal sales
im = grade(cover(FRONT, 748, 896, 0.40, 0.6), top=0.62, bottom=0.25)
made["vertical_capsule_748x896.jpg"] = save(logo_at(im, 660, 0.5, 0.2), "vertical_capsule_748x896.jpg")
# Library capsule 600x900
im = grade(cover(FRONT, 600, 900, 0.40, 0.6), top=0.62, bottom=0.25)
made["library_capsule_600x900.jpg"] = save(logo_at(im, 540, 0.5, 0.2), "library_capsule_600x900.jpg")
# Library hero 3840x1240: NO logo or text (Steam lays the library logo over it). The frames are 1920 wide, so the
# hero is the frame cropped to 3840:1240 and scaled 2x with a mild sharpen.
im = cover(SIDE, 3840, 1240, 0.42, 0.62, zoom=1.12)
im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=60, threshold=2))
made["library_hero_3840x1240.jpg"] = save(im, "library_hero_3840x1240.jpg", q=90)
# Library logo 1280x720 transparent PNG (Steam asks for the logo as large as fits, transparent background)
L = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
lw = 1240
lg = LOGO.resize((lw, int(lw * LOGO.height / LOGO.width)), Image.LANCZOS)
L.alpha_composite(lg, ((1280 - lg.width) // 2, (720 - lg.height) // 2))
made["library_logo_1280x720.png"] = save(L, "library_logo_1280x720.png")
# Page background 1438x810 (optional): the town at night, dark and soft so the page text reads over it
im = cover(TOWN, 1438, 810, 0.5, 0.5).filter(ImageFilter.GaussianBlur(3))
im = ImageEnhance.Brightness(im).enhance(0.45)
made["page_background_1438x810.jpg"] = save(im, "page_background_1438x810.jpg")
# Community icon 184x184 and client icon 32x32 / 16x16 from the game's app icon
icon = Image.open(os.path.join(REPO, "brand", "track-icon-1024.png")).convert("RGB")
made["community_icon_184x184.jpg"] = save(icon.resize((184, 184), Image.LANCZOS), "community_icon_184x184.jpg")
icon.resize((256, 256), Image.LANCZOS).save(os.path.join(CAP, "client_icon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
made["client_icon.ico"] = os.path.join(CAP, "client_icon.ico")

# screenshots: untouched game frames at 1920x1080, ordered for the page
SHOTS = ["night_a50_h23_y270_lowside", "noon_town_over", "night_town_house0_up", "noon_rear_trail", "night_a50_h23_y0_lowfront",
         "noon_street", "storm_rear", "noon_side_l", "night_a50_h23_y180_rearleft", "noon_fp_hud"]
sd = os.path.join(OUT, "screenshots")
os.makedirs(sd, exist_ok=True)
for i, n in enumerate(SHOTS):
    frame(n).save(os.path.join(sd, f"{i + 1:02d}_{n}.jpg"), quality=93, subsampling=0)

for k, p in made.items():
    print(f"{k:34s} {Image.open(p).size}")

# ---------- text ----------
NAME = "TRACK"
SHORT = ("Start as a courier with one snowmobile. End up running the trucks, the plow contracts and the drivers that keep "
         "a peninsula in the Arctic supplied through winter.")
ABOUT = ["The roads need opening after every storm. The villages need freight. Households need their driveways cut without "
         "the snow ending up against the neighbour's door.",
         "Sign for the work, buy the machines, hire the drivers. When one of them bogs a truck in a drift at night, go and "
         "tow them out yourself."]
BULLETS = ["Road, driveway and car-park plowing contracts with real snow to move and somewhere to put it",
           "Staff who drive your trucks on the actual roads, get stuck, and can be hailed or rescued",
           "A fleet: sleds, pickups, a lorry, semitrailers, a plow truck, boats",
           "Licences, upkeep, fuel and wear to pay for",
           "Flats, landlords and property in town"]
TAGS = ["Simulation", "Management", "Driving", "Open World", "Economy", "Snow", "Singleplayer", "Vehicle Simulation"]
assert len(SHORT) <= 300

md = f"""# {NAME}: Steam store page

Option F, "From one sled to a company" (Lemon's pick, 27 Nov 2026, with his edits: no "kommune", no "every job can be
done by you or your staff" line), redone for the rename to **{NAME}** on 19 Dec 2026. Every line describes something
README.md documents as built. Graphics are in `capsules/` at the exact sizes Steamworks asks for; screenshots in
`screenshots/` are untouched game frames, in page order.

## Name
{NAME}

## Short description ({len(SHORT)}/300)
{SHORT}

## About this game
{ABOUT[0]}

{ABOUT[1]}

""" + "\n".join("- " + b for b in BULLETS) + f"""

## Tags (lead with these, in order)
{", ".join(TAGS)}

## Graphics (Steamworks > Store page > Graphical assets)
| Slot | File |
|---|---|
| Header capsule 920x430 | `capsules/header_capsule_920x430.jpg` |
| Small capsule 462x174 | `capsules/small_capsule_462x174.jpg` |
| Main capsule 1232x706 | `capsules/main_capsule_1232x706.jpg` |
| Vertical capsule 748x896 | `capsules/vertical_capsule_748x896.jpg` |
| Page background 1438x810 | `capsules/page_background_1438x810.jpg` |
| Library capsule 600x900 | `capsules/library_capsule_600x900.jpg` |
| Library hero 3840x1240 (no logo, no text) | `capsules/library_hero_3840x1240.jpg` |
| Library logo 1280x720 (transparent PNG) | `capsules/library_logo_1280x720.png` |
| Community icon 184x184 | `capsules/community_icon_184x184.jpg` |
| Client icon | `capsules/client_icon.ico` |
| Screenshots (1920x1080) | `screenshots/01_...jpg` to `10_...jpg` |

Not made here: the trailer (STEAM.md S3).
"""
open(os.path.join(OUT, "page.md"), "w").write(md)

e = html.escape
shots_html = "".join(f'<div class="th" style="background-image:url(screenshots/{i + 1:02d}_{n}.jpg)"></div>' for i, n in enumerate(SHOTS[1:5], 1))
page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{NAME} – store page mock</title>
<style>
body{{margin:0;background:#1b2838 url(capsules/page_background_1438x810.jpg) center top/1438px auto no-repeat;font-family:Arial,Helvetica,sans-serif;color:#c6d4df}}
.wrap{{width:940px;margin:0 auto;padding:24px 0 40px}}
h1{{font-weight:400;font-size:26px;color:#fff;margin:0 0 12px}}
.top{{display:grid;grid-template-columns:600px 324px;gap:16px;background:rgba(0,0,0,.35);padding:12px}}
.big{{height:337px;background:url(screenshots/01_{SHOTS[0]}.jpg) center/cover}}
.ths{{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:4px}}
.th{{height:65px;background-size:cover;background-position:center}}
.cap{{width:324px;height:151px;background:url(capsules/header_capsule_920x430.jpg) center/cover}}
.short{{font-size:13px;line-height:1.5;margin:10px 0}}
.lbl{{font-size:11px;color:#556772;text-transform:uppercase;margin:10px 0 4px}}
.tag{{display:inline-block;background:rgba(103,193,245,.2);color:#67c1f5;padding:2px 7px;margin:0 2px 3px 0;font-size:11px;border-radius:2px}}
.about{{width:616px;margin-top:22px;font-size:14px;line-height:1.6}}
.about h2{{font-size:14px;font-weight:400;letter-spacing:2px;color:#fff;border-bottom:1px solid #2a475e;padding-bottom:4px}}
.lib{{margin-top:30px;position:relative;height:303px;background:url(capsules/library_hero_3840x1240.jpg) center/cover}}
.lib .lg{{position:absolute;left:24px;top:34px;width:400px;height:225px;background:url(capsules/library_logo_1280x720.png) center/contain no-repeat}}
.row{{display:flex;gap:12px;margin-top:16px;align-items:flex-end}}
.row div{{background-size:cover;background-position:center}}
</style></head><body><div class="wrap">
<h1>{NAME}</h1>
<div class="top"><div><div class="big"></div><div class="ths">{shots_html}</div></div>
<div><div class="cap"></div><div class="short">{e(SHORT)}</div>
<div class="lbl">Popular user-defined tags for this product</div>{"".join(f'<span class="tag">{e(t)}</span>' for t in TAGS[:5])}</div></div>
<div class="about"><h2>ABOUT THIS GAME</h2>{"".join(f"<p>{e(p)}</p>" for p in ABOUT)}<ul>{"".join(f"<li>{e(b)}</li>" for b in BULLETS)}</ul></div>
<div class="lbl">Library (hero + logo)</div><div class="lib"><div class="lg"></div></div>
<div class="lbl">Capsules</div>
<div class="row"><div style="width:462px;height:174px;background-image:url(capsules/small_capsule_462x174.jpg)"></div>
<div style="width:150px;height:225px;background-image:url(capsules/library_capsule_600x900.jpg)"></div>
<div style="width:187px;height:224px;background-image:url(capsules/vertical_capsule_748x896.jpg)"></div></div>
<div class="row"><div style="width:616px;height:353px;background-image:url(capsules/main_capsule_1232x706.jpg)"></div></div>
</div></body></html>"""
open(os.path.join(OUT, "page.html"), "w").write(page)
print("wrote", OUT)
