"""Corta las láminas 2x2 de avatares (kamis de objetos) y los deja en public/avatar.
Uso: python3 scripts/cortar_avatares.py <lámina.png> <id> <id> <id> <id>   (en orden: arriba izquierda, arriba derecha, abajo izquierda, abajo derecha; «-» se salta)
Los ids son los de src/data/shop.ts. No cambiarlos aunque cambie el dibujo: hay fotos de perfil guardadas con ellos."""
import sys
from PIL import Image
from componer_badges import cells

for cell, name in zip(cells(sys.argv[1], 2), sys.argv[2:]):
    if name == '-': continue
    side = min(cell.size)
    x, y = (cell.width - side) // 2, (cell.height - side) // 2
    cell.crop((x, y, x + side, y + side)).resize((480, 480), Image.LANCZOS).save(f'public/avatar/{name}.webp', quality=84, method=6)
    print(name, cell.size)
