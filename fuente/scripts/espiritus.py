"""Recorta las láminas de los espíritus, dibujadas sobre un color liso (plantilla de los textos para generarlas, en prompts.txt), y las deja en public/spirits.
  python3 scripts/espiritus.py espiritu <lámina.png> <id> <#fondo del avatar>   2x2: cuerpo entero, hambriento, contento y muy contento, sobre verde #00FF00
  python3 scripts/espiritus.py estados  <lámina.png> <id> <#fondo del avatar>   3x2: las demás caras (STATES), sobre verde #00FF00
  python3 scripts/espiritus.py piedras  <lámina.png> <id> <id>                  dos piedras, una en cada mitad, sobre azul #0000FF
  python3 scripts/espiritus.py comidas  <lámina.png>                            3x2: SHEET (las que ya no se venden, a None), sobre azul #0000FF
  python3 scripts/espiritus.py comida   <lámina.png> <id>                       una sola, sobre azul #0000FF
Los originales están en /mnt/project-files/nihongo-app/espiritus/."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

OUT = Path('public/spirits')
SHEET = [None, 'onigiri', None, None, None, 'pieza']
INK = (74, 50, 38)


def cut(im, ch):
    """Quita el fondo liso (ch: 1 verde, 2 azul) que se alcanza desde el borde, y su reflejo en el contorno"""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    other = np.maximum(a[..., (ch + 1) % 3], a[..., (ch + 2) % 3])
    over = a[..., ch] - other
    alpha = np.clip(1 - (over - 12) / 150, 0, 1)
    # Las motas de tinta gastada de dentro no son fondo: solo lo son los huecos grandes o lo que llega al borde
    mask = Image.fromarray(np.pad(np.where(over > 60, 0, 255).astype(np.uint8), 1)).copy()
    ImageDraw.floodfill(mask, (0, 0), 128)
    out = np.asarray(mask)[1:-1, 1:-1] == 128
    near = np.asarray(Image.fromarray((out * 255).astype(np.uint8)).resize(im.size)) > 0
    for _ in range(3):
        n = near.copy(); n[1:] |= near[:-1]; n[:-1] |= near[1:]; n[:, 1:] |= near[:, :-1]; n[:, :-1] |= near[:, 1:]; near = n
    holes = over > 120
    for _ in range(3):
        n = holes.copy(); n[1:] |= holes[:-1]; n[:-1] |= holes[1:]; n[:, 1:] |= holes[:, :-1]; n[:, :-1] |= holes[:, 1:]; holes = n
    alpha = np.where(near | holes, alpha, 1)
    # El borde se tiñe del fondo: se le quita su parte
    back = np.zeros(3, np.float32); back[ch] = 255
    k = np.maximum(alpha, .25)[..., None]
    clean = np.where(alpha[..., None] > .25, ((a - back * (1 - k)) / k).clip(0, 255), np.array(INK, np.float32))
    clean[..., ch] = np.minimum(clean[..., ch], np.maximum(clean[..., (ch + 1) % 3], clean[..., (ch + 2) % 3]))
    a = np.where((near | holes)[..., None], clean, a)
    return Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')


def cells(im, cols, rows, ch):
    w, h = im.width / cols, im.height / rows
    return [cut(im.crop((round(c * w), round(r * h), round((c + 1) * w), round((r + 1) * h))), ch) for r in range(rows) for c in range(cols)]


def halves(im):
    """Corta por el hueco que queda entre los dos dibujos, que no siempre es la mitad"""
    a = np.asarray(im.convert('RGB')).astype(int)
    empty = np.where((a[..., 2] - np.maximum(a[..., 0], a[..., 1]) > 120).all(0))[0]
    x = int(np.median(empty[(empty > im.width * .3) & (empty < im.width * .7)]))
    return [cut(im.crop((0, 0, x, im.height)), 2), cut(im.crop((x, 0, im.width, im.height)), 2)]


def box(im): return im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox()


def square(im, size, pad=.03):
    im = im.crop(box(im)); side = round(max(im.size) * (1 + 2 * pad))
    out = Image.new('RGBA', (side, side))
    out.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return out.resize((size, size), Image.LANCZOS)


def save(im, name, q=88):
    path = OUT / f'{name}.webp'; path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, quality=q, method=6); print(path, im.size)


STATES = ['flipando', 'hambre', 'receloso', 'tocado', 'enfermo', 'desmayado']


def ungreen(im):
    """El dibujo no lleva verde: el que haya es reflejo del fondo"""
    a = np.asarray(im).copy()
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]))
    return Image.fromarray(a, 'RGBA')


def spirit(sheet, id, bg):
    body, *faces = cells(Image.open(sheet), 2, 2, 1)
    save(square(body, 640), f'{id}/cuerpo')
    avatars(faces, ('triste', 'contento', 'feliz'), id, bg)


def avatars(faces, names, id, bg):
    # Las caras, con la misma escala y apoyadas abajo, como el gato de la app: fondo liso con grano de papel
    ref = box(faces[1]); size = 600
    scale = size * .84 / max(ref[2] - ref[0], ref[3] - ref[1])
    rng = np.random.default_rng(7)
    grain = rng.normal(0, 5, (size, size, 1))
    base = np.array([int(bg[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    for im, name in zip(faces, names):
        b = box(im)
        back = Image.fromarray((base + grain).clip(0, 255).astype(np.uint8)).convert('RGBA')
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        layer = Image.new('RGBA', (size, size))
        # Centradas por el cuerpo de la segunda; el pie toca el borde de abajo
        layer.paste(im, (round(size / 2 - (ref[0] + ref[2]) / 2 * scale), round(size + 4 - b[3] * scale)))
        save(Image.alpha_composite(back, layer).convert('RGB'), f'{id}/{name}')


if __name__ == '__main__':
    kind, sheet, *rest = sys.argv[1:]
    if kind == 'espiritu': spirit(sheet, *rest)
    elif kind == 'estados': avatars([ungreen(c) for c in cells(Image.open(sheet), 3, 2, 1)], STATES, *rest)
    elif kind == 'piedras':
        for im, id in zip(halves(Image.open(sheet)), rest): save(square(im, 900), f'piedras/{id}')
    elif kind == 'comidas':
        for im, id in zip(cells(Image.open(sheet), 3, 2, 2), SHEET):
            if id: save(square(im, 420), id if id == 'pieza' else f'comida/{id}')
    elif kind == 'comida':
        im = Image.open(sheet)  # A veces llega ya sin fondo
        save(square(im if im.mode == 'RGBA' and im.getpixel((0, 0))[3] == 0 else cut(im, 2), 420), f'comida/{rest[0]}')
