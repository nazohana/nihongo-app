"""Ilustraciones de la pestaña «Ruta»: el mapa de Japón, el de cada zona y sus animales.
Uso: python3 scripts/ruta.py <carpeta de los originales> [zonas]  (nihongo-app/ruta; con zonas, solo sus mapas)
- japon.png → <originales>/tierra.webp (sin mar)
- zona-<id>.png (1024x1536, con el camino entrando y saliendo por el centro) → public/ruta/<id>-1.webp, -2 y -3, de arriba abajo, recolocada para que empiece y acabe en el río
- nubes.png (dos nubes sin fondo, una encima de otra) → public/ruta/nube-1.webp y nube-2.webp: cierran el final del camino
- animales.png (4x4, ya sin fondo) → public/ruta/a-castillo.webp y el icono de la pestaña; los animales y las cartas, en scripts/cartas_ruta.py
- tejados.png (tres, de arriba abajo, sobre fondo liso) → public/ruta/t-vocab.webp, t-grammar.webp y t-test.webp: el remate de cada carta
La Ruta se recorre de abajo arriba: el río de abajo es el que se cruza al entrar en la zona, y su test final va en el del mapa de encima.
El camino del dibujo se borra y se vuelve a pintar, con su misma textura, en zigzag: así las cartas quedan separadas. También escribe, en src/data/route.ts, ese camino (`road`), y el alto del mapa (`tall`) de cada zona. Los sitios del animal (`spot`) y del torii (`torii`) se ponen a mano."""
import base64
import io
import json
import re
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter
from scipy.spatial import cKDTree

