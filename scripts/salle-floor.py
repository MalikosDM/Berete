"""
The floor of the room of Yoni prolonged downwards (14/12/2026, the home page on a phone): on a tall phone (390 x 844, 430 x 932) his
9:16 room covering the screen lost its two sides, the plinths of the sides and their busts cut by the edges of the screen. Shown at
the width of the screen, it was shorter than the screen: below it, his floor goes on. Every pixel of his image is kept as it is (the
script checks it); under it, each column continues the colour of the last rows of his floor, its reflections fading into the
smooth colour of the floor over a few hundred pixels (no streak drawn to the end), with a grain measured on his floor. No veil, no
band, no fade to black: the floor keeps its colour.

    .local/venv-cutout/bin/python -I scripts/salle-floor.py <image> <out.png> <ratio (width / height)>
"""
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

SRC, OUT, RATIO = sys.argv[1], sys.argv[2], float(sys.argv[3])
img = Image.open(SRC).convert("RGB")
W, H = img.size
H2 = int(round(W / RATIO))
E = H2 - H
if E <= 0:
    img.save(OUT)
    sys.exit(0)
rng = np.random.default_rng(14)
a = np.asarray(img).astype(np.float32)


def blur(x, r):
    # In floating point (a blur through 8-bit images lost half a level: a faint line at the seam).
    return gaussian_filter(x, sigma=(r, r, 0), mode="nearest").astype(np.float32)


# The last rows of his floor: their colour column by column (the reflections in it), and its smooth colour (blurred across).
B = max(24, H // 120)
last = a[H - B :].mean(0)  # (W, 3)
smooth = blur(last[None].repeat(8, 0), max(8, W // 14))[4]
detail = last - smooth
# The texture of his floor (its last rows): its soft mottling (the larger patches), then its grain (below).
band = a[H - 4 * B :]
MOTTLE = max(6, W // 300)
md = float((blur(band, 6) - blur(band, MOTTLE * 4)).mean(2).std())

y = np.arange(E, dtype=np.float32)[:, None, None]
fade = np.exp(-y / max(60.0, E * 0.1))
ext = smooth[None] + detail[None] * fade
# The mottling: a soft noise of the same size and strength (the same in the three colours, in the proportions of his floor).
m = rng.normal(0.0, 1.0, size=(E, W, 1)).astype(np.float32).repeat(3, 2)
m = blur(m, MOTTLE)[..., :1]
m = m / max(1e-6, float(m.std())) * md
tint = smooth.mean(0) / max(1e-6, float(smooth.mean()))
ext = ext + m * tint[None, None]
# His grain: small blotches (never a grain of single pixels), as strong as his in each colour.
hp = band - blur(band, 6)
sdc = hp.reshape(-1, 3).std(0)
n = gaussian_filter(rng.normal(0.0, 1.0, size=ext.shape).astype(np.float32), sigma=(1.0, 1.0, 0))
n = n / n.reshape(-1, 3).std(0) * sdc
ext = ext + n
# The seam: the first rows are his last rows seen as in a mirror (his own texture, its reflections going on), melting into the
# continuation over a few hundred rows: no line between his floor and its continuation.
K = min(E, max(64, H // 20))
t = (np.arange(K, dtype=np.float32) / K)[:, None, None]
w = 1 - t * t * (3 - 2 * t)
ext[:K] = w * a[H - 1 : H - 1 - K : -1] + (1 - w) * ext[:K]
out = np.concatenate([a, ext], 0)
res = Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8))
assert np.array_equal(np.asarray(res)[:H], np.asarray(img)), "his image changed"
res.save(OUT)
print(f"{W} x {H} -> {W} x {H2} (+{E} rows of floor; grain {sdc.round(2).tolist()}, mottling {md:.2f}; floor {smooth.mean(0).round(1).tolist()})")
