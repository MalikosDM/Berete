"""
The opening of the home page as a museum (call of 28/11/2026, Yoni and Malik; his notes of 29/11/2026): the black room of the
decor (made by AI, a decor: never a piece) with its thin black plinths, and on them the real black busts of Yoni's photos wearing
his pieces. Two versions, Yoni chooses (the admin, « Textes de l'accueil »):

  A  the room as it is, no trunk: the Safi Link on its bust on the central plinth, in front, the six other plinths around it;
  B  the same room all black (walls and floor), its central plinth taken away: the real photo of the Sirius trunk, cut out, set on
     the floor in the middle, at the size of a real case in the room, under the spot, with its contact shadow and a discreet
     reflection on the floor; the six plinths around it.

Everything must look photographed together, in the same room: the same light from above, the same blacks (#0a0a0a: the black of
the page), the same grain. The busts are made thinner than in the photos (29/11/2026, Yoni: « un peu trop larges en bas », his
photo of the MT cross: narrow shoulders, the bust narrowing down to its base): only the velvet is cut, along a slim outline that
narrows down to the width of the top of its plinth; the jewel is found by its light and is never cut.

What it makes (masters, in <out>/; scripts/scene-media.mjs turns them into the files of the site):
  decor-a.png, decor-b.png   the two rooms, their blacks brought to the black of the page, their sides and floor prolonged;
  bust-<slug>.png            each bust with its piece, cut out along its slim outline, lit from above, transparent around it;
  musee.json                 the size of the decor, the six plinths and the central one (centre, top, width of the bust,
                             depth), the trunk of version B, each bust's proportions.

    python3 -I scripts/musee-compose.py <decor.jpg> <trunk.png> <trunk-mask.png> <out-dir> <slug>=<photo>:<mask> ...

No pixel of a jewel is changed but for the light of the room laid evenly over the whole bust.
"""
import json
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage

DECOR, TRUNK, TRUNK_MASK, OUT = sys.argv[1:5]
BUSTS = [a.split("=", 1) for a in sys.argv[5:]]
PAGE = 10.0
rng = np.random.default_rng(29)

# The thin plinths of the decor (measured on it, shares of the original image): centre, top (the lit edge of the top face),
# width and height of the column (its top to the floor: the nearer, the taller), depth (0 front, 1 middle, 2 back).
PLINTHS = [
    (0.2789, 0.4944, 0.0398, 0.2377, 0),
    (0.3519, 0.4989, 0.0283, 0.1812, 1),
    (0.4064, 0.5019, 0.0208, 0.1434, 2),
    (0.5936, 0.5019, 0.0208, 0.1434, 2),
    (0.6482, 0.4993, 0.0276, 0.1811, 1),
    (0.7211, 0.4944, 0.0398, 0.2381, 0),
]
CENTRE = (0.5, 0.4844, 0.0382, 0.3646)
# The size of a bust is set by its neck (the photos are framed closer or wider): its shoulders are SHOULDER necks wide on each
# side of its axis, its base BASE; its shoulders are BUST_K times as wide as its column is high (the central column, taller and
# thinner, BUST_K_CENTRE): all the busts of the same size in the room, the one in the middle a little larger.
BUST_K, BUST_K_CENTRE = 0.6, 0.55
SHOULDER, BASE = 1.55, 0.68
# Version B: the trunk on the floor, in the middle (its width, share of the original width; the floor under it). On the floor of
# the room, just in front of the front plinths (their base at 0.732), at the size of a real case seen there (2/12/2026, Malik:
# « la taille d'une vraie malle vue à quelques mètres »): a bust's shoulders, 40 cm, are 0.040 of the width at the front plinths;
# the case opened, its lid beside it, about 85 cm wide. Never on the signature nor on a bust.
TRUNK_W, TRUNK_FLOOR = 0.088, 0.758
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
raw = np.asarray(Image.open(DECOR).convert("RGB"))
H, W, _ = raw.shape
E, B = int(W * SIDE), int(H * BOTTOM)