src, out = Path(sys.argv[1]), Path('public/ruta')
out.mkdir(exist_ok=True)
japan = Image.open(src / 'japon.png').convert('RGB')
# Las olas de donde va el título se tapan con mar liso de más abajo
sea = Image.new('L', (270, 96), 0)
sea.paste(255, (12, 12, 258, 84))
japan.paste(japan.crop((100, 500, 370, 596)), (100, 372), sea.filter(ImageFilter.GaussianBlur(5)))
def road_of(im):
    """Centro del camino en cada fila: lo que se parece más al color del camino, arriba en el centro, que al del suelo"""
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(int)
    h, w = a.shape[:2]
    # El color del camino, en lo que más destaca del suelo cerca del centro del borde de arriba
    edge = np.median(a[4:40, w // 2 - 90:w // 2 + 90], 0)
    ground = np.median(np.r_[edge[:25], edge[-25:]], 0)
    far = np.abs(edge - ground).sum(1)
    inside = np.flatnonzero(far > .75 * far.max())
    road, x, seen = np.median(edge[inside], 0), w // 2 - 90 + np.median(inside), []
    last = 0  # sin camino a la vista (un puente), se busca cada vez más lejos
    wide = len(inside)
    mask = np.abs(a - road).sum(2) < .5 * np.abs(ground - road).sum()
    for y in range(4, h - 4):
        runs = np.flatnonzero(np.diff(np.r_[0, mask[y], 0])).reshape(-1, 2)
        near = [(p + q) / 2 for p, q in runs if .6 * wide < q - p < 3.5 * wide and abs((p + q) / 2 - x) < min(110, 26 + y - last)]
        if near:
            x = min(near, key=lambda v: abs(v - x))
            seen.append((y, x))
            last = y
    # Un trozo suelto de pocas filas es una tabla del puente
    parts = np.split(np.array(seen), np.flatnonzero(np.diff([y for y, _ in seen]) > 3) + 1)
    seen = np.concatenate([p for p in parts if len(p) > 40])
    xs = np.interp(range(h), *zip(*seen))  # el puente, en línea recta
    return np.convolve(np.pad(xs, 12, 'edge'), np.ones(25) / 25, 'valid'), len(seen) / h

def centred(im):
    """Lleva el camino al centro justo en los dos bordes, para que case con el de las zonas vecinas"""
    xs, _ = road_of(im)
    a, h, REACH = np.asarray(im), im.height, 260
    out = np.empty_like(a)
    for y in range(h):
        end, d = (xs[:30].mean(), y) if y < h / 2 else (xs[-30:].mean(), h - 1 - y)
        t = max(0, 1 - max(0, d - 40) / REACH)
        move = round((im.width / 2 - end) * t * t * (3 - 2 * t))
        out[y] = a[y, im.width - 1 - np.abs(im.width - 1 - np.abs(np.arange(im.width) - move))]  # lo que falta en un lado, en espejo
    return Image.fromarray(out)

def bare(near, top, plain):
    """El suelo de una franja (los EDGE px de arriba o de abajo de `near`) sin lo que asoma de árboles y montes, para coserla a la otra. `plain`: se tapa con un difuminado y no con trozos del suelo"""
    part = slice(0, EDGE) if top else slice(-EDGE, None)
    a = near[part]
    light = a.mean(2)
    # Contornos marrones y copas oscuras; el musgo, verde y algo más claro, es suelo
    big = np.pad(((light < 58) | (light < 105) & (a[..., 0] >= a[..., 1])).astype('uint8'), 20)
    dark = cv2.morphologyEx(big, cv2.MORPH_CLOSE, np.ones((21, 21), 'uint8'))[20:-20, 20:-20]
    n, label, stats, _ = cv2.connectedComponentsWithStats(dark)
    mask = np.zeros_like(dark)
    for i in range(1, n):
        x, _, w, _, area = stats[i]
        if area > 60 and w < 170 and x > 0 and x + w < a.shape[1] and not (x < 610 and x + w > 414):  # lo ancho es suelo oscuro; lo del centro, camino; lo que toca un lado, costa o río y sigue en la zona de al lado
            mask[label == i] = 1
            mask[:, x:x + w][cv2.morphologyEx(mask[:, x:x + w], cv2.MORPH_CLOSE, np.ones((1, w), 'uint8')) > 0] = 1
    hole = np.zeros(near.shape[:2], 'uint8')
    hole[part] = cv2.dilate(mask, np.ones((13, 13), 'uint8'))
    if plain:
        return cv2.inpaint(a, hole[part], 5, cv2.INPAINT_TELEA).astype(np.float32)
    # El borde del hueco, ondulado como las manchas del suelo; y del camino no se copia
    noise = cv2.GaussianBlur(np.random.default_rng(7).random(hole.shape).astype(np.float32), (0, 0), 6)
    hole = (cv2.distanceTransform(1 - hole, cv2.DIST_L2, 5) < np.clip((noise - .5) * 220 + 4, 0, 22)) & (np.arange(len(near))[:, None] < EDGE if top else np.arange(len(near))[:, None] >= len(near) - EDGE)
    busy = around(near)
    if inked(near).mean() < .3:  # en los bosques oscuros, casi todo lo parece
        busy |= cv2.dilate(cv2.morphologyEx(inked(near), cv2.MORPH_OPEN, np.ones((3, 3), 'uint8')), np.ones((9, 9), 'uint8'))
    busy[:, 410:615] = 1
    return ground(near, hole, busy)[part]

# El río de cada dibujo, que va por el medio, es la frontera entre dos zonas y donde está el test final. Por eso el mapa empieza justo bajo el río (la mitad de abajo del dibujo), sigue con la de arriba y acaba en el río, sin nada debajo: ahí asoma la zona siguiente.
# OVER: lo que se pisan dos mapas; el agua acaba, de media, a mitad de ese tramo. Los mismos valores están en src/data/route.ts
OVER = 200
# Dónde van las cartas: la primera, a FROM; cada una, a PITCH de la anterior; el test final, TEMPLE más allá (src/lib/route.ts) y a FOOT del borde de abajo.
# PITCH es lo que deja unos 23px entre carta y carta en un móvil de 390. TALL, el alto del mapa, sale del número de cartas (tall_of) y es múltiplo de TILES
FROM, PITCH, TEMPLE, FOOT = 366, 295, .176, 159
TALL = TO = 0
# Las zonas a las que se entra por un omamori llevan sitio para él pasado el río: GATE es lo que hay del test de abajo a él (GIFT_GAP en src/data/route.ts) y ROOM, lo que crece el mapa
GATES, GATE, ROOM = {'akita', 'nagano', 'kioto', 'osaka', 'matsuyama', 'okinawa'}, 367, 285
WIDE = 1024
EDGE = 65  # en los bordes del dibujo solo hay suelo y camino recto: ahí se cosen las dos mitades, pisándose EDGE px
# Cada mapa va en TILES trozos, para que lo que se ve llegue antes; cada uno repite LAP filas del siguiente, para que no asome una raya entre ellos (src/lib/routeArt.ts)
TILES, LAP = 3, 4
# Lo que se quita bajo el agua en cada dibujo: la orilla marrón de este lado y los pies del puente, que son de la frontera anterior
BANK = {'edo': 48, 'nikko': 78, 'akita': 48, 'hokkaido': 44, 'kioto': 72, 'kumano': 104, 'osaka': 62, 'matsuyama': 40, 'aso': 74, 'okinawa': 40}

def tall_of(n):
    return round((FROM + PITCH * (n - 1 + TEMPLE) + FOOT) / TILES) * TILES

# Zonas con pinos cuyas copas llegan a la costura
TOPS = {'nikko'}
# Lo que la costura cortaría: va entero, por delante. En cada dibujo ya centrado, de qué x a qué x y cómo se recorta: «monte», todo lo que hay bajo su contorno; «tinta», lo oscuro y lo que encierra; una lista de puntos, lo que rodean.
# Arriba, lo que asoma en los EDGE primeros px y sigue hacia abajo; abajo, lo que llega a los EDGE últimos desde más arriba
WHOLE_TOP = {
    'edo': [(853, 884, 'tinta')], 'akita': [[(818, 38), (890, 38), (934, 65), (934, 80), (772, 80), (772, 65)]], 'hokkaido': [(800, 990, 'monte'), [(196, 34), (232, 20), (256, 0), (326, 0), (326, 80), (196, 80)]], 'nagano': [(765, 915, 'monte')], 'shirakawa': [(750, 930, 'monte')],
    'kioto': [(150, 180, 'tinta')], 'osaka': [(60, 185, 'tinta')], 'miyajima': [[(716, 45), (770, 45), (776, 32), (828, 32), (828, 80), (688, 80), (688, 62)], (828, 930, 'monte'), (930, 998, 'tinta')],
    'matsuyama': [[(54, 32), (150, 32), (160, 66), (205, 66), (215, 32), (356, 32), (356, 80), (54, 80)], [(850, 33), (880, 34), (905, 47), (922, 80), (802, 80), (815, 50), (832, 38)]], 'aso': [[(108, 14), (196, 14), (196, 56), (108, 56)], (38, 114, 'tinta'), (530, 590, 'tinta')], 'okinawa': [(730, 965, 'tinta')],
}
WHOLE_BOTTOM = {
    'nikko': [(645, 695, 'tinta')], 'hokkaido': [(650, 730, 'tinta')], 'nagano': [(950, 990, 'tinta')], 'shirakawa': [(618, 690, 'tinta')], 'kioto': [(235, 310, 'tinta')], 'kumano': [(355, 432, 'tinta'), (640, 708, 'tinta')],
    'osaka': [(985, 1024, 'tinta')], 'matsuyama': [[(42, 6), (120, 6), (184, 30), (184, 91), (42, 91)], (570, 612, 'tinta')], 'okinawa': [(565, 645, 'tinta')],
}

# Con humo o nieve alrededor, del suelo saldrían copiados trozos de otras cosas
PLAIN = {'hokkaido', 'matsuyama'}
# Lo que el camino nuevo dejaría a medias: fuera (x0, y0, x1, y1 en el dibujo centrado)
GONE = {'kioto': (578, 22, 705, 112)}

def inked(a):
    """Contornos marrones y copas de árboles"""
    b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .8)
    light = b.mean(2)
    return ((light < 62) | (light < 108) & (b[..., 0] >= b[..., 1]) | (b[..., 2] > b[..., 0] + 4) & (light < 92)).astype('uint8')

def crossing(a, items, top):
    """Lo que cruza la costura, entero: cuánto tapa cada punto de la franja de EDGE px"""
    near = a[:EDGE + 60] if top else a[-EDGE - 60:]
    ink = inked(near)
    out = np.zeros(near.shape[:2], np.float32)
    for item in items:
        if isinstance(item, list):
            out = np.maximum(out, cv2.GaussianBlur(cv2.fillPoly(np.zeros_like(out), [np.array(item)], 1), (0, 0), 2))
            continue
        x0, x1, kind = item
        m = np.zeros_like(ink)
        m[:, x0:x1] = cv2.morphologyEx(ink[:, x0:x1], cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
        _, lab = cv2.connectedComponents(m)
        row = EDGE + 8 if top else 60 - 8
        m = np.isin(lab, np.setdiff1d(lab[row - 4:row + 4], 0)).astype('uint8')
        if kind == 'monte':
            m = np.maximum.accumulate(m, 0)
        else:  # y lo que encierra: naranjas, huecos entre hojas
            edges, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            m = cv2.drawContours(np.zeros_like(m), edges, -1, 1, -1)
        out = np.maximum(out, cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), 'uint8')).astype(np.float32), (0, 0), .8))
    return (out[:EDGE] if top else out[-EDGE:])[..., None]

