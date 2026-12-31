"""Burbujas de Home que llevan un icono entero: «Buscar», de la mitad izquierda de su lámina (Figma 126:13); «Favoritos», de la suya (Figma 133:2), y «Ruta», con el torii de la barra de abajo.
Crea public/burbujas/<n>.webp, 240x240 sin fondo, con el margen ya puesto: ningún punto del dibujo pasa del 86% del radio, así que el círculo no lo corta. No darles padding en el CSS: el borde redondo recortaría el dibujo.
Desde fuente/: python3 scripts/iconos_burbujas.py /mnt/project-files/nihongo-app/iconos/buscar-favoritos.png /mnt/project-files/nihongo-app/iconos/favoritos.png"""
import sys
import numpy as np
from PIL import Image

SIZE, REACH = 240, .86


def fit(im, name):
    ys, xs = np.nonzero(np.asarray(im.getchannel('A')) > 40)
    # Centro del círculo más pequeño que lo contiene, acercándose al punto más lejano
    c = np.array([xs.mean(), ys.mean()])
    for i in range(1, 3000):
        far = np.hypot(xs - c[0], ys - c[1]).argmax()
        c += (np.array([xs[far], ys[far]]) - c) / (i + 1)
    r = np.hypot(xs - c[0], ys - c[1]).max() / REACH
    im.transform((SIZE * 4,) * 2, Image.AFFINE, (r / SIZE / 2, 0, c[0] - r, 0, r / SIZE / 2, c[1] - r), Image.BICUBIC).resize((SIZE,) * 2, Image.LANCZOS).save(f'public/burbujas/{name}.webp', quality=92)


sheet = Image.open(sys.argv[1]).convert('RGBA')
fit(sheet.crop((0, 0, sheet.width // 2, sheet.height)), 'buscar')
fit(Image.open(sys.argv[2]).convert('RGBA'), 'favoritos')
fit(Image.open('public/icons/ruta.webp').convert('RGBA'), 'ruta')
