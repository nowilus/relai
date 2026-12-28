# Checks that the font of the page (site/fonty/nunito.woff2) has every letter the site shows; with --zapisz cuts it again
# from the full Nunito. python pismo.py [--zapisz]   (needs: fonttools, brotli)
import json
import re
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[4]
SITE = ROOT / "site"
FULL = ROOT / "docs/zasoby/PANEL_RELAI/GRAFIKI/nunito.ttf"
FONT = SITE / "fonty/nunito.woff2"
# Latin with Polish letters, and the signs of a page: quotes, dashes, spaces, arrows
RANGES = [(0x20, 0x7E), (0xA0, 0xFF), (0x100, 0x17F), (0x2010, 0x2026), (0x2030, 0x203A), (0x20AC, 0x20AC), (0x2122, 0x2122), (0x2190, 0x2193), (0x2212, 0x2212)]


def letters():
    pages = "".join((SITE / name).read_text(encoding="utf8") for name in ["wideo/index.html", "pl/wideo/index.html"])
    words = "".join(json.dumps(json.loads((SITE / f"tresc/{lang}.json").read_text(encoding="utf8")), ensure_ascii=False) for lang in ["pl", "en"])
    return {ord(c) for c in re.sub(r"<style>.*?</style>", "", pages, flags=re.S) + words if c.isprintable()}


def cut():
    options = subset.Options(flavor="woff2", layout_features=["*"], drop_tables=["DSIG"])
    font = subset.load_font(str(FULL), options)
    worker = subset.Subsetter(options)
    worker.populate(unicodes=[n for a, b in RANGES for n in range(a, b + 1)] + sorted(letters()))
    worker.subset(font)
    subset.save_font(font, str(FONT), options)


if "--zapisz" in sys.argv:
    cut()
known = set(TTFont(FONT).getBestCmap())
missing = sorted(letters() - known)
print(f"{FONT.name}: {FONT.stat().st_size // 1024} KB, {len(known)} znaków; brak: {' '.join(map(chr, missing)) or 'nic'}")
sys.exit(1 if missing else 0)
