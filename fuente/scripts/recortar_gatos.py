"""Recorta los gatos del final del Test Real JLPT, dibujados sobre verde liso, y los deja en public/covers. Uso: python3 scripts/recortar_gatos.py <carpeta de los originales>"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

for src, out in (('neko-banzai', 'gato-banzai'), ('neko-bandana', 'gato-bandana')):
    a = np.asarray(Image.open(Path(sys.argv[1]) / f'{src}-original.png').convert('RGB')).astype(np.float32)
    other = np.maximum(a[..., 0], a[..., 2])
    alpha = np.clip(1 - (a[..., 1] - other - 8) / 150, 0, 1)
    a[..., 1] = np.minimum(a[..., 1], other + 2)  # quita el reflejo verde del borde
    a = np.clip(a / np.maximum(alpha, .35)[..., None], 0, 255)
    im = Image.fromarray(np.dstack([a, alpha * 255]).astype(np.uint8), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
    im = im.resize((round(im.width * 720 / im.height), 720), Image.LANCZOS)
    im.save(f'public/covers/{out}.webp', quality=88, method=6)
    print(out, im.size)
