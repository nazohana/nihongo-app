"""Nubes espirituales de los avatares (components/Clouds.tsx): corta la lámina, sobre verde #00FF00, y crea las volutas de color a partir de la crema.
  python3 scripts/nubes_avatar.py /mnt/project-files/nihongo-app/nubes-avatar/propuestas.png
Lámina 3x2: arriba las del lado izquierdo y abajo las del derecho. Se usan la columna 1 (una voluta) y la 3 (tres colores). El texto para dibujarla, en espiritus/prompts.txt."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from espiritus import box, cells

OUT, H = Path('public/nubes'), 260
CREAM = np.array([240, 222, 184], np.float32)
COLORS = {'crema': None, 'salmon': (227, 160, 136), 'mostaza': (217, 164, 65)}


def tint(im, rgb):
    """Cambia el color de la nube y deja la tinta como está"""
    a = np.asarray(im).astype(np.float32)
    k = np.clip((a[..., :3].mean(-1, keepdims=True) - 70) / 90, 0, 1)
    a[..., :3] *= 1 + k * (np.array(rgb) / CREAM - 1)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


def save(im, name):
    im.resize((round(im.width * H / im.height), H), Image.LANCZOS).save(OUT / f'{name}.webp', quality=86, method=6)


OUT.mkdir(exist_ok=True)
sheet = [c.crop(box(c)) for c in cells(Image.open(sys.argv[1]), 3, 2, 1)]
for side, row in (('i', 0), ('d', 3)):
    for name, rgb in COLORS.items(): save(tint(sheet[row], rgb) if rgb else sheet[row], f'{name}-{side}')
    save(sheet[row + 2], f'tres-{side}')
