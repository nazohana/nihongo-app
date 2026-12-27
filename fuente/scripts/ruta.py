"""Ilustraciones de la pestaña «Ruta»: el mapa de Japón, el de cada zona y sus animales.
Uso: python3 scripts/ruta.py <carpeta de los originales>  (nihongo-app/ruta)
- japon.png → <originales>/tierra.webp (sin mar)
- zona-<id>.png (1024x1536, con el camino entrando y saliendo por el centro) → public/ruta/<id>-1.webp, -2 y -3, de arriba abajo, recolocada para que empiece y acabe en el río
- los dibujos de las cartas (public/covers y public/subs) → public/ruta/c-<id>.webp, en pequeño, que es como se ven
- nubes.png (dos nubes sin fondo, una encima de otra) → public/ruta/nube-1.webp y nube-2.webp: cierran el final del camino
- animales.png (4x4, ya sin fondo) → public/ruta/a-<animal>.webp
- tejados.png (tres, de arriba abajo, sobre fondo liso) → public/ruta/t-vocab.webp, t-grammar.webp y t-test.webp: el remate de cada carta
También escribe el camino medido de cada zona: `road`, en src/data/route.ts."""
import base64
import io
import json
import re
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageFilter, ImageOps

src, out = Path(sys.argv[1]), Path('public/ruta')
out.mkdir(exist_ok=True)
japan = Image.open(src / 'japon.png').convert('RGB')
# Las olas de donde va el título se tapan con mar liso de más abajo
sea = Image.new('L', (270, 96), 0)
sea.paste(255, (12, 12, 258, 84))
japan.paste(japan.crop((100, 500, 370, 596)), (100, 372), sea.filter(ImageFilter.GaussianBlur(5)))
def road_of(im):
    """Centro del camino en cada fila: lo que se parece más al color del camino, arriba en el centro, que al del suelo"""
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(3))).astype(int)
    h, w = a.shape[:2]
    # El color del camino, en lo que más destaca del suelo cerca del centro del borde de arriba
    edge = np.median(a[4:40, w // 2 - 90:w // 2 + 90], 0)
    ground = np.median(np.r_[edge[:25], edge[-25:]], 0)
    far = np.abs(edge - ground).sum(1)
    inside = np.flatnonzero(far > .75 * far.max())
    road, x, seen = np.median(edge[inside], 0), w // 2 - 90 + np.median(inside), []
    last = 0  # sin camino a la vista (un puente), se busca cada vez más lejos
    wide = len(inside)
    mask = np.abs(a - road).sum(2) < .5 * np.abs(ground - road).sum()
    for y in range(4, h - 4):
        runs = np.flatnonzero(np.diff(np.r_[0, mask[y], 0])).reshape(-1, 2)
        near = [(p + q) / 2 for p, q in runs if .6 * wide < q - p < 3.5 * wide and abs((p + q) / 2 - x) < min(110, 26 + y - last)]
        if near:
            x = min(near, key=lambda v: abs(v - x))
            seen.append((y, x))
            last = y
    # Un trozo suelto de pocas filas es una tabla del puente
    parts = np.split(np.array(seen), np.flatnonzero(np.diff([y for y, _ in seen]) > 3) + 1)
    seen = np.concatenate([p for p in parts if len(p) > 40])
    xs = np.interp(range(h), *zip(*seen))  # el puente, en línea recta
    return np.convolve(np.pad(xs, 12, 'edge'), np.ones(25) / 25, 'valid'), len(seen) / h

def centred(im):
    """Lleva el camino al centro justo en los dos bordes, para que case con el de las zonas vecinas"""
    xs, _ = road_of(im)
    a, h, REACH = np.asarray(im), im.height, 260
    out = np.empty_like(a)
    for y in range(h):
        end, d = (xs[:30].mean(), y) if y < h / 2 else (xs[-30:].mean(), h - 1 - y)
        t = max(0, 1 - max(0, d - 40) / REACH)
        move = round((im.width / 2 - end) * t * t * (3 - 2 * t))
        out[y] = a[y, im.width - 1 - np.abs(im.width - 1 - np.abs(np.arange(im.width) - move))]  # lo que falta en un lado, en espejo
    return Image.fromarray(out)

def bare(strip):
    """Quita de una franja de suelo lo que asoma de árboles y montes, para que no salga reflejado"""
    a = np.asarray(strip)
    light = a.mean(2)
    # Contornos marrones y copas oscuras; el musgo, verde y algo más claro, es suelo
    big = np.pad(((light < 58) | (light < 105) & (a[..., 0] >= a[..., 1])).astype('uint8'), 20)
    dark = cv2.morphologyEx(big, cv2.MORPH_CLOSE, np.ones((21, 21), 'uint8'))[20:-20, 20:-20]
    n, label, stats, _ = cv2.connectedComponentsWithStats(dark)
    mask = np.zeros_like(dark)
    for i in range(1, n):
        x, _, w, _, area = stats[i]
        if area > 60 and w < 170 and x > 0 and x + w < a.shape[1] and not (x < 610 and x + w > 414):  # lo ancho es suelo oscuro; lo del centro, camino; lo que toca un lado, costa o río y sigue en la zona de al lado
            mask[label == i] = 1
            mask[:, x:x + w][cv2.morphologyEx(mask[:, x:x + w], cv2.MORPH_CLOSE, np.ones((1, w), 'uint8')) > 0] = 1
    return Image.fromarray(cv2.inpaint(a, cv2.dilate(mask, np.ones((13, 13), 'uint8')), 5, cv2.INPAINT_TELEA))

# El río de cada dibujo, que va por el medio, es la frontera entre dos zonas y donde está el test final. Por eso el mapa empieza justo bajo el río (la mitad de abajo del dibujo), sigue con la de arriba y acaba en el río, sin nada debajo: ahí asoma la zona siguiente.
# TALL: alto del mapa. OVER: lo que se pisan dos mapas; el agua acaba, de media, a mitad de ese tramo. Los mismos valores están en src/data/route.ts
TALL, OVER = 1959, 200
EDGE = 65  # en los bordes del dibujo solo hay suelo y camino recto: ahí se cosen las dos mitades, pisándose EDGE px
# Cada mapa va en TILES trozos, para que lo que se ve llegue antes; cada uno repite LAP filas del siguiente, para que no asome una raya entre ellos (src/lib/routeArt.ts)
TILES, LAP = 3, 4
# Lo que se quita bajo el agua en cada dibujo: la orilla marrón de este lado y los pies del puente, que son de la frontera anterior
BANK = {'edo': 48, 'nikko': 78, 'akita': 48, 'hokkaido': 44, 'kioto': 72, 'kumano': 104, 'osaka': 62, 'matsuyama': 40, 'aso': 74, 'okinawa': 40}

def smooth(v, s):
    n = 3 * s
    k = np.exp(-(np.arange(-n, n + 1) / s) ** 2 / 2)
    return np.convolve(np.pad(v, n, 'edge'), k / k.sum(), 'valid')

def river(a):
    """Dónde acaba el agua en cada columna, el centro del puente y dónde empieza el agua junto a él"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2).transpose(2, 0, 1)
    water = ((b > r + 25) & (g > r + 15) & (b > 90)).astype('uint8')
    water[:640] = water[1130:] = 0
    water = cv2.morphologyEx(water, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(water)
    m = np.isin(lab, [i for i in range(1, n) if stats[i][2] > 250])
    xs = np.flatnonzero(m.any(0))
    low = len(m) - 1 - np.argmax(m[::-1], 0)
    k = np.argmax(np.diff(xs))  # el puente: el hueco más ancho
    return np.interp(np.arange(m.shape[1]), xs, low[xs]), (xs[k] + xs[k + 1]) / 2

def warp(a, dx, dy):
    """Mueve cada punto (dx, dy); los lados se quedan quietos"""
    h, w = a.shape[:2]
    y, x = np.mgrid[:h, :w].astype(np.float32)
    return cv2.remap(a, x + dx.astype(np.float32), y + dy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def sewn(a, mid):
    """El dibujo desde el río `mid` hacia abajo y, cosido a su borde, de arriba hasta un poco más allá del río. El corte va por donde menos se nota."""
    h, w = a.shape[:2]
    top, bottom = (np.asarray(bare(Image.fromarray(x))).astype(np.float32) for x in (a[:EDGE], a[-EDGE:]))
    # Un corte ondulado, como el borde de cualquiera de las manchas del suelo
    noise = cv2.GaussianBlur(np.random.default_rng(3).random((EDGE, w)).astype(np.float32), (0, 0), 9)
    cost = np.abs(top - bottom).sum(2) + 5000 * np.abs(noise - .5)
    cost[:4] = cost[-4:] = 1e6
    for x in range(1, w):
        c = np.pad(cost[:, x - 1], 1, constant_values=1e9)
        cost[:, x] += np.minimum(np.minimum(c[:-2], c[2:]) + 20, c[1:-1])
    cut = np.empty(w)
    cut[-1] = np.argmin(cost[:, -1])
    for x in range(w - 2, -1, -1):
        k = int(cut[x + 1]); near = range(max(0, k - 1), min(EDGE, k + 2))
        cut[x] = min(near, key=lambda r: cost[r, x] + 20 * (r != k))
    # El camino cambia de ancho poco a poco
    road = np.clip((130 - np.abs(np.arange(w) - w / 2)) / 40, 0, 1)
    cut, soft = cut * (1 - road) + EDGE / 2 * road, 3 + (EDGE - 5) * road
    mix = np.clip((np.arange(EDGE)[:, None] - cut) / soft + .5, 0, 1)[..., None]
    seam = bottom * (1 - mix) + top * mix
    return np.concatenate([a[mid:h - EDGE], seam.astype(np.uint8), a[EDGE:mid + OVER // 2 + 60]])

def stretched(a, first, tall):
    """Alarga el dibujo hasta que el río de abajo quede a `tall` px del comienzo, a costa del suelo liso: ni edificios, ni árboles, ni ríos cambian de forma"""
    h, w = a.shape[:2]
    river_at = h - OVER // 2 - 60
    small = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
    busy = cv2.GaussianBlur((cv2.GaussianBlur(small, (0, 0), 1.5) < 80).astype(np.float32), (0, 0), sigmaX=130, sigmaY=16)
    give = np.exp(-busy / .04) + .05
    give[:first + 10] = 0
    give[river_at - 110:] = 0
    give = cv2.GaussianBlur(give, (0, 0), sigmaX=60, sigmaY=8)
    give *= (tall - river_at) / give[:river_at].sum(0)
    give[river_at:] = 0
    to = np.arange(h)[:, None] + np.cumsum(give, 0)  # a dónde va cada fila, columna a columna
    n = round(h + tall - river_at)
    back = np.stack([np.interp(np.arange(n), to[:, x], np.arange(h)) for x in range(w)], 1).astype(np.float32)
    return cv2.remap(a, np.tile(np.arange(w, dtype=np.float32), (n, 1)), back, cv2.INTER_CUBIC), to

blur, roads = {}, {}
for f in sorted(src.glob('zona-*.png')):
    name = f.stem[5:]
    a = np.asarray(centred(Image.open(f).convert('RGB')))
    h, w = a.shape[:2]
    low, bridge = river(a)
    mid = low.mean()
    y, x = np.mgrid[:h, :w]
    # El puente, al centro, y el río, más llano: el movimiento se va apagando al alejarse de él
    t = np.clip(1 - np.maximum(0, np.abs(y - mid) - 90) / 260, 0, 1)
    t = t * t * (3 - 2 * t)
    a = warp(a, (bridge - w / 2) * (1 - ((x - w / 2) / (w / 2)) ** 2) * t, .65 * (smooth(low, 60) - mid) * t)
    low, bridge = river(a)
    mid = round(low.mean())
    im = Image.fromarray(a)
    xs, seen = road_of(im)
    skip = BANK.get(name, 24)
    whole = sewn(a, mid)
    # Se estira solo el suelo, para que quepan todas las cartas: del río hacia abajo y, al final, hasta el río otra vez
    start = OVER // 2 + 20
    whole, moved = stretched(whole, skip, TALL - OVER // 2 - start + skip)
    # Por encima de su orilla, el suelo se repite en espejo: lo tapa casi todo la zona anterior
    rows = np.arange(TALL)[:, None] - start + skip
    bank = low - mid + skip
    from_ = np.where(rows < bank, 2 * bank - rows, rows)
    whole = np.pad(whole, ((0, TALL), (0, 0), (0, 0)), 'edge')[np.clip(from_, 0, None).round().astype(int), np.arange(w)[None]].astype(np.float32)
    # La orilla de enfrente: una línea marrón y, debajo, nada
    y = np.arange(TALL)[:, None] - (TALL - OVER // 2 + smooth(low, 3) - mid)[None]
    shore = np.clip(np.minimum(y + 3, 5 - y), 0, 1) * (np.abs(np.arange(w) - w / 2) > 52) * (np.arange(TALL)[:, None] > TALL - OVER)
    whole = whole * (1 - shore[..., None]) + np.float32([74, 47, 27]) * shore[..., None]
    alpha = np.where(np.arange(TALL)[:, None] > TALL - OVER, np.clip(5 - y, 0, 1), 1) * 255
    done = Image.fromarray(np.dstack([whole, alpha]).clip(0, 255).astype(np.uint8), 'RGBA')

    # Para `road`, en data/route.ts. Con poco camino reconocido, mejor medirlo a mano
    xs = np.r_[xs[mid:h - EDGE], xs[-EDGE // 2:], xs[:EDGE // 2], xs[EDGE:mid]][:h - EDGE]
    at = lambda y: moved[y, round(xs[y])] + start - skip  # a dónde ha ido a parar cada punto del camino
    roads[name] = [[w // 2, OVER // 2], *([round(xs[y]), round(at(y))] for y in range(skip + 20, len(xs) - 30, 60)), [w // 2, TALL - OVER // 2]]
    print(f.stem, f'{seen:.0%}', 'puente', round(bridge), 'estirado', round((TALL - OVER // 2 - start + skip) / len(xs), 2))
    step = TALL // TILES
    for k in range(TILES):
        part = done.crop((0, k * step, w, TALL if k == TILES - 1 else (k + 1) * step + LAP))
        (part if k == TILES - 1 else part.convert('RGB')).save(out / f'{name}-{k + 1}.webp', quality=62, method=6)
    tiny = io.BytesIO()
    done.convert('RGB').crop((0, 0, w, TALL - OVER)).resize((12, 21), Image.BOX).save(tiny, 'WEBP', quality=50, method=6)
    blur[name] = 'data:image/webp;base64,' + base64.b64encode(tiny.getvalue()).decode()
Path('src/data/routeBlur.ts').write_text('/** Cada mapa de la Ruta en miniatura, hasta donde empieza el siguiente: se ve borroso mientras llega el de verdad. Lo escribe scripts/ruta.py */\nexport const BLUR: Record<string, string> = {\n' + ''.join(f"  {k}: '{v}',\n" for k, v in sorted(blur.items())) + '}\n')
# Los caminos medidos se escriben en su sitio
data = Path('src/data/route.ts')
text = data.read_text()
for name, road in roads.items():
    text = re.sub(rf"(id: '{name}'.*?road: )\[\[.*?\]\]", lambda m: m[1] + json.dumps(road), text, count=1, flags=re.S)
data.write_text(text)

THUMB = 230
for f in [*Path('public/covers').glob('t[01]*.webp'), *Path('public/subs').glob('t[01]*.webp')]:
    if 't01' <= f.stem[:3] <= 't13':
        ImageOps.fit(Image.open(f).convert('RGB'), (THUMB, THUMB), Image.LANCZOS).save(out / f'c-{f.stem}.webp', quality=78, method=6)

clouds = Image.open(src / 'nubes.png')
clouds.putalpha(clouds.getchannel('A').point(lambda v: max(0, min(255, round((v - 170) * 255 / 70)))))
for i in (0, 1):
    im = clouds.crop((0, i * clouds.height // 2, clouds.width, (i + 1) * clouds.height // 2))
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox())
    im.thumbnail((700, 700), Image.LANCZOS)
    im.save(out / f'nube-{i + 1}.webp', quality=84, method=6)

ANIMALS = 'gato mono perro oso rana vaca zorro cuervo pulpo ciervo tanuki caballo tortuga castillo torii pergamino'.split()
sheet = Image.open(src / 'animales.png')
s = sheet.width // 4
for i, name in enumerate(ANIMALS):
    im = sheet.crop((i % 4 * s, i // 4 * s, (i % 4 + 1) * s, (i // 4 + 1) * s))
    # Alrededor de cada figura hay un halo tenue: fuera
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 170) * 255 / 70)))))
    # Y los restos sueltos de las figuras de al lado, que tocan el borde de la celda
    px = np.asarray(im).copy()
    n, lab, stats, _ = cv2.connectedComponentsWithStats((px[..., 3] > 0).astype(np.uint8))
    for k in range(1, n):
        x, y, w, h, area = stats[k]
        if area < .02 * s * s and (x == 0 or y == 0 or x + w == s or y + h == s):
            px[lab == k] = 0
    im = Image.fromarray(px)
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 200)).getbbox())
    im.thumbnail((200, 200), Image.LANCZOS)
    if name == 'pergamino':
        continue
    if name == 'torii':  # el icono de la pestaña
        icon = Image.new('RGBA', (200, 200))
        icon.paste(im, ((200 - im.width) // 2, (200 - im.height) // 2))
        icon.save('public/icons/ruta.webp', quality=88, method=6)
        continue
    im.save(out / f'a-{name}.webp', quality=86, method=6)

roofs = np.asarray(Image.open(src / 'tejados.png').convert('RGBA')).copy()
if roofs[3, 3, 3] > 200:  # sin transparencia: fuera el fondo liso, desde los bordes
    flat = (np.abs(roofs[..., :3].astype(int) - roofs[3, 3, :3]).sum(2) < 90).astype('uint8')
    _, zone = cv2.connectedComponents(flat, connectivity=4)
    back = (zone == zone[3, 3]).astype('uint8')
    roofs[..., 3] = 255 - cv2.GaussianBlur(cv2.dilate(back, np.ones((3, 3), 'uint8')) * 255, (3, 3), 0)
rows = np.flatnonzero((roofs[..., 3] > 128).sum(1) > 8)
for name, part in zip(('vocab', 'grammar', 'test'), np.split(rows, np.flatnonzero(np.diff(rows) > 40) + 1)):
    im = Image.fromarray(roofs[part[0]:part[-1] + 1])
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox())
    if name == 'test':  # las tejas verdes, en dorado
        px = np.asarray(im).copy()
        hsv = cv2.cvtColor(px[..., :3], cv2.COLOR_RGB2HSV).astype(np.float32)
        tile = np.clip((hsv[..., 0] - 40) / 10, 0, 1) * np.clip((hsv[..., 1] - 20) / 25, 0, 1) * (hsv[..., 0] < 115)
        v = np.clip((hsv[..., 2:] / 255 - .12) / .38, 0, 1.15)
        gold = np.clip(np.float32([112, 62, 18]) + v * np.float32([140, 136, 44]), 0, 255)
        px[..., :3] = px[..., :3] * (1 - tile[..., None]) + gold * tile[..., None]
        im = Image.fromarray(px)
    im.thumbnail((360, 360), Image.LANCZOS)
    im.save(out / f't-{name}.webp', quality=86, method=6)
# El mapa sin mar: solo la tierra y sus islas, sin nubes ni olas
a = np.asarray(Image.open(src / 'japon.png').convert('RGB')).astype(np.float32)
far = np.linalg.norm(a - np.median(a[460:610, :300], axis=(0, 1)), axis=2)
n, lab, stats, _ = cv2.connectedComponentsWithStats((cv2.GaussianBlur(far, (0, 0), 1) > 45).astype(np.uint8))
land = np.isin(lab, [k for k in range(1, n) if stats[k][4] > 150 and np.median(a[lab == k][:, 2]) < 130]).astype(np.uint8)
edges, _ = cv2.findContours(land, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
land = cv2.erode(cv2.drawContours(land, edges, -1, 1, -1), np.ones((3, 3), np.uint8))  # sin el filo de mar
cut = Image.fromarray(np.dstack([a, cv2.GaussianBlur(land * 255., (0, 0), .8)]).astype(np.uint8), 'RGBA')
cut = cut.crop(cut.getbbox())
cut.save(src / 'tierra.webp', quality=84, method=6)
print('tierra', cut.size)
