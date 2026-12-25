"""Corta el pergamino y el sello del mensaje de suerte de un omamori (public/shop/pergamino-*.webp y sello.webp).
El pergamino va en tres trozos para que se alargue con el texto: arriba, centro que se repite sin que se note la junta y pie.
Uso: python3 scripts/cortar_pergamino.py pergamino.png sello.png
"""
import sys
import numpy as np
from PIL import Image

OUT = 'public/shop/'
X, TOP, FOOT, MID = (18, 1006), (20, 161), (1379, 1514), (300, 860)

im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
top = np.maximum(r, b)
alpha = np.clip(1 - (g - top) / 170, 0, 1)
alpha[alpha < .12] = 0
rgb = np.dstack([r, np.minimum(g, top), b])
full = np.dstack([rgb, alpha * 255]).round().astype(np.uint8)


def save(a, name, width=900):
    pic = Image.fromarray(a, 'RGBA')
    pic.resize((width, round(pic.height * width / pic.width)), Image.LANCZOS).save(f'{OUT}{name}.webp', quality=82, method=6)
    print(name, width, round(pic.height * width / pic.width))


save(full[TOP[0]:TOP[1], X[0]:X[1]], 'pergamino-arriba')
save(full[FOOT[0]:FOOT[1], X[0]:X[1]], 'pergamino-pie')
mid = full[MID[0]:MID[1], X[0]:X[1]]
save(np.vstack([mid, mid[::-1]]), 'pergamino-centro')

seal = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
a = np.clip((255 - seal[..., 1]) / 205, 0, 1)
a[a < .08] = 0
ys, xs = np.where(a > .5)
a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
save(np.dstack([np.full(a.shape, 192), np.full(a.shape, 48), np.full(a.shape, 38), a * 255]).round().astype(np.uint8), 'sello', 240)
