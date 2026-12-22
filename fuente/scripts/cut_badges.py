"""Recorta los badges de un mes y, si hace falta, los marcos.
Láminas del mes: <carpeta>/1.png, 2.png y 3.png (rejilla 3x3) y 4.png (2x2: badges 28 a 31).
Uso: python3 cut_badges.py <carpeta del mes> <public/badges/AAAA-MM> [radio1,radio2,radio3,radio4]
     python3 cut_badges.py --marcos <marcos.png> <public/badges>
Radio = parte de la casilla que ocupa el dibujo, del centro al borde (0.5 = toda la casilla)."""
import os, sys
from PIL import Image

RINGS = ['madera', 'bronce', 'plata', 'oro', 'diamante']
RING_R = 202      # radio del marco en la lámina de marcos (celdas de 512 px)
DIAMOND_R = 264   # el diamante sobresale: lienzo mayor, compensado en .badge-diamante

def bounds(v, lim=.3):
    hit = [i for i, x in enumerate(v) if x > lim]
    return hit[0], hit[-1]

def cell_box(gray, box):
    """Casilla sin el papel crema de alrededor, buscando su borde oscuro."""
    q = gray.crop(box).point(lambda v: 1 if v < 115 else 0)
    w, h = q.size
    px = q.load()
    x0, x1 = bounds([sum(px[x, y] for y in range(h)) / h for x in range(w)])
    y0, y1 = bounds([sum(px[x, y] for x in range(w)) / w for y in range(h)])
    return box[0] + x0, box[1] + y0, box[0] + x1, box[1] + y1

def month(src, out, radii):
    os.makedirs(out, exist_ok=True)
    k = 0
    for s in range(4):
        im = Image.open(f'{src}/{s + 1}.png').convert('RGB')
        gray, (W, H), n = im.convert('L'), im.size, 2 if s == 3 else 3
        for j in range(n * n):
            k += 1
            r, c = divmod(j, n)
            b = cell_box(gray, (c * W // n, r * H // n, (c + 1) * W // n, (r + 1) * H // n))
            side = min(b[2] - b[0], b[3] - b[1])
            if side < W / n * .85: print('revisar', k, b)
            cx, cy, R = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, side * radii[s]
            im.crop(tuple(round(v) for v in (cx - R, cy - R, cx + R, cy + R))).resize((320, 320), Image.LANCZOS).save(f'{out}/{k:02d}.webp', quality=74, method=6)

def rings(src, out):
    os.makedirs(out, exist_ok=True)
    im = Image.open(src).convert('RGBA')
    # Fuera del trazo solo queda un halo semitransparente: se quita
    im.putalpha(im.getchannel('A').point(lambda a: max(0, min(255, (a - 150) * 3))))
    A = im.getchannel('A').load()
    for i, name in enumerate(RINGS):
        r, c = divmod(i, 3)
        x, y = c * 512 + 256, r * 512 + (256 if r == 0 else 232)
        # Centro exacto: el del hueco
        for _ in range(3):
            l = next(d for d in range(400) if A[x - d, y] > 128); rr = next(d for d in range(400) if A[x + d, y] > 128)
            x += (rr - l) // 2
            u = next(d for d in range(400) if A[x, y - d] > 128); dd = next(d for d in range(400) if A[x, y + d] > 128)
            y += (dd - u) // 2
        R = DIAMOND_R if name == 'diamante' else RING_R
        print(name, (x, y), 'hueco', (l + rr) / 2)
        im.crop((x - R, y - R, x + R, y + R)).resize((R * 2, R * 2)).save(f'{out}/{name}.webp', quality=82, method=6)

if __name__ == '__main__':
    if sys.argv[1] == '--marcos': rings(*sys.argv[2:4])
    else: month(sys.argv[1], sys.argv[2], [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '.44,.44,.44,.44').split(',')])
