#!/usr/bin/env python3
"""
The openings of the two watches only ever filmed on the wrist (Malik, 6/12/2026: « la photo au poignet collée telle quelle,
en rectangle, au milieu du décor des rouages : le seul endroit du site où une pièce n'est pas détourée »). A clean cut-out was
tried first (macOS, scripts/cutout-mask.swift): it lifts the sleeve of Radja's sweatshirt, the red cloth beside it and the
caption of the story with his arm, and Tajon's forearm as a block that fills the image: not clean. So, as Malik asked then,
the photo on the wrist itself, melting into the decor of the page on its edges, never a rectangle: it follows the outline of
the watch (traced on its image, a few pixels around it), the watch keeps its light, the wrist darkens and fades away around it,
as under the spot of the page (src/pages/PiecePage.tsx, `WRIST_OPENINGS`).

The watch itself is never touched: inside its outline the image is the image of the film, pixel for pixel, fully opaque
(checked). Read from the films of the stories on the site (public/media/stories, 720 × 1280), never enlarged. Writes
public/media/pieces/<slug>/opening.<version>.webp and src/data/wrist-openings.generated.json.

  .local/venv-cutout/bin/python scripts/wrist-openings.py
"""
import hashlib
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA = os.path.join(ROOT, "src", "data", "wrist-openings.generated.json")

# film: a film of the site; at: its second (the sharpest image where the watch is whole, chosen image by image);
# watch: its outline in that image (pixels, traced on a fine grid at the edge of the case, the crown and the bracelet: no skin
# left inside it, nothing grey of the watch outside it), never touched;
# reach: how far the photo goes beyond it before it is gone (pixels); wide: a horizontal step counts that much more (the arm
# leaves the image on both sides: it fades sooner across than along it).
WATCHES = {
    "tajon-buchanan-iced-watch": {
        "film": "/media/stories/tajon-buchanan/02.mp4",
        "at": 6.75,
        "watch": [
            (255, 401), (216, 418), (191, 436), (192, 441), (188, 448), (188, 463), (184, 470), (184, 485), (181, 493), (182, 504), (178, 508), (182, 512),
            (179, 529), (180, 541), (174, 551), (177, 557), (170, 570), (168, 599), (166, 601), (168, 604), (168, 613), (166, 615), (168, 618), (167, 636),
            (177, 646), (178, 654), (181, 657), (178, 663), (189, 671), (194, 678), (195, 690), (202, 698), (201, 705), (210, 716), (206, 723), (212, 732),
            (214, 744), (210, 748), (216, 752), (215, 762), (225, 774), (233, 771), (236, 775), (236, 816), (234, 818), (236, 831), (232, 839), (234, 858),
            (229, 880), (226, 940), (224, 956), (227, 983), (245, 987), (280, 990), (320, 993), (360, 996), (385, 997), (396, 994), (403, 985), (410, 976), (426, 942), (432, 924), (431, 917),
            (436, 912), (445, 873), (449, 867), (449, 855), (454, 846), (460, 815), (468, 803), (483, 794), (495, 774), (495, 769), (505, 751), (512, 731),
            (517, 726), (521, 717), (539, 699), (540, 694), (548, 684), (549, 677), (553, 673), (553, 661), (555, 659), (554, 652), (551, 649), (554, 641),
            (553, 636), (556, 633), (556, 626), (563, 615), (578, 600), (580, 593), (579, 578), (574, 568), (560, 556), (558, 544), (543, 522), (544, 516),
            (537, 501), (537, 493), (533, 489), (533, 484), (528, 475), (521, 471), (514, 462), (514, 455), (511, 452), (503, 454), (482, 440), (465, 432),
            (460, 427), (449, 424), (443, 425), (365, 412), (358, 413), (355, 410), (337, 409), (322, 405), (315, 406), (311, 403), (298, 401), (294, 403),
            (278, 400), (271, 405), (266, 401),
        ],
        "reach": 150,
        "wide": 1.25,
        # Its outline already follows the edge of the pavé: one pixel around it, and the wrist dark right after it (never a
        # rim of skin lit around the watch).
        "margin": 1,
        "rim": 1.5,
    },
    "radja-nainggolan-iced-watch": {
        "film": "/media/stories/radja-nainggolan/01.mp4",
        "at": 4.4,
        "watch": [(395, 560), (420, 540), (445, 522), (505, 522), (560, 532), (582, 548), (600, 565), (612, 574), (620, 580), (612, 591), (580, 600), (560, 608), (553, 640), (553, 672), (547, 693), (522, 703), (480, 720), (440, 740), (424, 786), (399, 789), (393, 780), (381, 762), (370, 742), (366, 705), (366, 680), (372, 650), (378, 590)],
        "reach": 95,
        "wide": 1.0,
        # The red cloth beside his arm (below left of the watch) never in it.
        "noRed": True,
    },
}
# Pixels kept around the traced outline (drawn on a fine grid: the watch whole inside it, nothing that looks like the watch
# left just outside it), unless the watch says otherwise ("margin"); how fast the light falls just outside it ("rim", pixels).
MARGIN = 3
RIM = 3.0


