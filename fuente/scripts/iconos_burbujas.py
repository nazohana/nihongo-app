"""Iconos de las burbujas «Buscar» y «Favoritos» de Home, de una lámina sin fondo con los dos, uno al lado del otro (Figma 126:13).
Desde fuente/: python3 scripts/iconos_burbujas.py /mnt/project-files/nihongo-app/iconos/buscar-favoritos.png"""
import sys
from PIL import Image

SIZE, MARGIN = 256, 4
sheet = Image.open(sys.argv[1]).convert('RGBA')
half = sheet.width // 2
for name, left in (('buscar', 0), ('favoritos', half)):
    im = sheet.crop((left, 0, left + half, sheet.height))
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 60 else 0).getbbox())
    im.thumbnail((SIZE - 2 * MARGIN,) * 2, Image.LANCZOS)
    out = Image.new('RGBA', (SIZE, SIZE))
    out.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    out.save(f'public/icons/{name}.webp', quality=92)
