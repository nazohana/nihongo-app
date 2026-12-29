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

# Lo que les cae encima según la estación (estaciones.png, sin fondo: arriba, la nieve; abajo, hojas, bola de nieve, flor y pétalo), en una tira de celdas cuadradas y la nieve aparte (src/components/ToriiArt.tsx)
im = Image.open(src / 'estaciones.png').convert('RGBA')
im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
row = np.flatnonzero(np.asarray(im)[..., 3].max(1) > 100)
split = row[np.argmax(np.diff(row))] + 5
snow = np.asarray(trim(im.crop((0, 0, im.width, split))).resize((420, 112), Image.LANCZOS))
# Arqueada, como el dintel
bend = np.round(16 * (1 - (np.arange(420) / 209.5 - 1) ** 2)).astype(int)
out_ = np.zeros((128, 420, 4), np.uint8)
for x, d in enumerate(bend):
    out_[d:d + 112, x] = snow[:, x]
Image.fromarray(out_).save(out / 'nieve.webp', quality=84, method=6)
low = im.crop((0, split, im.width, im.height))
ink = np.asarray(low)[..., 3].max(0) > 100
cols = np.flatnonzero(np.diff(np.r_[0, ink.astype(int), 0])).reshape(-1, 2)
cols = [c for c in cols if c[1] - c[0] > 30]
assert len(cols) == 6, cols
strip = Image.new('RGBA', (72 * 6, 72))
for k, (a, b) in enumerate(cols):
    one = trim(low.crop((int(a), 0, int(b), low.height)))
    one.thumbnail((68, 68), Image.LANCZOS)
    strip.paste(one, (72 * k + (72 - one.width) // 2, (72 - one.height) // 2))
strip.save(out / 'estaciones.webp', quality=86, method=6)
