"""Corta el pergamino y el sello del mensaje de suerte de un omamori (public/shop/pergamino-*.webp y sello.webp).
El pergamino va en tres trozos para que se alargue con el texto: arriba, centro que se repite sin que se note la junta y pie.
De él salen también el de los kamis (pergamino-kami.webp: papel blanco, cenefas y marco dorados) y el de los yokais (pergamino-yokai.webp: beige, manchado, roto por los bordes y con el marco rojo).
Uso: python3 scripts/cortar_pergamino.py pergamino.png sello.png
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

OUT = 'public/shop/'
X, TOP, FOOT, MID = (18, 1006), (20, 161), (1379, 1514), (300, 860)
# Filas y columnas que quedan en los pergaminos tumbados: se quita parte del ancho, para que sean más estrechos
ROWS = np.r_[TOP[0]:TOP[1], MID[0]:MID[1], FOOT[0]:FOOT[1]]
COLS = np.r_[X[0]:X[0] + 240, X[0] + 540:X[0] + 740, X[1] - 240:X[1]]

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


GOLD, RED, INK = np.array([.86, .64, .19]), np.array([.78, .2, .13]), np.array([.26, .16, .09])


def parts(a):
    """Cuánto tiene cada píxel de cenefa roja, de papel y de marco (por dentro de su contorno)"""
    c = a[..., :3].astype(np.float32) / 255
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    light = c.max(2)
    red = np.clip((r - g - .22) / .3, 0, 1) * (b < .5)
    paper = np.clip((light - .6) / .2, 0, 1) * np.clip((.42 - (r - b)) / .12, 0, 1) * (1 - red)
    dark = ((light < .5) & (a[..., 3] > 200)).astype(np.uint8) * 255
    core = Image.fromarray(np.pad(dark, 12, mode='edge')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(.8))
    return c, light, red[..., None], paper[..., None], np.asarray(core)[12:-12, 12:-12, None].astype(np.float32) / 255


def pack(out, alpha):
    return np.dstack([np.clip(out, 0, 1) * 255, alpha]).round().astype(np.uint8)


def golden(a):
    """Kamis: papel blanco, rojo en dorado y el marco relleno de oro. Las olas crema quedan blancas."""
    out, light, red, paper, core = parts(a)
    white = np.clip(out / np.array([.94, .885, .765]), 0, 1.06) * np.array([.995, .985, .955])
    out = out + (white - out) * paper
    out += (np.array([.89, .67, .2]) * (light / .87)[..., None] - out) * red
    out += (GOLD * (.9 + light * .35)[..., None] - out) * core
    return pack(out, a[..., 3])


def cloud(rnd, h, w, size):
    """Manchas suaves entre 0 y 1, del tamaño indicado en píxeles. Van seguidas en ROWS y COLS, para que no se note el corte."""
    n = Image.fromarray((rnd.random((len(ROWS) // size + 3, len(COLS) // size + 3)) * 255).astype(np.uint8)).resize((len(COLS), len(ROWS)), Image.BICUBIC)
    out = np.zeros((h, w), np.float32)
    out[np.ix_(ROWS, COLS)] = np.asarray(n).astype(np.float32) / 255
    return out


# Mordiscos del borde (x, y, ancho y alto), en píxeles de la lámina original. No llegan al texto.
BITES = [(82, 118, 34, 20), (915, 132, 26, 14), (300, 0, 30, 15), (640, 2, 17, 10),
         (80, 400, 32, 34), (919, 505, 24, 40), (80, 640, 26, 20), (919, 770, 22, 26),
         (915, 1418, 32, 18), (650, 1494, 34, 17), (84, 1412, 26, 15)]


def worn(a):
    """Yokais: beige, con manchas, arrugas, tinta gastada, bordes rotos y el marco rojo"""
    rnd = np.random.default_rng(7)
    h, w = a.shape[:2]
    out, light, red, paper, core = parts(a)
    big, small, grain = cloud(rnd, h, w, 120), cloud(rnd, h, w, 26), cloud(rnd, h, w, 5)
    stain = np.clip((big * .7 + small * .3 - .55) / .06, 0, 1)
    edge = np.clip((np.abs(big * .7 + small * .3 - .55) - .004) / .014, 0, 1)
    beige = out * np.array([.95, .9, .83]) * (1 - .07 * stain - .08 * (1 - edge) - .045 * np.clip((grain - .74) / .1, 0, 1))[..., None]
    out = out + (beige - out) * paper
    # La tinta de las cenefas, a calvas
    bald = np.clip((small * .6 + grain * .4 - .57) / .05, 0, 1)[..., None]
    out += (np.array([.8, .7, .54]) - out) * red * bald * .8
    out += (np.array([.72, .2, .13]) - out) * red * (1 - bald) * .6
    out += (RED * (.85 + light * .5)[..., None] - out) * core
    # Mordiscos: se quita el papel y se repasa el borde con tinta
    yy, xx = np.mgrid[:h, :w].astype(np.float32)
    hole = np.full((h, w), 9., np.float32)
    for x, y, rx, ry in BITES:
        d = np.hypot((xx - x) / rx, (yy - y) / ry) + (small - .5) * .75 + (grain - .5) * .35
        hole = np.minimum(hole, (d - 1) * min(rx, ry))
    rim = np.clip((6.5 - hole) / 1.5, 0, 1)[..., None]
    out += (INK - out) * rim
    return pack(out, a[..., 3] * np.clip(hole / 1.5, 0, 1))


def cut3(sheet):
    mid = sheet[MID[0]:MID[1], X[0]:X[1]]
    return sheet[TOP[0]:TOP[1], X[0]:X[1]], mid, sheet[FOOT[0]:FOOT[1], X[0]:X[1]]


# El del omamori, de pie
top, mid, foot = cut3(full)
save(top, 'pergamino-arriba')
save(foot, 'pergamino-pie')
save(np.vstack([mid, mid[::-1]]), 'pergamino-centro')
# Los de los espíritus, tumbados y más estrechos: van con border-image (.makimono, en stone.css), que estira el centro
for kind, paint in (('kami', golden), ('yokai', worn)):
    lying = np.rot90(paint(full)[np.ix_(ROWS, COLS)])
    save(np.ascontiguousarray(lying), f'pergamino-{kind}', round(lying.shape[1] * .75))

seal = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
a = np.clip((255 - seal[..., 1]) / 205, 0, 1)
a[a < .08] = 0
ys, xs = np.where(a > .5)
a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
save(np.dstack([np.full(a.shape, 192), np.full(a.shape, 48), np.full(a.shape, 38), a * 255]).round().astype(np.uint8), 'sello', 240)
