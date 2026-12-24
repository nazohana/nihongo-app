"""Recorta los dos gatos de perfil del duelo, dibujados sobre verde liso, y los deja en public/duelo. Uso: python3 scripts/recortar_duelo.py <gatos-original.png>
El blanco mira a la derecha y el añil a la izquierda. Los dos salen a la misma escala y apoyados en el borde de abajo."""
import sys
import numpy as np
from PIL import Image

a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
other = np.maximum(a[..., 0], a[..., 2])
alpha = np.clip(1 - (a[..., 1] - other - 8) / 150, 0, 1)
a[..., 1] = np.minimum(a[..., 1], other + 2)  # quita el reflejo verde del borde
a = np.clip(a / np.maximum(alpha, .35)[..., None], 0, 255)
im = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), 'RGBA')
half = im.width // 2
for box, name in (((0, 0, half, im.height), 'blanco'), ((half, 0, im.width, im.height), 'anil')):
    cat = im.crop(box)
    cat = cat.crop(cat.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
    cat = cat.resize((round(cat.width * 640 / cat.height), 640), Image.LANCZOS)
    cat.save(f'public/duelo/{name}.webp', quality=86, method=6)
    print(name, cat.size)
