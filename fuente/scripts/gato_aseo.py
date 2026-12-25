"""Corta las piezas del gato que se asea (pausa «¡¡Gambareow!!», components/Gambare.tsx) y las deja en public/aseo.
Uso: python3 scripts/gato_aseo.py <carpeta con neko-aseo-piezas.png>
La lámina ya es transparente, con un halo suave alrededor que aquí se quita. Todas las piezas salen a la misma escala:
su sitio sobre el cuerpo se ajusta en gambare.css, en % del ancho del cuerpo."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SCALE = .8
# Caja de cada pieza en la lámina. mira y parpadea van con las orejas a la misma altura, para que al parpadear no salte la cabeza
BOXES = {'cuerpo': (10, 200, 775, 910), 'mira': (710, 65, 1125, 445), 'parpadea': (1132, 67, 1536, 447), 'lame': (925, 505, 1360, 895)}

sheet = Image.open(Path(sys.argv[1]) / 'neko-aseo-piezas.png').convert('RGBA')
out = Path('public/aseo')
out.mkdir(exist_ok=True)
for name, box in BOXES.items():
    a = np.asarray(sheet.crop(box)).copy()
    # El dibujo es lo opaco; el halo no pasa de medio transparente
    alpha = np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1)
    # Restos sueltos (el borde de otra pieza): solo queda la figura que pasa por el centro
    mask = Image.fromarray(np.where(alpha > .3, 255, 0).astype(np.uint8)).copy()
    ImageDraw.floodfill(mask, (mask.width // 2, mask.height // 2), 128)
    figure = Image.fromarray(np.where(np.asarray(mask) == 128, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    alpha[np.asarray(figure) == 0] = 0
    a[..., 3] = (alpha * 255).astype(np.uint8)
    im = Image.fromarray(a)
    im = im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)
    im.save(out / f'{name}.webp', quality=88, method=6)
    print(name, im.size, (out / f'{name}.webp').stat().st_size)
