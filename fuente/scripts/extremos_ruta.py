"""Los dos extremos del mapa de la Ruta, con su mismo suelo y trazo: el pie (la otra orilla del río de Edo, detrás del botón) y la cima (el horizonte, sobre la última zona).
Uso: python3 scripts/extremos_ruta.py <carpeta de los originales>  (pie.png, entero, con el camino entrando por arriba en el centro; cima.png, de lado a lado y sin fondo; nihongo-app/ruta/extremos)"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

src = Path(sys.argv[1])
def road(im):
    """Ensancha el camino hasta el del mapa (50 px a cada lado del centro), que en el dibujo entra más estrecho"""
    a = np.asarray(im)
    h, w = a.shape[:2]
    rgb = cv2.GaussianBlur(a[..., :3], (0, 0), 1.5).astype(int)
    same = np.abs(rgb - np.median(rgb[4:30, w // 2 - 8:w // 2 + 8], (0, 1))).sum(2) < 42
    half = []
    for y in range(h // 3):
        right, left = np.argmin(same[y, w // 2:]), np.argmin(same[y, w // 2::-1])
        if not 15 < min(left, right) or max(left, right) > 75:
            break
        half.append((left + right) / 2)
    k = np.polyfit(range(len(half)), half, 1)
    print('camino', len(half), 'filas, de', round(half[0]), 'a', round(half[-1]))
    mine = np.clip(np.polyval(k, np.arange(h)), 15, 50)[:, None]
    d = np.arange(w)[None] - w / 2
    m = np.abs(d)
    back = np.where(m < 50, m * mine / 50, np.where(m < 170, mine + (m - 50) * (170 - mine) / 120, m)) * np.sign(d) + w / 2
    return Image.fromarray(cv2.remap(a, back.astype(np.float32), np.tile(np.arange(h, dtype=np.float32)[:, None], (1, w)), cv2.INTER_CUBIC))


for name in ('pie', 'cima'):
    im = Image.open(src / f'{name}.png').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()
    if name == 'pie':
        im = road(im)
        # Algo más de suelo por arriba, en espejo, para que la montaña no quede bajo el río
        im = Image.fromarray(np.concatenate([np.asarray(im)[k] for k in (slice(0, 20), slice(19, None, -1), slice(0, None))]))
    # Unos píxeles menos a cada lado: el borde del papel viene gastado
    im = im.crop((max(x0, 6), y0, min(x1, im.width - 6), y1 - (6 if name == 'pie' else 0)))
    im = im.resize((1240, round(im.height * 1240 / im.width)), Image.LANCZOS)
    im.save(f'public/ruta/{name}.webp', quality=72, method=6)
    a = im.getchannel('A')
    print(name, im.size, 'borde de arriba y de abajo en x=0, centro y final:', [(a.crop((x, 0, x + 1, im.height)).getbbox() or (0,) * 4)[1::2] for x in (0, 310, 620, 930, 1239)])
