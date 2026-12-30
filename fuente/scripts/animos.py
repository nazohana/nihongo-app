"""Corta las animaciones por estado de ánimo (components/Animo.tsx) y las deja en public/animos/<espíritu>/<animación>.webp.
Uso: python3 scripts/animos.py <carpeta con las láminas> [solo esta animación]
Cada lámina trae los fotogramas de una acción, de cuerpo entero (sin piezas: así no hay juntas ni contornos por dentro). Aquí se separan, se
colocan todos sobre el mismo punto del suelo y se guardan en una tira horizontal. Al final imprime el ancho y el alto de cada fotograma y
dónde queda ese punto: van en SHEETS, en src/data/animos.ts.
Los demás espíritus (YOKAIS) siguen todos el mismo guion: tres láminas de 4x2, <espíritu>1 a 3, en la carpeta «yokais», con un estado de ánimo por
fila (STATES). Su punto del suelo se calcula solo.
«Pensativo» y «Comiendo» (EIGHT) los tienen todos (ALL): una lámina de 4x2 por espíritu, en la carpeta de ese estado, con ocho dibujos seguidos. No se mueven del sitio: se
encajan unos con otros por los pies (feet, stand)."""
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy import ndimage

# lámina, columnas, fila (None: todas) y, de cada fotograma, qué casilla es y su punto del suelo en la lámina. El orden es el de la tira.
SHEETS = {
    'neko/rock': ('rock', 3, [(0, 225, 455), (1, 728, 455), (2, 1280, 461), (3, 230, 957), (4, 755, 957), (5, 1258, 965)]),
    'neko/ninja': ('ninja', 3, [(0, 255, 378), (1, 775, 384), (2, 1230, 440), (3, 250, 910), (4, 800, 928), (5, 1312, 928)]),
    'neko/samurai': ('samurai', 3, [(0, 273, 482), (1, 730, 467), (2, 1190, 455), (3, 300, 982), (4, 775, 971), (5, 1310, 982)]),
    'neko/abanicos': ('abanicos', 3, [(0, 230, 474), (1, 758, 474), (2, 1310, 478), (3, 270, 980), (4, 769, 960), (5, 1262, 990)]),
    'neko/taiko': ('taiko', 3, [(0, 246, 463), (1, 763, 463), (2, 1273, 463), (3, 248, 975), (4, 763, 975), (5, 1274, 975)]),
    'neko/sushi': ('sushi', 3, [(0, 290, 451), (1, 802, 451), (2, 1313, 451), (3, 290, 963), (4, 802, 963), (5, 1313, 963)]),
    'neko/aseo': ('aseo', 3, [(0, 260, 461), (1, 747, 461), (2, 1241, 461), (3, 261, 958), (4, 751, 958), (5, 1241, 958)]),
    'neko/caja': ('caja', 3, [(0, 258, 371), (1, 770, 371), (2, 1283, 371), (3, 258, 912), (4, 768, 912), (5, 1265, 912)]),
    'neko/triste': ('triste', 3, [(0, 240, 478), (1, 755, 478), (2, 1267, 478), (3, 240, 975), (4, 755, 960), (5, 1290, 937)]),
    'neko/enfadado': ('enfadado', 3, [(0, 262, 432), (1, 771, 432), (2, 1278, 432), (3, 259, 943), (4, 763, 943), (5, 1260, 943)]),
    'neko/agotado': ('agotado', 3, [(0, 275, 474), (1, 782, 474), (2, 1282, 474), (3, 272, 929), (4, 779, 926), (5, 1282, 926)]),
    # Del paraguas se saltan los dibujos en los que salió con dos piernas
    'kasa/rock': ('kasa1', 4, [(0, 150, 462), (1, 610, 462), (2, 944, 463)]),
    'kasa/abanicos': ('kasa1', 4, [(4, 215, 956), (5, 575, 958), (6, 930, 957), (7, 1338, 957)]),
    'kasa/dango': ('kasa2', 4, [(0, 188, 483), (1, 565, 483), (2, 932, 483), (3, 1328, 483)]),
    'kasa/triste': ('kasa2', 4, [(4, 215, 981), (5, 575, 980), (6, 948, 980)]),
    'kasa/enfadado': ('kasa3', 4, [(0, 196, 490), (2, 954, 490), (3, 1352, 490)]),
    'kasa/agotado': ('kasa3', 4, [(4, 180, 985), (5, 555, 985), (6, 942, 987), (7, 1340, 987)]),
}

