"""El paisaje en gris que se ve en la Ruta mientras llega el mapa: montañas, cerros, árboles, lagos y un río, en siluetas.
Uso: python3 scripts/mapa_gris.py → src/views/mapa-gris.svg. Se repite sin corte a los lados y hacia abajo; el mapa es la mitad del centro (x de 310 a 930), con el camino libre."""
import math
import random
from pathlib import Path

W, H = 1240, 1100
rnd = random.Random(5)
out = []


def grey(tone):
    """El gris del fondo, oscurecido; sin transparencia, para que lo de detrás no se vea a través"""
    return '#' + ''.join(f'{round(a + (b - a) * tone):02x}' for a, b in zip((216, 213, 207), (74, 68, 58)))


def put(d, tone):
    out.append(f'<path d="{d}" fill="{grey(tone)}"/>')


def blob(x, y, rx, ry, tone, n=14):
    """Una mancha de suelo, de borde ondulado"""
    p = [(x + rx * k * math.cos(a), y + ry * k * math.sin(a)) for i in range(n) for a, k in [(i * 2 * math.pi / n, rnd.uniform(.84, 1.08))]]
    mid = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(p, p[1:] + p[:1])]
    put(f'M{mid[-1][0]:.0f} {mid[-1][1]:.0f}' + ''.join(f'Q{a[0]:.0f} {a[1]:.0f} {b[0]:.0f} {b[1]:.0f}' for a, b in zip(p, mid)) + 'z', tone)


def peak(x, y, w, h):
    put(f'M{x - w:.0f} {y}Q{x - w * .42:.0f} {y - h * .45:.0f} {x - w * .13:.0f} {y - h * .95:.0f}Q{x} {y - h * 1.06:.0f} {x + w * .13:.0f} {y - h * .95:.0f}Q{x + w * .42:.0f} {y - h * .45:.0f} {x + w} {y}Q{x} {y + h * .1:.0f} {x - w:.0f} {y}z', .17)
    # La nieve, más clara
    s = f'M{x - w * .29:.0f} {y - h * .69:.0f}Q{x - w * .2:.0f} {y - h * .82:.0f} {x - w * .13:.0f} {y - h * .95:.0f}Q{x} {y - h * 1.06:.0f} {x + w * .13:.0f} {y - h * .95:.0f}Q{x + w * .2:.0f} {y - h * .82:.0f} {x + w * .29:.0f} {y - h * .69:.0f}L{x + w * .14:.0f} {y - h * .76:.0f}L{x + w * .05:.0f} {y - h * .6:.0f}L{x - w * .06:.0f} {y - h * .74:.0f}L{x - w * .16:.0f} {y - h * .62:.0f}z'
    out.append(f'<path d="{s}" fill="#e6e3de"/>')


def hill(x, y, w, h):
    put(f'M{x - w} {y}C{x - w * .5:.0f} {y - h * 1.3:.0f} {x + w * .5:.0f} {y - h * 1.3:.0f} {x + w} {y}Q{x} {y + h * .18:.0f} {x - w} {y}z', .11)


def pine(x, y, s):
    d = f'M{x - 2.5 * s:.1f} {y}V{y - 7 * s:.1f}H{x + 2.5 * s:.1f}V{y}z'
    for k, (w, a, b) in enumerate([(14, 6, 24), (11, 17, 34), (8, 28, 45)]):
        d += f'M{x - w * s:.1f} {y - a * s:.1f}L{x:.1f} {y - b * s:.1f}L{x + w * s:.1f} {y - a * s:.1f}Q{x:.1f} {y - (a - 3) * s:.1f} {x - w * s:.1f} {y - a * s:.1f}z'
    put(d, .2)


def tree(x, y, s):
    put(f'M{x - 2.5 * s:.1f} {y}V{y - 14 * s:.1f}H{x + 2.5 * s:.1f}V{y}zM{x - 11 * s:.1f} {y - 12 * s:.1f}a{8 * s:.1f} {8 * s:.1f} 0 0 1 {-1 * s:.1f} {-14 * s:.1f}a{11 * s:.1f} {11 * s:.1f} 0 0 1 {24 * s:.1f} 0a{8 * s:.1f} {8 * s:.1f} 0 0 1 {-1 * s:.1f} {14 * s:.1f}z', .17)


