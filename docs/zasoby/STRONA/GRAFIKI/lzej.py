# A lighter copy (avif) beside every webp of the page; says what it costs and how far it is from the original.
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).parents[4] / "site/grafika/strona"
NAMES = sys.argv[1:] or ["zapis", "plan", "zespol", "plecak", "oboz", "fiolki", "wstega"]


def lighter(name):
    source = OUT / f"{name}.webp"
    if not source.exists():
        return f"{name}: brak"
    img = Image.open(source).convert("RGBA" if name != "wstega" else "RGB")
    target = OUT / f"{name}.avif"
    img.save(target, quality=62 if name != "wstega" else 45, speed=3)
    back = np.asarray(Image.open(target).convert("RGB")).astype(float)
    solid = np.asarray(img.convert("RGBA"))[..., 3] > 250
    off = np.abs(back - np.asarray(img.convert("RGB")).astype(float)).mean(-1)[solid].mean()
    return f"{name}: webp {source.stat().st_size // 1024} KB, avif {target.stat().st_size // 1024} KB, różnica {off:.1f}/255"


with ThreadPoolExecutor() as pool:
    print("\n".join(pool.map(lighter, NAMES)))
