"""Los animales de «Feliz año» (components/NewYear.tsx), sin fondo, en public/zodiaco/<animal>.webp.
Uso: python3 scripts/zodiaco.py /mnt/project-files/nihongo-app/zodiaco
Cada lámina se llama como sus animales, de izquierda a derecha y de arriba abajo: uno solo o cuatro en 2x2, sobre verde #00FF00 o ya sin fondo. Si uno tiene lámina propia, manda esa."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

SIZE, OUT = 720, 'public/zodiaco'


def clear(im):
    """Quita el verde, también el que tiñe el borde"""
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    other = np.maximum(a[..., 0], a[..., 2])
    extra = a[..., 1] - other
    if a[0, 0, 3] > 0:
        a[..., 3] = np.clip(1 - (extra - 40) / 130, 0, 1) * 255
        a[..., 1] = np.minimum(a[..., 1], other + 4)
    return a.astype(np.uint8)


os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(sys.argv[1]), key=lambda f: -f.count('-')):
    if not f.endswith('.png'): continue
    names, a = f[:-4].split('-'), clear(Image.open(f'{sys.argv[1]}/{f}'))
    n = 1 if len(names) == 1 else 2
    H, W = a.shape[:2]
    # Cada mancha va a la casilla en la que cae su centro: así nada que se salga un poco se corta
    lab, k = ndimage.label(ndimage.binary_dilation(a[..., 3] > 60, iterations=2))
    mid = ndimage.center_of_mass(lab > 0, lab, range(1, k + 1))
    size = ndimage.sum(lab > 0, lab, range(1, k + 1))
    for j, name in enumerate(names):
        mine = [i + 1 for i, (y, x) in enumerate(mid) if size[i] > 60 and int(y * n / H) * n + int(x * n / W) == j]
        b = a.copy(); b[..., 3][~np.isin(lab, mine)] = 0
        im = Image.fromarray(b, 'RGBA'); im = im.crop(im.getchannel('A').getbbox())
        s = SIZE / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im.save(f'{OUT}/{name}.webp', quality=84, method=6); print(name, im.size, round(s, 2))
