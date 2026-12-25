"""Papel antiguo con los bordes rotos y quemados, con un sello rojo de firma a la derecha. Va detrás del icono de los temas en el camino de niveles.
Usa la textura y el sello del pergamino de los omamoris. Escribe public/shop/papel-roto.webp y papel-liso.webp (sin el sello).
Uso: python3 scripts/papel_roto.py"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SHOP = Path(__file__).resolve().parent.parent / 'public/shop'
W, H, S = 480, 360, 2  # tamaño final, y a qué escala se dibuja
w, h = W * S, H * S
SEAL, SEAL_AT = 86, (404, 258)  # tamaño y centro del sello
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
out.save(SHOP / 'papel-liso.webp', quality=82, method=6)  # sin sello: en la ventana del premio se estampa aparte
# El sello, como tinta: se multiplica con el papel. A un lado, donde no llega el icono
seal = Image.open(SHOP / 'sello.webp').convert('RGBA')
seal = seal.crop(seal.getbbox())
seal.thumbnail((SEAL, SEAL), Image.LANCZOS)
seal = seal.rotate(6, Image.BICUBIC, expand=True)
ink = Image.new('RGBA', (W, H), (255, 255, 255, 0))
ink.paste(seal, (SEAL_AT[0] - seal.width // 2, SEAL_AT[1] - seal.height // 2))
ink_px, px = np.asarray(ink, 'float32'), np.asarray(out, 'float32').copy()
k = ink_px[..., 3:] / 255
px[..., :3] *= 1 - k + k * ink_px[..., :3] / 255
out = Image.fromarray(px.clip(0, 255).astype('uint8'), 'RGBA')
out.save(SHOP / 'papel-roto.webp', quality=82, method=6)
