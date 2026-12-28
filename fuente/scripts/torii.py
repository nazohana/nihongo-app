"""Los torii de la Ruta, la franja en la que están y el suelo de antes de ella: public/ruta/torii-1.webp… torii-6.webp, franja.webp y <zona>-0.webp.
Uso: python3 scripts/torii.py <carpeta de los originales>  (nihongo-app/ruta/torii: torii.png, en 3 columnas y 2 filas, y franja.png)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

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

strip = cut(src / 'franja.png')
# Los extremos no llegan hasta el borde
strip = trim(strip.crop((40, 0, strip.width - 40, strip.height)))
strip = strip.resize((round(strip.width * 240 / strip.height), 240), Image.LANCZOS)
strip.save(out / 'franja.webp', quality=82, method=6)
print(strip.size)

# El suelo entre el río y la franja: el principio del mapa siguiente, del revés y sin los edificios, para que no salgan dos veces.
# De cada parche, dónde va (x, x, y) y de qué columnas se copia
PATCH = {'akita': [], 'nagano': [], 'kioto': [((775, 840, 0), (845, 905))], 'osaka': [((750, 1024, 130), (640, 745)), ((0, 365, 130), (365, 470))],
         'matsuyama': [((740, 985, 0), (560, 735))], 'okinawa': []}
TALL = 345
for zone, patches in PATCH.items():
    base = Image.open(out / f'{zone}-1.webp').convert('RGB').crop((0, 0, 1024, TALL))
    for (x0, x1, y0), (a, b) in patches:
        ground = np.array(base)[:, a:b]
        wide = Image.fromarray(np.pad(ground, ((0, 0), (0, x1 - x0), (0, 0)), 'symmetric')[:, :x1 - x0])
        layer = base.copy()
        layer.paste(wide, (x0, 0))
        mask = Image.new('L', base.size)
        mask.paste(255, (x0 + 6 if x0 else 0, y0 + 6 if y0 else 0, x1 - 6 if x1 < 1024 else 1024, TALL))
        base = Image.composite(layer, base, mask.filter(ImageFilter.GaussianBlur(4)))
    base.transpose(Image.FLIP_LEFT_RIGHT).save(out / f'{zone}-0.webp', quality=80, method=6)
