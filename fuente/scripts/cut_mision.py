"""Recorta los paisajes de la misión semanal. Desde fuente/: python3 scripts/cut_mision.py <carpeta de las láminas> <realesr-animevideov3.pth>
Se amplían como las demás cabeceras (scripts/cabeceras.py: ahí están las instalaciones y los pesos), porque van a todo el ancho.
Originales (rejilla 2x2) en /mnt/project-files/nihongo-app/misiones/. Al añadir uno, ponlo también en MISSION (public/sw.js) y su color en SHADE (components/Mission.tsx).
"""
import os
import sys
from PIL import Image
from cabeceras import enlarge, load_model

SHEETS = {
    'invierno': ['jizo', 'fuji', 'onsen', 'templo'],
    'primavera': ['pagoda', 'arrozal', 'cedros', 'carpas'],
    'verano': ['torii', 'hortensias', 'festival', 'luciernagas'],
    'otono': ['luna', 'arces', 'zorros', 'te'],
}
OUT = 'public/mision'
net = load_model(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
for sheet, names in SHEETS.items():
    im = Image.open(f'{sys.argv[1]}/{sheet}.png').convert('RGB')
    w, h = im.width // 2, im.height // 2
    m = 14  # margen y separación entre dibujos
    for i, name in enumerate(names):
        x, y = i % 2 * w, i // 2 * h
        cell = im.crop((x + m, y + m, x + w - m, y + h - m))
        enlarge(net, cell, (1200, round(1200 * cell.height / cell.width))).save(f'{OUT}/{name}.webp', quality=66, method=6)
