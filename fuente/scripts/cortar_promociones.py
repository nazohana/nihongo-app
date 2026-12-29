"""Dibujos de las promociones amigas de la tienda: corta la lámina 2x2 (1024 px; el cuarto dibujo sobra) y prepara la cabecera.
Uso, desde fuente: python3 scripts/cortar_promociones.py /mnt/project-files/nihongo-app/tienda/promociones
Deja public/shop/promo-<id>.webp (480x480) y public/shop/cab-promociones.webp (1200x800)."""
import sys
from pathlib import Path
from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path('public/shop')
sheet = Image.open(SRC / 'lamina.png').convert('RGB')
for name, (x, y) in {'viaje': (14, 14), 'merienda': (523, 14), 'ainu': (14, 519)}.items():
    sheet.crop((x, y, x + 478, y + 478)).resize((480, 480), Image.LANCZOS).save(OUT / f'promo-{name}.webp', quality=84, method=6)
Image.open(SRC / 'cab-promociones.png').convert('RGB').resize((1200, 800), Image.LANCZOS).save(OUT / 'cab-promociones.webp', quality=78, method=6)
