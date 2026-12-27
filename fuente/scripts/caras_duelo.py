"""Recorta los primeros planos de combate de los espíritus (components/Versus.tsx) y los deja en public/duelo/caras/<id>.webp, mirando a la derecha.
Uso: python3 scripts/caras_duelo.py <carpeta con las láminas> [solo esta lámina]
Cada lámina se llama <izquierda>-<derecha>.png y trae dos, sobre verde o azul liso («_»: ese no se usa), o <id>.png y trae uno, mirando a la derecha. Textos y originales, en /mnt/project-files/nihongo-app/duelos/caras/.
El cuerpo sale cortado por abajo y, a veces, por detrás: por eso se conserva el borde de la lámina por esos lados."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.argv, args = sys.argv[:1], sys.argv[1:]
from espiritus import figures

OUT = Path('public/duelo/caras')
OUT.mkdir(parents=True, exist_ok=True)
for sheet in sorted(Path(args[0]).glob('*.png')):
    if args[1:] and sheet.stem not in args[1:]: continue
    ids = sheet.stem.split('-')
    for i, (id, (im, _)) in enumerate(zip(ids, figures(Image.open(sheet), len(ids), 1))):
        if id == '_': continue
        l, t, r, _ = im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox()
        if i: im, l, r = im.transpose(Image.FLIP_LEFT_RIGHT), im.width - r, im.width - l
        # El que es muy ancho se recorta por detrás, que queda fuera de la pantalla
        im = im.crop((max(l, r - round(im.height * .74)), max(0, t - 2), r, im.height))
        im.save(OUT / f'{id}.webp', quality=86, method=6)
        print(id, im.size, (OUT / f'{id}.webp').stat().st_size // 1024, 'KB')
