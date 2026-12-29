"""Los dos extremos del mapa de la Ruta: el pie (montañas entre nubes, detrás del botón) y la cima (el horizonte, sobre la última zona).
Uso: python3 scripts/extremos_ruta.py <carpeta de los originales>  (pie.png y cima.png, de lado a lado y sin fondo; nihongo-app/ruta/extremos)"""
import sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1])
for name in ('pie', 'cima'):
    im = Image.open(src / f'{name}.png').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()
    # Unos píxeles menos a cada lado: el borde del papel viene gastado
    im = im.crop((max(x0, 6), y0, min(x1, im.width - 6), y1 - (6 if name == 'pie' else 0)))
    im = im.resize((1240, round(im.height * 1240 / im.width)), Image.LANCZOS)
    im.save(f'public/ruta/{name}.webp', quality=72, method=6)
    a = im.getchannel('A')
    print(name, im.size, 'borde de arriba y de abajo en x=0, centro y final:', [(a.crop((x, 0, x + 1, im.height)).getbbox() or (0,) * 4)[1::2] for x in (0, 310, 620, 930, 1239)])
