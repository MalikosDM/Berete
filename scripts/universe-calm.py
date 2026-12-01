"""
A calmer copy of a background (1/12/2026, Yoni: on a phone the VfB stadium « must be seen », its red only in touches): the reds of the
image (the smoke of the flares, the glow of the roof) lose most of their colour and a little of their light, everything else stays as
it is (the stands, the lights, the pitch, the confetti). A decor made by AI: never a piece.

    python3 -I scripts/universe-calm.py <in> <out.png> [keep]      keep: the share of the red kept (0.3 by default)
"""
import sys

import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
KEEP = float(sys.argv[3]) if len(sys.argv) > 3 else 0.3
im = Image.open(SRC).convert("RGB")
hsv = np.asarray(im.convert("HSV")).astype(np.float32)
h, s, v = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
# How red a pixel is: its hue near red (orange included), its colour strong enough.
dist = np.minimum(np.abs(h - 8), 360 - np.abs(h - 8))
red = np.clip(1 - (dist - 18) / 22, 0, 1) * np.clip((s - 0.25) / 0.25, 0, 1)
s2 = s * (1 - red * (1 - KEEP))
v2 = v * (1 - red * 0.12)
out = np.stack([hsv[..., 0], np.clip(s2 * 255, 0, 255), np.clip(v2 * 255, 0, 255)], -1).astype(np.uint8)
Image.fromarray(out, "HSV").convert("RGB").save(OUT, compress_level=1)
print(im.size, "red share", round(float((red > 0.5).mean()), 3))
