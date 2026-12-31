"""Letra gruesa de los nombres japoneses de los espíritus (página Espíritus): los móviles de Apple no tienen negrita redondeada para el japonés.
Recorta M PLUS Rounded 1c Black (licencia SIL OFL 1.1, github.com/google/fonts, ofl/mplusrounded1c) a los kana y los kanji de esos nombres.
Uso, desde fuente/ y cada vez que haya un nombre nuevo:  python3 scripts/letra_espiritus.py MPLUSRounded1c-Black.ttf
Con «--comprobar» en vez de la letra, solo dice si falta alguno.
"""
import re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

OUT = 'public/fonts/nombres-jp.woff2'
read = lambda p: open(f'src/{p}', encoding='utf8').read()
names = re.findall(r"\b8: '([^'|]+)\|", read('data/badges.ts')) + re.findall(r"LEGEND_NAME = '([^'|]+)\|", read('data/badges.ts'))
names += re.findall(r"id: '\w+', jp: '([^']+)', es: '(?:Kami|Yokai)", read('data/shop.ts')) + re.findall(r": '([^']+)'\)\n", read('components/Badges.tsx').split('const nameJp', 1)[1][:200])
kanji = {c for n in names for c in re.sub(r'\{[^}]*\}', '', n) if c.strip()}
if sys.argv[1] == '--comprobar':
    missing = kanji - {chr(c) for c in TTFont(OUT).getBestCmap()}
    sys.exit(f'Faltan en {OUT}: {"".join(sorted(missing))}' if missing else print(len(names), 'nombres, todos con su letra'))
font = TTFont(sys.argv[1])
o = subset.Options(flavor='woff2', layout_features=['kern', 'palt'], name_IDs=[0, 1, 2, 13, 14], hinting=False)
s = subset.Subsetter(o)
s.populate(unicodes=[*range(0x3041, 0x3097), *range(0x30a1, 0x30fd), *map(ord, kanji)])
s.subset(font)
font.flavor = 'woff2'
font.save(OUT)
print(len(names), 'nombres:', ''.join(sorted(kanji)))
