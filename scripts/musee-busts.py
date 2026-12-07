"""
The busts of the opening of the home page (07/12/2026, Malik: the cut pieces of photos of the busts « ratées », their shoulders
and their foot cut by the frame of the photo, a black fringe, light rectangles around them, blurred on a large screen). Each bust
remade by AI from the real photos of Yoni, validated by Malik on 07/12/2026: the whole bust (shoulders, foot), the jewel faithful
to the real photo. Two files each (.local/hero-bustes-0712/): its cut-out (PNG, 1529 × 2048, transparent) and the same image in
3584 × 4800 on white. Taken as they are: never regenerated, the jewel never retouched.

What is done here, and only this:
  - the outline: the cut-out of Malik, enlarged to the 4K image, then along its edge the exact share of velvet and of white of
    each pixel (the white of the 4K image known around it): its soft pixels kept their white (a light line on the black room);
    the colour of each edge pixel is the velvet's own (the white taken out). Where the jewel itself touches the edge (a chain on
    a shoulder), the outline of the cut-out is kept and only its white is taken out;
  - the light of the room: a spot above each bust: the velvet lit at the top (the neck, the shoulders), darker down to its foot
    and towards its sides, a little warm; the jewel untouched;
  - cut to the bust (its foot the bottom of the image: it stands on the top of its plinth), at 1600 px wide.

    python3 -I scripts/musee-busts.py <out-dir> <slug>=<cut-out.png>:<white-4k.jpg> ...

Writes <out-dir>/bust-<slug>.png and <out-dir>/busts.json ({slug: {ratio, foot, footW}}: its height / width, the height of its
foot (share of its height), the width of its foot (share of its width)).
"""
import json
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

OUT = sys.argv[1]
BUSTS = [a.split("=", 1) for a in sys.argv[2:]]
MASTER_W = 1600


def blur(x, r):
    if x.ndim == 2:
        return ndimage.gaussian_filter(x, r)
    return np.stack([ndimage.gaussian_filter(x[..., c], r) for c in range(x.shape[2])], 2)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def masked_mean(img, mask, r):
    """The mean of img over mask around each pixel (gaussian r), and how much of the mask is there."""
    m = mask.astype(np.float32)
    w = blur(m, r)
    v = blur(img * m[..., None], r)
    return v / np.maximum(w, 1e-4)[..., None], w


