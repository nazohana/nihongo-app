"""Recorta los iconos de los temas que se desbloquean en el camino de niveles (originales en /mnt/project-files/nihongo-app/iconos/, sobre verde liso o sin fondo: lamina-temas.png, 4x2, y lamina-temas-2.png, 3x2).
Desde fuente/: python3 scripts/iconos_temas.py <lamina-temas.png|lamina-temas-2.png>
Salen a la misma escala, para que el contorno tenga el mismo grosor. Mismo estilo que cut_iconos.py; cada uno simplifica la portada de su tema (public/covers)."""
import sys
import numpy as np
from PIL import Image

# Columnas y nombres de cada lámina, siempre en dos filas; el último dibujo de las dos, un pincel y un torii, no se usa
COLS, NAMES = (3, 't04 t05 t06 t07 t08 -'.split()) if sys.argv[1].endswith('-2.png') else (4, 't09 t10 t11 t12 t13 t22 t23 -'.split())
SIZE, MARGIN = 256, 4
src = Image.open(sys.argv[1])
if src.mode == 'RGBA':  # ya sin fondo: solo se le quita el halo que deja alrededor
    im = src
    im.putalpha(src.getchannel('A').point(lambda a: max(0, min(255, (a - 110) * 2))))
else:
    rgb = np.asarray(src.convert('RGB')).astype(float)
    # Cuánto sobresale el verde sobre los otros dos canales: 0 en el dibujo (el oliva apenas llega a 50), 255 en el fondo
    spill = rgb[..., 1] - rgb[..., [0, 2]].max(axis=2)
    alpha = 1 - np.clip((spill - 60) / 130, 0, 1)
    # El borde mezclado con el fondo toma el marrón del contorno
    edge = (spill > 60)[..., None]
    rgb = np.where(edge, [74, 42, 24], rgb)
    im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')
W, H = im.size
cut = {}
for i, name in enumerate(NAMES):
    r, c = divmod(i, COLS)
    cell = im.crop((c * W // COLS, r * H // 2, (c + 1) * W // COLS, (r + 1) * H // 2))
    if name != '-':
        cut[name] = cell.crop(cell.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox())
top = max(max(i.size) for i in cut.values())
for name, icon in cut.items():
    box = Image.new('RGBA', (top, top))
    box.paste(icon, ((top - icon.width) // 2, (top - icon.height) // 2))
    out = Image.new('RGBA', (SIZE, SIZE))
    out.paste(box.resize((SIZE - 2 * MARGIN,) * 2, Image.LANCZOS), (MARGIN, MARGIN))
    out.save(f'public/icons/{name}.webp', quality=92)
    print(name, icon.size)
