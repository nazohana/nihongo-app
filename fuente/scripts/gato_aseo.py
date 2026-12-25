"""Corta las piezas del gato que se asea (pausa «¡¡Gambareow!!», components/Gambare.tsx) y las deja en public/aseo.
Uso: python3 scripts/gato_aseo.py <carpeta con neko-pata-piezas.png y neko-espaldas-piezas.png>
Las láminas ya son transparentes, con un halo suave alrededor que aquí se quita. Todas las piezas salen a la misma escala:
su sitio sobre el cuerpo se ajusta en gambare.css, en % del marco."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SCALE = .66
# Caja de cada pieza en su lámina. mira y parpadea van con las orejas a la misma altura, para que al parpadear no salte la cabeza
SHEETS = {
    'neko-pata-piezas.png': {'cuerpo': (20, 90, 880, 940), 'mira': (705, 125, 1115, 480), 'parpadea': (1115, 126, 1525, 481), 'lame': (1020, 525, 1440, 935)},
    'neko-espaldas-piezas.png': {'espalda': (15, 80, 755, 925), 'espalda-mira': (740, 150, 1140, 505), 'espalda-parpadea': (1130, 151, 1530, 506), 'espalda-nuca': (910, 530, 1380, 895)},
}


def cut(im):
    a = np.asarray(im).copy()
    # El dibujo es lo opaco; el halo no pasa de medio transparente
    alpha = np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1)
    # Restos sueltos (el borde de otra pieza): solo queda la figura que pasa por el centro
    mask = Image.fromarray(np.where(alpha > .3, 255, 0).astype(np.uint8)).copy()
    ImageDraw.floodfill(mask, (mask.width // 2, mask.height // 2), 128)
    figure = Image.fromarray(np.where(np.asarray(mask) == 128, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
    alpha[np.asarray(figure) == 0] = 0
    a[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(a)


out = Path('public/aseo')
out.mkdir(exist_ok=True)
for file, boxes in SHEETS.items():
    sheet = Image.open(Path(sys.argv[1]) / file).convert('RGBA')
    if 'cuerpo' in boxes:  # raya suelta en el suelo, entre la barriga y la pata de delante
        ImageDraw.Draw(sheet).polygon([(637, 894), (658, 882), (686, 864), (707, 894)], fill=(0, 0, 0, 0))
    for name, box in boxes.items():
        im = cut(sheet.crop(box))
        im = im.resize((round(im.width * SCALE), round(im.height * SCALE)), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=6)
        print(name, im.size, (out / f'{name}.webp').stat().st_size)
