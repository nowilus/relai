# Takes a drawing off its flat magenta: soft edge, no pink rim, trimmed. python wytnij.py <name> <width px> [--siatka]
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
OUT = HERE.parents[3] / "site/grafika/strona"
MODS = ["panel", "progress", "cache-keeper", "mods", "browser", "input-router", "model-router", "effort", "research"]


def cut(path):
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    pink = np.minimum(r, b) - g  # how much magenta shows through
    alpha = 1 - np.clip((pink - 40) / 150, 0, 1)
    # rim: the drawing has a dark contour, so a half-covered pixel takes the contour's colour
    covered = np.clip(alpha, 0.02, 1)[..., None]
    clean = np.clip((rgb - (1 - covered) * np.array([255, 0, 255], np.float32)) / covered, 0, 255)
    spill = np.clip(np.minimum(clean[..., 0], clean[..., 2]) - clean[..., 1] - 25, 0, None)
    edge = np.asarray(Image.fromarray(((alpha < 0.98) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    for c in (0, 2):
        clean[..., c] = np.where(edge, clean[..., c] - spill, clean[..., c])
    return Image.fromarray(np.dstack([clean, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")


def trimmed(img):
    solid = img.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    return img.crop(solid.getbbox())


def save(img, width, name):
    if img.width > width:
        img = img.convert("RGBa").resize((width, round(img.height * width / img.width)), Image.LANCZOS).convert("RGBA")
    target = OUT / f"{name}.webp"
    img.save(target, quality=88, alpha_quality=92, method=6)
    print(name, img.size, target.stat().st_size // 1024, "KB")


def main():
    name, width = sys.argv[1], int(sys.argv[2])
    source = next(HERE.glob(f"{name}-surowy.*"))
    img = cut(source)
    if "--siatka" in sys.argv:
        cell_w, cell_h = img.width / 3, img.height / 3
        data = np.asarray(img).copy()
        count, labels, stats, centres = cv2.connectedComponentsWithStats((data[..., 3] > 40).astype(np.uint8), connectivity=8)
        cell_of = [int(cy // cell_h) * 3 + int(cx // cell_w) for cx, cy in centres]
        near = cv2.dilate(labels.astype(np.uint16), np.ones((3, 3), np.uint8))
        for i in range(9):
            mine = [n for n in range(1, count) if cell_of[n] == i and stats[n, cv2.CC_STAT_AREA] > 60]
            part = data.copy()
            part[..., 3] = np.where(np.isin(near, mine), part[..., 3], 0)
            one = trimmed(Image.fromarray(part, "RGBA"))
            side = max(one.size)
            square = Image.new("RGBA", (side, side))
            square.paste(one, ((side - one.width) // 2, (side - one.height) // 2))
            save(square, width, f"../mody/relai-{MODS[i]}")
        return
    save(trimmed(img), width, name)


main()