def bust(cut_png, white_jpg):
    C = np.asarray(Image.open(white_jpg).convert("RGB")).astype(np.float32)
    H, W, _ = C.shape
    # The cut-out of Malik, enlarged to the 4K image.
    a0 = np.asarray(Image.open(cut_png).convert("RGBA").getchannel("A").resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
    a0 = np.clip(a0, 0, 1)
    sure_fg = ndimage.binary_erosion(a0 > 0.985, iterations=7)
    sure_bg = ndimage.binary_erosion(a0 < 0.01, iterations=4)
    band = ~(sure_fg | sure_bg)
    # Only the edge (a few pixels around the outline of the cut-out), never the inside of the bust.
    band &= ndimage.binary_dilation(a0 > 0.003, iterations=3)
    # The white around it, and the colour of the velvet (or of the jewel) just inside the edge.
    B, wb = masked_mean(C, sure_bg, 24)
    B[wb < 0.02] = 254.0
    F, wf = masked_mean(C, sure_fg, 7)
    lumF = F.mean(2)
    # The exact share of each edge pixel: how far its colour is from the white towards the velvet.
    d = B - F
    a_mix = np.clip(((B - C) * d).sum(2) / np.maximum((d * d).sum(2), 1.0), 0, 1)
    # Trusted where the inside is dark velvet (far from the white); where the jewel touches the edge (light inside), the outline of
    # the cut-out is kept, but a pixel as white as the ground around it is ground (the cut-out kept a light rim around the links).
    trust = smooth((150.0 - lumF) / 60.0) * (wf > 0.03)
    ground = smooth((B.mean(2) - C.mean(2) - 3.0) / 22.0)
    a = np.where(band, trust * a_mix + (1 - trust) * a0 * ground, a0)
    a = np.where(sure_fg, 1.0, np.where(sure_bg, 0.0, a))
    # The colour of each edge pixel without the white mixed into it; at very low shares, the colour of the inside.
    safe = np.maximum(a, 1e-3)[..., None]
    Fc = np.clip((C - (1 - a)[..., None] * B) / safe, 0, 255)
    k = smooth(a / 0.45)[..., None]
    Fc = Fc * k + F * (1 - k)
    col = np.where(band[..., None], Fc, C)
    del Fc, B, F, d, a_mix, trust, safe, k

    # The bust only: its largest part (and what touches it).
    lab, n = ndimage.label(a > 0.05)
    if n > 1:
        sizes = ndimage.sum(a > 0.05, lab, range(1, n + 1))
        keep = ndimage.binary_dilation(lab == (1 + int(np.argmax(sizes))), iterations=2)
        a = a * keep
    ys, xs = np.nonzero(a > 0.004)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    col, a = col[y0:y1, x0:x1], a[y0:y1, x0:x1]
    h, w = a.shape

    # The jewel: what is much lighter than the velvet at its height (the photo is already lit from above: its velvet goes from a
    # light grey at the neck to almost black at the foot), its links joined, its dark facets inside it; a soft margin around it.
    lum = col.mean(2)
    inside = a > 0.95
    rows = np.full(h, np.nan, np.float32)
    for y in range(0, h, 16):
        v = lum[y:y + 16][inside[y:y + 16]]
        if v.size > 50:
            rows[y:y + 16] = np.median(v)
    ok = ~np.isnan(rows)
    rows = np.interp(np.arange(h), np.nonzero(ok)[0], rows[ok]) if ok.any() else np.full(h, 30.0)
    rows = ndimage.gaussian_filter1d(rows, 40)
    jewel = (lum > np.maximum(60.0, rows * 2.4)[:, None]) & inside
    jewel = ndimage.binary_closing(jewel, np.ones((5, 5)), iterations=3)
    lab, n = ndimage.label(jewel)
    if n > 1:
        sizes = ndimage.sum(jewel, lab, range(1, n + 1))
        jewel = np.isin(lab, 1 + np.nonzero(sizes > max(w * w * 0.00015, sizes.max() * 0.01))[0])
    jewel = ndimage.binary_fill_holes(jewel)
    jw = np.clip(blur(jewel.astype(np.float32), 5) * 1.6, 0, 1)

    # The light of the spot above: the velvet as lit at the top, a little darker down to its foot, its sides turning away into the
    # dark, a little warm; the jewel untouched.
    v = np.arange(h, dtype=np.float32) / h
    fall = (1.0 - 0.3 * smooth((v - 0.35) / 0.65))[:, None]
    edge = ndimage.distance_transform_edt(a > 0.5)
    turn = 1.0 - 0.3 * (1 - smooth(edge / (w * 0.04)))
    shade = fall * turn
    warm = np.array([1.03, 1.0, 0.95], np.float32)
    lit = col * (shade[..., None] * warm)
    col = lit * (1 - jw[..., None]) + col * jw[..., None]
    del lit, edge, turn, shade, lum

    # Its foot: the bottom rows of the bust (how wide it stands on its plinth).
    rows = (a > 0.5).sum(1)
    foot_w = float(np.median(rows[int(h * 0.985):])) / w

    rgba = np.dstack([np.clip(np.round(col), 0, 255), np.clip(np.round(a * 255), 0, 255)]).astype(np.uint8)
    im = Image.fromarray(rgba, "RGBA")
    mw = min(MASTER_W, w)
    mh = int(round(h * mw / w))
    # Reduced with the colours weighted by their share (premultiplied): no dark or light line around it.
    im = im.convert("RGBa").resize((mw, mh), Image.LANCZOS).convert("RGBA")
    return im, {"ratio": round(mh / mw, 4), "footW": round(foot_w, 4)}


meta = {}
for slug, spec in BUSTS:
    cut, white = spec.split(":", 1)
    im, info = bust(cut, white)
    im.save(OUT + "/bust-" + slug + ".png", compress_level=1)
    meta[slug] = info
    print(" ", slug, im.size, info)
with open(OUT + "/busts.json", "w") as f:
    json.dump(meta, f, indent=1)
