"""Corta las piezas del gato que lee sentado en el suelo (primera pregunta de la bienvenida, components/CatReading.tsx) y las deja en public/leer.
Uso: python3 scripts/gato_libro.py <carpeta con neko-libro-sentado-piezas.png>
La lámina ya es transparente, con un halo suave alrededor que aquí se quita. Las pupilas no están en ella: las pone cat-reading.css."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

SCALE, HEAD = .75, 1.1
# Caja de cada pieza en la lámina. Las dos cabezas, con las orejas a la misma altura, para que al parpadear no salte
BOXES = {'cuerpo': (27, 210, 910, 934), 'cabeza': (911, 40, 1499, 510), 'parpadea': (911, 515, 1499, 985)}

sheet = Image.open(Path(sys.argv[1]) / 'neko-libro-sentado-piezas.png').convert('RGBA')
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
