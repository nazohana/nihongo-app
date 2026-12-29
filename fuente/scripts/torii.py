"""Los torii de la Ruta: public/ruta/torii-1.webp… torii-6.webp.
Uso: python3 scripts/torii.py <carpeta de los originales>  (nihongo-app/ruta/torii: torii.png, en 3 columnas y 2 filas)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

src, out = Path(sys.argv[1]), Path('public/ruta')


def cut(path):
    """Quita el verde del fondo y el que se cuela en los bordes"""
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    extra = g - np.maximum(r, b)
    alpha = np.clip(255 - (extra - 40) * 255 // 110, 0, 255)
    a[..., 1] = np.where(extra > 40, np.maximum(r, b), g)
    return Image.fromarray(np.dstack([a, alpha]).astype('uint8'))


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox())


sheet = cut(src / 'torii.png')
# Por dónde se separan: el último es más ancho que su columna
edges, h = [0, 480, 970, sheet.width], round(sheet.height * .43)
for k in range(6):
    top, bottom = (0, h) if k < 3 else (h, sheet.height)
    one = trim(sheet.crop((edges[k % 3], top, edges[k % 3 + 1], bottom)))
    one.thumbnail((400, 400), Image.LANCZOS)
    one.save(out / f'torii-{k + 1}.webp', quality=84, method=6)