def still(film: str, at: float, out: str) -> None:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(at), "-i", os.path.join(ROOT, "public", film.lstrip("/")), "-frames:v", "1", out], check=True)


def smooth(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def main() -> None:
    data = {}
    if os.path.exists(DATA):
        with open(DATA) as f:
            data = json.load(f)
    with tempfile.TemporaryDirectory() as tmp:
        for slug, w in WATCHES.items():
            frame = os.path.join(tmp, slug + ".png")
            still(w["film"], w["at"], frame)
            img = Image.open(frame).convert("RGB")
            width, height = img.size
            outline = Image.new("L", (width, height), 0)
            ImageDraw.Draw(outline).polygon(w["watch"], fill=255)
            watch = ndi.binary_dilation(np.asarray(outline) > 0, iterations=w.get("margin", MARGIN))
            # How far each pixel is from the watch (0 on it).
            far = ndi.distance_transform_edt(~watch, sampling=(1.0, w["wide"]))
            reach = float(w["reach"])
            alpha = smooth(1 - far / reach) ** 1.2
            # The light of the page: an oval spot on the watch, the wrist lit softly under it and dark around it (never a glow
            # that follows the outline of the watch); the photo melts into the dark of the page. The watch keeps its own light.
            wy, wx = np.nonzero(watch)
            cx, cy = (wx.min() + wx.max()) / 2, (wy.min() + wy.max()) / 2
            hx, hy = (wx.max() - wx.min()) / 2 * 0.95, (wy.max() - wy.min()) / 2 * 0.95
            yy, xx = np.mgrid[0:height, 0:width]
            spot = np.sqrt(((xx - cx) / hx) ** 2 + ((yy - cy) / hy) ** 2)
            light = np.maximum(0.12 + 0.88 * np.exp(-far / w.get("rim", RIM)), 0.12 + 0.24 * smooth(1 - (spot - 0.65) / 0.9))[:, :, None]
            rgb = np.clip(np.round(np.asarray(img, dtype=np.float64) * light), 0, 255).astype(np.uint8)
            rgba = np.dstack([rgb, np.round(alpha * 255).astype(np.uint8)])
            # The watch untouched: its pixels are those of the film, fully opaque.
            if not np.array_equal(rgba[watch][:, :3], np.asarray(img)[watch]) or rgba[watch][:, 3].min() < 255:
                sys.exit(slug + ": the watch was changed")
            # Never a straight cut where the image ends.
            edge = np.concatenate([alpha[0], alpha[-1], alpha[:, 0], alpha[:, -1]])
            if edge.max() > 0.004:
                sys.exit(slug + ": it reaches the edge of the image")
            if w.get("noRed"):
                px = np.asarray(img, dtype=np.int32)
                red = (px[:, :, 0] > 140) & (px[:, :, 1] < 70) & (px[:, :, 2] < 80)
                if red.any() and alpha[red].max() > 0.03:
                    sys.exit(slug + ": the red cloth shows (" + str(round(float(alpha[red].max()), 3)) + ")")
            ys, xs = np.nonzero(alpha > 0.004)
            box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
            out = Image.fromarray(rgba, "RGBA").crop(tuple(box))
            version = hashlib.sha256(out.tobytes()).hexdigest()[:10]
            folder = os.path.join(ROOT, "public", "media", "pieces", slug)
            os.makedirs(folder, exist_ok=True)
            for old in os.listdir(folder):
                if old.startswith("opening.") and old.endswith(".webp"):
                    os.remove(os.path.join(folder, old))
            name = "opening." + version + ".webp"
            out.save(os.path.join(folder, name), "WEBP", quality=92, alpha_quality=100, method=6)
            wy, wx = np.nonzero(watch)
            data[slug] = {
                "src": "/media/pieces/" + slug + "/" + name,
                "width": out.width,
                "height": out.height,
                "source": w["film"] + "@" + str(w["at"]),
                # Where the watch stands in it (fractions), for the checks of the page.
                "watch": [round((wx.min() - box[0]) / out.width, 4), round((wy.min() - box[1]) / out.height, 4), round((wx.max() + 1 - box[0]) / out.width, 4), round((wy.max() + 1 - box[1]) / out.height, 4)],
            }
            print(slug, out.size, name)
    with open(DATA, "w") as f:
        json.dump(data, f, indent=1)
        f.write("\n")


if __name__ == "__main__":
    main()
