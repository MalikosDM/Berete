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
            (255, 401), (216, 418), (194, 434), (195, 441), (191, 448), (191, 463), (187, 470), (187, 485), (184, 493), (185, 505), (181, 508), (185, 511),
            (185, 522), (182, 531), (183, 541), (181, 543), (181, 547), (177, 551), (180, 554), (180, 558), (177, 560), (176, 566), (173, 570), (171, 599),
            (169, 601), (171, 604), (171, 613), (169, 615), (171, 618), (170, 637), (176, 640), (176, 642), (181, 648), (181, 654), (185, 657), (185, 660),
            (181, 663), (185, 667), (188, 667), (193, 672), (193, 675), (198, 679), (198, 690), (201, 692), (201, 695), (205, 697), (204, 705), (206, 708),
            (210, 710), (213, 716), (213, 719), (209, 721), (210, 726), (214, 729), (215, 738), (217, 740), (217, 746), (212, 748), (219, 750), (219, 757),
            (217, 759), (222, 765), (223, 769), (225, 771), (227, 768), (236, 769), (239, 775), (239, 816), (237, 818), (237, 825), (239, 827), (239, 830),
            (237, 832), (235, 839), (235, 851), (237, 853), (237, 857), (235, 859), (233, 869), (233, 894), (231, 897), (229, 939), (226, 944), (224, 955),
            (226, 979), (228, 983), (245, 987), (385, 997), (396, 994), (400, 989), (398, 985), (402, 983), (406, 978), (407, 972), (410, 970), (415, 960),
            (415, 956), (423, 941), (425, 931), (429, 923), (428, 917), (433, 912), (434, 903), (436, 901), (436, 896), (441, 883), (443, 869), (446, 867),
            (446, 855), (451, 846), (452, 835), (454, 832), (454, 825), (457, 821), (458, 811), (462, 809), (462, 805), (466, 801), (479, 795), (479, 792),
            (483, 789), (492, 774), (492, 769), (497, 761), (498, 756), (501, 753), (503, 743), (508, 737), (510, 729), (515, 725), (521, 713), (528, 708),
            (528, 705), (536, 699), (537, 694), (546, 682), (546, 677), (550, 673), (550, 661), (552, 659), (551, 652), (548, 649), (553, 634), (553, 630),
            (557, 621), (573, 606), (577, 600), (577, 578), (573, 570), (568, 565), (561, 563), (555, 558), (554, 547), (550, 539), (545, 536), (546, 534),
            (543, 531), (542, 520), (534, 501), (534, 493), (530, 489), (530, 484), (525, 478), (524, 474), (521, 474), (511, 463), (511, 452), (502, 454),
            (482, 440), (467, 434), (460, 427), (449, 424), (433, 425), (365, 412), (358, 413), (355, 410), (336, 410), (322, 405), (315, 406), (311, 403),
            (298, 401), (296, 403), (287, 403), (278, 400), (271, 405), (266, 401),
        ],
        "reach": 150,
        "wide": 1.25,
        # Its outline follows the edge of the pavé to the pixel (the crown whole, traced on a 6x zoom): one pixel around it,
        # and the wrist dark right after it (never a rim of skin lit around the watch).
        "margin": 1,
        "rim": 1.0,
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
