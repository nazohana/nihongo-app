"""Saca de la fuente Yuji Boku (Kinuta Font Factory, licencia SIL OFL 1.1) el contorno de los kanjis que se encienden en la piedra: src/data/stoneKanji.ts.
Uso: pip install fonttools brotli; npm pack @fontsource/yuji-boku y descomprimirlo; después
  python3 scripts/kanji_piedra.py <carpeta files del paquete> 傘 福 鯉 …
Hay que poner todos los kanjis de «glow», en data/badges.ts, porque el archivo se escribe entero."""
import sys
from pathlib import Path
from fontTools.misc.transform import Transform
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

SIZE = 100
left, out = list(dict.fromkeys(''.join(sys.argv[2:]))), {}
for file in sorted(Path(sys.argv[1]).glob('*-400-normal*.woff2')):
    if len(out) == len(left):
        break
    font = TTFont(file)
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()
    for k in left:
        if k in out or ord(k) not in cmap:
            continue
        glyph, box = glyphs[cmap[ord(k)]], BoundsPen(glyphs)
        glyph.draw(box)
        x0, y0, x1, y1 = box.bounds
        s = SIZE / max(x1 - x0, y1 - y0)
        pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.removesuffix('.0'))
        glyph.draw(TransformPen(pen, Transform(s, 0, 0, -s, -s * (x0 + x1) / 2, s * (y0 + y1) / 2)))
        out[k] = pen.getCommands()
assert len(out) == len(left), f'No están en la fuente: {set(left) - set(out)}'
rows = '\n'.join(f"  {k}: '{out[k]}'," for k in left)
Path('src/data/stoneKanji.ts').write_text(f"/** Kanjis que se encienden en la piedra al completarla, centrados en 0,0 y de {SIZE} de lado. Salen de Yuji Boku (Kinuta Font Factory, licencia SIL OFL 1.1) con scripts/kanji_piedra.py. */\nexport const STONE_KANJI = {{\n{rows}\n}}\nexport type StoneKanji = keyof typeof STONE_KANJI\n")
