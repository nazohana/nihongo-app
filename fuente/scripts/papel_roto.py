"""Mapa antiguo con los bordes rotos y quemados: un camino y, a los lados, montañitas, pinos y olas, muy suaves. Va detrás del icono de las rutas en el camino de niveles y en la ventana que las desbloquea; el torii rojo de la esquina se pone encima en la app (icons/ruta.webp).
Usa la textura del pergamino de los omamoris. Escribe public/shop/papel-mapa.webp.
Uso: python3 scripts/papel_roto.py"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SHOP = Path(__file__).resolve().parent.parent / 'public/shop'
W, H, S = 480, 360, 2  # tamaño final, y a qué escala se dibuja
w, h = W * S, H * S
rng = np.random.default_rng(12)


def noise(n: int, m: int) -> np.ndarray:
    """Ruido suave entre -1 y 1, con n × m manchas"""
    small = Image.fromarray((rng.random((m, n)) * 255).astype('uint8'))
    return np.asarray(small.resize((w, h), Image.BICUBIC), 'float32') / 127.5 - 1


y, x = np.mgrid[0:h, 0:w].astype('float32')
# Distancia al borde de un rectángulo algo torcido, mordida por ruido de varios tamaños
edge = np.minimum.reduce([x - 14 * y / h, w - x - 18 * (1 - y / h), y - 10 * x / w, h - y - 16 * (1 - x / w)]) - 30
edge += noise(7, 5) * 16 + noise(26, 20) * 13 + noise(80, 60) * 7
# Desgarros: cuñas que entran desde el borde (posición, dirección hacia dentro, largo y ancho)
for px, py, dx, dy, long, wide in [(.70, 0, -.35, 1, 120, 30), (0, .62, 1, -.25, 100, 26), (.27, 1, .3, -1, 105, 28), (1, .36, -1, .3, 90, 24)]:
    n = np.hypot(dx, dy)
    u = ((x - px * w) * dx + (y - py * h) * dy) / n
    v = np.abs((x - px * w) * dy - (y - py * h) * dx) / n
    edge = np.minimum(edge, v + noise(40, 30) * 5 - wide * np.clip(1 - u / long, 0, 1) + np.clip(u - long, 0, None))
# Esquina arrancada
edge = np.minimum(edge, ((w - x) + (h - y) * 1.1 - 150) / 1.5 + noise(30, 22) * 12)

tex = Image.open(SHOP / 'pergamino-centro.webp').convert('RGB')
tw, th = tex.size
tex = tex.crop((tw // 5, 0, tw * 4 // 5, th))
tex = tex.resize((w, max(h, tex.height * w // tex.width))).crop((0, 0, w, h))
paper = np.asarray(tex, 'float32')
INK, BURN = np.array([70, 50, 38], 'float32'), np.array([150, 94, 46], 'float32')
paper = paper * np.array([.95, .88, .76], 'float32')  # más viejo que el de los omamoris: se distingue de la tarjeta crema
paper = paper * (1 + .05 * noise(5, 4)[..., None])
burn = (np.exp(-np.clip(edge, 0, None) / 38) * (.75 + .25 * noise(12, 9)))[..., None]
paper = paper * (1 - .7 * burn) + BURN * .7 * burn


# El dibujo del mapa, en píxeles del tamaño final y con tinta aguada. El icono tapa el centro (de 100 a 380 a lo ancho y de 45 a 315 a lo alto)
Z = S * 2
art = Image.new('RGBA', (W * Z, H * Z), (118, 78, 46, 0))
pen = ImageDraw.Draw(art)
SEPIA, WASH, SNOW, ROAD = (104, 66, 38, 150), (150, 108, 66, 70), (250, 238, 208, 150), (248, 231, 190, 175)


def curve(points: list, n: int = 40) -> list:
    """Curva suave (Catmull-Rom) que pasa por todos los puntos"""
    q = [np.array(p, 'float32') for p in [points[0], *points, points[-1]]]
    return [tuple(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            for a, b, c, d in zip(q, q[1:], q[2:], q[3:]) for t in np.linspace(0, 1, n)]


def stroke(points: list, width: float, color: tuple):
    layer = Image.new('L', art.size)
    d = ImageDraw.Draw(layer)
    r = width * Z / 2
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        for t in np.linspace(0, 1, 2 + int(np.hypot(x1 - x0, y1 - y0) * 2)):
            cx, cy = (x0 + (x1 - x0) * t) * Z, (y0 + (y1 - y0) * t) * Z
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=255)
    art.paste(color, mask=layer)


def fill(points: list, color: tuple):
    pen.polygon([(px * Z, py * Z) for px, py in points], fill=color)


def mountain(cx: float, base: float, wide: float, tall: float):
    top, l, r = (cx, base - tall), (cx - wide / 2, base), (cx + wide / 2, base)
    side = curve([l, (cx - wide * .2, base - tall * .5), top], 12), curve([top, (cx + wide * .2, base - tall * .5), r], 12)
    fill([*side[0], *side[1]], WASH)
    cap = [(cx - wide * .13, base - tall * .66), (cx - wide * .04, base - tall * .58), (cx + wide * .04, base - tall * .67), (cx + wide * .13, base - tall * .62)]
    fill([top, *cap], SNOW)
    stroke([*side[0], *side[1]], 3.4, SEPIA)


def pine(cx: float, base: float, tall: float):
    stroke([(cx, base), (cx, base - tall * .3)], 3, SEPIA)
    tree = [(cx - tall * .3, base - tall * .25), (cx, base - tall), (cx + tall * .3, base - tall * .25)]
    fill(tree, WASH)
    stroke([*tree, tree[0]], 3, SEPIA)


def wave(cx: float, cy: float, wide: float):
    stroke(curve([(cx - wide / 2, cy), (cx - wide / 4, cy - 5), (cx, cy), (cx + wide / 4, cy - 5), (cx + wide / 2, cy)], 10), 3, SEPIA)


road = curve([(150, -10), (168, 40), (240, 90), (250, 170), (190, 235), (215, 300), (290, 330), (300, 380)])
stroke(road, 30, SEPIA)
stroke(road, 24, ROAD)
mountain(84, 112, 46, 38)
mountain(56, 122, 40, 30)
mountain(404, 94, 46, 38)
pine(60, 262, 30)
pine(80, 272, 24)
wave(70, 306, 34)
wave(392, 148, 30)
mountain(431, 101, 28, 20)
art = np.asarray(art.filter(ImageFilter.GaussianBlur(1.5)).resize((w, h), Image.LANCZOS), 'float32')
wet = art[..., 3:] / 255 * (.85 + .15 * noise(60, 45)[..., None])  # la tinta, algo gastada
paper = paper * (1 - wet) + art[..., :3] * wet
line = np.clip((19 - edge) / 3, 0, 1)[..., None]  # el contorno marrón de los demás dibujos
paper = paper * (1 - line) + INK * line
alpha = np.clip(edge / 2 + .5, 0, 1) * 255
out = Image.fromarray(np.dstack([paper, alpha]).clip(0, 255).astype('uint8'), 'RGBA').resize((W, H), Image.LANCZOS)
# Fuera migas sueltas: solo la pieza grande
a = np.asarray(out.getchannel('A'))
core = Image.fromarray((a > 90).astype('uint8') * 255)
grown = Image.new('L', (W, H)); grown.paste(255, (W // 2, H // 2, W // 2 + 1, H // 2 + 1))
for _ in range(400):
    g = Image.fromarray(np.minimum(np.asarray(grown.filter(ImageFilter.MaxFilter(5))), np.asarray(core)))
    if g.tobytes() == grown.tobytes():
        break
    grown = g
out.putalpha(Image.fromarray(np.where(np.asarray(grown.filter(ImageFilter.MaxFilter(3))) > 0, a, 0).astype('uint8')))
out.save(SHOP / 'papel-mapa.webp', quality=82, method=6)
