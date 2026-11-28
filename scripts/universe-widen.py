"""
A wide background made from a portrait one (28/11/2026, the blue Genkidama of the Genki Dama: on its computer image the sphere of
energy was cut by the top of the image, on its phone portrait it is whole; Yoni wants it seen whole, breathing above the piece).
The portrait stays in the middle, untouched; on each side each row goes on with the colour of its edge (its median over a strip,
blurred, plus a grain like the image's), the seams melting over a few per cent of the portrait (only its black and its stars).

    python3 -I scripts/universe-widen.py <portrait> <out.png> <ratio>
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

SRC, OUT, RATIO = sys.argv[1], sys.argv[2], float(sys.argv[3])
a = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
H, W, _ = a.shape
rng = np.random.default_rng(11)


def blur(x, r):
    return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)


k = max(24, W // 40)
sd = float((a[:, :k] - blur(a[:, :k], 4)).std())
E = int(round((H * RATIO - W) / 2))


def side(cols):
    profile = blur(np.repeat(np.median(a[:, cols], 1)[:, None], 8, 1), H / 60)[:, 0]
    g = (blur(rng.normal(0, sd, (H, E)) + 128, 0.6) - 128)[..., None]
    return np.repeat(profile[:, None], E, 1) + g


L, R = side(slice(0, k)), side(slice(W - k, W))
o = np.concatenate([L, a, R], 1)
F = int(W * 0.08)
t = (np.arange(F) / F)[None, :, None]
t = t * t * (3 - 2 * t)
o[:, E:E + F] = L[:, -1:] * (1 - t) + a[:, :F] * t
o[:, E + W - F:E + W] = a[:, W - F:] * (1 - t) + R[:, :1] * t
Image.fromarray(np.clip(np.round(o), 0, 255).astype(np.uint8)).save(OUT, compress_level=1)
print(o.shape[1], o.shape[0], E)
