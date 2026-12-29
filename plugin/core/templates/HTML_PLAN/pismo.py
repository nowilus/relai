"""Podzbiór pisma Nunito dla planów HTML: nunito.ttf z repozytorium RelAI -> fonty/nunito.woff2.

Uruchamia się go z korzenia repozytorium RelAI po zmianie zestawu znaków; do projektów nie jest kopiowany.

    python core/templates/HTML_PLAN/pismo.py      # wymaga: pip install fonttools brotli
"""
import io
import os
import shutil
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC = 'docs/zasoby/PANEL_RELAI/GRAFIKI/nunito.ttf'
OUT = 'core/templates/HTML_PLAN/fonty'

CHARS = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x218, 0x219, 0x21A, 0x21B, 0x2BC, 0x2C6, 0x2DA, 0x2DC, 0x1E9E,
         *range(0x2000, 0x2070), 0x2074, 0x20AC, 0x2122, 0x2212, 0x2215, 0x2248, 0x2260, 0x2264, 0x2265]

os.makedirs(OUT, exist_ok=True)
buf = io.BytesIO()
# recalcTimestamp=False: ten sam plik przy kazdym uruchomieniu
instantiateVariableFont(TTFont(SRC, recalcTimestamp=False), {'wght': (400, 800)}).save(buf)
buf.seek(0)
f = TTFont(buf, recalcTimestamp=False)
o = subset.Options()
o.flavor = 'woff2'
o.layout_features = ['kern', 'liga', 'mark', 'mkmk', 'ccmp', 'locl', 'tnum', 'lnum']
o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
o.hinting = False
s = subset.Subsetter(o)
s.populate(unicodes=CHARS)
s.subset(f)
path = f'{OUT}/nunito.woff2'
subset.save_font(f, path, o)
got = TTFont(path)
have = set(got.getBestCmap())
print(path, os.path.getsize(path), 'znakow', len(have), 'os', [(a.axisTag, a.minValue, a.maxValue) for a in got['fvar'].axes])
print('polskie:', all(ord(c) in have for c in 'ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”–—…·×−'), '| tnum:', any(r.FeatureTag == 'tnum' for r in got['GSUB'].table.FeatureList.FeatureRecord))
print('licencja w pliku:', got['name'].getDebugName(13))
shutil.copyfile('docs/zasoby/PANEL_RELAI/GRAFIKI/nunito-OFL.txt', f'{OUT}/nunito-OFL.md')
