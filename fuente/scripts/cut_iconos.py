"""Recorta los iconos de la app de sus dos láminas 3x3 con fondo transparente (originales en /mnt/project-files/nihongo-app/iconos).
Desde fuente/: python3 scripts/cut_iconos.py <carpeta con lamina-1.png y lamina-2.png>
Todos salen a la misma escala, para que el contorno tenga el mismo grosor. Si se cambian, usar siempre el mismo estilo: contorno marrón grueso,
filete dorado, relleno liso con olas y grano, como los omamoris."""
import sys
from PIL import Image

SHEETS = {
    'lamina-1': 'racha racha-triste xp temas alfabetos vocab trofeo perfil ajustes',
    'lamina-2': 'audio mute error examen lock repaso teoria tiempo -',  # el último, un calendario, no se usa
}
SIZE, MARGIN = 256, 4
cut = {}
for sheet, names in SHEETS.items():
    im = Image.open(f'{sys.argv[1]}/{sheet}.png').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 60 else a))
    W, H = im.size
    for i, name in enumerate(names.split()):
        r, c = divmod(i, 3)
        cell = im.crop((c * W // 3, r * H // 3, (c + 1) * W // 3, (r + 1) * H // 3))
        if name != '-':
            cut[name] = cell.crop(cell.getbbox())
top = max(max(i.size) for i in cut.values())
for name, im in cut.items():
    box = Image.new('RGBA', (top, top))
    box.paste(im, ((top - im.width) // 2, (top - im.height) // 2))
    out = Image.new('RGBA', (SIZE, SIZE))
    out.paste(box.resize((SIZE - 2 * MARGIN,) * 2, Image.LANCZOS), (MARGIN, MARGIN))
    out.save(f'public/icons/{name}.webp', quality=92)
    print(name, im.size)
