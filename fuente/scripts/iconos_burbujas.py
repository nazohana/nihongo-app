"""Burbujas de Home que llevan un icono entero: «Buscar», de la mitad izquierda de su lámina (Figma 126:13); «Favoritos», de la suya (Figma 133:2), y «Ruta», con el torii de la barra de abajo.
Crea public/burbujas/<n>.webp, 240x240, sobre un trozo de pergamino y con el margen ya puesto: ningún punto del dibujo pasa del 86% del radio, así que el círculo no lo corta. No darles padding en el CSS: el borde redondo recortaría el dibujo.
Desde fuente/: python3 scripts/iconos_burbujas.py /mnt/project-files/nihongo-app/iconos/buscar-favoritos.png /mnt/project-files/nihongo-app/iconos/favoritos.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SIZE, REACH = 240, .86


def paper(seed):
    """Pergamino beige: manchas suaves, fibras y grano, algo más tostado hacia el borde del círculo."""
    rng = np.random.default_rng(seed)
    def noise(*sigma):
        n = nd.gaussian_filter(rng.standard_normal((SIZE, SIZE)), sigma)
        return (n / n.std())[..., None]
    y, x = np.mgrid[0:SIZE, 0:SIZE] / (SIZE / 2) - 1
    edge = np.clip((np.hypot(x, y) - .55) / .45, 0, 1)[..., None] ** 2
    rgb = np.array([241, 215, 176]) + noise(22, 22) * [5, 6, 8] + noise(1.2, 9) * [2.2, 2.4, 2.6] + noise(.8, .8) * 2.4 - edge * [16, 32, 44]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).convert('RGBA')


def fit(im, name, scale=1):
    ys, xs = np.nonzero(np.asarray(im.getchannel('A')) > 40)
    # Centro del círculo más pequeño que lo contiene, acercándose al punto más lejano
    c = np.array([xs.mean(), ys.mean()])
    for i in range(1, 3000):
        far = np.hypot(xs - c[0], ys - c[1]).argmax()
        c += (np.array([xs[far], ys[far]]) - c) / (i + 1)
    r = np.hypot(xs - c[0], ys - c[1]).max() / REACH / scale
    out = paper(len(name))
    out.alpha_composite(im.transform((SIZE * 4,) * 2, Image.AFFINE, (r / SIZE / 2, 0, c[0] - r, 0, r / SIZE / 2, c[1] - r), Image.BICUBIC).resize((SIZE,) * 2, Image.LANCZOS))
    out.convert('RGB').save(f'public/burbujas/{name}.webp', quality=90, method=6)


sheet = Image.open(sys.argv[1]).convert('RGBA')
fit(sheet.crop((0, 0, sheet.width // 2, sheet.height)), 'buscar')
fit(Image.open(sys.argv[2]).convert('RGBA'), 'favoritos', .9)
fit(Image.open('public/icons/ruta.webp').convert('RGBA'), 'ruta')
