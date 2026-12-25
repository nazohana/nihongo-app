"""Fotos del detalle de cada experiencia de la tienda (hechas con IA): public/experiencias/<id>-<1..3>.webp.
Uso, desde fuente: python3 scripts/fotos_experiencias.py /mnt/project-files/nihongo-app/tienda/experiencias/fotos
<id>-1 es la grande (3:2) y <id>-2, cuadrada. <id>-par son dos fotos en una lámina: la derecha es la 3 y, si no hay <id>-2, la izquierda es la 2."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SRC, OUT = Path(sys.argv[1]), Path('public/experiencias')
OUT.mkdir(exist_ok=True)

# Carteles del fondo de la grande con japonés inventado por la IA: se desenfocan (recuadros en 1200x800)
SIGNS = {
    'profesor': [(565, 0, 750, 330), (750, 0, 1200, 90), (1062, 0, 1200, 125)],
    'pincel': [(938, 100, 1006, 262), (1006, 95, 1100, 280)],
    'izakaya': [(0, 0, 350, 160), (0, 95, 168, 385), (335, 185, 400, 275), (408, 205, 446, 325)],
}

def soften(im, boxes):
    mask = Image.new('L', im.size, 0)
    for b in boxes: ImageDraw.Draw(mask).rectangle(b, fill=255)
    return Image.composite(im.filter(ImageFilter.GaussianBlur(11)), im, mask.filter(ImageFilter.GaussianBlur(5)))

def save(im, name, size, y=.5):
    ImageOps.fit(im.convert('RGB'), size, Image.LANCZOS, centering=(.5, y)).save(OUT / f'{name}.webp', quality=80, method=6)

for big in SRC.glob('*-1.jpg'):
    k = big.stem[:-2]
    save(soften(ImageOps.fit(Image.open(big).convert('RGB'), (1200, 800), Image.LANCZOS), SIGNS.get(k, [])), f'{k}-1', (1200, 800))
    pair, second = Image.open(SRC / f'{k}-par.png'), SRC / f'{k}-2.jpg'
    w, h = pair.size
    # 12 px fuera a cada lado del corte, para que no asome la otra foto
    save(Image.open(second) if second.exists() else pair.crop((0, 0, w // 2 - 12, h)), f'{k}-2', (800, 800), .6)
    save(pair.crop((w // 2 + 12, 0, w, h)), f'{k}-3', (800, 800), .6)
