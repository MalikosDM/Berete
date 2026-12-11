"""The computer image of the Genkidama of 20/11 made whole at the top (11/12/2026, Yoni: the big blue sphere must be seen whole,
never cut by the menu). Its sphere is cut by the top of the image; the image is made taller by `extra` pixels (at its own width),
the rows above the centre of the sphere being those below it seen in a mirror (a sphere of light and its rays look the same both
ways), melted into the original rows over a band. Nothing of the image is changed under that band.

python3 -I scripts/universe-mirror-top.py <source> <out.png> <centre y in pixels> <extra in pixels> <band in pixels>
"""
import sys

import numpy as np
from PIL import Image

src, out, centre, extra, band = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
image = np.asarray(Image.open(src).convert("RGB"))
height, width, _ = image.shape
taller = np.zeros((height + extra, width, 3), np.uint8)
taller[extra:] = image
c = centre + extra
rows = extra + band
for y in range(rows):
    mirror = int(round(2 * c - y))
    if not 0 <= mirror < taller.shape[0]:
        raise SystemExit("the mirror falls outside the image: a smaller extra")
    # 1 above the original image, then a soft (cosine) melt into its own rows over the band.
    t = 1.0 if y < extra else 0.5 + 0.5 * np.cos(np.pi * (y - extra) / band)
    row = taller[mirror].astype(np.float32)
    if t >= 1.0:
        taller[y] = taller[mirror]
    else:
        taller[y] = np.clip(row * t + taller[y].astype(np.float32) * (1 - t), 0, 255).astype(np.uint8)
Image.fromarray(taller).save(out, optimize=False)
print("  mirrored top: %d x %d (+%d px above)" % (width, taller.shape[0], extra))
