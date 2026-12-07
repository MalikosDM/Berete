"""
A taller background made from a very wide one (07/12/2026, the night stadium of Noah Okafor's jersey pendant, 21:9): on a screen
of 16:10 the image covering the height lost its two sides, the green and white of Nigeria on the left, the red and white of
Switzerland on the right. The image stays untouched at the bottom; above it the night goes on: the colour of its top rows, blurred
and fading into the dark of the sky over a few hundred pixels (the glow of the floodlights rising into it), plus a grain like
the image's; the seam melts over the first rows of the image only (the black of its roof).

    .local/venv-cutout/bin/python -I scripts/universe-tall.py <wide image> <out.png> <ratio (width / height)>
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

SRC, OUT, RATIO = sys.argv[1], sys.argv[2], float(sys.argv[3])
img = Image.open(SRC).convert("RGB")
W, H = img.size
H2 = int(round(W / RATIO))
E = H2 - H
if E <= 0:
    img.save(OUT)
    sys.exit(0)
rng = np.random.default_rng(7)


def blur(x, r):
    return np.asarray(Image.fromarray(np.clip(x, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)


# The top of the image (a little more than the band to make), its grain measured on its darkest part.
top = np.asarray(img.crop((0, 0, W, min(H, E + 64)))).astype(np.float32)
lum = top.mean(2)
dark = lum < np.percentile(lum, 30)
hp = top - blur(top, 3)
sd = float(hp[dark].std()) if dark.any() else 2.0
# The colour of the night far above: the darkest tenth of the top rows.
night = np.percentile(top[: max(8, H // 50)].reshape(-1, 3), 8, axis=0)

# The band: the colour of each column of the top rows (never a detail repeated: no floodlight twice), blurred across, fading
# into the night with the distance (the glow of the floodlights rising a little above the roof).
rows = max(8, H // 60)
profile = blur(np.repeat(top[:rows].mean(0)[None], 8, 0), W / 70)[0][None]
d = (np.arange(E)[::-1] + 1)[:, None, None].astype(np.float32)  # distance above the image, in pixels
fade = np.exp(-d / (E * 0.14))
band = night + (profile - night) * fade
band += (blur(rng.normal(0, sd, (E, W, 3)) + 128, 0.6) - 128)

out = np.empty((H2, W, 3), np.float32)
out[:E] = band
out[E:] = np.asarray(img).astype(np.float32)
# The seam: the first rows of the image melt with the blurred band above them.
F = max(24, H // 45)
t = (np.arange(F) / F)[:, None, None]
t = t * t * (3 - 2 * t)
edge = blur(out[E : E + F], W / 400)
out[E : E + F] = edge * (1 - t) + out[E : E + F] * t
Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(OUT)
print("  taller: %dx%d -> %dx%d (sky %d px)" % (W, H, W, H2, E))
