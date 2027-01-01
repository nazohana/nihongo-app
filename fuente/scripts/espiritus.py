"""Recorta las láminas de los espíritus, dibujadas sobre un color liso o ya sin fondo (plantilla de los textos para generarlas, en prompts.txt), y las deja en public/spirits.
  python3 scripts/espiritus.py caras    <lámina.png> <id> <#fondo del avatar>   3x3: una cara por ánimo, en el orden de MOODS
  python3 scripts/espiritus.py contento <lámina.png> <id> <#fondo> [1 2 3]      3x2: seis poses de «contento», y las tres que se quedan; iguala su color al de feliz.webp
  python3 scripts/espiritus.py cuerpos  <lámina.png> <id> <id> …                3x2, o 3x1 con tres: de cuerpo entero, uno por hueco, para cuando se consigue; «-» se salta el hueco
  python3 scripts/espiritus.py piedras  <lámina.png> <id> <id>                  dos piedras, una en cada mitad, sobre azul #0000FF
  python3 scripts/espiritus.py comidas  <lámina.png>                            3x2: SHEET (las que ya no se venden, a None), sobre azul #0000FF
  python3 scripts/espiritus.py comida   <lámina.png> <id>                       una sola, sobre azul #0000FF
El fondo es verde #00FF00 o, si el espíritu lleva algo verde, azul #0000FF. Los originales están en /mnt/project-files/nihongo-app/espiritus/."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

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


MOODS = ['desmayado', 'enfermo', 'triste', 'hambre', 'tocado', 'receloso', 'contento', 'feliz', 'flipando']


def nobg(im):
    """Sin fondo: el que ya trae, o quitándole el verde o el azul"""
    if im.mode == 'RGBA' and im.getpixel((0, 0))[3] == 0: return im
    r, g, b = im.convert('RGB').getpixel((2, 2)); ch = 1 if g > b else 2
    a = np.asarray(cut(im, ch)).copy()
    if ch == 1: a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]))  # el verde que quede es reflejo del fondo
    return Image.fromarray(a, 'RGBA')


def seam(v, size, n):
    """En qué fila o columna cae cada punto, cortando cerca de la raya de los huecos por donde menos tinta hay"""
    count, cell = np.bincount(v, minlength=size), size / n
    cuts = []
    for k in range(1, n):
        lo, hi = round((k - .14) * cell), round((k + .14) * cell)
        cuts.append(lo + int(np.argmin(count[lo:hi] + abs(np.arange(lo, hi) - k * cell) * .01)))
    return np.searchsorted(cuts, v, side='right')


def figures(im, cols, rows, step=4):
    """Separa los dibujos por manchas, porque a veces se salen de su hueco: cada cuerpo es del hueco donde tiene el centro. Devuelve el dibujo de cada hueco y su mancha más grande."""
    im = nobg(im); a = np.asarray(im)
    h, w = im.height // step, im.width // step
    mask = (a[:h * step, :w * step, 3] > 60).reshape(h, step, w, step).any((1, 3))
    seen, cell = np.zeros((h, w), bool), np.full((h, w), -1)
    spots = []
    for y0, x0 in zip(*np.where(mask)):
        if seen[y0, x0]: continue
        seen[y0, x0] = True; spot, i = [(y0, x0)], 0
        while i < len(spot):
            y, x = spot[i]; i += 1
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < h and 0 <= u < w and mask[v, u] and not seen[v, u]: seen[v, u] = True; spot.append((v, u))
        if len(spot) >= 4: spots.append(np.array(spot).T)  # las demás son motas
    main = {}
    for ys, xs in sorted(spots, key=lambda s: -s[0].size):
        if max(np.ptp(xs) * cols / w, np.ptp(ys) * rows / h) > 1.2: at = seam(ys, h, rows) * cols + seam(xs, w, cols)  # dos que se tocan
        elif len(main) < cols * rows: at = np.full(len(xs), int(ys.mean() * rows / h) * cols + int(xs.mean() * cols / w))
        else: at = np.full(len(xs), min(main, key=lambda c: np.hypot(main[c][0] - xs.mean(), main[c][1] - ys.mean()).min()))  # chispas, gotas…: del cuerpo más cercano
        cell[ys, xs] = at
        for c in set(at.tolist()):
            if c not in main: main[c] = xs[at == c], ys[at == c]
    # Un poco más ancha que la mancha, para no comerse el borde
    out = []
    for c in range(cols * rows):
        m = cell == c; g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]
        big = np.zeros(a.shape[:2], bool); big[:h * step, :w * step] = g.repeat(step, 0).repeat(step, 1)
        b = a.copy(); b[~big] = 0
        out.append((Image.fromarray(b, 'RGBA'), tuple(v * step + step / 2 for v in main[c])))
    return out


FILL = .97  # lo que ocupa el cuerpo del círculo de la foto: cabe el gesto entero


def face(im, spot, id, name, bg, size=480, ref=None, figs=()):
    base = np.array([int(bg[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
    grain = np.random.default_rng(7).normal(0, 5, (size, size, 1))
    back = Image.fromarray((base + grain).clip(0, 255).astype(np.uint8)).convert('RGBA')
    xs, ys = spot
    # Al desmayado se le escapa el alma, y tiene que verse
    if name == 'desmayado': ys, xs = np.where(np.asarray(im)[::4, ::4, 3] > 60); xs, ys = xs * 4 + 2, ys * 4 + 2
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    s = size * FILL / 2 / np.percentile(np.hypot(xs - cx, ys - cy), 98.5)
    if ref: s = min(s, size * .985 / (xs.max() - xs.min()), size * .985 / (ys.max() - ys.min()))
    half = size / s / 2
    layer = im.transform((size, size), Image.AFFINE, (1 / s, 0, cx - half, 0, 1 / s, cy - half), Image.BICUBIC)
    if ref: layer = like(layer, ref, bg, figs, id in ('espejo', 'furoshiki'))
    save(Image.alpha_composite(back, layer).convert('RGB'), f'{id}/{name}', 80)


def moods(sheet, id, bg):
    """De una lámina de nueve ánimos; el de «contento» se ha dibujado aparte, en tres versiones"""
    for (im, spot), name in zip(figures(Image.open(sheet), 3, 3), MOODS):
        if name != 'contento': face(im, spot, id, name, bg)


def like(im, ref, bg, figs, light=False):
    """Lleva los colores de un dibujo a los del mismo espíritu en otro ánimo, y le engorda el contorno, que en las láminas de seis sale más fino"""
    from skimage import color
    a = np.asarray(im).astype(np.float32); alpha = a[..., 3] / 255
    lab = color.rgb2lab(a[..., :3] / 255)
    there = color.rgb2lab(np.asarray(Image.open(ref).convert('RGB').resize((480, 480))) / 255)
    back = color.rgb2lab(np.array([[[int(bg[i:i + 2], 16) / 255 for i in (1, 3, 5)]]]))
    # Solo el color que más ocupa va al más parecido del original: los pequeños (manos, mejillas, borlas) salen bien de la lámina
    look = np.concatenate([np.asarray(f)[::5, ::5].reshape(-1, 4) for f in figs])  # las tres a la vez, para que queden iguales entre sí
    look = color.rgb2lab(look[look[:, 3] > 230][:, :3] / 255)
    from scipy.cluster.vq import kmeans2
    tones = lambda c: kmeans2(c, 7, minit='++', seed=3)[0]
    old = tones(there[np.linalg.norm(there - back, axis=2) > 14][::7]); new = tones(look)
    gap = np.linalg.norm((new[:, None] - old[None]) * (.6, 1, 1), axis=2)
    if light: gap += np.where(old[None, :, 0] < new[:, None, 0], 99, 0)  # el del original es más claro
    shift = np.where(gap.min(1)[:, None] < 24, np.clip(old[gap.argmin(1)] - new, -11, 11), 0)
    d = np.linalg.norm(lab[..., None, :] - new, axis=3)
    shift[np.arange(7) != np.bincount(np.linalg.norm(look[:, None] - new, axis=2).argmin(1), minlength=7).argmax()] = 0
    w = np.exp(-(d - d.min(2, keepdims=True)) / 5); w /= w.sum(2, keepdims=True)
    out = lab + (w @ shift) * np.clip((lab[..., :1] - 20) / 16, 0, 1)
    a[..., :3] = (color.lab2rgb(out) * 255).clip(0, 255)
    top = Image.fromarray(a.astype(np.uint8), 'RGBA')
    ring = Image.new('RGBA', im.size, (52, 33, 22, 255))
    ring.putalpha(im.getchannel('A').resize((960, 960)).filter(ImageFilter.MaxFilter(5)).resize(im.size))
    return Image.alpha_composite(ring, top)


def happy(sheet, id, bg, *picks):
    figs = figures(Image.open(sheet), 3, 2 if picks else 1)
    three = [figs[int(k) - 1] for k in picks or '123']
    for n, f in enumerate(three): face(*f, id, f'contento-{n + 1}', bg, ref=OUT / id / 'feliz.webp', figs=[im for im, _ in three])


if __name__ == '__main__':
    kind, sheet, *rest = sys.argv[1:]
    if kind == 'caras': moods(sheet, *rest)
    elif kind == 'contento': happy(sheet, *rest)
    elif kind == 'cuerpos':
        for (im, _), id in zip(figures(Image.open(sheet), 3, 1 if len(rest) == 3 else 2), rest):
            if id != '-': save(square(im, 640), f'{id}/cuerpo')
    elif kind == 'piedras':
        for im, id in zip(halves(Image.open(sheet)), rest): save(square(im, 900), f'piedras/{id}')
    elif kind == 'comidas':
        for im, id in zip(cells(Image.open(sheet), 3, 2, 2), SHEET):
            if id: save(square(im, 420), id if id == 'pieza' else f'comida/{id}')
    elif kind == 'comida':
        im = Image.open(sheet)  # A veces llega ya sin fondo
        save(square(im if im.mode == 'RGBA' and im.getpixel((0, 0))[3] == 0 else cut(im, 2), 420), f'comida/{rest[0]}')
