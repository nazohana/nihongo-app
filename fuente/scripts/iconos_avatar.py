"""Icono de la app para cada espíritu y ánimo, a partir de los dibujos ya hechos (lib/appIcon.ts elige el de hoy).
Desde fuente/: python3 scripts/iconos_avatar.py. Pásalo después de scripts/espiritus_sueltos.py.
Salen public/iconos/avatar/<id>-<ánimo>.webp, de 332 px (el máximo que admite el lanzador de Android; README, «Portada»), y sus dos manifest: el normal y el de Android, con la pantalla de inicio vacía."""
import json
from pathlib import Path
from PIL import Image

OUT, SIZE = Path('public/iconos/avatar'), 332
MOODS = ['flipando', 'feliz', 'contento', 'receloso', 'hambre', 'triste', 'tocado', 'enfermo', 'desmayado']


def save(name, im):
    im.convert('RGB').resize((SIZE, SIZE), Image.LANCZOS).save(OUT / f'{name}.webp', quality=82, method=6)
    base = {'name': 'Nekongo', 'short_name': 'Nekongo', 'start_url': '../../index.html', 'display': 'standalone', 'background_color': '#ebe2d0', 'theme_color': '#ebe2d0'}
    icons = [{'src': f'{name}.webp', 'sizes': f'{SIZE}x{SIZE}', 'type': 'image/webp', 'purpose': p} for p in ('any', 'maskable')]
    blank = {'src': '../fondo.png', 'sizes': '768x768', 'type': 'image/png', 'purpose': 'maskable'}
    for end, list_ in (('', icons), ('-android', [*icons, blank])):
        (OUT / f'{name}{end}.webmanifest').write_text(json.dumps({**base, 'icons': list_}, ensure_ascii=False))


OUT.mkdir(parents=True, exist_ok=True)
# El de la leyenda, que ya no existe, se queda: puede estar en apps ya instaladas
for old in OUT.iterdir():
    if not old.name.startswith('leyenda'): old.unlink()
n = 0
for d in sorted(Path('public/spirits').iterdir()):
    if (d / 'suelto').is_dir():
        for m in MOODS: save(f'{d.name}-{m}', Image.open(d / f'{m}.webp')); n += 1
print(n, 'iconos')
