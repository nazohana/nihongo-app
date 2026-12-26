"""Ilustraciones de la pestaña «Ruta»: el mapa de Japón, el de cada zona y sus animales.
Uso: python3 scripts/ruta.py <carpeta de los originales>  (nihongo-app/ruta)
- japon.png → public/ruta/japon.webp
- zona-<id>.png (2:3, con el camino dibujado) → public/ruta/<id>.webp
- animales.png (4x4, ya sin fondo) → public/ruta/a-<animal>.webp
Una zona nueva necesita su camino medido sobre el dibujo: `road`, en src/data/route.ts."""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

src, out = Path(sys.argv[1]), Path('public/ruta')
out.mkdir(exist_ok=True)
japan = Image.open(src / 'japon.png').convert('RGB')
# Las olas de donde va el título se tapan con mar liso de más abajo
sea = Image.new('L', (270, 96), 0)
sea.paste(255, (12, 12, 258, 84))
japan.paste(japan.crop((100, 500, 370, 596)), (100, 372), sea.filter(ImageFilter.GaussianBlur(5)))
japan.save(out / 'japon.webp', quality=80, method=6)
for f in src.glob('zona-*.png'):
    Image.open(f).convert('RGB').save(out / f'{f.stem[5:]}.webp', quality=76, method=6)

ANIMALS = 'gato mono perro oso rana vaca zorro cuervo pulpo ciervo tanuki caballo tortuga castillo torii pergamino'.split()
sheet = Image.open(src / 'animales.png')
s = sheet.width // 4
for i, name in enumerate(ANIMALS):
    im = sheet.crop((i % 4 * s, i // 4 * s, (i % 4 + 1) * s, (i // 4 + 1) * s))
    # Alrededor de cada figura hay un halo tenue: fuera
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 170) * 255 / 70)))))
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox())
    im.thumbnail((200, 200), Image.LANCZOS)
    if name == 'pergamino':
        continue
    if name == 'torii':  # el icono de la pestaña
        icon = Image.new('RGBA', (200, 200))
        icon.paste(im, ((200 - im.width) // 2, (200 - im.height) // 2))
        icon.save('public/icons/ruta.webp', quality=88, method=6)
        continue
    im.save(out / f'a-{name}.webp', quality=86, method=6)
