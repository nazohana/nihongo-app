"""
Dónde va la trama en los headers de Home cuyo dibujo trae su propio color de fondo (public/media/<n>.webp): solo en el fondo liso, nunca sobre las figuras.
Crea public/media/trama-<n>.webp, una máscara a un tercio de tamaño que usa weekly.css (.weekly-trama). Rehacerla si cambia el dibujo.
Uso: python3 scripts/tramas_home.py [n…]
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

MEDIA = Path(__file__).resolve().parent.parent / 'public/media'
# Cuánto puede alejarse un punto del color del fondo, según el grano de cada lámina
NEAR = {'vocabulario': 26, 'karaoke': 30, 'historietas': 26, 'guerrilla': 28, 'practica-n5': 26, 'practica-n4': 26, 'japon': 24, 'misiones': 26, 'estudiar': 26, 'gangas': 26, 'examen-n5': 26, 'examen-n4': 26, 'alfabetos': 26, 'leyendas': 30}
# Puntos del fondo que quedan encerrados entre las figuras, en tanto por uno del ancho y del alto
SHEET = [(.645, .33), (.75, .3)]
INSIDE = {'leyendas': [(.64, .3), (.81, .35), (.9, .2)], 'alfabetos': [(.835, .6)], 'vocabulario': [(.67, .3)], 'karaoke': [(.97, .4)], 'historietas': [(.62, .2)], 'guerrilla': [(.8, .29)], 'practica-n5': SHEET, 'practica-n4': SHEET, 'japon': [(.62, .25), (.75, .26), (.595, .3), (.6, .16), (.743, .16)], 'misiones': [(.79, .79)], 'gangas': [(.525, .33), (.925, .33)], 'examen-n4': [(.73, .3)]}


def mask(name: str) -> Image.Image:
    img = Image.open(MEDIA / f'{name}.webp').convert('RGBA')
    size = (img.width // 2, img.height // 2)
    img = img.resize(size, Image.LANCZOS)
    alpha = np.asarray(img)[..., 3] > 250
    rgb = np.asarray(img.convert('RGB').filter(ImageFilter.MedianFilter(5))).astype(np.float32)
    h, w = alpha.shape
    y, x = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]
    # El color del fondo cambia un poco de un lado a otro: se ajusta una superficie suave a lo que ya se sabe que es fondo
    terms = np.stack([np.ones_like(x), x, y, x * y, x * x, y * y], -1).astype(np.float32)
    back = np.median(rgb[:, : w // 12][alpha[:, : w // 12]], axis=0)
    dist = np.linalg.norm(rgb - back, axis=-1)
    for near in (NEAR[name] * 1.3, NEAR[name], NEAR[name]):
        know = alpha & (dist < near)
        fit, *_ = np.linalg.lstsq(terms[know][::7], rgb[know][::7], rcond=None)
        dist = np.linalg.norm(rgb - terms @ fit, axis=-1)
    flat = nd.binary_opening(alpha & (dist < NEAR[name]), iterations=1)
    # Solo lo que toca el borde izquierdo y lo señalado: la ropa o el pelo del mismo color queda encerrado por su contorno
    parts, _ = nd.label(flat)
    spots = [np.unique(parts[int(v * h) - 6:int(v * h) + 7, int(u * w) - 6:int(u * w) + 7]) for u, v in INSIDE.get(name, [])]
    for spot, found in zip(INSIDE.get(name, []), spots):
        if not found.any():
            print(name, spot, 'no cae en el fondo')
    flat = np.isin(parts, np.setdiff1d(np.concatenate([np.unique(parts[:, :6]), *spots]), [0]))
    # Las motas del grano no son figuras
    holes, n = nd.label(~flat)
    small = nd.sum(~flat, holes, range(n + 1)) < 60
    flat |= small[holes] & alpha
    out = Image.fromarray((flat * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).resize((img.width * 2 // 3, img.height * 2 // 3), Image.LANCZOS)
    full = Image.new('RGBA', out.size, (0, 0, 0, 0))
    full.putalpha(out)
    return full


if __name__ == '__main__':
    for name in sys.argv[1:] or NEAR:
        mask(name).save(MEDIA / f'trama-{name}.webp', quality=1, alpha_quality=70, method=6)
