"""Corta las láminas 2x2 de avatares (kamis de objetos) y los deja en public/avatar.
Uso: python3 scripts/cortar_avatares.py <lámina.png> <id> <id> <id> <id>   (en orden: arriba izquierda, arriba derecha, abajo izquierda, abajo derecha; «-» se salta)
Con --fijo delante de la lámina corta por posiciones fijas: para cuando los fondos claros se confunden con el papel.
Los ids son los de src/data/shop.ts. No cambiarlos aunque cambie el dibujo: hay fotos de perfil guardadas con ellos."""
import sys
from PIL import Image
from componer_badges import cells

args = sys.argv[1:]
fixed = args[0] == '--fijo'
if fixed: args.pop(0)

def fixed_cells(path):
    im = Image.open(path).convert('RGB')
    k = im.width / 1024
    return [im.crop(tuple(round(v * k) for v in (x, y, x + 444, y + 444))) for y in (40, 540) for x in (40, 540)]

for cell, name in zip((fixed_cells if fixed else lambda p: cells(p, 2))(args[0]), args[1:]):
    if name == '-': continue
    side = min(cell.size)
    x, y = (cell.width - side) // 2, (cell.height - side) // 2
    cell.crop((x, y, x + side, y + side)).resize((480, 480), Image.LANCZOS).save(f'public/avatar/{name}.webp', quality=84, method=6)
    print(name, cell.size)
