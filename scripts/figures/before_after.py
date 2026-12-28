"""Image pair of the before/after slider ({{< before-after >}}) on the coastal page.

Cuts the two maps out of map_landcover.png, drawn by the coastal repository (docs/img, next to
this repository in ~/Repositories), so both have the same frame. The municipality names are only
on the 2023 map; they are copied to the 1985 one, so they stay still while the slider moves.
Title, legend and source of the original figure are text on the page.

Usage: python scripts/figures/before_after.py   (needs Pillow and NumPy)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT.parent / "coastal" / "docs" / "img" / "map_landcover.png"
DEST = ROOT / "static" / "img" / "projects" / "coastal"
SIZE = (2200, 1640)                       # size of map_landcover.png these positions were read from
BOX = (66, 316, 1062, 1372)               # the 1985 map: left, top, right, bottom
LABELS = [(1586, 826, 1684, 860), (1962, 892, 2024, 922), (1644, 1156, 1782, 1192)]  # names, 2023 map


def offset(a):
    """Distance in pixels from the 1985 map to the 2023 one, by the best match between them."""
    x0, y0, x1, y1 = BOX
    left = a[y0:y1, x0:x1].mean(2)
    return min(range(1040, 1100), key=lambda d: np.abs(left - a[y0:y1, x0 + d:x1 + d].mean(2)).mean())


def label_mask(patch):
    """The name and its white outline: everything a flood from the patch's edge cannot reach."""
    wall = (patch.min(2) > 238) | (patch.max(2) < 90)
    im = Image.fromarray(np.pad(np.where(wall, 255, 0).astype("uint8"), 1)).copy()  # writable
    ImageDraw.floodfill(im, (0, 0), 128)
    return np.asarray(im)[1:-1, 1:-1] != 128


def main():
    im = Image.open(SRC).convert("RGB")
    if im.size != SIZE:
        raise SystemExit(f"{SRC.name} is now {im.size}, not {SIZE}: read BOX and LABELS again")
    a = np.asarray(im).copy()
    d = offset(a.astype(float))
    for x0, y0, x1, y1 in LABELS:
        patch = a[y0:y1, x0:x1]
        m = label_mask(patch)
        a[y0:y1, x0 - d:x1 - d][m] = patch[m]
    x0, y0, x1, y1 = BOX
    for year, dx in ((1985, 0), (2023, d)):
        out = DEST / f"landcover_{year}.webp"
        Image.fromarray(a[y0:y1, x0 + dx:x1 + dx]).save(out, "WEBP", quality=88, method=6)
        print(out.name, (x1 - x0, y1 - y0), f"offset {dx}")


if __name__ == "__main__":
    main()
