"""Ilustraciones de la pestaña «Ruta»: el mapa de Japón, el de cada zona y sus animales.
Uso: python3 scripts/ruta.py <carpeta de los originales>  (nihongo-app/ruta)
- japon.png → <originales>/tierra.webp (sin mar), que usa headers_sobresalen.py para «Sigue tu ruta»
- zona-<id>.png (1024x1536, con el camino entrando y saliendo por el centro) → public/ruta/<id>-1.webp, -2 y -3, de arriba abajo, con PAD más de suelo por arriba y por abajo, para unirla con las vecinas
- los dibujos de las cartas (public/covers y public/subs) → public/ruta/c-<id>.webp, en pequeño, que es como se ven
- nubes.png (dos nubes sin fondo, una encima de otra) → public/ruta/nube-1.webp y nube-2.webp: tapan la unión entre zonas
- animales.png (4x4, ya sin fondo) → public/ruta/a-<animal>.webp
- tejados.png (tres, de arriba abajo, sobre fondo liso) → public/ruta/t-vocab.webp, t-grammar.webp y t-test.webp: el remate de cada carta
Una zona nueva necesita su camino medido sobre el dibujo: `road`, en src/data/route.ts."""
import base64
import io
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
        out[y] = a[y, np.clip(np.arange(im.width) - move, 0, im.width - 1)]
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

# Cada mapa va en TILES trozos, para que lo que se ve llegue antes; cada uno repite LAP filas del siguiente, para que no asome una raya entre ellos (src/lib/routeArt.ts)
TILES, LAP = 3, 4
blur = {}
PAD, EDGE = 195, 65  # en los bordes solo hay suelo y camino recto: se repiten sus últimos EDGE px, en espejo
for f in src.glob('zona-*.png'):
    im = centred(Image.open(f).convert('RGB'))
    w, h = im.size
    xs, seen = road_of(im)
    # Para `road`, en data/route.ts. Con poco camino reconocido, mejor medirlo a mano
    print(f.stem, f'{seen:.0%}', [[w // 2, 0], *([round(xs[y]), y + PAD] for y in range(20, h, 60)), [w // 2, h + 2 * PAD]])
    tall = Image.new('RGB', (w, h + 2 * PAD))
    tall.paste(im, (0, PAD))
    top, bottom = im.crop((0, 0, w, EDGE)), im.crop((0, h - EDGE, w, h))
    top, bottom = bare(top), bare(bottom)
    for k in range(PAD // EDGE):
        flip = (lambda t: ImageOps.flip(t)) if k % 2 == 0 else (lambda t: t)
        tall.paste(flip(top), (0, PAD - (k + 1) * EDGE))
        tall.paste(flip(bottom), (0, PAD + h + k * EDGE))
    step = tall.height // TILES
    for k in range(TILES):
        tall.crop((0, k * step, w, min(tall.height, (k + 1) * step + LAP))).save(out / f'{f.stem[5:]}-{k + 1}.webp', quality=62, method=6)
    tiny = io.BytesIO()
    tall.resize((12, 22), Image.BOX).save(tiny, 'WEBP', quality=50, method=6)
    blur[f.stem[5:]] = 'data:image/webp;base64,' + base64.b64encode(tiny.getvalue()).decode()
Path('src/data/routeBlur.ts').write_text('/** Cada mapa de la Ruta en miniatura: se ve borroso mientras llega el de verdad. Lo escribe scripts/ruta.py */\nexport const BLUR: Record<string, string> = {\n' + ''.join(f"  {k}: '{v}',\n" for k, v in sorted(blur.items())) + '}\n')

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
    im.thumbnail((360, 360), Image.LANCZOS)
    im.save(out / f't-{name}.webp', quality=86, method=6)
# El mapa sin mar, para el header «Sigue tu ruta»: solo la tierra y sus islas, sin nubes ni olas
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