YOKAIS = 'carpa daruma tambor taza abanico sandalia kotatsu piedra peonza kokeshi espejo tetera zorro farolillo armadura mortero'.split()
STATES = [('euforico', 'animado'), ('contento', 'triste'), ('enfadado', 'agotado')]
# Los de ocho dibujos, con el mismo guion para todos los espíritus: animos/<estado>/<espíritu>.png
EIGHT = ('pensativo', 'comiendo')
ALL = ['neko', 'kasa', *YOKAIS, *'pincel cojin pergamino abaco bento temari campanilla kendama furoshiki'.split()]
# El samurái corta hacia la izquierda y el tronco (Animo.tsx) llega por la derecha: del revés
FLIP = {'armadura/euforico'}


def unblue(im):
    """Quita el fondo azul de las láminas que no salen ya transparentes"""
    a = np.asarray(im).astype(np.float32)
    if a[5, 5, 3] < 128:
        return im
    rest = a[..., :2].max(-1)
    alpha = 1 - np.clip((a[..., 2] - rest - 20) / 200, 0, 1)
    rgb = (a[..., :3] - (1 - alpha[..., None]) * (0, 0, 255)) / np.maximum(alpha, .05)[..., None]
    rgb[..., 2] = np.minimum(rgb[..., 2], rgb[..., :2].max(-1) + 10)
    # El recorte de cells() empieza en 200: aquí el borde ya es limpio
    return Image.fromarray(np.dstack([rgb.clip(0, 255), 200 + 50 * alpha]).astype(np.uint8))


