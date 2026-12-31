"""Bebidas de experiencia: corta las dos calabazas-cantimplora (X2, azul; X3, lila), con el trazo, la forma y el relleno de los espíritus.
Cada lámina, de 3x2, trae las seis poses del destape: cerrada, hinchada, salta el tapón (estirada), aplastada, rebote y abierta.
  python3 scripts/calabazas.py /mnt/project-files/nihongo-app/tienda/chicle   (la del X2, ya pasada por scripts/tapon_x2.py)
Deja en public/shop, sin fondo, la cerrada (x2.webp y x3.webp, cuadradas) y las seis en una tira (x2-destape.webp y x3-destape.webp), todas sobre el mismo punto del suelo.
Imprime lo que mide cada casilla y la calabaza cerrada: van en CELL y REST, en components/Gourd.tsx."""
import sys
import numpy as np
from PIL import Image
from espiritus import box, figures, save

FILL = .96


def ground(im):
    """Centro de la base y suelo; la borla queda por encima"""
    a = np.asarray(im)[..., 3] > 128
    y = np.nonzero(a.any(1))[0][-1]
    return np.nonzero(a[y - 25:y])[1].mean(), y + 1


if __name__ == '__main__':
    sets = {id: [im for im, _ in figures(Image.open(f'{sys.argv[1]}/destape-{id}.png'), 3, 2)] for id in ('x2', 'x3')}
    at = {id: [ground(im) for im in ims] for id, ims in sets.items()}
    # Una sola casilla para las dos, con el suelo abajo y el centro de la base en medio
    ext = [(x - b[0], b[2] - x, y - b[1]) for id, ims in sets.items() for (x, y), b in zip(at[id], map(box, ims))]
    half = int(max(max(e[0], e[1]) for e in ext)) + 6; high = int(max(e[2] for e in ext)) + 6
    for id, ims in sets.items():
        strip = Image.new('RGBA', (half * 2 * len(ims), high + 4))
        for i, (im, (x, y)) in enumerate(zip(ims, at[id])):
            strip.paste(im.crop((round(x) - half, y - high, round(x) + half, y + 4)), (i * half * 2, 0))
        save(strip, f'../shop/{id}-destape', 90)
        b = box(ims[0]); side = round((b[3] - b[1]) / FILL); x, _ = at[id][0]
        top = (b[1] + b[3] - side) // 2
        save(ims[0].crop((round(x - side / 2), top, round(x - side / 2) + side, top + side)), f'../shop/{id}', 90)
        print(id, 'casilla', half * 2, high + 4, '· cerrada', b[3] - b[1])
