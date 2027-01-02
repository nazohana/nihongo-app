"""Cuánto puede medir cada dibujo de la Ruta y dónde se pone para caber entero en el círculo de la carta activa: src/data/artFit.ts.
Uso: python3 scripts/encaje_cartas.py  (al cambiar public/ruta/c-*.webp o a-castillo.webp; ver cartas_ruta.py)
Busca el círculo más pequeño que rodea lo dibujado. De cada uno guarda [tamaño, x, y]: el lado, en % del círculo, y lo que se mueve, en % de ese lado, para centrarlo."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import ConvexHull

ROOM, TOP = 44, 80  # radio libre, en % del círculo, y lo máximo que mide un dibujo
rows = []
for f in [Path('public/ruta/a-castillo.webp'), *sorted(Path('public/ruta').glob('c-[kt]*.webp'))]:
    a = np.array(Image.open(f).convert('RGBA'))[..., 3] > 90
    h, w = a.shape
    y, x = np.nonzero(a)
    p = np.c_[x, y].astype(float)
    p = p[ConvexHull(p).vertices]
    c = p.mean(0)
    for i in range(1, 20001):
        d = p - c
        c = c + d[(d ** 2).sum(1).argmax()] / (i + 1)
    r, side = np.sqrt(((p - c) ** 2).sum(1).max()), max(h, w)
    dx, dy = (np.array([w / 2, h / 2]) - c) / side * 100
    rows.append(f"  '{f.stem}': [{min(TOP, ROOM / (r / side)):.1f}, {dx + 0:.1f}, {dy + 0:.1f}],")
Path('src/data/artFit.ts').write_text('/** Tamaño y sitio de cada dibujo para caber entero en la carta activa: [lado, x, y], en %. Lo hace scripts/encaje_cartas.py; no editar a mano */\nexport const ART_FIT: Record<string, [number, number, number]> = {\n' + '\n'.join(rows) + '\n}\n')
