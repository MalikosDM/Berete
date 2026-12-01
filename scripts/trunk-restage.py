"""
The last two trunks on the staging of the others (1/12/2026; Yoni, 27/11/2026, 01 h 19: « il faut qu'elles soient toutes sur le
même fond, que tout soit uniforme »): the Dragon Ball Trunk and The Hand Cube were rendered with a low camera and a light of their
own. Like the two glass displays (scripts/trunk-staging.py), each is set on the real staging of the reference, the Butterfly Trunk:
its wall, its golden spot from above, its black marble plinth, the same size and the same place for every box.

    python3 -I scripts/trunk-restage.py <box> <folder of the box> <closed image of the reference> <out folder> <mask tool>

<folder of the box>: closed.png, open.png (its square images) and ouverture.mp4, fermeture.mp4 (its films; frame 0 = closed, the
last frame = open, the camera fixed). Writes closed.jpg, open.jpg (as large as its images) and ouverture.mp4, fermeture.mp4 (as
large as its films, nearly lossless) in <out folder>.

How: the box itself (real pixels, never generated) is lifted from each image and each frame by macOS (its outline, scripts/
cutout-mask.swift), without its own plinth (the rows under its base, measured on its closed image); it is scaled and moved so that
its base stands on the middle of the plinth of the reference, its whole height and width (closed and open) inside the square; under
it a soft contact shadow and its faint reflection in the marble, as the reference reflects its own trunk. Everything else is the
reference without its trunk (scripts/trunk-staging.py, clean_reference).
"""
import importlib.util
import json
import os
import subprocess
import sys
import tempfile

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("trunk_staging", os.path.join(HERE, "trunk-staging.py"))
staging = importlib.util.module_from_spec(spec)
spec.loader.exec_module(staging)

SLUG, SRC, REF, OUT, TOOL = sys.argv[1:6]
# Where the base of a box stands on the plinth of the reference (shares of the square): its middle, a little in front of the middle
# of the top of the plinth; the top margin kept free above the highest box (its lid open).
CX, BASE_Y = staging.REFERENCE["centre"], 0.715
TOP, SIDE = 0.05, 0.05
# Never larger than the trunk of the reference: its base as wide as that trunk at most.
REF_WIDTH = 0.61


