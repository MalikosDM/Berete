"""
The room of the home page and the room of The Safi Link (new direction of Yoni, 13/12/2026): what is measured on his images, so
that every bust stands exactly on its plinth (scripts/salle-media.mjs writes it in src/data/salle.generated.json).

  python3 -I scripts/salle-measure.py <image> '<spec json>'

spec: {"plinths": [[x0, x1, y], ...], "lamps": [[x, y], ...], "podium": [x, y0, y1]}, rough places as shares of the image (read on a
small copy); printed: a JSON of the measures in pixels of the image.

A plinth (a box seen from the front, its top lit): its top is a thin bright band. Its back edge: where the band starts over the wall
(half way from the wall to the band at the middle of the plinth); its front edge: the sharpest fall under the band (the lit top to
the dark front face); the two front corners: the crisp vertical edges of the front face just under it; the two back corners: the
ends of the band a third of the way down it. A lamp: its lit disc, its bottom where the light falls the most right under it. The podium of The Safi Link (a round, lit stage): its top from its back edge over the wall
to its front edge over its lit rim, its sides at the row of its middle.
"""
import json
import sys

import numpy as np
from PIL import Image

path, spec = sys.argv[1], json.loads(sys.argv[2])
img = Image.open(path).convert("RGB")
W, H = img.size
a = np.asarray(img).astype(np.float32)
L = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]


def band_ends(y, xa, xb):
    """The ends of a lit band on a row: the strongest rise on its left half, the strongest fall on its right half."""
    row = np.convolve(L[y - 1 : y + 2, xa:xb].mean(0), np.ones(5) / 5, mode="same")
    g = np.diff(row)
    mid = len(g) // 2
    return xa + int(np.argmax(g[5:mid])) + 5, xa + mid + int(np.argmin(g[mid:-5]))


plinths = []
for x0, x1, yt in spec.get("plinths", []):
    X0, X1, YT = int(x0 * W), int(x1 * W), int(yt * H)
    cx0, cx1 = X0 + (X1 - X0) // 3, X1 - (X1 - X0) // 3
    ys = np.arange(YT - int(0.04 * H), YT + int(0.05 * H))
    prof = L[ys][:, cx0:cx1].mean(1)
    pk = int(np.argmax(prof))
    peak = prof[pk]
    wall = prof[: max(1, pk - int(0.012 * H))].min()
    back = pk
    while back > 0 and prof[back - 1] > wall + 0.5 * (peak - wall):
        back -= 1
    d = np.diff(prof[pk : pk + int(0.02 * H)])
    front = int(ys[pk + int(np.argmin(d))])
    back = int(ys[back])
    yr = front + int(0.025 * H)
    row = L[yr - 3 : yr + 4].mean(0)
    xa, xb = X0 - int(0.03 * W), X1 + int(0.03 * W)
    g = np.abs(np.diff(row[xa:xb]))
    mid = (xb - xa) // 2
    fl, fr = xa + int(np.argmax(g[:mid])), xa + mid + int(np.argmax(g[mid:]))
    bl, br = band_ends(back + max(2, (front - back) // 3), xa, xb)
    plinths.append({"back": back, "front": front, "fl": fl, "fr": fr, "bl": bl, "br": br})

lamps = []
for lx, ly in spec.get("lamps", []):
    # A lamp (since 14/12/2026 a small disc hung from a rod, the middle one a spot in the ceiling): its bottom is the sharpest fall
    # of the light right under its brightest row (the disc), before the soft cone of its beam.
    X, Y = int(lx * W), int(ly * H)
    hw = int(0.004 * W)
    y0, y1 = Y - int(0.05 * H), Y + int(0.06 * H)
    col = np.convolve(L[y0:y1, X - hw : X + hw + 1].mean(1), np.ones(5) / 5, mode="same")
    d = np.diff(col)
    m = int(np.argmax(col[5:-5])) + 5
    # (14/12/2026, his room in chocolate) A lamp is a small lit disc (or the spot in the ceiling): its width, the lit part of its
    # brightest row (brighter than half way from the wall beside it to its brightest pixel).
    ym = y0 + m
    span = int(0.05 * W)
    row = np.convolve(L[ym - 1 : ym + 2, X - span : X + span + 1].mean(0), np.ones(3) / 3, mode="same")
    peak, wall = row[span - hw : span + hw + 1].max(), min(row[:5].mean(), row[-5:].mean())
    lit = np.nonzero(row > wall + 0.5 * (peak - wall))[0]
    near = lit[np.abs(lit - span) < span - 2]
    lamps.append({"x": X, "bottom": ym + int(np.argmin(d[m : m + int(0.02 * H)])), "w": int(near.max() - near.min() + 1) if len(near) else 0})

podium = None
if "podium" in spec:
    px, y0, y1 = spec["podium"]
    X = int(px * W)
    col = np.convolve(L[int(y0 * H) : int(y1 * H), X - 15 : X + 16].mean(1), np.ones(5) / 5, mode="same")
    d = np.diff(col)
    back = int(y0 * H) + int(np.argmax(d[5 : len(d) // 2])) + 5
    front = int(y0 * H) + len(d) // 3 + int(np.argmin(d[len(d) // 3 : -5]))
    ym = (back + front) // 2
    row = np.convolve(L[ym - 2 : ym + 3].mean(0), np.ones(9) / 9, mode="same")
    g = np.diff(row)
    # Its sides: the strongest edges between a tenth of the width and the middle (never the walls at the very sides).
    left = int(np.argmax(g[int(0.09 * W) : W // 2])) + int(0.09 * W)
    right = W // 2 + int(np.argmin(g[W // 2 : int(0.91 * W)]))
    podium = {"back": back, "front": front, "left": left, "right": right}

print(json.dumps({"width": W, "height": H, "plinths": plinths, "lamps": lamps, "podium": podium}))