def ground(fig, leap):
    """Punto del suelo: abajo del todo y, a lo ancho, entre el centro del cuerpo y el de los pies (en el aire, el del cuerpo)"""
    alpha = np.asarray(fig)[..., 3] > 128
    rows = np.nonzero(alpha.any(1))[0]
    x = np.nonzero(alpha)[1].mean()
    if not leap:
        x = (x + np.nonzero(alpha[rows[-1] - (rows[-1] - rows[0]) // 8:])[1].mean()) / 2
    return round(x), int(rows[-1])


def retouch(name, im):
    """Arreglos a mano sobre la lámina"""
    if name == 'abanicos':  # el gato de espaldas, solo pelo
        im.paste(im.crop((835, 800, 865, 845)), (775, 805))
    if name == 'rock':  # en la pose final alza la pata entera, como en el primer dibujo, y no un dedo
        paw = im.crop((150, 45, 212, 100)).resize((69, 62), Image.LANCZOS)
        ImageDraw.Draw(im).rectangle((1145, 505, 1228, 594), fill=(0, 0, 0, 0))
        im.paste(paw, (1155, 533))
    if name == 'kasa3':  # dormido: sin las zetas (las pone Animo.tsx) y con un solo pie
        for box in ((1395, 690, 1500, 820), (1172, 862, 1216, 918)):
            im.paste((0, 0, 0, 0), box)
    if name == 'pensativo/campanilla':  # la brisa se lleva la tira: sobra la que cuelga, que tapaba parte de una pierna
        big = im.crop((1240, 280, 1440, 470)).resize((800, 760), Image.LANCZOS)
        d = ImageDraw.Draw(big)
        for hole in ([(322, 130), (442, 130), (474, 340), (474, 590), (260, 590)], [(370, 24), (396, 24), (396, 175), (370, 175)]):
            d.polygon(hole, fill=(0, 0, 0, 0))
        for w, tone in ((17, (52, 36, 32, 255)), (9, (99, 78, 74, 255))):
            d.line([(436, 92), (528, 630)], fill=tone, width=w)
        im.paste(big.resize((200, 190), Image.LANCZOS), (1240, 280))
    if name == 'pensativo/tetera':  # sin las rayitas del golpe en la barriga
        a = np.asarray(im).copy()
        for x0, y0, x1, y1 in ((1322, 322, 1372, 380), (205, 808, 252, 880)):
            part = a[y0:y1, x0:x1]
            light = ndimage.binary_dilation(part[..., 1] > np.median(part[..., 1]) + 6, iterations=2)
            part[light] = np.median(part.reshape(-1, 4), 0)
        im = Image.fromarray(a)
    if name == 'pensativo/farolillo':  # ni las de la borla
        im.paste((0, 0, 0, 0), (335, 796, 368, 838))
    if name == 'pensativo/pergamino':  # la idea se ha ido: la pupila, un punto
        d = ImageDraw.Draw(im)
        d.ellipse((940, 621, 990, 675), fill=(243, 243, 243, 255))
        d.ellipse((961, 644, 969, 652), fill=(48, 34, 28, 255))
    if name == 'pensativo/sandalia':  # la paja, tan clara como en sus otras animaciones
        from skimage import color
        a = np.asarray(im).astype(np.float32)
        lab = color.rgb2lab(a[..., :3] / 255)
        lab[..., 0] += 12 * np.exp(-((lab - (65, 9, 44)) ** 2).sum(-1) / 500)
        im = Image.fromarray(np.dstack([color.lab2rgb(lab) * 255, a[..., 3]]).clip(0, 255).astype(np.uint8))
    # La madera de la cara, menos naranja, y la tela, más viva: como en sus otras animaciones. Color de la lámina, en Lab, y cuánto se le suma
    tones = {'comiendo/abaco': ((69, 21, 40), (3, -10, 0)), 'comiendo/furoshiki': ((49, -10, 29), (7, -3, 8))}
    if name in tones:
        tone, plus = tones[name]
        from skimage import color
        a = np.asarray(im).astype(np.float32)
        lab = color.rgb2lab(a[..., :3] / 255)
        lab += np.exp(-((lab - tone) ** 2).sum(-1) / 300)[..., None] * np.float32(plus)
        im = Image.fromarray(np.dstack([color.lab2rgb(lab) * 255, a[..., 3]]).clip(0, 255).astype(np.uint8))
    return im


def feet(figs):
    """Punto del suelo de cada dibujo de los de ocho (EIGHT): el del primero y, en los demás, donde los pies caen encima de los suyos"""
    def base(fig):
        b = fig.getbbox()
        return np.asarray(fig.crop((0, b[3] - 70, fig.width, b[3])).convert('RGBa')).astype(np.float32), b[3]
    first, floor = base(figs[0])
    x = ground(figs[0], False)[0]
    out = [(figs[0], x, floor - 1)]
    b0 = figs[0].getbbox()
    first = first[:, b0[0]:b0[2]]
    for fig in figs[1:]:
        foot, y = base(fig)
        b = fig.getbbox()
        # Un margen a los lados, para poder deslizar uno sobre otro
        wide = np.pad(foot, ((0, 0), (400, 400), (0, 0)))
        at = min(range(b[0] - 130, b[0] + 131), key=lambda d: np.abs(wide[:, 400 + d:400 + d + first.shape[1]] - first).sum())
        out.append((fig, x - b0[0] + at, y - 1))
    return out


def stand(fig):
    """Punto del suelo de cada dibujo de «comiendo»: en medio de los pies, que se abren y se cierran"""
    b = fig.getbbox()
    foot = fig.crop((0, b[3] - 40, fig.width, b[3])).getbbox()
    return round((foot[0] + foot[2]) / 2), b[3] - 1


def hang(fig):
    a = np.asarray(fig).astype(int)
    y, x = np.nonzero((a[..., 3] > 128) & (a[..., 0] > 150) & (a[..., 1] > 120) & (a[..., 2] < 90))
    return round((x.min() + x.max()) / 2), round(y.mean()) + 230


def cells(name, cols):
    """Los dibujos de la lámina, cada uno con sus partes sueltas (estrellas, trozos de taza…), sin el halo de alrededor"""
    a = np.asarray(retouch(name, unblue(Image.open(Path(sys.argv[1]) / f'{name}.png').convert('RGBA')))).copy()
    alpha = np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1)
    labels, n = ndimage.label(alpha > .3, np.ones((3, 3)))
    index = range(1, n + 1)
    size = ndimage.sum_labels(np.ones_like(labels), labels, index)
    centre = ndimage.center_of_mass(labels > 0, labels, index)
    near = ndimage.grey_dilation(labels, 3)
    out = {}
    for i, (px, (y, x)) in enumerate(zip(size, centre), 1):
        if px < 30:
            continue
        cell = int(y // 512) * cols + int(x // (1536 / cols))
        out[cell] = out.get(cell, 0) | (near == i)
    def one(mask):
        b = a.copy()
        b[..., 3] = (alpha * mask * 255).astype(np.uint8)
        return Image.fromarray(b)
    return {k: one(m) for k, m in out.items()}


def save(name, figs):
    """figs: cada dibujo con su punto del suelo"""
    boxes = [fig.getbbox() for fig, _, _ in figs]
    # Lo que ocupan todos alrededor del punto del suelo, a la vez
    left = max(x - b[0] for (_, x, _), b in zip(figs, boxes)) + 4
    right = max(b[2] - x for (_, x, _), b in zip(figs, boxes)) + 4
    up = max(y - b[1] for (_, _, y), b in zip(figs, boxes)) + 4
    down = max(b[3] - y for (_, _, y), b in zip(figs, boxes)) + 4
    w, h = left + right, up + down
    strip = Image.new('RGBA', (w * len(figs), h))
    for i, ((fig, x, y), b) in enumerate(zip(figs, boxes)):
        strip.paste(fig.crop(b), (i * w + left - (x - b[0]), up - (y - b[1])))
    file = Path('public/animos') / f'{name}.webp'
    file.parent.mkdir(parents=True, exist_ok=True)
    strip.save(file, quality=74 if name.endswith(EIGHT) else 80 if name.split('/')[0] in YOKAIS else 86, method=6)
    print(f"  '{name}': {json.dumps([len(figs), w, h, left, up])},", file.stat().st_size // 1024, 'KB')


only = sys.argv[2:]
for name, (sheet, cols, frames) in SHEETS.items():
    if not only or name in only:
        figs = cells(sheet, cols)
        save(name, [(figs[c], x, y) for c, x, y in frames])
for art in YOKAIS:
    for i, states in enumerate(STATES, 1):
        names = [f'{art}/{s}' for s in states]
        if only and not set(names) & set(only):
            continue
        figs = cells(f'yokais/{art}{i}', 4)
        for row, name in enumerate(names):
            four = [figs[row * 4 + k] for k in range(4)]
            if name in FLIP:
                four = [ImageOps.mirror(f) for f in four]
            save(name, [(f, *ground(f, name.endswith('euforico') and k == 2)) for k, f in enumerate(four)])
for name in (f'{art}/{animo}' for animo in EIGHT for art in ALL):
    if not only or name in only:
        art, animo = name.split('/')
        figs = cells(f'{animo}/{art}', 4)
        eight = [figs[k] for k in range(8)]
        # El farolillo cuelga y su borla se balancea: se encaja por el centro del cuerpo
        save(name, [(f, *hang(f)) for f in eight] if art == 'farolillo' else [(f, *stand(f)) for f in eight] if animo == 'comiendo' else feet(eight))