def smooth(v, s):
    n = 3 * s
    k = np.exp(-(np.arange(-n, n + 1) / s) ** 2 / 2)
    return np.convolve(np.pad(v, n, 'edge'), k / k.sum(), 'valid')

def river(a):
    """Dónde acaba el agua en cada columna, el centro del puente y dónde empieza el agua junto a él"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2).transpose(2, 0, 1)
    water = ((b > r + 25) & (g > r + 15) & (b > 90)).astype('uint8')
    water[:640] = water[1130:] = 0
    water = cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(water)
    m = np.isin(lab, [i for i in range(1, n) if stats[i][2] > 250])
    xs = np.flatnonzero(m.any(0))
    low = len(m) - 1 - np.argmax(m[::-1], 0)
    k = np.argmax(np.diff(xs))  # el puente: el hueco más ancho
    return np.interp(np.arange(m.shape[1]), xs, low[xs]), (xs[k] + xs[k + 1]) / 2

def warp(a, dx, dy):
    """Mueve cada punto (dx, dy); los lados se quedan quietos"""
    h, w = a.shape[:2]
    y, x = np.mgrid[:h, :w].astype(np.float32)
    return cv2.remap(a, x + dx.astype(np.float32), y + dy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def sewn(a, mid, name):
    """El dibujo desde el río `mid` hacia abajo y, cosido a su borde, de arriba hasta un poco más allá del río. El corte va por donde menos se nota."""
    h, w = a.shape[:2]
    top, bottom = bare(a[:300], True, name in PLAIN), bare(a[-300:], False, name in PLAIN)
    # Un corte ondulado, como el borde de cualquiera de las manchas del suelo
    noise = cv2.GaussianBlur(np.random.default_rng(3).random((EDGE, w)).astype(np.float32), (0, 0), 9)
    cost = np.abs(top - bottom).sum(2) + 5000 * np.abs(noise - .5)
    cost[:4] = cost[-4:] = 1e6
    for x in range(1, w):
        c = np.pad(cost[:, x - 1], 1, constant_values=1e9)
        cost[:, x] += np.minimum(np.minimum(c[:-2], c[2:]) + 20, c[1:-1])
    cut = np.empty(w)
    cut[-1] = np.argmin(cost[:, -1])
    for x in range(w - 2, -1, -1):
        k = int(cut[x + 1]); near = range(max(0, k - 1), min(EDGE, k + 2))
        cut[x] = min(near, key=lambda r: cost[r, x] + 20 * (r != k))
    # El camino cambia de ancho poco a poco
    road = np.clip((130 - np.abs(np.arange(w) - w / 2)) / 40, 0, 1)
    cut, soft = cut * (1 - road) + EDGE / 2 * road, 3 + (EDGE - 5) * road
    mix = np.clip((np.arange(EDGE)[:, None] - cut) / soft + .5, 0, 1)[..., None]
    seam = bottom * (1 - mix) + top * mix
    # Las copas que suben desde más abajo se quedan enteras, delante de lo cosido
    if name in TOPS:
        r, _, b = cv2.GaussianBlur(a[:EDGE + 60].astype(np.float32), (0, 0), 1).transpose(2, 0, 1)
        tree = cv2.morphologyEx(((b > r - 12) & (r < 95)).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
        _, lab = cv2.connectedComponents(tree)
        tree = np.isin(lab, np.setdiff1d(lab[EDGE + 5], 0))[:EDGE]
        tree = cv2.GaussianBlur(cv2.dilate(tree.astype(np.float32), np.ones((3, 3))), (0, 0), .8)[..., None]
        seam = seam * (1 - tree) + a[:EDGE] * tree
    for items, part, up in ((WHOLE_BOTTOM, a[-EDGE:], False), (WHOLE_TOP, a[:EDGE], True)):
        if name in items:
            m = crossing(a, items[name], up)
            seam = seam * (1 - m) + part * m
    return np.concatenate([a[mid:h - EDGE], seam.astype(np.uint8), a[EDGE:mid + OVER // 2 + 60]])

def stretched(a, first, tall):
    """Alarga el dibujo hasta que el río de abajo quede a `tall` px del comienzo, a costa del suelo liso: ni edificios, ni árboles, ni ríos cambian de forma"""
    h, w = a.shape[:2]
    river_at = h - OVER // 2 - 60
    small = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
    busy = cv2.GaussianBlur((cv2.GaussianBlur(small, (0, 0), 1.5) < 80).astype(np.float32), (0, 0), sigmaX=130, sigmaY=16)
    give = np.exp(-busy / .04) + .05
    give[:first + 10] = 0
    give[river_at - 110:] = 0
    give = cv2.GaussianBlur(give, (0, 0), sigmaX=60, sigmaY=8)
    give *= (tall - river_at) / give[:river_at].sum(0)
    give[river_at:] = 0
    to = np.arange(h)[:, None] + np.cumsum(give, 0)  # a dónde va cada fila, columna a columna
    n = round(h + tall - river_at)
    back = np.stack([np.interp(np.arange(n), to[:, x], np.arange(h)) for x in range(w)], 1).astype(np.float32)
    return cv2.remap(a, np.tile(np.arange(w, dtype=np.float32), (n, 1)), back, cv2.INTER_CUBIC), to

def things(a):
    """Lo dibujado sobre el suelo: 1 donde hay edificios, árboles, montes o agua"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2).transpose(2, 0, 1)
    ink = ((r + g + b < 200) | (b > r + 25) & (g > r + 10) & (b > 90)).astype('uint8')
    shape = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(shape)
    keep = np.array([False] + [stats[i][4] > 500 for i in range(1, n)])
    return keep[lab].astype('uint8')

