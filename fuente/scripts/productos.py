"""Productos de la tienda: recorta las dos láminas (sobre verde #00FF00) y pone a cada uno su fondo de color con una trama japonesa muy suave.
  python3 scripts/productos.py <comida-bolsa-piedra.png> <examenes-y-protector.png> <packs-perlas.png>
Deja public/shop/<id>.webp con fondo y, sin él, public/shop/<id>-suelto.webp, public/spirits/comida/<id>.webp y public/spirits/pieza.webp: los sueltos son los de las tarjetas de la tienda (components/Medal.tsx).
Los originales, con el trazo, la forma y el relleno de los espíritus, están en /mnt/project-files/nihongo-app/tienda/chicle/, con el texto para dibujar otro (prompts.txt)."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from espiritus import figures, save, square

SIZE, UP = 480, 2
FILL, DOWN = .78, .045  # del círculo en el que se ven al comprarlos, y un poco abajo, para que la etiqueta de la esquina no los tape


def olas(d, s, w):  # seigaiha
    r = 60 * s
    for j, y in enumerate(np.arange(-r, 480 * s + 2 * r, r / 2)):
        for x in np.arange(-r if j % 2 else 0, 480 * s + 2 * r, 2 * r):
            for k in (1, .7, .4): d.ellipse((x - r * k, y - r * k, x + r * k, y + r * k), outline=255, fill=0, width=w)


def lunares(d, s, w):  # mameshibori
    for j, y in enumerate(range(0, 540, 40)):
        for x in range(0, 560, 80):
            x0 = (x + 40 * (j % 2)) * s; y0 = y * s; d.ellipse((x0 - 11 * s, y0 - 11 * s, x0 + 11 * s, y0 + 11 * s), fill=255)


def asanoha(d, s, w):  # hoja de cáñamo
    a = 80 * s; h = a * 3 ** .5 / 2
    for j in range(-1, 9):
        for i in range(-2, 8):
            x, y = i * a + (a / 2 if j % 2 else 0), j * h
            for tri in (((x, y), (x + a, y), (x + a / 2, y + h)), ((x + a / 2, y + h), (x + a * 1.5, y + h), (x + a, y))):
                c = (sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3)
                d.line([*tri, tri[0]], fill=255, width=w)
                for p in tri: d.line([p, c], fill=255, width=w)


def flechas(d, s, w):  # yagasuri
    a, h = 40 * s, 96 * s
    for i in range(13):
        for j in range(-1, 7):
            x, y = i * a, j * h + (h / 2 if i % 2 else 0)
            d.polygon([(x, y), (x + a / 2, y + a / 2), (x + a, y), (x + a, y + h / 2), (x + a / 2, y + h / 2 + a / 2), (x, y + h / 2)], fill=255)


def circulos(d, s, w):  # shippō
    r = 48 * s
    for j in range(12):
        for i in range(-1, 7):
            x, y = i * 2 * r + (r if j % 2 else 0), j * r; d.ellipse((x - r, y - r, x + r, y + r), outline=255, width=w)


def rombos(d, s, w):  # hishi
    a, b = 48 * s, 30 * s
    for j in range(18):
        for i in range(-1, 7):
            x, y = i * 2 * a + (a if j % 2 else 0), j * b
            for k in (1, .5): d.polygon([(x, y - b * k), (x + a * k, y), (x, y + b * k), (x - a * k, y)], outline=255, width=w)


def cuadros(d, s, w):  # ichimatsu
    a = 60 * s
    for j in range(8):
        for i in range(8):
            if (i + j) % 2: d.rectangle((i * a, j * a, (i + 1) * a, (j + 1) * a), fill=255)


def tortuga(d, s, w):  # kikkō
    r = 44 * s; dx, dy = r * 3 ** .5, r * 1.5
    for j in range(9):
        for i in range(-1, 8):
            x, y = i * dx + (dx / 2 if j % 2 else 0), j * dy
            for k in (1, .6): d.polygon([(x + r * k * np.sin(t), y + r * k * np.cos(t)) for t in np.arange(6) * np.pi / 3], outline=255, width=w)


# Color, trama y si es rellena (más suave)
GROUND = {
    'onigiri': ('#7fa5a6', olas), 'dango': ('#efa99a', lunares), 'protector': ('#8fb3a6', circulos),
    'examen-n5': ('#f2c879', cuadros), 'examen-n4': ('#8fb3a6', tortuga),
}
SOLID = (lunares, flechas, cuadros)


def ground(id):
    color, draw = GROUND[id]
    rnd = np.random.default_rng(sum(map(ord, id)))
    m = Image.new('L', (SIZE * UP, SIZE * UP)); draw(ImageDraw.Draw(m), UP, 5)
    m = np.asarray(m.resize((SIZE, SIZE), Image.LANCZOS)).astype(np.float32) / 255
    # Tinta gastada: la trama se aclara a manchas
    cloud = lambda n: np.asarray(Image.fromarray((rnd.random((n, n)) * 255).astype(np.uint8)).resize((SIZE, SIZE), Image.BICUBIC).filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255
    base = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    a = base * (1 + (cloud(7) - .5) * .09)[..., None]
    a += (np.array([255, 246, 222]) - a) * (m * (.17 if draw in SOLID else .3) * (.55 + .45 * cloud(12)))[..., None]
    return Image.fromarray((a + rnd.normal(0, 4, (SIZE, SIZE, 1))).clip(0, 255).astype(np.uint8)).convert('RGBA')


def product(im, id):
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a[::4, ::4] > 60); xs, ys = xs * 4 + 2, ys * 4 + 2
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    s = SIZE * FILL / 2 / np.percentile(np.hypot(xs - cx, ys - cy), 99)
    half = SIZE / s / 2; cy -= DOWN * SIZE / s
    layer = im.transform((SIZE, SIZE), Image.AFFINE, (1 / s, 0, cx - half, 0, 1 / s, cy - half), Image.BICUBIC)
    save(Image.alpha_composite(ground(id), layer).convert('RGB'), f'../shop/{id}', 82)


if __name__ == '__main__':
    cut = [im for im, _ in figures(Image.open(sys.argv[1]), 2, 2)] + [im for im, _ in figures(Image.open(sys.argv[2]), 3, 1)]
    for (im, _), n in zip(figures(Image.open(sys.argv[3]), 2, 2), (50, 150, 500, 2000)): save(square(im, 420), f'../shop/perlas-{n}')
    for im, id in zip(cut, ['onigiri', 'dango', 'bolsa', 'pieza', 'examen-n5', 'examen-n4']):  # el séptimo, el protector, va en scripts/protector.py
        if id == 'pieza': save(square(im, 420), 'pieza'); continue
        if id == 'bolsa': save(square(im, 420), '../shop/bolsa-suelto'); continue
        product(im, id)
        save(square(im, 420), f'comida/{id}' if id in ('onigiri', 'dango') else f'../shop/{id}-suelto')  # para el círculo de la tienda (components/Medal.tsx)
