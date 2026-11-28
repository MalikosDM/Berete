"""
The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik): the black room of the decor (made by AI, a decor:
never a piece), the real Sirius trunk on its low plinth in the middle, and on the six plinths in a V, the real black busts of
Yoni's photos wearing his pieces. Everything must look photographed together, in the same room: the same light from above, the
same blacks (#0a0a0a: the black of the page), contact shadows on the plinths, the same grain.

What it makes (masters, in <out>/; scripts/page-media.mjs turns them into the files of the site):
  decor.png        the room, its blacks brought to the black of the page, its sides and its floor prolonged (each row goes on
                   with the colour of its edge plus a grain, as the hero did), the trunk set on its plinth with its shadow and a
                   pool of light from above;
  bust-<slug>.png  each bust with its piece, cut out (its own outline: macOS lifts the jewel, the velvet of the bust is found by
                   its light over the black of the studio), warmed to the light of the room, lit from above (its lower part in
                   the shadow, its cut shoulders melting into the dark), transparent around it;
  musee.json       the size of the decor, the six plinths (centre, top, width of the bust, depth) and each bust's proportions.

    python3 -I scripts/musee-compose.py <decor.jpg> <trunk.png> <trunk-mask.png> <out-dir> <slug>=<photo>:<mask> ...

No pixel of a jewel is changed but for the light of the room laid evenly over the whole bust.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

DECOR, TRUNK, TRUNK_MASK, OUT = sys.argv[1:5]
BUSTS = [a.split("=", 1) for a in sys.argv[5:]]
PAGE = 10.0
rng = np.random.default_rng(28)

# The plinths of the decor (measured on their lit tops, shares of the original image): centre, top (middle of the lit face),
# width of the top, depth (0 front, 1 middle, 2 back). The low plinth of the trunk: its top face from 0.718 to 0.776.
PLINTHS = [
    (0.2475, 0.5420, 0.0972, 0),
    (0.3718, 0.5160, 0.0644, 1),
    (0.4480, 0.5010, 0.0461, 2),
    (0.5565, 0.5010, 0.0474, 2),
    (0.6285, 0.5160, 0.0625, 1),
    (0.7503, 0.5420, 0.0978, 0),
]
CENTRE = (0.5012, 0.752, 0.19)
# A bust is a little narrower than the top of its plinth (the lit top shows on both sides of it).
BUST_ON_PLINTH = 0.84
# The trunk, smaller than on the former hero (Yoni: the jewels first, the busts must be seen): its width on its plinth.
TRUNK_ON_PLINTH = 0.8
# How much room is added around the room: each side (share of the width), below (share of the height).
SIDE, BOTTOM = 0.10, 0.26


def blur(x, r):
    if x.ndim == 2:
        return ndimage.gaussian_filter(x, r)
    return np.stack([ndimage.gaussian_filter(x[..., c], r) for c in range(x.shape[2])], 2)


def grain(h, w, sd):
    return (blur(rng.normal(0, sd, (h, w)), 0.7))[..., None]


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


# ---------- The room ----------
a = np.asarray(Image.open(DECOR).convert("RGB")).astype(np.float32)
H, W, _ = a.shape
# Its blacks are the black of the page (a lift of the darkest values only, the lights untouched).
a = PAGE + a * (255 - PAGE) / 255
sd = float((a[:, :60] - blur(a[:, :60], 3)).std())
E, B = int(W * SIDE), int(H * BOTTOM)


def side(cols):
    profile = blur(np.repeat(np.median(a[:, cols], 1)[:, None], 8, 1), H / 80)[:, 0]
    return np.repeat(profile[:, None], E, 1) + grain(H, E, sd)


k = W // 80
L, R = side(slice(0, k)), side(slice(W - k, W))
mid = np.concatenate([L, a, R], 1)
F = int(W * 0.05)
t = smooth(np.arange(F) / F)[None, :, None]
mid[:, E:E + F] = L[:, -1:] * (1 - t) + a[:, :F] * t
mid[:, E + W - F:E + W] = a[:, W - F:] * (1 - t) + R[:, :1] * t
NW = mid.shape[1]
# The floor goes on below, softer (its reflections smoothed), then into the black of the page.
brow = blur(np.repeat(np.median(mid[-k:], 0)[None], 8, 0), W / 60)[0]
bottom = np.repeat(brow[None], B, 0) + grain(B, NW, sd)
o = np.concatenate([mid, bottom], 0)
G = int(H * 0.05)
t = smooth(np.arange(G) / G)[:, None, None]
o[H - G:H] = mid[-G:] * (1 - t) + brow[None] * t
hh, ww, _ = o.shape
yy = smooth((hh - 1 - np.arange(hh)) / (B * 0.9))[:, None]
xx = smooth(np.minimum(np.arange(ww), ww - 1 - np.arange(ww)) / (E * 0.85))[None, :]
w8 = (yy * xx)[..., None]
o = o * w8 + PAGE * (1 - w8)


def at(fx, fy):
    """A point of the original room in the prolonged one (pixels)."""
    return E + fx * W, fy * H


# ---------- The trunk on its plinth ----------
tr = np.asarray(Image.open(TRUNK).convert("RGB")).astype(np.float32)
tm = np.asarray(Image.open(TRUNK_MASK).convert("L").resize((tr.shape[1], tr.shape[0]))).astype(np.float32) / 255
ys, xs = np.nonzero(tm > 0.5)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
tr, tm = tr[y0:y1, x0:x1], tm[y0:y1, x0:x1]
cx, top, pw = CENTRE
tw = TRUNK_ON_PLINTH * pw * W
scale = tw / tr.shape[1]
th = tr.shape[0] * scale
size = (int(round(tw)), int(round(th)))
tr = np.asarray(Image.fromarray(np.clip(tr, 0, 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32)
tm = np.asarray(Image.fromarray((tm * 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32) / 255
tm = blur(tm, 0.8)
# The light of the room: from above, a little warm; the trunk a little darker towards its base.
fall = (1.0 - 0.28 * smooth(np.arange(size[1]) / size[1]))[:, None, None]
tr = tr * fall * np.array([1.03, 1.0, 0.95], np.float32)
# Its colours a little quieter in the dim room (its red suede, its print), never brighter than the busts.
grey = tr.mean(2, keepdims=True)
tr = (grey + (tr - grey) * 0.88) * 0.9
px, py = at(cx, top)
left, up = int(round(px - size[0] / 2)), int(round(py - size[1]))
# A pool of light on the plinth and a cone from above, very soft (a spot per plinth, the trunk's too), in a window around it.
wy0, wy1 = max(0, int(py - th * 3.3)), min(hh, int(py + th * 0.8))
wx0, wx1 = max(0, int(px - tw * 1.6)), min(ww, int(px + tw * 1.6))
Y, X = np.mgrid[wy0:wy1, wx0:wx1].astype(np.float32)
pool = np.exp(-(((X - px) / (tw * 0.75)) ** 2 + ((Y - py) / (th * 0.22)) ** 2))
cone_w = tw * (0.25 + 0.55 * np.clip((Y - (py - th * 2.6)) / (th * 2.6), 0, 1))
cone = np.exp(-((X - px) / np.maximum(cone_w, 1)) ** 2) * np.clip((Y - (py - th * 3.2)) / (th * 3.2), 0, 1) * (Y < py)
light = np.array([255, 226, 205], np.float32)
win = o[wy0:wy1, wx0:wx1]
win += (pool * 0.10 + cone * 0.045)[..., None] * light
# Its contact shadow on the plinth: dark right under it, soft around.
shadow = np.exp(-(((X - px) / (tw * 0.56)) ** 2 + ((Y - py) / (th * 0.035)) ** 2))
win *= 1 - 0.75 * shadow[..., None]
del Y, X, pool, cone, cone_w, shadow
region = o[up:up + size[1], left:left + size[0]]
alpha = tm[..., None]
region[:] = tr * alpha + region * (1 - alpha)

# Grain over everything (the room, the trunk) and the edges of the page exact.
o = o + grain(hh, ww, sd * 0.6)
Image.fromarray(np.clip(np.round(o), 0, 255).astype(np.uint8)).save(OUT + "/decor.png", compress_level=1)


# ---------- The busts ----------
def bust(photo, mask):
    p = np.asarray(Image.open(photo).convert("RGB")).astype(np.float32)
    h, w, _ = p.shape
    jm = np.asarray(Image.open(mask).convert("L").resize((w, h))).astype(np.float32) / 255
    lum = blur(p.mean(2), w / 500)
    bg = np.percentile(lum[: h // 12, : w // 12], 60)
    m = (lum > bg + 3.2) | (jm > 0.5)
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        m = lab == (1 + int(np.argmax(sizes)))
    m = ndimage.binary_fill_holes(m)
    # A smooth outline (velvet has no ragged edge), then a soft edge of a pixel or two.
    m = blur(m.astype(np.float32), w / 260) > 0.5
    m = ndimage.binary_fill_holes(m)
    al = blur(m.astype(np.float32), w / 900)
    al = np.maximum(al, blur(jm, 1.0))
    ys, xs = np.nonzero(al > 0.05)
    y0 = max(0, ys.min() - h // 80)
    p, al = p[y0:], al[y0:]
    h = p.shape[0]
    # The light of the room: warm, from above; the lower bust and its cut shoulders into the dark.
    v = np.arange(h) / h
    fall = (1.0 - 0.62 * smooth((v - 0.45) / 0.55))[:, None]
    u = np.abs(np.arange(w) / (w - 1) - 0.5) * 2
    side_dark = (1.0 - 0.7 * smooth((u - 0.62) / 0.38))[None, :]
    # (The jewel itself takes a quarter of that shadow only: its stones stay lit by the spot in front of it.)
    jw = np.clip(blur(jm[y0:], 3) * 1.5, 0, 1)
    shade = fall * side_dark
    shade = shade * (1 - jw) + (1 - (1 - shade) * 0.25) * jw
    p = p * shade[..., None] * np.array([1.04, 1.0, 0.93], np.float32)
    # The cut shoulders and the cut base melt away (only a dark velvet there, never a jewel).
    fade = smooth((1 - u) / 0.16)[None, :] * smooth((1 - v) / 0.05)[:, None]
    al = al * np.maximum(fade, blur(jm[y0:], 2) > 0.3)
    rgba = np.dstack([np.clip(p, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


busts = {}
for slug, spec in BUSTS:
    photo, mask = spec.split(":", 1)
    im = bust(photo, mask)
    im.save(OUT + "/bust-" + slug + ".png", compress_level=1)
    busts[slug] = {"ratio": round(im.height / im.width, 4)}

meta = {
    "width": ww,
    "height": hh,
    # The room of the original image inside the prolonged one (shares of the prolonged one).
    "room": {"x": E / ww, "y": 0, "w": W / ww, "h": H / hh},
    "plinths": [
        {"x": round((E + x * W) / ww, 5), "y": round(y * H / hh, 5), "w": round(BUST_ON_PLINTH * pw * W / ww, 5), "depth": d}
        for x, y, pw, d in PLINTHS
    ],
    "trunk": {"x": round(px / ww, 5), "y": round(py / hh, 5), "w": round(tw / ww, 5), "h": round(th / hh, 5)},
    "busts": busts,
}
with open(OUT + "/musee.json", "w") as f:
    json.dump(meta, f, indent=1)
print(ww, hh, len(busts))
