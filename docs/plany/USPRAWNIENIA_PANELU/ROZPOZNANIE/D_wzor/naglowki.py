# Kalam headings as outlines: no embedded font, which the app no longer draws in a still Svg.
# Usage: python naglowki.py <font folder> <out .ts>
import json
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

FONTS, OUT = sys.argv[1:3]
TEXTS = ['Panel RelAI', 'Teraz', 'Komendy', 'Prowadzenie pracy', 'Wiedza o projekcie',
         'Porządek i bezpieczeństwo', 'Mody', 'Do potwierdzenia', 'Zrobione', 'Pracuję nad tym',
         'Nie udało się', 'Koszty', 'Dokumenty', 'Mapa', 'Pomoc']
FACES = [TTFont(f'{FONTS}/kalam-700-{part}.woff2') for part in ('latin', 'latin-ext')]


def draw(text, size):
    x, paths = 0.0, []
    pad, base = round(size * 0.12), round(size * 1.08)
    for ch in text:
        font = next((f for f in FACES if ord(ch) in f.getBestCmap()), None)
        if font is None:
            raise SystemExit(f'Kalam has no glyph for {ch!r} in {text!r}')
        scale = size / font['head'].unitsPerEm
        name = font.getBestCmap()[ord(ch)]
        glyphs = font.getGlyphSet()
        pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, pad + x, base)))
        paths.append(pen.getCommands())
        x += font['hmtx'][name][0] * scale
    width, height = round(x + 2 * pad), round(size * 1.45)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}">'
           '<style>.k{fill:#e0a93b}@media (prefers-color-scheme:light){.k{fill:#9a6a12}}</style>'
           f'<path class="k" d="{"".join(paths)}"/></svg>')
    return {'text': text, 'width': width, 'height': height, 'svg': svg}


art = {f'{t}@{size}': draw(t, size) for t in TEXTS for size in (18, 26)}
with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write('export type Art = { text: string, width: number, height: number, svg: string }\n')
    f.write('export const HEADINGS: Record<string, Art> = ' + json.dumps(art, ensure_ascii=False, indent=1) + '\n')
print(len(art), 'headings, longest', max(len(a['svg']) for a in art.values()), 'characters')