def prolong(a):
    """The room with its blacks lifted to the black of the page, its sides and its floor prolonged into it."""
    a = PAGE + a * (255 - PAGE) / 255
    sd = float((a[:, :60] - blur(a[:, :60], 3)).std())
    k = W // 80

    def side(cols):
        profile = blur(np.repeat(np.median(a[:, cols], 1)[:, None], 8, 1), H / 80)[:, 0]
        return np.repeat(profile[:, None], E, 1) + grain(H, E, sd)

    L, R = side(slice(0, k)), side(slice(W - k, W))
    mid = np.concatenate([L, a, R], 1)
    F = int(W * 0.05)
    t = smooth(np.arange(F) / F)[None, :, None]
    mid[:, E:E + F] = L[:, -1:] * (1 - t) + a[:, :F] * t
    mid[:, E + W - F:E + W] = a[:, W - F:] * (1 - t) + R[:, :1] * t
    NW = mid.shape[1]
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
    return o * w8 + PAGE * (1 - w8), sd


def at(fx, fy):
    """A point of the original room in the prolonged one (pixels)."""
    return E + fx * W, fy * H


def save(o, name, sd):
    o = o + grain(o.shape[0], o.shape[1], sd * 0.6)
    Image.fromarray(np.clip(np.round(o), 0, 255).astype(np.uint8)).save(OUT + "/" + name, compress_level=1)


# Version A: the room as it is; the central plinth a little more in its light (the Safi Link stands there).
roomA, sd = prolong(raw.astype(np.float32))
hh, ww, _ = roomA.shape
cx, ctop, cw, ch = CENTRE
px, py = at(cx, ctop)
wy0, wy1 = int(py - ch * H * 1.15), int(py + ch * H * 0.12)
wx0, wx1 = int(px - cw * W * 4), int(px + cw * W * 4)
Y, X = np.mgrid[wy0:wy1, wx0:wx1].astype(np.float32)
halo = np.exp(-(((X - px) / (cw * W * 1.5)) ** 2 + ((Y - (py - ch * H * 0.32)) / (ch * H * 0.42)) ** 2))
roomA[wy0:wy1, wx0:wx1] += (halo * 7.0)[..., None] * np.array([1.0, 0.86, 0.74], np.float32)
del Y, X, halo
save(roomA, "decor-a.png", sd)
del roomA

