"""Corta las piezas del gato que lee en el suelo (primera pregunta de la bienvenida, components/CatReading.tsx) y las deja en public/leer.
Uso: python3 scripts/gato_libro.py <carpeta con neko-libro-piezas.png>
La lámina ya es transparente, con un halo suave alrededor que aquí se quita. Las pupilas no están en ella: las pone cat-reading.css."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

SCALE, HEAD = .75, 1.12
# Caja de cada pieza en la lámina. Las dos cabezas, con las orejas a la misma altura, para que al parpadear no salte
BOXES = {'cuerpo': (20, 135, 970, 915), 'cabeza': (995, 70, 1495, 512), 'parpadea': (995, 526, 1495, 968)}

sheet = Image.open(Path(sys.argv[1]) / 'neko-libro-piezas.png').convert('RGBA')
# Los párpados venían rellenos de marrón y daban cara de enfado: por dentro pasan al color del pelo, copiado de la frente
for x in (1139, 1349):
    mask = Image.new('L', sheet.size, 0)
    ImageDraw.Draw(mask).ellipse((x - 50, 285, x + 50, 389), fill=255)
    ImageDraw.Draw(mask).rectangle((0, 297, sheet.width, sheet.height), fill=0)
    fur = sheet.copy()
    fur.paste(sheet.crop((1130, 420, 1360, 470)).crop((60, 14, 60 + 104, 14 + 14)), (x - 52, 284))
    sheet.paste(fur, (0, 0), mask)
out = Path('public/leer')
out.mkdir(exist_ok=True)
for name, box in BOXES.items():
    a = np.asarray(sheet.crop(box)).copy()
    # El dibujo es lo opaco; el halo no pasa de medio transparente
    a[..., 3] = (np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1) * 255).astype(np.uint8)
    im = Image.fromarray(a)
    k = SCALE * (1 if name == 'cuerpo' else HEAD)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(out / f'{name}.webp', quality=88, method=6)
    print(name, im.size, (out / f'{name}.webp').stat().st_size)
