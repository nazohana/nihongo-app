"""Icono del protector de racha: la misma llama de la racha con un escudo verde delante, y su tarjeta de la tienda.
Desde fuente/: python3 scripts/icono_protector.py <carpeta con lamina-1.png, escudo.png y fondo-protector.png> (originales en /mnt/project-files/nihongo-app/iconos)"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src = sys.argv[1]
flame = Image.open(f'{src}/lamina-1.png').convert('RGBA')
flame.putalpha(flame.getchannel('A').point(lambda a: 0 if a < 60 else a))
flame = flame.crop((0, 0, flame.width // 3, flame.height // 3))
flame = flame.crop(flame.getbbox())
flame = flame.resize((round(flame.width * 900 / flame.height), 900), Image.LANCZOS)

# El escudo se recorta de su fondo: transparente si no es el dibujo
s = Image.open(f'{src}/escudo.png').convert('RGBA')
a = np.asarray(s).astype(np.int16)
if a[2, 2, 3]:  # fondo de color liso
    bg = a[2, 2, :3]
    d = np.abs(a[..., :3] - bg).sum(-1)
    s.putalpha(Image.fromarray(np.clip((d - 60) * 255 // 200, 0, 255).astype(np.uint8)))
s = s.crop(s.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
s = s.resize((round(s.width * 500 / s.height), 500), Image.LANCZOS)
# Contorno tan grueso como el de la llama
pad = Image.new('RGBA', (s.width + 28, s.height + 28))
pad.paste(s, (14, 14))
s = Image.new('RGBA', pad.size, (64, 33, 15, 0))
s.putalpha(pad.getchannel('A').filter(ImageFilter.MaxFilter(27)).filter(ImageFilter.GaussianBlur(2)))
s.alpha_composite(pad)

art = Image.new('RGBA', (1000, 1000))
art.alpha_composite(flame, (20, 50))
art.alpha_composite(s, (980 - s.width, 480))
art = art.crop(art.getbbox())
box = Image.new('RGBA', (max(art.size),) * 2)
box.paste(art, ((box.width - art.width) // 2, (box.height - art.height) // 2))
icon = Image.new('RGBA', (256, 256))
icon.paste(box.resize((248, 248), Image.LANCZOS), (4, 4))
icon.save('public/icons/protector.webp', quality=92)
card = Image.open(f'{src}/fondo-protector.png').convert('RGBA').resize((400, 400), Image.LANCZOS)
card.alpha_composite(box.resize((290, 290), Image.LANCZOS), (55, 55))
card.convert('RGB').save('public/shop/protector.webp', quality=88)
