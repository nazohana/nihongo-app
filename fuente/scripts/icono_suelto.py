"""Recorta un icono suelto con fondo verde, como iconos_reportar.py: «Mis datos» (datos) y «Guarda tu progreso» (guardar).
Desde fuente/: python3 scripts/icono_suelto.py /mnt/project-files/nihongo-app/iconos/<nombre>.png"""
import pathlib
import sys
from PIL import Image, ImageChops

SIZE = 256
# El disquete, cuadrado y macizo, se ve más grande que los demás: lleva más margen
MARGIN = {'guardar': 18}.get(pathlib.Path(sys.argv[1]).stem, 4)
r, g, b = Image.open(sys.argv[1]).convert('RGB').split()
extra = ImageChops.subtract(g, ImageChops.lighter(r, b))  # el verde que sobra: todo en el fondo
alpha = extra.point(lambda v: 255 if v < 70 else max(0, 255 - (v - 70) * 255 // 130))
g = ImageChops.subtract(g, extra)
im = Image.merge('RGBA', (r, g, b, alpha))
im = im.crop(alpha.point(lambda a: 255 if a > 60 else 0).getbbox())
side = max(im.size)
box = Image.new('RGBA', (side, side))
box.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
out = Image.new('RGBA', (SIZE, SIZE))
out.paste(box.resize((SIZE - 2 * MARGIN,) * 2, Image.LANCZOS), (MARGIN, MARGIN))
out.save(f'public/icons/{pathlib.Path(sys.argv[1]).stem}.webp', quality=92)
