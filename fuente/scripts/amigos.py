"""Recorta los dibujos de Amigos y los deja en public/amigos: el gato que entrega la carta (carta.png, sobre verde) y los gestos que se mandan (gestos.png, 3x2: corazón, aplauso y risa, dos de cada).
Uso: python3 scripts/amigos.py <carpeta de los originales>"""
import importlib.util
import sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path('public/amigos')
out.mkdir(exist_ok=True)
# cut() está en recortar_gatos.py, que al importarse se pondría a recortar los suyos
code = Path('scripts/recortar_gatos.py').read_text().split('\nsrc = Path')[0]
tools = importlib.util.module_from_spec(importlib.util.spec_from_loader('recortar', None))
exec(code, tools.__dict__)


def crop(im):
    im = im.convert('RGBA')
    clear = im.getpixel((2, 2))[3] < 20
    return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()) if clear else tools.cut(im)


def save(im, name, side):
    im.thumbnail((side, side), Image.LANCZOS)
    im.save(out / f'{name}.webp', quality=88, method=6)
    print(name, im.size)


save(crop(Image.open(src / 'carta.png')), 'carta', 640)
sheet = Image.open(src / 'gestos.png')
w, h = sheet.width / 3, sheet.height / 2
for i, name in enumerate(('corazon-1', 'aplauso-1', 'risa-1', 'corazon-2', 'aplauso-2', 'risa-2')):
    x, y = i % 3, i // 3
    save(crop(sheet.crop((round(x * w), round(y * h), round((x + 1) * w), round((y + 1) * h)))), name, 192)
