"""Recorta los iconos de los temas que se desbloquean en el camino de niveles (original en /mnt/project-files/nihongo-app/iconos/lamina-temas.png, 4x2 sobre verde liso).
Desde fuente/: python3 scripts/iconos_temas.py <lamina-temas.png>
Salen a la misma escala, para que el contorno tenga el mismo grosor. Mismo estilo que cut_iconos.py; cada uno simplifica la portada de su tema (public/covers)."""
import sys
import numpy as np
from PIL import Image

NAMES = 't09 t10 t11 t12 t13 t22 t23 -'.split()  # el último, un pincel, no se usa
SIZE, MARGIN = 256, 4
rgb = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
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
    r, c = divmod(i, 4)
    cell = im.crop((c * W // 4, r * H // 2, (c + 1) * W // 4, (r + 1) * H // 2))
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