def zigzag(busy, n, side=165, gate=None, low=0):
    """Dónde va cada carta: de un lado a otro del camino, por donde menos tape. Devuelve sus puntos y el sitio del animal y el del torii. `low`: lo que no se ve por abajo"""
    ys = [FROM + (TO - FROM) * k / (n - 1 + TEMPLE) for k in range(n - 1)]
    total = np.pad(busy.astype(np.float64), ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    def box(x0, x1, y0, y1):
        x0, x1, y0, y1 = (int(v) for v in (max(0, x0), min(busy.shape[1], x1), y0, min(busy.shape[0], y1)))
        return (total[y1, x1] - total[y0, x1] - total[y1, x0] + total[y0, x0]) / ((x1 - x0) * (y1 - y0))
    card = lambda x, y: 2 * box(x - 80, x + 80, y - 120, y + 70) + box(x - 125, x + 125, y + 70, y + 115)
    def way(x0, y0, x1, y1):  # lo que pisa el camino entre dos cartas
        t = np.linspace(0, 1, 9)
        return sum(box(x - 45, x + 45, y - 15, y + 15) for x, y in zip(x0 + (x1 - x0) * (1 - np.cos(np.pi * t)) / 2, y0 + (y1 - y0) * t)) / 3
    xs = np.arange(404, 621, 8)
    best = None
    for first in (0, 1):
        cost, back = None, []
        for k, y in enumerate(ys):
            left = k % 2 == first
            own = np.array([card(x, y) + .9 * (abs(abs(x - 512) - 100) / 100) ** 2 + (9 if (x > 482) == left or (x < 542) != left else 0) for x in xs])
            if cost is None:
                cost = own + [way(512, 130, x, y) for x in xs]
                continue
            step = np.array([[cost[i] + way(p, ys[k - 1], x, y) + (9 if abs(x - p) < 160 else 0) for i, p in enumerate(xs)] for x in xs])
            back.append(step.argmin(1))
            cost = step.min(1) + own
        i = int(cost.argmin())
        if best is None or cost[i] < best[0]:
            path = [i]
            for b in reversed(back):
                path.append(int(b[path[-1]]))
            best = cost[i], [int(xs[j]) for j in reversed(path)]
    points = list(zip(best[1], ys))
    # El animal, a la izquierda y lejos de las cartas
    near = lambda y: (99 if gate and abs(y - gate) < 230 else 0) + sum(max(0, 1 - abs(y - q) / 230) * max(0, (470 - p) / 100) for p, q in points)
    spot = min(((side, y) for y in range(900, TALL - OVER - 190 - low, 10)), key=lambda c: 3 * box(c[0] - 85, c[0] + 85, c[1] - 90, c[1] + 70) + box(c[0] - 125, c[0] + 125, c[1] + 70, c[1] + 150) + 2 * near(c[1]))
    # El torii, al otro lado y, si puede ser, a otra altura
    far = lambda y: (99 if gate and abs(y - gate) < 230 else 0) + sum(max(0, 1 - abs(y - q) / 230) * max(0, (p - 554) / 100) for p, q in points)
    over = lambda x, y: 3 * box(x - 85, x + 85, y - 90, y + 70) + box(x - 125, x + 125, y + 70, y + 150)
    torii = min(((WIDE - 165, y) for y in range(420, TALL - OVER - 190 - low, 10)), key=lambda c: over(*c) + 2 * far(c[1]) + .4 * max(0, 1 - abs(c[1] - spot[1]) / 500))
    return points, (spot, torii)

def around(a):
    """Lo dibujado y lo que tiene cerca, también lo claro o marrón: de ahí no se copia suelo"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2).transpose(2, 0, 1)
    brown = ((r > g + 18) & (r + g + b < 330) | (b > r + 12) & (r + g + b > 300)).astype('uint8')
    brown = cv2.morphologyEx(brown, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((15, 15), 'uint8')))
    keep = np.array([False] + [stats[i][4] > 60 for i in range(1, n)])
    # El humo, salvo donde todo es claro, como la nieve
    pale = ((r + g + b > 480) & (r - b < 62)).astype('uint8')
    if pale.mean() < .15:
        brown |= cv2.morphologyEx(pale, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8'))
        n, lab, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((15, 15), 'uint8')))
        keep = np.array([False] + [stats[i][4] > 60 for i in range(1, n)])
    return cv2.dilate(things(a) | keep[lab].astype('uint8'), np.ones((21, 21), 'uint8'))

def ground(a, hole, busy):
    """Rellena un hueco con trozos del suelo de alrededor, los que mejor casan con lo que lo rodea"""
    a, todo = a.astype(np.float32), hole.astype(bool).copy()
    bad = np.pad((todo | (busy > 0)).astype(np.float64), ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    small = cv2.GaussianBlur(a, (0, 0), 2)
    S, G = 88, 60
    h, w = todo.shape
    for y in range(0, h - S + G, G):
        for x in range(0, w - S + G, G):
            y0, x0 = min(y, h - S), min(x, w - S)
            gap = todo[y0:y0 + S, x0:x0 + S]
            if not gap.any():
                continue
            know = ~gap
            here, best = small[y0:y0 + S:4, x0:x0 + S:4], None
            seen = know[::4, ::4, None]
            for dy in range(-240, 241, 16):
                for dx in range(-480, 481, 16):
                    q, p = y0 + dy, x0 + dx
                    if q < 0 or p < 0 or q + S > h or p + S > w or bad[q + S, p + S] - bad[q, p + S] - bad[q + S, p] + bad[q, p] > 0:
                        continue
                    miss = (((small[q:q + S:4, p:p + S:4] - here) ** 2) * seen).sum() + (dx * dx + dy * dy) * .002
                    if best is None or miss < best[0]:
                        best = miss, q, p
            if best is None:
                continue
            _, q, p = best
            soft = np.clip(cv2.GaussianBlur(cv2.dilate(gap.astype(np.float32), np.ones((9, 9))), (0, 0), 4), 0, 1)
            soft[gap] = 1
            patch = a[q:q + S, p:p + S]
            a[y0:y0 + S, x0:x0 + S] = a[y0:y0 + S, x0:x0 + S] * (1 - soft[..., None]) + patch * soft[..., None]
            small[y0:y0 + S, x0:x0 + S] = cv2.GaussianBlur(a[y0:y0 + S, x0:x0 + S], (0, 0), 2)
            todo[y0:y0 + S, x0:x0 + S] = False
    return a

def along(line):
    """Puntos cada píxel por una línea, con su normal"""
    d = np.r_[0, np.hypot(*np.diff(line, axis=0).T).cumsum()]
    at = np.stack([np.interp(np.arange(d[-1]), d, line[:, j]) for j in (0, 1)], 1)
    way = np.stack([smooth(np.gradient(at[:, j]), 6) for j in (0, 1)], 1)
    way /= np.hypot(*way.T)[:, None]
    return at, np.stack([way[:, 1], -way[:, 0]], 1)

def repaved(a, old, points_of, gate=None):
    """Borra el camino `old` (su centro en cada fila) y pinta el nuevo con su misma textura. Junto al puente se queda el de siempre."""
    h, w = a.shape[:2]
    stay = TALL - OVER // 2 - 215
    at, side = along(np.stack([old, np.arange(h)], 1)[60:stay])
    reach = np.arange(-75, 76)
    grid = (at[:, None] + side[:, None] * reach[None, :, None]).astype(np.float32)
    strip = cv2.remap(a.astype(np.float32), grid[..., 0], grid[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # Su ancho: hasta donde el color deja de ser el del centro
    tone = np.median(strip[:, 70:81], (0, 1))
    far = np.median(np.abs(strip - tone).sum(2), 0)
    limit = far[72:79].mean() * .25 + np.median(np.r_[far[:12], far[-12:]]) * .75
    half = min(np.argmax(far[75:] > limit), np.argmax(far[75::-1] > limit))
    # De textura sirve el tramo más largo que sea todo camino
    good = np.flatnonzero(np.abs(cv2.blur(strip, (9, 9)) - tone).sum(2)[:, 75 - half + 6:75 + half - 5].max(1) < limit)
    strip = strip[max(np.split(good, np.flatnonzero(np.diff(good) > 1) + 1), key=len)]
    rows, cols = np.mgrid[:h, :w]
    pixels = np.stack([cols.ravel(), rows.ravel()], 1)
    gone = (cKDTree(at).query(pixels, distance_upper_bound=half + 16)[0] < half + 13).reshape(h, w) & (rows < stay)
    # Arriba, pasado el puente, el dibujo repite el camino en espejo
    gone |= cv2.dilate(((np.abs(cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2) - tone).sum(2) < limit) & (rows < 170) & (np.abs(cols - 512) < 170)).astype('uint8'), np.ones((15, 15), 'uint8')) > 0
    clean = ground(a, gone, around(np.where(gone[..., None], tone, a).astype(np.float32)))
    busy = things(clean)
    points, spot = points_of(busy)
    # De carta a carta, media onda; y del último punto al camino que llega al puente
    marks = [(512, 0), (512, 150), *points, *([(512, gate)] if gate else []), (old[stay + 20], stay + 20)]
    new = old.copy()
    for (p, q), (r, t) in zip(marks, marks[1:]):
        k = np.arange(round(q), min(h, round(t) + 1))
        new[k] = p + (r - p) * (1 - np.cos(np.pi * (k - q) / (t - q))) / 2
    t = np.clip((np.arange(h) - stay + 110) / 110, 0, 1)
    new = smooth(new, 14) + (old - smooth(new, 14)) * t * t * (3 - 2 * t)
    at, _ = along(np.stack([new, np.arange(h)], 1)[:stay + 30])
    dist, near = cKDTree(at).query(pixels, distance_upper_bound=half + 30)
    dist, near = dist.reshape(h, w), near.reshape(h, w)
    # Los árboles sueltos que quedan a medias bajo el camino, fuera enteros
    n, lab, stats, _ = cv2.connectedComponentsWithStats(busy)
    cut = [i for i in np.unique(lab[dist < half + 4]) if i and stats[i][4] < 9000]
    if cut:
        clean = ground(clean, cv2.dilate(np.isin(lab, cut).astype('uint8'), np.ones((15, 15), 'uint8')), around(clean))
    inside = np.isfinite(dist)
    way = at[np.clip(near[inside] + 1, 0, len(at) - 1)] - at[np.clip(near[inside] - 1, 0, len(at) - 1)]
    off = (pixels[inside.ravel()] - at[near[inside]])
    signed = dist[inside] * np.sign(off[:, 0] * way[:, 1] - off[:, 1] * way[:, 0])
    inner = np.clip(signed, 4 - half, half - 4) + 75
    turn = np.abs((near[inside] + 40) % (2 * (len(strip) - 1)) - (len(strip) - 1))  # ida y vuelta por la textura
    paint = cv2.remap(strip, inner.astype(np.float32)[None], turn.astype(np.float32)[None], cv2.INTER_LINEAR)[0] if inside.sum() < 32000 else np.concatenate([cv2.remap(strip, i[None], t[None], cv2.INTER_LINEAR)[0] for i, t in zip(np.array_split(inner.astype(np.float32), 40), np.array_split(turn.astype(np.float32), 40))])
    wobble = cv2.GaussianBlur(np.random.default_rng(5).random((h, w)).astype(np.float32), (0, 0), 5)
    edge = np.clip(half + (wobble[inside] - .5) * 45 - dist[inside], 0, 1.6) / 1.6
    fade = np.clip((stay + 25 - rows[inside]) / 30, 0, 1)  # y se funde con el que llega al puente
    mix = (edge * fade)[:, None]
    clean[inside] = clean[inside] * (1 - mix) + paint * mix
    return clean, new, points, spot, half

blur, roads, spots = {}, {}, {}
steps_of = {z: len(re.findall(r"'[^']+'", names)) + 2 for z, names in re.findall(r"id: '(\w+)'.*?steps: \[(.*?)\]", Path('src/data/route.ts').read_text(), re.S)}
ONLY = sys.argv[2:]  # para probar con algunas zonas
for f in sorted(src.glob('zona-*.png')):
    if ONLY and f.stem[5:] not in ONLY:
        continue
    name = f.stem[5:]
    TALL = tall_of(steps_of[name])
    TO = TALL - FOOT
    TALL += ROOM * (name in GATES)
    gate = TALL - FOOT - GATE if name in GATES else None
    a = np.asarray(centred(Image.open(f).convert('RGB')))
    h, w = a.shape[:2]
    low, bridge = river(a)
    mid = low.mean()
    y, x = np.mgrid[:h, :w]
    # El puente, al centro, y el río, más llano: el movimiento se va apagando al alejarse de él
    t = np.clip(1 - np.maximum(0, np.abs(y - mid) - 90) / 260, 0, 1)
    t = t * t * (3 - 2 * t)
    a = warp(a, (bridge - w / 2) * (1 - ((x - w / 2) / (w / 2)) ** 2) * t, .65 * (smooth(low, 60) - mid) * t)
    low, bridge = river(a)
    mid = round(low.mean())
    im = Image.fromarray(a)
    xs, seen = road_of(im)
    if name in GONE:
        x0, y0, x1, y1 = GONE[name]
        hole = np.zeros((300, w), 'uint8')
        hole[y0:y1, x0:x1] = 1
        a[:300] = ground(a[:300], hole, around(a[:300]))
    skip = BANK.get(name, 24)
    whole = sewn(a, mid, name)
    # Se estira solo el suelo, para que quepan todas las cartas: del río hacia abajo y, al final, hasta el río otra vez
    start = OVER // 2 + 20
    whole, moved = stretched(whole, skip, TALL - OVER // 2 - start + skip)
    # Por encima de su orilla, el suelo se repite en espejo: lo tapa casi todo la zona anterior
    rows = np.arange(TALL)[:, None] - start + skip
    bank = low - mid + skip
    from_ = np.where(rows < bank, 2 * bank - rows, rows)
    whole = np.pad(whole, ((0, TALL), (0, 0), (0, 0)), 'edge')[np.clip(from_, 0, None).round().astype(int), np.arange(w)[None]].astype(np.float32)
    # El camino nuevo. Con poco camino reconocido en el dibujo, mejor medirlo a mano
    xs = np.r_[xs[mid:h - EDGE], xs[-EDGE // 2:], xs[:EDGE // 2], xs[EDGE:mid]][:h - EDGE]
    line = [(w / 2, 0), (w / 2, OVER // 2), *((xs[y], moved[y, round(xs[y])] + start - skip) for y in range(skip + 20, len(xs) - 30, 6)), (w / 2, TALL - OVER // 2), (w / 2, TALL)]
    old = np.interp(np.arange(TALL), *zip(*((y, x) for x, y in line)))
    whole, new, points, spots[name], half = repaved(whole, old, lambda busy: zigzag(busy, steps_of[name], 185 if name == 'shirakawa' else 165, gate, 230 if name == 'edo' else 0), gate)
    roads[name] = [[round(new[y]), y] for y in range(OVER // 2, TALL - OVER // 2 + 1, 57)]
    # La orilla de enfrente: una línea marrón y, debajo, nada
    y = np.arange(TALL)[:, None] - (TALL - OVER // 2 + smooth(low, 3) - mid)[None]
    shore = np.clip(np.minimum(y + 3, 5 - y), 0, 1) * (np.abs(np.arange(w) - w / 2) > 52) * (np.arange(TALL)[:, None] > TALL - OVER)
    whole = whole * (1 - shore[..., None]) + np.float32([74, 47, 27]) * shore[..., None]
    alpha = np.where(np.arange(TALL)[:, None] > TALL - OVER, np.clip(5 - y, 0, 1), 1) * 255
    done = Image.fromarray(np.dstack([whole, alpha]).clip(0, 255).astype(np.uint8), 'RGBA')

    print(f.stem, f'{seen:.0%}', 'puente', round(bridge), 'estirado', round((TALL - OVER // 2 - start + skip) / len(xs), 2), 'ancho', half * 2, 'cartas', [p for p, _ in points], 'animal', spots[name])
    step = TALL // TILES
    for k in range(TILES):
        part = done.crop((0, k * step, w, TALL if k == TILES - 1 else (k + 1) * step + LAP))
        (part if k == TILES - 1 else part.convert('RGB')).save(out / f'{name}-{k + 1}.webp', quality=62, method=6)
    tiny = io.BytesIO()
    done.convert('RGB').crop((0, 0, w, TALL - OVER)).resize((12, 21), Image.BOX).save(tiny, 'WEBP', quality=50, method=6)
    blur[name] = 'data:image/webp;base64,' + base64.b64encode(tiny.getvalue()).decode()
small = Path('src/data/routeBlur.ts')
blur = {**dict(re.findall(r"(\w+): '(.*?)'", small.read_text())), **blur}
small.write_text('/** Cada mapa de la Ruta en miniatura, hasta donde empieza el siguiente: se ve borroso mientras llega el de verdad. Lo escribe scripts/ruta.py */\nexport const BLUR: Record<string, string> = {\n' + ''.join(f"  {k}: '{v}',\n" for k, v in sorted(blur.items())) + '}\n')
# Los caminos medidos se escriben en su sitio
data = Path('src/data/route.ts')
text = data.read_text()
for name, road in roads.items():
    text = re.sub(rf"(id: '{name}'.*?tall: )\d+", lambda m: m[1] + str(tall_of(steps_of[name]) + ROOM * (name in GATES)), text, count=1, flags=re.S)
    text = re.sub(rf"(id: '{name}'.*?road: )\[\[.*?\]\]", lambda m: m[1] + json.dumps(road), text, count=1, flags=re.S)
    # El animal y el torii están puestos a mano en route.ts, sin tapar edificios: aquí solo se dice el sitio que saldría
    print(name, 'animal y torii a mano; calculados:', spots[name])
data.write_text(text)
if ONLY:
    sys.exit()

clouds = Image.open(src / 'nubes.png')
clouds.putalpha(clouds.getchannel('A').point(lambda v: max(0, min(255, round((v - 170) * 255 / 70)))))
for i in (0, 1):
    im = clouds.crop((0, i * clouds.height // 2, clouds.width, (i + 1) * clouds.height // 2))
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox())
    im.thumbnail((700, 700), Image.LANCZOS)
    im.save(out / f'nube-{i + 1}.webp', quality=84, method=6)

ANIMALS = 'gato mono perro oso rana vaca zorro cuervo pulpo ciervo tanuki caballo tortuga castillo torii pergamino'.split()
sheet = Image.open(src / 'animales.png')
s = sheet.width // 4
for i, name in enumerate(ANIMALS):
    im = sheet.crop((i % 4 * s, i // 4 * s, (i % 4 + 1) * s, (i // 4 + 1) * s))
    # Alrededor de cada figura hay un halo tenue: fuera
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 170) * 255 / 70)))))
    # Y los restos sueltos de las figuras de al lado, que tocan el borde de la celda
    px = np.asarray(im).copy()
    n, lab, stats, _ = cv2.connectedComponentsWithStats((px[..., 3] > 0).astype(np.uint8))
    for k in range(1, n):
        x, y, w, h, area = stats[k]
        if area < .02 * s * s and (x == 0 or y == 0 or x + w == s or y + h == s):
            px[lab == k] = 0
    im = Image.fromarray(px)
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox())
    im.thumbnail((200, 200), Image.LANCZOS)
    if name not in ('castillo', 'torii'):
        continue
    if name == 'torii':  # el icono de la pestaña
        icon = Image.new('RGBA', (200, 200))
        icon.paste(im, ((200 - im.width) // 2, (200 - im.height) // 2))
        icon.save('public/icons/ruta.webp', quality=88, method=6)
        continue
    im.save(out / f'a-{name}.webp', quality=86, method=6)

roofs = np.asarray(Image.open(src / 'tejados.png').convert('RGBA')).copy()
if roofs[3, 3, 3] > 200:  # sin transparencia: fuera el fondo liso, desde los bordes
    flat = (np.abs(roofs[..., :3].astype(int) - roofs[3, 3, :3]).sum(2) < 90).astype('uint8')
    _, zone = cv2.connectedComponents(flat, connectivity=4)
    back = (zone == zone[3, 3]).astype('uint8')
    roofs[..., 3] = 255 - cv2.GaussianBlur(cv2.dilate(back, np.ones((3, 3), 'uint8')) * 255, (3, 3), 0)
rows = np.flatnonzero((roofs[..., 3] > 128).sum(1) > 8)
for name, part in zip(('vocab', 'grammar', 'test'), np.split(rows, np.flatnonzero(np.diff(rows) > 40) + 1)):
    im = Image.fromarray(roofs[part[0]:part[-1] + 1])
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox())
    if name == 'test':  # las tejas verdes, en dorado
        px = np.asarray(im).copy()
        hsv = cv2.cvtColor(px[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32)
        tile = np.clip((hsv[..., 0] - 40) / 10, 0, 1) * np.clip((hsv[..., 1] - 20) / 25, 0, 1) * (hsv[..., 0] < 115)
        v = np.clip((hsv[..., 2:] / 255 - .12) / .38, 0, 1.15)
        gold = np.clip(np.float32([112, 62, 18]) + v * np.float32([140, 136, 44]), 0, 255)
        px[..., :3] = px[..., :3] * (1 - tile[..., None]) + gold * tile[..., None]
        im = Image.fromarray(px)
    im.thumbnail((360, 360), Image.LANCZOS)
    im.save(out / f't-{name}.webp', quality=86, method=6)
# El mapa sin mar: solo la tierra y sus islas, sin nubes ni olas
a = np.asarray(Image.open(src / 'japon.png').convert('RGB')).astype(np.float32)
far = np.linalg.norm(a - np.median(a[460:610, :300], axis=(0, 1)), axis=2)
n, lab, stats, _ = cv2.connectedComponentsWithStats((cv2.GaussianBlur(far, (0, 0), 1) > 45).astype(np.uint8))
land = np.isin(lab, [k for k in range(1, n) if stats[k][4] > 150 and np.median(a[lab == k][:, 2]) < 130]).astype(np.uint8)
edges, _ = cv2.findContours(land, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
land = cv2.erode(cv2.drawContours(land, edges, -1, 1, -1), np.ones((3, 3), np.uint8))  # sin el filo de mar
cut = Image.fromarray(np.dstack([a, cv2.GaussianBlur(land * 255., (0, 0), .8)]).astype(np.uint8), 'RGBA')
cut = cut.crop(cut.getbbox())
cut.save(src / 'tierra.webp', quality=84, method=6)
print('tierra', cut.size)
