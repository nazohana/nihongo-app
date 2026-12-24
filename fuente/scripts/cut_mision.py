"""Recorta los paisajes de la misión semanal. Desde fuente/: python3 scripts/cut_mision.py <carpeta de las láminas>
Originales (rejilla 2x2) en /mnt/project-files/nihongo-app/misiones/. Al añadir uno, ponlo también en MISSION (public/sw.js) y su color en SHADE (components/Mission.tsx).
"""
import os
import sys
from PIL import Image

SHEETS = {
    'invierno': ['jizo', 'fuji', 'onsen', 'templo'],
    'primavera': ['pagoda', 'arrozal', 'cedros', 'carpas'],
    'verano': ['torii', 'hortensias', 'festival', 'luciernagas'],
    'otono': ['luna', 'arces', 'zorros', 'te'],
}
OUT = 'public/mision'
os.makedirs(OUT, exist_ok=True)
for sheet, names in SHEETS.items():
    im = Image.open(f'{sys.argv[1]}/{sheet}.png').convert('RGB')
    w, h = im.width // 2, im.height // 2
    m = 14  # margen y separación entre dibujos
    for i, name in enumerate(names):
        x, y = i % 2 * w, i // 2 * h
        cell = im.crop((x + m, y + m, x + w - m, y + h - m))
        cell.save(f'{OUT}/{name}.webp', quality=84, method=6)
