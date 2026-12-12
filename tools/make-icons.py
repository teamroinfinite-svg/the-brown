#!/usr/bin/env python3
"""
Build THE Brown icon set from the original logo file.

The logo is never cropped, recoloured or redrawn. The wordmark keeps its own
pixels. Only the flat background around it is rebuilt from the logo's own
background, so the soft vignette continues past the artwork with no seam.
"""
from PIL import Image, ImageFilter
import os

SRC = "assets/photo-02.jpg"
OUT = "assets/icons"
os.makedirs(OUT, exist_ok=True)

logo = Image.open(SRC).convert("RGB")
W, H = logo.size
px = logo.load()


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def is_light(p):
    r, g, b = p
    return r > 185 and g > 165 and b > 135


# ---- rebuild the background plate ----------------------------------------
# The wordmark sits in one horizontal band. Replace that band by blending the
# clean background rows just above and just below it, so the plate holds the
# logo's own gradient and none of the lettering.
TOP, BOT = 184, 271
plate = logo.copy()
pp = plate.load()
for y in range(TOP, BOT):
    t = (y - TOP + 1) / (BOT - TOP + 1)
    for x in range(W):
        a, b = px[x, TOP - 1], px[x, BOT]
        pp[x, y] = tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
plate = plate.filter(ImageFilter.GaussianBlur(8))

# ---- alpha mask: where the logo differs from its own background -----------
alpha = Image.new("L", (W, H))
ap = alpha.load()
for y in range(H):
    for x in range(W):
        d = abs(lum(px[x, y]) - lum(pp[x, y]))
        ap[x, y] = min(255, int(d * 3.4))
alpha = alpha.filter(ImageFilter.GaussianBlur(0.6))


def compose(size_w, size_h, fill_ratio):
    """Wordmark at fill_ratio of the width, centred on the rebuilt background."""
    target_w = max(1, round(size_w * fill_ratio))
    target_h = max(1, round(target_w * H / W))
    if target_h > size_h:  # never let the logo overflow the canvas
        target_h = size_h
        target_w = max(1, round(target_h * W / H))

    # background: the plate scaled to cover the whole canvas
    scale = max(size_w / W, size_h / H)
    bw, bh = max(size_w, round(W * scale)), max(size_h, round(H * scale))
    bg = plate.resize((bw, bh), Image.LANCZOS)
    canvas = bg.crop(((bw - size_w) // 2, (bh - size_h) // 2,
                      (bw - size_w) // 2 + size_w, (bh - size_h) // 2 + size_h))

    art = logo.resize((target_w, target_h), Image.LANCZOS)
    mask = alpha.resize((target_w, target_h), Image.LANCZOS)
    canvas.paste(art, ((size_w - target_w) // 2, (size_h - target_h) // 2), mask)
    return canvas


def square(size, fill_ratio):
    return compose(size, size, fill_ratio)


# ---- favicons -------------------------------------------------------------
for s in (16, 32, 48):
    square(s, 0.94).save(f"{OUT}/favicon-{s}.png", optimize=True)

# multi-size .ico (16, 32, 48) built from the same artwork
square(48, 0.94).save("favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

# ---- apple touch icon -----------------------------------------------------
square(180, 0.88).save(f"{OUT}/apple-touch-icon.png", optimize=True)

# ---- PWA icons ------------------------------------------------------------
square(192, 0.86).save(f"{OUT}/icon-192.png", optimize=True)
square(512, 0.86).save(f"{OUT}/icon-512.png", optimize=True)
# maskable: keep the logo inside the 80% safe zone
square(512, 0.72).save(f"{OUT}/icon-512-maskable.png", optimize=True)

# ---- social preview (Open Graph / Twitter) --------------------------------
compose(1200, 630, 0.60).save(f"{OUT}/og-image.jpg", quality=90, optimize=True, progressive=True)

# ---- iOS launch images ----------------------------------------------------
# iOS ignores manifest splash screens, so it needs one image per device size.
SPLASH = [
    (375, 812), (390, 844), (393, 852), (414, 896), (428, 926), (430, 932),
    (768, 1024), (820, 1180), (834, 1194), (1024, 1366),
]
for w, h in SPLASH:
    compose(w, h, 0.62).save(f"{OUT}/splash-{w}x{h}.jpg", quality=82, optimize=True, progressive=True)

print("wrote", len(os.listdir(OUT)), "files to", OUT)
