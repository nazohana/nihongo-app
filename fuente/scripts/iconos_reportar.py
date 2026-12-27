"""Recorta los iconos de la ventana de avisar de una pregunta (components/Report.tsx) de su lámina 2x2 con fondo verde
(original en /mnt/project-files/nihongo-app/iconos/lamina-reportar.png).
Desde fuente/: python3 scripts/iconos_reportar.py <lamina-reportar.png>"""
import sys
from PIL import Image, ImageChops

NAMES = 'bandera respuesta-bien entender pregunta-mal'.split()
SIZE, MARGIN = 256, 4
im = Image.open(sys.argv[1]).convert('RGB')
r, g, b = im.split()
# Cuánto le sobra de verde a cada punto: todo en el fondo, casi nada en el sello, que es verde té
extra = ImageChops.subtract(g, ImageChops.lighter(r, b))
alpha = extra.point(lambda v: 255 if v < 70 else max(0, 255 - (v - 70) * 255 // 130))
g = ImageChops.subtract(g, extra.point(lambda v: 0 if v < 70 else v))
im = Image.merge('RGBA', (r, g, b, alpha))
W, H = im.size
for i, name in enumerate(NAMES):
    y, x = divmod(i, 2)
    cell = im.crop((x * W // 2, y * H // 2, (x + 1) * W // 2, (y + 1) * H // 2))
    cell = cell.crop(cell.getchannel('A').point(lambda a: 255 if a > 60 else 0).getbbox())
    side = max(cell.size)
    box = Image.new('RGBA', (side, side))
    box.paste(cell, ((side - cell.width) // 2, (side - cell.height) // 2))
    out = Image.new('RGBA', (SIZE, SIZE))
    out.paste(box.resize((SIZE - 2 * MARGIN,) * 2, Image.LANCZOS), (MARGIN, MARGIN))
    out.save(f'public/icons/{name}.webp', quality=92)
    print(name, cell.size)
