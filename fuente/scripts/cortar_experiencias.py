"""Dibujos de las experiencias de la tienda: corta las láminas 2x2 (1024 px) en tarjetas y prepara las cabeceras.
Uso, desde fuente: python3 scripts/cortar_experiencias.py /mnt/project-files/nihongo-app/tienda/experiencias
Deja public/shop/exp-<id>.webp (480x480) y public/shop/cab-<grupo>.webp (1200x800)."""
import sys
from pathlib import Path
from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path('public/shop')
# En orden: arriba izquierda, arriba derecha, abajo izquierda, abajo derecha
SHEETS = {'lamina-1': ['soba', 'encurtidos', 'izakaya', 'profesor'], 'lamina-2': ['pincel', 'origami', 'kintsugi', 'te']}
for sheet, names in SHEETS.items():
    im = Image.open(SRC / f'{sheet}.png').convert('RGB')
    for name, (x, y) in zip(names, [(40, 40), (540, 40), (40, 540), (540, 540)]):
        im.crop((x, y, x + 444, y + 444)).resize((480, 480), Image.LANCZOS).save(OUT / f'exp-{name}.webp', quality=84, method=6)
for f in SRC.glob('exp-*.png'):  # Dibujos sueltos
    Image.open(f).convert('RGB').resize((480, 480), Image.LANCZOS).save(OUT / f'{f.stem}.webp', quality=84, method=6)
for f in SRC.glob('cab-*.png'):
    Image.open(f).convert('RGB').resize((1200, 800), Image.LANCZOS).save(OUT / f'{f.stem}.webp', quality=78, method=6)
