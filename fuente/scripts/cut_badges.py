"""Recorta los badges de un mes y, si cambian, los marcos.

Una lámina: python3 cut_badges.py <lámina.png> <columnas> <número del primer badge> <public/badges/AAAA-MM> [radio] [primera casilla] [cuántas]
Los marcos: python3 cut_badges.py --marcos <marcos.png> <public/badges>

Láminas de un mes: 2x2 (badges 1 a 4) y tres de 3x3 (5 a 13, 14 a 22 y 23 a 31).
Radio = parte de la casilla que ocupa el dibujo, del centro al borde (0.44 por defecto).
Por encima de 0.455 el fondo se prolonga, para que el motivo se vea más pequeño (solo con fondos lisos)."""
import os, sys
import numpy as np
from PIL import Image

RINGS = ['madera', 'bronce', 'plata', 'oro', 'diamante']
HOLE = .61  # hueco del marco respecto a su diámetro; en styles.css, .medal-art es un poco mayor
SIZE = 420

def bounds(v, lim=.3):
    hit = [i for i, x in enumerate(v) if x > lim]
    return hit[0], hit[-1]

def cell_box(gray, box):
    """Casilla sin el papel crema de alrededor, buscando su borde oscuro."""
    q = np.asarray(gray.crop(box)) < 115
    x0, x1 = bounds(q.mean(axis=0))
    y0, y1 = bounds(q.mean(axis=1))
    return box[0] + x0, box[1] + y0, box[0] + x1, box[1] + y1

def sheet(src, n, first, out, radius=.44, skip=0, count=None):
    os.makedirs(out, exist_ok=True)
    im = Image.open(src).convert('RGB')
    gray, (W, H) = im.convert('L'), im.size
    for i, j in enumerate(range(skip, skip + count if count else n * n)):
        r, c = divmod(j, n)
        b = cell_box(gray, (c * W // n, r * H // n, (c + 1) * W // n, (r + 1) * H // n))
        side = min(b[2] - b[0], b[3] - b[1])
        if side < W / n * .85: print('revisar', first + i, b)
        cx, cy, R = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, side * radius
        inner = round(side * min(radius, .455))
        pic = np.asarray(im.crop((round(cx) - inner, round(cy) - inner, round(cx) + inner, round(cy) + inner)))
        pad = round(R) - inner  # con radio mayor que la casilla, el fondo liso se prolonga y el pez queda más pequeño
        if pad > 0: pic = np.pad(pic, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')
        Image.fromarray(pic).resize((320, 320), Image.LANCZOS).save(f'{out}/{first + i:02d}.webp', quality=74, method=6)

def rings(src, out):
    """Pasa cada marco a coordenadas polares: queda redondo del todo y con el hueco siempre igual."""
    os.makedirs(out, exist_ok=True)
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
    for i, name in enumerate(RINGS):
        r, c = divmod(i, 3)
        cell = im[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512]
        solid = cell[..., 3] > 190  # lo demás es un halo semitransparente
        ys, xs = np.where(solid)
        cx, cy, rx, ry = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
        row, col = solid[round(cy)], solid[:, round(cx)]
        def gap(line, mid): return next(d for d in range(300) if line[mid - d]) + next(d for d in range(300) if line[mid + d])
        hole = (gap(row, round(cx)) / rx + gap(col, round(cy)) / ry) / 4
        # Se dibuja al doble y se reduce, para que los bordes queden suaves
        N = SIZE * 2
        v = (np.arange(N) + .5) / N * 2 - 1
        X, Y = np.meshgrid(v, v)
        rad = np.hypot(X, Y)
        src_r = hole + (rad - HOLE) * (1 - hole) / (1 - HOLE)
        k = np.clip(src_r, hole + .012, .988) / np.maximum(rad, 1e-6)
        sx, sy = np.clip(cx + X * k * rx, 0, 510), np.clip(cy + Y * k * ry, 0, 510)
        x0, y0 = sx.astype(int), sy.astype(int)
        fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
        rgb = cell[..., :3]
        pic = (rgb[y0, x0] * (1 - fx) + rgb[y0, x0 + 1] * fx) * (1 - fy) + (rgb[y0 + 1, x0] * (1 - fx) + rgb[y0 + 1, x0 + 1] * fx) * fy
        alpha = ((rad >= HOLE) & (rad <= .995)) * 255
        img = Image.fromarray(np.dstack([pic, alpha]).astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS)
        img.save(f'{out}/{name}.webp', quality=82, method=6)
        print(name, 'hueco original', round(float(hole), 3))

if __name__ == '__main__':
    if sys.argv[1] == '--marcos': rings(*sys.argv[2:4])
    else:
        a = sys.argv[1:]
        sheet(a[0], int(a[1]), int(a[2]), a[3], float(a[4]) if len(a) > 4 else .44, int(a[5]) if len(a) > 5 else 0, int(a[6]) if len(a) > 6 else None)
