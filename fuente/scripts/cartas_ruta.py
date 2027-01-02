"""Dibujos de las cartas de la Ruta, sin fondo: el animal de cada zona representa cada subtema.
Uso: python3 scripts/cartas_ruta.py <carpeta de los originales>/yokai/laminas [zonas]  (nihongo-app/ruta/yokai/laminas)
Cada lámina, <zona>.png, tiene 3 columnas: el animal en la historia de su zona, el vocabulario y los subtemas, en orden (NAGANO y AKITA van en otro). En las de los alfabetos, k01 y k02, la segunda casilla es la de toda la ruta.
- public/ruta/a-<animal>.webp y c-<id>.webp, en pequeño, para el mapa
- public/ruta/h-<id>.webp, en grande, para la cabecera del subtema y las tarjetas
El color y la trama de detrás los pone la app: src/lib/pattern.ts"""
import re
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

src, out, only = Path(sys.argv[1]), Path('public/ruta'), sys.argv[2:]
# Casillas de cada dibujo: animal, vocabulario y subtemas
ORDER = {'nagano': [5, 0, 1, 2, 3], 'akita': [0, 1, 2, 5, 4]}
zones = re.findall(r"topic: '([tk]\d\d)', id: '(\w+)'.*?animal: '(\w+)'.*?steps: \[(.*?)\]", Path('src/data/route.ts').read_text())
for topic, zone, animal, steps in zones:
    if only and zone not in only:
        continue
    a = np.array(Image.open(src / f'{zone}.png').convert('RGBA'))
    s, rows = a.shape[1] / 3, round(a.shape[0] / (a.shape[1] / 3))
    # El halo tenue de alrededor, fuera
    a[..., 3] = np.clip((a[..., 3].astype(int) - 60) * 255 // 150, 0, 255)
    # Cada figura, en la casilla donde está su centro; así no se corta lo que se sale un poco ni se cuela lo de al lado
    lab, n = ndimage.label(ndimage.binary_dilation(a[..., 3] > 100, iterations=2))
    ids = range(1, n + 1)
    area, centre = ndimage.sum(a[..., 3] > 100, lab, ids), ndimage.center_of_mass(lab > 0, lab, ids)
    cell = [int(y // s) * 3 + int(x // s) if area[i] > 40 else -1 for i, (y, x) in enumerate(centre)]
    names = ['a-' + animal, topic, *(f'{topic}s{k + 1}' for k in range(len(re.findall(r"'[^']+'", steps))))]
    for name, at in zip(names, ORDER.get(zone, range(3 * rows))):
        one = a.copy()
        one[~np.isin(lab, [i + 1 for i, c in enumerate(cell) if c == at])] = 0
        im = Image.fromarray(one)
        im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox())
        big = name.startswith('a-')
        if not big:
            im.save(out / f'h-{name}.webp', quality=84, method=6)
        im.thumbnail((240, 240), Image.LANCZOS)
        im.save(out / f"{name if big else 'c-' + name}.webp", quality=84, method=6)
