"""Pergaminos con el nombre de cada carta de la Ruta, uno por estado: src/views/pergamino*.svg, a 4x para que se vean nítidos.
Uso: python3 scripts/pergamino_ruta.py
Se estira como marco (border-image, en route.css): los rollos y los bordes de arriba y abajo no se deforman, y el papel se alarga con el texto. Los cortes de CSS son L, R, T y B por 4."""
from pathlib import Path

W, H, L, R, T, B = 64, 32, 13, 12, 9, 10
INK, RED, DARK, PAPER, SHADE, LIGHT = '#463226', '#c9472f', '#a43521', '#fbf3df', '#e6d5b0', '#e2705a'
wave = lambda y, d: f'C{L + 13} {y - d} {W - R - 13} {y + d} {W - R + 4} {y}'
top, low = 3.6, H - 4.6
back = f'C{W - R - 13} {low + 1.6} {L + 13} {low - 1.6} {L - 4} {low}'
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W * 4}" height="{H * 4}" viewBox="0 0 {W} {H}" stroke-linecap="round" stroke-linejoin="round">
<path d="M{L - 4} {top}{wave(top, 1.6)}V{low}{back}Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.8"/>
<path d="M{L - .6} {top + 1.2}V{low - 1.2}M{W - R + .4} {top + 1.2}V{low - 1.2}" stroke="{SHADE}" stroke-width="2.4"/>
<path d="M4.6 1.9V.9H8.4V1.9" fill="{INK}" stroke="{INK}" stroke-width="1.2"/>
<rect x="1.4" y="1.9" width="10.2" height="{H - 3.4}" rx="4.4" fill="{RED}" stroke="{INK}" stroke-width="1.9"/>
<path d="M4 6V{H - 11}" stroke="{LIGHT}" stroke-width="1.5"/><path d="M9.6 6V{H - 11}" stroke="{DARK}" stroke-width="1.7"/>
<path d="M1.4 {H - 6}a5.1 4.5 0 0 1 10.2 0a5.1 4.5 0 0 1 -10.2 0Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.7"/>
<path d="M6.5 {H - 6.2}v2.4" stroke="{INK}" stroke-width="2.6"/>
<rect x="{W - 9.8}" y="1.4" width="8.4" height="{H - 4.4}" rx="3.8" fill="{RED}" stroke="{INK}" stroke-width="1.9"/>
<path d="M{W - 7.6} 5.5V{H - 11}" stroke="{LIGHT}" stroke-width="1.4"/><path d="M{W - 3.2} 5.5V{H - 11}" stroke="{DARK}" stroke-width="1.5"/>
<path d="M{W - 9.8} {H - 7}a4.2 3.8 0 0 1 8.4 0a4.2 3.8 0 0 1 -8.4 0Z" fill="{PAPER}" stroke="{INK}" stroke-width="1.6"/>
</svg>'''

# El papel dice el estado (usuario, 2027-01-02): verde clarito, hecho; beige, bloqueado; blanco, lo demás. Las puntas de los rollos siguen claras
WHITE, GREEN, BEIGE = ('#fffdf8', '#e6d5b0'), ('#d3eba6', '#a9cf70'), ('#ead8b2', '#cfb888')
# Los rollos: rojos, los de siempre; amarillos, la carta que toca (#ffd84d, el nivel actual en path.css); marrones, las cartas en sepia; verdes, el test de ruta aprobado
REDS, GOLD, BROWN, LEAF = (RED, DARK, LIGHT), ('#ffd84d', '#dda928', '#ffee9f'), ('#927a5f', '#72604a', '#c5a580'), ('#5d9c22', '#457a16', '#7dba3c')
for name, (paper, shade), roll in (
    ('', WHITE, REDS), ('-amarillo', WHITE, GOLD), ('-abierto', WHITE, BROWN), ('-cerrado', BEIGE, BROWN), ('-hecho', GREEN, BROWN), ('-verde', GREEN, LEAF),
):
    out = svg.replace(f'fill="{PAPER}"', f'fill="{paper}"', 1).replace(SHADE, shade)
    for a, b in zip(REDS, roll): out = out.replace(a, b)
    Path(f'src/views/pergamino{name}.svg').write_text(out + '\n')
