"""Corta las piezas de los gatos animados (pausa «¡¡Gambareow!!», components/Gambare.tsx) y las deja en public/aseo.
Uso: python3 scripts/gato_aseo.py <carpeta con las láminas de SHEETS>
Las láminas ya son transparentes, con un halo suave alrededor que aquí se quita. Todas las piezas salen a la misma escala:
su sitio sobre el cuerpo se ajusta en gambare.css, en % del marco."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Caja de cada pieza en su lámina. mira y parpadea van con las orejas a la misma altura, para que al parpadear no salte la cabeza.
# Primero, la escala de la lámina. Si el centro de la caja cae fuera de la figura, detrás va un punto que sí es suyo; None: son varias figuras sueltas
SHEETS = {
    'neko-pata-piezas.png': (.66, {'cuerpo': (20, 90, 880, 940), 'mira': (705, 125, 1115, 480), 'parpadea': (1115, 126, 1525, 481), 'lame': (1020, 525, 1440, 935)}),
    'neko-espaldas-piezas.png': (.66, {'espalda': (15, 80, 755, 925), 'espalda-mira': (740, 150, 1140, 505), 'espalda-parpadea': (1130, 151, 1530, 506), 'espalda-nuca': (910, 530, 1380, 895)}),
    # El cuerpo del taiko, sin las piernas: las tapa el tambor
    'neko-taiko-piezas.png': (.6, {'taiko-cuerpo': (20, 470, 555, 830), 'taiko-tambor': (905, 355, 1520, 995)}),
    'neko-taiko-caras.png': (.39, {'taiko-feliz': (13, 181, 752, 842), 'taiko-risa': (807, 181, 1546, 842)}),
    'neko-taiko-brazos.png': (.38, {'taiko-arriba': (50, 80, 505, 860, (200, 740)), 'taiko-abajo': (460, 290, 985, 890, (740, 400)), 'taiko-golpe': (1015, 500, 1527, 795, None)}),
    'neko-caja-piezas.png': (.8, {'caja': (15, 410, 790, 790), 'caja-derecha': (765, 165, 1140, 490), 'caja-izquierda': (1148, 165, 1523, 490), 'caja-fijo': (767, 532, 1142, 857), 'caja-zarpa': (1200, 655, 1326, 765)}),
}


def cut(im, seed):
    a = np.asarray(im).copy()
    # El dibujo es lo opaco; el halo no pasa de medio transparente
    alpha = np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1)
    # Restos sueltos (el borde de otra pieza): solo queda la figura del punto seed
    mask = Image.fromarray(np.where(alpha > .3, 255, 0).astype(np.uint8)).copy()
    if seed:
        ImageDraw.floodfill(mask, seed, 128)
        figure = Image.fromarray(np.where(np.asarray(mask) == 128, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        alpha[np.asarray(figure) == 0] = 0
    a[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(a)


out = Path('public/aseo')
out.mkdir(exist_ok=True)
for file, (scale, boxes) in SHEETS.items():
    sheet = Image.open(Path(sys.argv[1]) / file).convert('RGBA')
    if 'cuerpo' in boxes:  # raya suelta en el suelo, entre la barriga y la pata de delante
        ImageDraw.Draw(sheet).polygon([(637, 894), (658, 882), (686, 864), (707, 894)], fill=(0, 0, 0, 0))
    for name, (x0, y0, x1, y1, *seed) in boxes.items():
        x, y = (seed[0] or (0, 0)) if seed else ((x0 + x1) // 2, (y0 + y1) // 2)
        im = cut(sheet.crop((x0, y0, x1, y1)), None if seed == [None] else (x - x0, y - y0))
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=6)
        print(name, im.size, (out / f'{name}.webp').stat().st_size)
