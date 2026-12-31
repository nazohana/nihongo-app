"""Dibujos redondos de las burbujas de Home (components/Bubbles.tsx): un trozo representativo del header de cada módulo, sobre su mismo color.
Uso: python3 scripts/burbujas.py   Lee public/media/<header>.webp y crea public/burbujas/<n>.webp (216x216). La de Japón es la carta de su zona. La del buscador tiene su propia lámina: python3 scripts/burbujas.py <burbuja-buscar.png> Rehacerlas si cambia un header."""
import sys
from pathlib import Path
from PIL import Image

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
# Header, color de su fondo (--bg-top, en weekly.css), y centro y lado del trozo en px del dibujo
CUTS = {
    'ruta': ('japon', '#132c4c', 1235, 345, 480),
    'alfabetos': ('alfabetos', '#58304f', 1325, 205, 300),
    'reels': ('reels', '#7b1f38', 1240, 260, 330),
    'misiones': ('misiones', '#b94a14', 1260, 330, 440),
    'vocabulario': ('vocabulario', '#5d5f20', 1062, 145, 340),
    'karaoke': ('karaoke', '#e33d23', 1300, 190, 380),
    'historietas': ('historietas', '#e6a126', 1210, 440, 500),
    'guerrilla': ('guerrilla', '#2a7881', 1315, 290, 760),
    'gangas': ('gangas', '#523056', 1310, 215, 420),
    'n5': ('practica-n5', '#104d42', 1236, 230, 440),
    'n4': ('practica-n4', '#104d42', 1236, 230, 440),
}

(PUBLIC / 'burbujas').mkdir(exist_ok=True)
for name, (head, back, x, y, side) in CUTS.items():
    art = Image.open(PUBLIC / f'media/{head}.webp').convert('RGBA')
    out = Image.new('RGBA', (side, side), back)
    out.alpha_composite(art.crop((x - side // 2, y - side // 2, x - side // 2 + side, y - side // 2 + side)))
    out.convert('RGB').resize((216, 216), Image.LANCZOS).save(PUBLIC / f'burbujas/{name}.webp', quality=84, method=6)

if len(sys.argv) > 1:
    # Con la lupa entera, también el mango: el dibujo se alarga por los bordes para que quepa en el círculo
    import numpy as np
    art = Image.open(sys.argv[1]).convert('RGB').resize((1024, 1024), Image.LANCZOS)
    wide = Image.fromarray(np.pad(np.asarray(art), ((120, 120), (120, 120), (0, 0)), 'edge'))
    x, y, half = 120 + 545, 120 + 545, 560
    wide.crop((x - half, y - half, x + half, y + half)).resize((216, 216), Image.LANCZOS).save(PUBLIC / 'burbujas/buscar.webp', quality=84, method=6)
