"""Icono de los avisos (el de información, informacion.png, Figma 73:5, ya tiene el fondo transparente). El de «Guarda tu progreso»: quita el fondo blanco del original (/mnt/project-files/nihongo-app/iconos/exclamacion.png, Figma 64:2) y lo deja centrado.
Desde fuente/: python3 scripts/icono_exclamacion.py <exclamacion.png>"""
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

im = Image.open(sys.argv[1]).convert('RGB')
flat = im.copy()
for xy in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]:
    ImageDraw.floodfill(flat, xy, (0, 255, 0), thresh=110)
back = ImageChops.difference(flat, Image.new('RGB', im.size, (0, 255, 0))).convert('L').point(lambda v: 0 if v == 0 else 255)
mask = back.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
im.putalpha(mask)
im = im.crop(mask.getbbox())
im.thumbnail((256, 248), Image.LANCZOS)
out = Image.new('RGBA', (256, 256))
out.paste(im, ((256 - im.width) // 2, (256 - im.height) // 2))
out.save('public/icons/exclamacion.webp', quality=92)
print(im.size)