def lake(x, y, rx, ry):
    blob(x, y, rx, ry, .16, 10)
    waves([(x - rx * .35, y - ry * .2), (x + rx * .15, y + ry * .25)])


def waves(at):
    for x, y in at:
        out.append(f'<path d="M{x:.0f} {y:.0f}q7 -5 14 0t14 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>')


def grass(x, y):
    out.append(f'<path d="M{x} {y}l-6 -9M{x + 4} {y}v-12M{x + 8} {y}l6 -9" fill="none" stroke="{grey(.2)}" stroke-width="3" stroke-linecap="round"/>')


# Manchas del suelo. Lo que se sale por un lado sigue por el otro (los <use> del final)
for x, y, rx, ry in [(150, 330, 130, 46), (430, 250, 95, 34), (800, 420, 110, 40), (1090, 300, 100, 38), (330, 560, 110, 42), (880, 640, 120, 44), (60, 690, 90, 34), (520, 780, 100, 36), (1130, 830, 110, 42), (260, 900, 120, 40), (780, 980, 110, 38), (640, 330, 60, 22)]:
    blob(x, y, rx, ry, .07)

# El río, de lado a lado: sus dos orillas acaban a la altura a la que empiezan
at = lambda y, a, b, c: ' '.join(f'{x} {y + a * math.sin(2 * math.pi * x / W + b) + c * math.sin(6 * math.pi * x / W):.0f}' for x in range(0, W + 1, 40))
back = lambda s: ' '.join(' '.join(p) for p in list(zip(*[iter(s.split())] * 2))[::-1])
top, bank, low = at(92, 7, 0, 4), at(104, 7, 0, 4), at(168, 6, 1, 3)
put(f'M{top}L{back(bank)}z', .26)
put(f'M{bank}L{back(low)}z', .15)
waves([(x, 130 + (i % 3) * 11) for i, x in enumerate(range(50, W, 95))])

peak(1010, 540, 105, 122); peak(885, 545, 78, 88); peak(1100, 548, 66, 70)
peak(180, 800, 110, 128); peak(75, 806, 70, 82)
hill(420, 470, 92, 56); hill(1080, 1010, 105, 60); hill(130, 480, 88, 50)
lake(835, 830, 92, 40); lake(250, 640, 74, 30); lake(1130, 700, 66, 27)
for x, y, s in [(350, 330, 1.3), (382, 342, 1.5), (414, 330, 1.2), (900, 330, 1.4), (930, 342, 1.2), (356, 760, 1.4), (390, 772, 1.6), (424, 760, 1.2), (930, 1010, 1.3), (900, 1022, 1.5), (1180, 420, 1.4), (1150, 432, 1.2), (60, 1010, 1.4), (92, 1022, 1.2), (840, 560, 1), (950, 562, 1.1), (1060, 562, 1), (225, 822, 1), (130, 824, 1.1)]:
    pine(x, y, s)
for x, y, s in [(210, 300, 1.4), (245, 312, 1.2), (820, 270, 1.3), (1010, 250, 1.4), (1045, 262, 1.2), (400, 985, 1.5), (438, 998, 1.2), (1190, 930, 1.3), (30, 600, 1.4), (1010, 760, 1.3), (780, 690, 1.2), (330, 650, 1.1)]:
    tree(x, y, s)
for x, y in [(90, 240), (300, 420), (470, 640), (760, 330), (960, 900), (700, 900), (350, 880), (1100, 610), (200, 990), (520, 300), (740, 600), (480, 930), (1200, 560), (30, 410), (760, 1060), (320, 1060)]:
    grass(x, y)

Path('src/views/mapa-gris.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><g id="a">{"".join(out)}</g><use href="#a" x="{W}"/><use href="#a" x="-{W}"/></svg>\n')