def mask_of(img: np.ndarray, tmp: str) -> np.ndarray:
    """The outline macOS lifts from an image (0..1, its size)."""
    a, b = os.path.join(tmp, "f.png"), os.path.join(tmp, "m.png")
    cv2.imwrite(a, img)
    subprocess.run([TOOL, a, b], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    m = cv2.imread(b, cv2.IMREAD_GRAYSCALE)
    m = cv2.resize(m, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_LINEAR)
    return m.astype(np.float32) / 255


def base_row(mask: np.ndarray) -> int:
    """The row where the box stands on its own plinth: the first row, under its middle, where the outline widens to the plinth."""
    n = mask.shape[0]
    rows = np.nonzero(mask.max(1) > 0.5)[0]
    top, bottom = rows.min(), rows.max()
    width = (mask > 0.5).sum(1).astype(np.float32)
    body = np.median(width[top + (bottom - top) // 8: top + (bottom - top) // 2])
    for y in range(top + (bottom - top) // 2, bottom):
        if width[y] > body * 1.12:
            return int(y) - 1
    return int(bottom)


tmp = tempfile.mkdtemp(prefix="berete-restage-")
closed = cv2.imread(os.path.join(SRC, "closed.png"))
opened = cv2.imread(os.path.join(SRC, "open.png"))
N = closed.shape[0]
mc, mo = mask_of(closed, tmp), mask_of(opened, tmp)
yb = base_row(mc)
union = np.maximum(mc, mo)
union[yb:] = 0
ys, xs = np.nonzero(union > 0.5)
top_y = ys.min()
# The middle of its base: the middle of the closed box over the few rows above its base.
band = mc[max(0, yb - int(0.03 * N)): yb] > 0.5
cols = np.nonzero(band.any(0))[0]
x_mid = (cols.min() + cols.max()) / 2
base_w = (cols.max() - cols.min()) / N
height = (yb - top_y) / N
half = max(x_mid - xs.min(), xs.max() - x_mid) / N
scale = min((BASE_Y - TOP) / height, (0.5 - SIDE) / half, REF_WIDTH / base_w)
print(f"  {SLUG}: base at {yb / N:.3f}, height {height:.3f}, base {base_w:.3f}, scale {scale:.3f}")
# Where its former square goes in the new one (for the places of its light and of its piece, src/data/trunks.ts).
with open(os.path.join(OUT, "meta.json"), "w") as fh:
    json.dump({"x": float(x_mid / N), "y": float(yb / N), "scale": float(scale), "cx": CX, "base": BASE_Y}, fh)


def affine(n: int) -> np.ndarray:
    """Its pixels (at n px) to the staging (at n px): its base middle on the plinth of the reference, scaled."""
    k = n / N
    sx, sy = x_mid * k, yb * k
    return np.float32([[scale, 0, CX * n - scale * sx], [0, scale, BASE_Y * n - scale * sy]])


plates = {}


def plate(n: int) -> np.ndarray:
    if n not in plates:
        ref = cv2.imread(REF).astype(np.float32)
        ref = cv2.resize(ref, (n, n), interpolation=cv2.INTER_AREA if n < ref.shape[0] else cv2.INTER_CUBIC)
        plates[n] = staging.clean_reference(ref)
    return plates[n]


def compose(img: np.ndarray, mask: np.ndarray) -> np.ndarray:
    n = img.shape[0]
    k = n / N
    m = mask.copy()
    cut = int(round(yb * k))
    m[cut:] = 0
    # A soft edge of a pixel at its base, never a line.
    m[max(0, cut - 2): cut] *= 0.6
    M = affine(n)
    moved = cv2.warpAffine(img.astype(np.float32), M, (n, n), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.warpAffine(m, M, (n, n), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    a = np.clip(cv2.GaussianBlur(a, (0, 0), 0.7 * n / 1440), 0, 1)[..., None]
    bg = plate(n).copy()
    # Its contact shadow on the marble, right under its base.
    Y, X = np.mgrid[0:n, 0:n].astype(np.float32) / n
    w = base_w * scale / 2
    shadow = np.exp(-(((X - CX) / (w * 1.15)) ** 2 + ((Y - BASE_Y - 0.004) / 0.018) ** 2))
    bg *= (1 - 0.6 * shadow)[..., None]
    # Its faint reflection in the polished marble (the box mirrored about its base, fading in a few per cent of the square).
    flip = cv2.flip(moved * a, 0)
    fa = cv2.flip(a[..., 0], 0)
    shift = np.float32([[1, 0, 0], [0, 1, 2 * BASE_Y * n - n]])
    refl = cv2.warpAffine(flip, shift, (n, n))
    ra = cv2.warpAffine(fa, shift, (n, n))
    fall = np.clip(1 - (Y - BASE_Y) / 0.07, 0, 1) * (Y > BASE_Y)
    cx, cy, ea, eb = staging.REFERENCE["plinth"]
    inside = (((X - cx) / ea) ** 2 + ((Y - cy) / eb) ** 2 <= 1).astype(np.float32)
    r = (0.16 * fall * inside * ra)[..., None]
    bg = bg + r * cv2.GaussianBlur(refl, (0, 0), 1.0) * (1 - np.clip(bg, 0, 255) / 255)
    out = a * moved + (1 - a) * bg
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


cv2.imwrite(os.path.join(OUT, "closed.jpg"), compose(closed, mc), [cv2.IMWRITE_JPEG_QUALITY, 97])
cv2.imwrite(os.path.join(OUT, "open.jpg"), compose(opened, mo), [cv2.IMWRITE_JPEG_QUALITY, 97])

for name in ("ouverture.mp4", "fermeture.mp4"):
    src = os.path.join(SRC, name)
    n = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip())
    enc = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{n}x{n}", "-r", "24", "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "12", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(OUT, name)],
        stdin=subprocess.PIPE,
    )
    prev = None
    count = 0
    for f in staging.frames(src, n):
        m = mask_of(f, tmp)
        # The outline steadied from one frame to the next (no shimmer at its edges).
        mm = m if prev is None else 0.6 * m + 0.4 * prev
        prev = m
        enc.stdin.write(compose(f, mm).tobytes())
        count += 1
    enc.stdin.close()
    if enc.wait() != 0:
        raise SystemExit("ffmpeg failed: " + name)
    print(f"  {SLUG}: {name} {count} frames")
