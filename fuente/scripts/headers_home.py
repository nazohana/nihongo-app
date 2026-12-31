"""Dibujos de los headers de Home que no salen de una lámina entera: el animal de cada zona de la Ruta, las misiones semanales, «¿Qué te apetece estudiar?» y la práctica del N5 y del N4.
Uso: python3 scripts/headers_home.py <carpeta de los originales>  (necesita opencv-python-headless, scipy y fonttools; la letra es la Fredoka de public/fonts)
Salen en public/media (header, con la parte de arriba sin fondo) y en public/heads (cabecera de su página, 1200x900)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

src = Path(sys.argv[1])
SKY, FLOOR = (52, 101, 143), (37, 80, 118)
# Piezas que asoman por encima de la línea, centro del papel y su giro, medidos en las láminas
MISIONES, SHEET = [(1010, 95), (1260, 100), (1540, 100), (1715, 108)], [(1230, 60)]
PAPER, TILT = (1236, 121), 5
rng = np.random.default_rng(7)


def bare(im):
    """Quita el borde crema de pegatina que traen algunos: lo claro que toca el exterior."""
    a = np.asarray(im).astype(int)
    out = a[..., 3] < 128
    light = (a[..., :3].min(2) > 150) & ~out
    lab, _ = nd.label(light)
    rim = nd.binary_dilation(out, iterations=3)
    # Solo si rodea el dibujo entero: un copo o una nube crema también tocan el borde
    ids, n = np.unique(lab[rim & light], return_counts=True)
    if not len(ids) or n.max() < 1200:
        return im
    ring = nd.binary_dilation(np.isin(lab, ids[n > 1200]), iterations=1) | out
    alpha = nd.gaussian_filter((~ring).astype(float), .8) * 255
    return Image.fromarray(np.dstack([a[..., :3], np.minimum(alpha, a[..., 3])]).astype(np.uint8), 'RGBA')


def zone(im, name):
    im = bare(im)
    # El halo tenue de alrededor, fuera
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
    k = min(960 / im.width, 700 / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (1792, 768))
    half = min(500, im.width // 2 + 110)
    big = Image.new('L', (1792 * 2, 768 * 2))
    ImageDraw.Draw(big).ellipse([(1236 - half) * 2, 672 * 2, (1236 + half) * 2, 764 * 2], fill=255)
    floor = Image.new('RGBA', out.size, FLOOR + (255,))
    floor.putalpha(big.resize(out.size, Image.LANCZOS))
    out.alpha_composite(floor)
    out.alpha_composite(im, (1236 - im.width // 2, 726 - im.height))
    out.save(f'public/media/zona-{name}.webp', quality=86, method=6)
    # Su miniatura, para la lista de zonas
    card = Image.new('RGBA', (768, 768), SKY + (255,))
    card.alpha_composite(out.crop((1236 - 384, 0, 1236 + 384, 768)))
    card.convert('RGB').resize((400, 400), Image.LANCZOS).save(f'public/cards/zona-{name}.webp', quality=80, method=6)


# Primero las láminas de dos: la de una sola zona es un dibujo rehecho y manda (zonas-edo.png, al estilo de la Ruta)
for f in sorted(src.glob('zonas-*.png'), key=lambda f: -f.stem.count('-')):
    im, names = Image.open(f).convert('RGBA'), f.stem.split('-')[1:]
    if len(names) == 1:
        zone(im, names[0])
        continue
    # Se parte por la columna más vacía cerca del centro
    ink = (np.asarray(im)[..., 3] > 60).sum(0)
    mid = im.width // 2 - 150 + int(ink[im.width // 2 - 150:im.width // 2 + 150].argmin())
    zone(im.crop((0, 0, mid, im.height)), names[0])
    zone(im.crop((mid, 0, im.width, im.height)), names[1])


def unlocking():
    """«Desbloquea nuevas misiones»: el gato y la misión que levita (desbloqueo.png, ya sin fondo), sobre el suelo; y suelto, para la ventana de pago."""
    im = Image.open(src / 'desbloqueo.png').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 * (v > 60)).getbbox())
    small = im.copy()
    small.thumbnail((720, 720), Image.LANCZOS)
    small.save('public/media/desbloqueo-suelto.webp', quality=86, method=6)
    k = min(980 / im.width, 722 / im.height)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    out, big = Image.new('RGBA', (1792, 768)), Image.new('L', (1792 * 2, 768 * 2))
    ImageDraw.Draw(big).ellipse([720 * 2, 676 * 2, 1752 * 2, 760 * 2], fill=255)
    floor = Image.new('RGBA', out.size, (49, 37, 84, 255))
    floor.putalpha(big.resize(out.size, Image.LANCZOS))
    out.alpha_composite(floor)
    out.alpha_composite(im, (1236 - im.width // 2, 728 - im.height))
    out.save('public/media/desbloqueo.webp', quality=86, method=6)


if (src / 'desbloqueo.png').exists():
    unlocking()


def popped(a, line, keep, low=26, high=60):
    """La lámina con la parte de encima de la línea sin fondo: ahí solo quedan las piezas que pasan por los puntos `keep`."""
    a = a.astype(np.float32)
    n = line + 5
    bg = np.median(a[:n, :600], axis=(0, 1))
    dist = np.linalg.norm(a[:n] - bg, axis=2)
    solid = nd.binary_opening(dist > (low + high) / 2, iterations=2)
    solid = nd.binary_fill_holes(np.vstack([solid, np.ones((1, solid.shape[1]), bool)]))[:-1]
    lab, _ = nd.label(solid)
    shape = np.isin(lab, [lab[y, x] for x, y in keep if lab[y, x]])
    alpha = np.where(nd.binary_erosion(shape, iterations=2, border_value=1), 1, np.clip((dist - low) / (high - low), 0, 1)) * nd.binary_dilation(shape, iterations=2)
    rgb = np.clip((a[:n] - bg * (1 - alpha[..., None])) / np.maximum(alpha, .3)[..., None], 0, 255)
    out = np.dstack([a, np.full(a.shape[:2], 255)])
    out[:n] = np.dstack([np.where(alpha[..., None] > 0, rgb, a[:n]), alpha * 255])
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def without(a, *spots, r=34):
    """Tapa con el fondo de al lado los adornos que cortaría la línea."""
    a = a.copy()
    for x, y in spots:
        a[max(0, y - r):y + r, x - r:x + r] = a[max(0, y - r):y + r, 300:300 + 2 * r]
    return a


def head(im, name, left):
    """Cabecera de su página: 1200x900, el dibujo entero y el fondo prolongado por arriba."""
    a = np.asarray(im.convert('RGB').crop((left, 0, 1792, 768)))
    w = 1200
    h = round(a.shape[0] * w / a.shape[1])
    art = Image.fromarray(a).resize((w, h), Image.LANCZOS)
    top = np.asarray(im.convert('RGB').crop((20, 20, 520, 240)).resize((w, 528), Image.LANCZOS))
    out = Image.fromarray(top).resize((w, 900))
    mask = Image.fromarray(np.clip(np.arange(h)[:, None] * 32, 0, 255).astype(np.uint8).repeat(w, 1))
    out.paste(art, (0, (900 - h) // 2), mask)
    out.save(f'public/heads/{name}.webp', quality=82, method=6)


im = Image.open(src / 'misiones.png').convert('RGB')
popped(without(np.asarray(im), (846, 110)), 105, MISIONES).save('public/media/misiones.webp', quality=86, method=6)
head(im, 'misiones', 700)

# «¿Qué te apetece estudiar?»: asoma la torre de libros. Al fondo se le da el color del módulo (--bg-top, en reels.css)
a = np.asarray(Image.open(src / 'estudiar.png').convert('RGB')).astype(int)
a = np.clip(a + np.array([123, 31, 56]) - np.median(a[:, :600], axis=(0, 1)).astype(int), 0, 255).astype(np.uint8)
popped(a, 95, [(1230, 60)], 14, 34).save('public/media/estudiar.webp', quality=86, method=6)

# Alfabetos: asoma la varilla del pergamino. Un resto de dedo suelto bajo el brazo del niño se tapa con el fondo
im = Image.open(src / 'alfabetos.png').convert('RGB')
a = np.asarray(im).copy()
a[450:480, 1052:1090] = np.where((a[450:480, 1052:1090].max(2) > 125)[..., None], a[450:480, 700:738], a[450:480, 1052:1090])
im = Image.fromarray(a)
popped(a, 110, [(1300, 100)], 12, 30).save('public/media/alfabetos.webp', quality=86, method=6)
head(im, 'alfabetos', 700)

import cv2
from fontTools.ttLib import TTFont
f = TTFont('public/fonts/fredoka.woff2')
f.flavor = None
f.save('/tmp/fredoka.ttf')
plain = Image.open(src / 'practica.png').convert('RGB')
for level in ('N5', 'N4'):
    # El nivel, pintado a mano en el papel: girado como él y con su mismo grano
    big = Image.new('L', (1000, 600))
    font = ImageFont.truetype('/tmp/fredoka.ttf', 330)
    try:
        font.set_variation_by_axes([700])
    except OSError:
        pass
    ImageDraw.Draw(big).text((500, 300), level, font=font, fill=255, anchor='mm')
    big = big.rotate(TILT, resample=Image.BICUBIC).resize((500, 300), Image.LANCZOS)
    a = np.asarray(plain).astype(np.float32)
    ink = np.zeros(a.shape[:2], np.float32)
    x, y = PAPER
    top = max(0, 150 - y)
    ink[max(0, y - 150):y + 150, x - 250:x + 250] = np.asarray(big)[top:] / 255
    worn = np.clip(1.05 - np.clip(nd.gaussian_filter(rng.standard_normal(ink.shape), 1.1) * 3.2 - 1.15, 0, .5), 0, 1)
    grain = a.mean(2) - cv2.GaussianBlur(a.mean(2), (0, 0), 8)
    ink = (ink * worn)[..., None]
    a = np.clip(a * (1 - ink) + (np.float32([205, 62, 38]) + grain[..., None]) * ink, 0, 255)
    popped(without(a, (1000, 130), (1606, 146)), 130, SHEET).save(f'public/media/practica-{level.lower()}.webp', quality=86, method=6)
    head(Image.fromarray(a.astype(np.uint8)), f'practica-{level.lower()}', 700)
