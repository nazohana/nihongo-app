"""Bebidas de experiencia: recorta las dos calabazas-cantimplora (X2, azul; X3, lila) de su lámina sobre verde #00FF00 y las deja sin fondo, cuadradas y a la misma escala, en public/shop/x2.webp y x3.webp.
  python3 scripts/calabazas.py /mnt/project-files/nihongo-app/tienda/calabazas/calabazas.png"""
import sys
import numpy as np
from PIL import Image
from espiritus import box, figures, save

SIZE, FILL = 640, .96

if __name__ == '__main__':
    cut = [im.crop(box(im)) for im, _ in figures(Image.open(sys.argv[1]), 2, 1)]
    s = SIZE * FILL / max(max(im.size) for im in cut)
    for im, id in zip(cut, ('x2', 'x3')):
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        # Centrada por la calabaza y no por la borla, para que al mecerse gire sobre su eje
        a = np.asarray(im)[..., 3]; row = np.where(a[round(im.height * .86)] > 128)[0]
        out = Image.new('RGBA', (SIZE, SIZE))
        out.paste(im, (round(SIZE / 2 - (row[0] + row[-1]) / 2), (SIZE - im.height) // 2))
        save(out, f'../shop/{id}', 90)
