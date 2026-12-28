"""The page's one strong sign: the trail as a broad ribbon of strands, light on one edge, grain in the shade. python wstega.py <out.webp> [seed]"""
import sys

import numpy as np
from PIL import Image

W, H, SS = 2400, 1500, 2
BG = np.array([9, 11, 17]) / 255
EMBER, ORANGE, SAND = (np.array(c) / 255 for c in ([92, 22, 4], [250, 112, 18], [255, 214, 150]))
NIGHT, BLUE, ICE = (np.array(c) / 255 for c in ([6, 22, 74], [28, 104, 240], [170, 214, 255]))
STRANDS, WIDTH = 10, 0.082
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 4)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return a + (b - a) * t[..., None]


w, h = W * SS // 2, H * SS // 2
y, x = np.mgrid[0:h, 0:w].astype(np.float32)
x, y = x / h, y / h
angle = np.radians(-38)
u = (x - 1.08) * np.cos(angle) + (y - 0.42) * np.sin(angle)
v = -(x - 1.08) * np.sin(angle) + (y - 0.42) * np.cos(angle)
v = v + 0.17 * np.sin(u * 2.7 + 0.5) + 0.05 * np.sin(u * 5.1 + 2.0)
place = v / WIDTH + STRANDS / 2
index = np.floor(place)
f = place - index
grain = rng.random((h, w), dtype=np.float32)
out = np.broadcast_to(BG, (h, w, 3)).copy()
begin, end = rng.uniform(-1.05, -0.62, STRANDS), rng.uniform(0.42, 0.98, STRANDS)
for i in range(STRANDS):
    here = index == i
    if not here.any():
        continue
    middle = 1 - abs(i - (STRANDS - 1) / 2) / (STRANDS / 2)
    dark, base, light = (NIGHT, BLUE, ICE) if i in (7, 8) else (EMBER, ORANGE, SAND)
    lit = f ** 1.7
    colour = mix(np.broadcast_to(dark, (h, w, 3)), base, smooth(0.05, 0.8, lit))
    colour = mix(colour, light, smooth(0.72, 1.0, lit) * (0.35 + 0.5 * smooth(-0.5, 0.35, u)))
    along = smooth(begin[i], begin[i] + 0.55, u) * (1 - smooth(end[i] - 0.5, end[i], u))
    strength = along * (0.42 + 0.58 * middle) * smooth(0.0, 0.22, f + 0.02) * (1 - smooth(0.985, 1.0, f))
    # the ends do not fade like mist, they fall apart into grain
    kept = strength * (0.55 + 0.45 * smooth(grain * 0.9 - 0.1, grain * 0.9 + 0.35, strength))
    out = np.where(here[..., None], mix(out, colour, kept), out)
out += (grain[..., None] - 0.5) * 0.028 * (out.max(-1, keepdims=True) > 0.07)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[1], quality=82, method=6)
