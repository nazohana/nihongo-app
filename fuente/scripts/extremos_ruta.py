"""Los dos extremos del mapa de la Ruta, con su mismo suelo y trazo: el pie (la otra orilla del río de Edo, detrás del botón), las nubes que lo cierran por debajo del botón y la cima (el horizonte, sobre la última zona).
Uso: python3 scripts/extremos_ruta.py <carpeta de los originales>  (pie.png, entero, con el camino recto por el centro; nubes.png y cima.png, de lado a lado y sin fondo; nihongo-app/ruta/extremos)"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

src = Path(sys.argv[1])
W = 1240


def road(a):
    """Centra el camino y lo deja del ancho del del mapa (60 px a cada lado del centro)"""
    h, w = a.shape[:2]
    soft = cv2.GaussianBlur(a, (0, 0), 5).astype(int)
    tone = np.median(soft[:, w // 2 - 10:w // 2 + 10], (0, 1))
    same = np.abs(soft - tone).sum(2) < 60
    left, right = np.array([(w // 2 - np.argmin(r[w // 2::-1]), w // 2 + np.argmin(r[w // 2:])) for r in same]).T
    ys, ends = np.arange(h), []
    for side in (left, right):
        ok = np.abs(side - w / 2) < w * .09
        for _ in range(4):
            fit = np.polyval(np.polyfit(ys[ok], side[ok], 2), ys)
            ok = np.abs(side - fit) < 9
        ends.append(fit)
    l, r = ends
    print('camino, de', round(l[0]), round(r[0]), 'a', round(l[-1]), round(r[-1]))
    x = np.arange(w)
    back = np.stack([np.interp(x, [0, w / 2 - 190, w / 2 - 60, w / 2 + 60, w / 2 + 190, w], [0, w / 2 - 190, l[y], r[y], w / 2 + 190, w]) for y in ys]).astype(np.float32)
    return cv2.remap(a, back, np.tile(ys.astype(np.float32)[:, None], (1, w)), cv2.INTER_CUBIC)


pie = Image.open(src / 'pie.png').convert('RGB')
# El borde del papel viene gastado
pie = np.asarray(pie.crop((14, 10, pie.width - 14, pie.height - 14)).resize((W, round((pie.height - 24) * W / (pie.width - 28))), Image.LANCZOS))
pie = road(pie)
# Más suelo por arriba, con un trozo de más abajo, para que la montaña no quede bajo el río
MORE, FROM, SEAM = 130, 610, 26
extra, mix = pie[FROM:FROM + MORE + SEAM].astype(float), np.linspace(0, 1, SEAM)[:, None, None]
seam = extra[MORE:] * (1 - mix) + pie[:SEAM] * mix
pie = np.concatenate([extra[:MORE], seam, pie[SEAM:]]).clip(0, 255).astype(np.uint8)
# El grano, algo más suave y más claro, como el suelo de Edo, para que no se note el paso de uno a otro
pie = cv2.addWeighted(pie, .5, cv2.bilateralFilter(pie, 9, 45, 5), .5, 0)
pie = (pie * 1.06).clip(0, 255).astype(np.uint8)
Image.fromarray(pie[:1100]).save('public/ruta/pie.webp', quality=58, method=6)
print('pie', pie[:1100].shape)

for name in ('nubes', 'cima'):
    im = Image.open(src / f'{name}.png').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()
    im = im.crop((max(x0, 6), y0, min(x1, im.width - 6), y1 - (14 if name == 'nubes' else 0)))
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(f'public/ruta/{name}.webp', quality=74, method=6)
    a = im.getchannel('A')
    print(name, im.size, 'borde de arriba y de abajo en x=0, centro y final:', [(a.crop((x, 0, x + 1, im.height)).getbbox() or (0,) * 4)[1::2] for x in (0, 310, 620, 930, 1239)])
