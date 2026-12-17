#!/usr/bin/env python3
"""Rutin app icons: rounded-square green tile + white checkmark."""
from PIL import Image, ImageDraw

ACCENT = (58, 125, 92)      # #3a7d5c
CHECK = (255, 255, 255)

def make(size, pad_frac=0.0):
    """pad_frac: safe-zone padding for maskable (icon occupies center)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    m = int(size * pad_frac)
    box = [m, m, size - m, size - m]
    radius = int((size - 2 * m) * 0.22)
    d.rounded_rectangle(box, radius=radius, fill=ACCENT + (255,))

    # checkmark polyline scaled to inner box
    iw = box[2] - box[0]
    def pt(x, y):  # normalized coords -> pixels
        return (box[0] + x * iw, box[1] + y * iw)
    p1, p2, p3 = pt(0.28, 0.52), pt(0.44, 0.68), pt(0.72, 0.34)
    w = int(iw * 0.085)
    d.line([p1, p2, p3], fill=CHECK + (255,), width=w, joint="curve")
    for p in (p1, p3):  # round caps
        r = w / 2 - 1
        d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=CHECK + (255,))
    return img

import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
make(512).save("icon-512.png")
make(192).save("icon-192.png")
make(180).save("icon-180.png")
make(512, pad_frac=0.14).save("maskable-512.png")
print("icons:", sorted(f for f in os.listdir(".") if f.endswith(".png")))