# Version B: the central plinth, its ring of light and its reflection taken away (the floor and the wall rebuilt around them),
# then the room made black: walls and floor down to the black of the page, the lamps, the lit tops and the rings of the other
# plinths kept.
hole = np.zeros((H, W), np.uint8)
x0, x1 = int((cx - cw * 0.5 - 0.006) * W), int((cx + cw * 0.5 + 0.006) * W)
hole[int((ctop - 0.006) * H):int(0.86 * H), x0:x1] = 255
hole[int(0.80 * H):int(0.885 * H), int(0.452 * W):int(0.548 * W)] = 255
hole[int(0.85 * H):, int(0.468 * W):int(0.532 * W)] = 255
# (The whole ring of light of that plinth on the floor, wider than its column: the trunk, smaller since 2/12/2026, no longer hides it.)
hole[int(0.785 * H):int(0.895 * H), int(0.395 * W):int(0.605 * W)] = 255
hole = cv2.dilate(hole, np.ones((9, 9), np.uint8))
small = cv2.resize(raw, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
fill = cv2.inpaint(cv2.cvtColor(small, cv2.COLOR_RGB2BGR), cv2.resize(hole, (W // 4, H // 4), interpolation=cv2.INTER_NEAREST), 9, cv2.INPAINT_TELEA)
fill = cv2.cvtColor(cv2.resize(fill, (W, H), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB).astype(np.float32)
soft = blur(hole.astype(np.float32) / 255, 6)[..., None]
b = raw.astype(np.float32) * (1 - soft) + fill * soft
lum = b.mean(2, keepdims=True)
keep = 0.3 + 0.7 * smooth((lum - 34) / 110)
b = b * keep
roomB, _ = prolong(b)
del b, fill, lum, keep

# The trunk on the floor: the real photo of the Sirius trunk, cut out by macOS, under the spot.
tr = np.asarray(Image.open(TRUNK).convert("RGB")).astype(np.float32)
tm = np.asarray(Image.open(TRUNK_MASK).convert("L").resize((tr.shape[1], tr.shape[0]))).astype(np.float32) / 255
ys, xs = np.nonzero(tm > 0.5)
tr, tm = tr[ys.min():ys.max() + 1, xs.min():xs.max() + 1], tm[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
tw = TRUNK_W * W
size = (int(round(tw)), int(round(tr.shape[0] * tw / tr.shape[1])))
th = size[1]
tr = np.asarray(Image.fromarray(np.clip(tr, 0, 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32)
tm = blur(np.asarray(Image.fromarray((tm * 255).astype(np.uint8)).resize(size, Image.LANCZOS)).astype(np.float32) / 255, 0.8)
# The light of the room: from above, a little warm; the trunk a little darker towards the floor.
tr = tr * (1.0 - 0.18 * smooth(np.arange(th) / th))[:, None, None] * np.array([1.02, 1.0, 0.97], np.float32)
fx, fy = at(cx, TRUNK_FLOOR)
left, up = int(round(fx - size[0] / 2)), int(round(fy - th))
# The spot: a cone from the lamp down to the trunk, a pool of light on the floor around it, its contact shadow.
wy0, wy1 = int(at(0, 0.10)[1]), min(hh, int(fy + th * 0.9))
wx0, wx1 = max(0, int(fx - tw * 1.4)), min(ww, int(fx + tw * 1.4))
Y, X = np.mgrid[wy0:wy1, wx0:wx1].astype(np.float32)
span = fy - wy0
cone_w = tw * (0.08 + 0.55 * np.clip((Y - wy0) / span, 0, 1))
cone = np.exp(-((X - fx) / np.maximum(cone_w, 1)) ** 2) * smooth((Y - wy0) / (span * 0.5)) * (Y < fy)
pool = np.exp(-(((X - fx) / (tw * 0.78)) ** 2 + ((Y - fy) / (th * 0.16)) ** 2))
win = roomB[wy0:wy1, wx0:wx1]
light = np.array([255, 228, 206], np.float32)
win += (cone * 0.035 + pool * 0.10)[..., None] * light
shadow = np.exp(-(((X - fx) / (tw * 0.53)) ** 2 + ((Y - fy) / (th * 0.035)) ** 2))
win *= 1 - 0.8 * shadow[..., None]
del Y, X, cone, cone_w, pool, shadow
# Its reflection on the floor: the trunk upside down under it, faint, fading fast, a little soft.
R = int(th * 0.45)
ref = tr[::-1][:R]
ra = tm[::-1][:R] * (0.16 * (1 - smooth(np.arange(R) / R)))[:, None]
ref, ra = blur(ref, 1.6), blur(ra, 1.6)
region = roomB[up + th:up + th + R, left:left + size[0]]
region[:] = ref * ra[..., None] + region * (1 - ra[..., None])
region = roomB[up:up + th, left:left + size[0]]
region[:] = tr * tm[..., None] + region * (1 - tm[..., None])
save(roomB, "decor-b.png", sd)
del roomB


# ---------- The busts ----------
def bust(photo, mask):
    p = np.asarray(Image.open(photo).convert("RGB")).astype(np.float32)
    h, w, _ = p.shape
    vm = np.asarray(Image.open(mask).convert("L").resize((w, h))).astype(np.float32) / 255
    lum = blur(p.mean(2), w / 500)
    bg = np.percentile(lum[: h // 12, : w // 12], 60)
    m = (lum > bg + 3.2) | (vm > 0.5)
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        m = lab == (1 + int(np.argmax(sizes)))
    m = ndimage.binary_fill_holes(m)
    m = blur(m.astype(np.float32), w / 260) > 0.5
    m = ndimage.binary_fill_holes(m)
    # The jewel: what is much lighter than the velvet of the bust (diamonds, gold), its links joined, a margin around it; only
    # its large parts (a light on the velvet or behind the bust is not a jewel).
    velvet = np.percentile(lum[m], 45)
    jewel = (p.mean(2) > max(48.0, velvet * 2.2)) & m
    jewel = ndimage.binary_closing(jewel, np.ones((5, 5)), iterations=max(2, w // 260))
    lab, n = ndimage.label(jewel)
    if n > 1:
        sizes = ndimage.sum(jewel, lab, range(1, n + 1))
        jewel = np.isin(lab, 1 + np.nonzero(sizes > max(w * w * 0.0004, sizes.max() * 0.03))[0])
    jewel = ndimage.binary_fill_holes(jewel)
    jsafe = ndimage.binary_dilation(jewel, iterations=max(4, w // 90))
    rows = np.nonzero(m.any(1))[0]
    y0 = max(0, rows.min() - h // 80)
    p, m, jewel, jsafe = p[y0:], m[y0:], jewel[y0:], jsafe[y0:]
    h = p.shape[0]
    # Its neck: the width of the velvet a tenth of the way down from its top to its shoulders; its axis, the middle of it.
    width = m.sum(1)
    top = int(np.nonzero(width)[0].min())
    broad = np.nonzero(width >= 0.6 * w)[0]
    shoulder0 = int(broad.min()) if len(broad) else h // 3
    ny = top + max(3, (shoulder0 - top) // 4)
    cols = np.nonzero(m[ny])[0]
    neck = float(cols.max() - cols.min() + 1)
    axis = float((cols.max() + cols.min()) / 2)
    # The slim outline: the photo's own outline (its neck, the slope of its shoulders) inside a body that keeps the shoulders
    # narrow and narrows down to its base; its corners rounded; the jewel and its margin always inside it.
    sh = SHOULDER * neck
    wide = np.nonzero(width >= 2 * sh * 0.98)[0]
    shoulder = int(wide.min()) if len(wide) else shoulder0
    v = np.clip((np.arange(h) - shoulder) / max(1, h - shoulder), 0, 1)
    half = sh - (sh - BASE * neck) * (v ** 1.25)
    X = np.arange(w)[None, :]
    body = (m & (np.abs(X - axis) <= half[:, None])).astype(np.uint8)
    r = max(3, int(neck * 0.22))
    body = cv2.morphologyEx(body, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    slim = body.astype(bool) | jsafe
    slim = blur(slim.astype(np.float32), w / 150) > 0.5
    slim = ndimage.binary_fill_holes(slim) | jsafe
    al = blur(slim.astype(np.float32), w / 1000)
    al = np.maximum(al, jewel.astype(np.float32))
    # The light of the room: warm, from above; the lower bust in the shadow, its new edges turning away into the dark.
    vv = np.arange(h) / h
    fall = (1.0 - 0.55 * smooth((vv - 0.4) / 0.6))[:, None]
    edge = ndimage.distance_transform_edt(slim)
    turn = 1.0 - 0.55 * (1 - smooth(edge / (w * 0.07)))
    jw = np.clip(blur(jewel.astype(np.float32), 3) * 1.5, 0, 1)
    shade = fall * turn
    shade = shade * (1 - jw) + (1 - (1 - fall) * 0.25) * jw
    p = p * shade[..., None] * np.array([1.04, 1.0, 0.93], np.float32)
    rgba = np.dstack([np.clip(p, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8)
    # Trimmed to the bust (its width around its axis), so that its middle is the middle of the image.
    cols = np.nonzero(al.max(0) > 0.02)[0]
    reach = max(axis - cols.min(), cols.max() - axis) + 2
    l0, l1 = int(max(0, axis - reach)), int(min(w, axis + reach + 1))
    im = Image.fromarray(rgba[:, l0:l1], "RGBA")
    # Its width in shoulders (2 × SHOULDER necks): the site draws it at the width of the shoulders of its plinth times this.
    return im, (l1 - l0) / (2 * sh)


busts = {}
for slug, spec in BUSTS:
    photo, mask = spec.split(":", 1)
    im, kept = bust(photo, mask)
    im.save(OUT + "/bust-" + slug + ".png", compress_level=1)
    busts[slug] = {"ratio": round(im.height / im.width, 4), "scale": round(kept, 4)}


def plinth(x, y, colh, depth, k=BUST_K):
    # w: the width of the shoulders of a bust on this plinth, share of the decor (a bust is drawn w × its scale wide).
    return {"x": round((E + x * W) / ww, 5), "y": round(y * H / hh, 5), "w": round(k * colh * H / ww, 5), "depth": depth}


meta = {
    "width": ww,
    "height": hh,
    "room": {"x": E / ww, "y": 0, "w": W / ww, "h": H / hh},
    "plinths": [plinth(x, y, colh, d) for x, y, _, colh, d in PLINTHS],
    "centre": plinth(cx, ctop, ch, -1, BUST_K_CENTRE),
    "trunk": {"x": round(fx / ww, 5), "y": round(fy / hh, 5), "w": round(tw / ww, 5), "h": round(th / hh, 5)},
    "busts": busts,
}
with open(OUT + "/musee.json", "w") as f:
    json.dump(meta, f, indent=1)
print(ww, hh, len(busts))
