"""Dibujos de los headers de Temas con la parte de arriba sin fondo, para que asomen por encima del módulo.
Uso: python3 scripts/headers_sobresalen.py <carpeta de los originales>  (necesita opencv-python-headless y scipy)
Por encima de la línea solo queda el dibujo; la línea de cada uno, en tanto por uno del ancho, es --line en components/weekly.css."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src = Path(sys.argv[1])
GAP = 5  # por debajo de la línea también va sin fondo, para que se vea el borde del módulo


def load(f):
    return np.asarray(Image.open(src / f).convert('RGB')).astype(np.float32)


def cut(a, line, low, high, keep=lambda lab: lab > 0, apart=lambda d: np.linalg.norm(d, axis=2)):
    """Quita el fondo liso de encima de la línea: transparente si se parece al color de alrededor (`low`), opaco desde `high`. `apart`: cuánto se aleja un color del fondo."""
    n = line + GAP
    bg = np.median(a[:n, :600], axis=(0, 1))
    dist = apart(a[:n] - bg)
    solid = nd.binary_opening(dist > (low + high) / 2, iterations=2)
    solid = nd.binary_fill_holes(np.vstack([solid, np.ones((1, solid.shape[1]), bool)]))[:-1]
    lab, _ = nd.label(solid)
    shape = keep(lab) & solid
    near = nd.binary_dilation(shape, iterations=2)
    alpha = np.where(nd.binary_erosion(shape, iterations=2, border_value=1), 1, np.clip((dist - low) / (high - low), 0, 1)) * near
    rgb = np.clip((a[:n] - bg * (1 - alpha[..., None])) / np.maximum(alpha, .3)[..., None], 0, 255)
    out = np.dstack([a, np.full(a.shape[:2], 255)])
    out[:n] = np.dstack([np.where(alpha[..., None] > 0, rgb, a[:n]), alpha * 255])
    return out


def save(out, name):
    Image.fromarray(out.astype(np.uint8), 'RGBA').save(f'public/media/{name}.webp', quality=86, method=6)
    print(name, out.shape)


def biggest(*spots):
    """Solo las piezas que pasan por esos puntos (x, y)."""
    return lambda lab: np.isin(lab, [lab[y, x] for x, y in spots if lab[y, x]])


# Japón: asoman el travesaño del torii, el farolillo y la punta de la nube
save(cut(load('misiones/cabecera-japon.png'), 94, 25, 70, biggest((1000, 65), (830, 90))), 'japon')
# Historietas: asoma la página (y la punta del estallido); las estrellas y los rayos de esa franja se quitan
save(cut(load('historietas/banner.png'), 140, 30, 80, biggest((1300, 120), (928, 138))), 'historietas')

# Examen N5: asoma la copa. Los dos brillos blancos junto a su asa son un fallo del original
a = load('examenes/header-n5.png')
bg = np.median(a[:300, :600], axis=(0, 1))
for box in (a[18:41, 1044:1072], a[52:114, 984:1014]):
    box[nd.binary_dilation(box.min(2) > 105, iterations=6) & (box[..., 2] > 45)] = bg
out = cut(a, 130, 25, 60, biggest((1160, 90)))
hole = (slice(60, 122), slice(1036, 1080))  # el hueco del asa, también sin fondo
out[hole][..., 3] = np.clip((np.linalg.norm(a[hole] - bg, axis=2) - 25) / 35, 0, 1) * 255
save(out, 'examen-n5')
# Examen N4: asoman la bandera y el pelo del niño. La estrella que cortaría la línea se quita
a = load('examenes/header-n4.png')
y, x = np.ogrid[-40:40, -40:40]
soft = np.clip((40 - np.hypot(x, y)) / 10, 0, 1)[..., None]
a[98:178, 978:1058] += (a[98:178, 890:970] - a[98:178, 978:1058]) * soft
save(cut(a, 120, 18, 36, biggest((1420, 80), (1210, 110))), 'examen-n4')

# Vocabulario: asoman los dos bocadillos
# Su contorno marrón es tan oscuro como el fondo oliva: lo separa que tira a rojo
save(cut(load('vocabulario/header.png'), 110, 26, 52, biggest((1060, 60), (1545, 60)), lambda d: np.maximum(np.linalg.norm(d, axis=2), (d[..., 0] - d[..., 1]) * 2.4)), 'vocabulario')

# Comienza aquí tu aprendizaje (hasta la v283, el de japonés de guerrilla): asoman la libreta y la cabeza del niño; las estrellas y los rayos de esa franja se quitan
# El original es verde. El marrón es tan oscuro como ese fondo: lo que los separa es que tira a rojo
a = load('guerrilla/header.png')
out = cut(a, 200, 14, 34, biggest((1030, 80), (1210, 180)), lambda d: d[..., 0] - d[..., 1])
# Pasa a los colores de «Conoce más sobre Japón»: el fondo (--bg-top de weekly.css), con su grano, el suelo y la estrella rosa, en dorado
SKY, FLOOR = np.float32([18, 44, 77]), np.float32([37, 58, 92])
bg = np.median(a[:200, :600], axis=(0, 1))
d = a - bg
far = np.maximum(d[..., 0] - d[..., 1], (np.linalg.norm(d, axis=2) - 14) * .7)
ink = np.clip((far - 8) / 24, 0, 1)
y, x = np.ogrid[:a.shape[0], :a.shape[1]]
ink[((x - 1227) / 466) ** 2 + ((y - 692) / 38) ** 2 < 1] = 1
floor = ((x - 1227) / 480) ** 2 + ((y - 692) / 44) ** 2 < 1
ink = ink[..., None]
own = np.clip((a - bg * (1 - ink)) / np.maximum(ink, .3), 0, 255)
star = (slice(230, 292), slice(888, 946))
own[star] = np.float32([222, 163, 58]) + (own[star].mean(2, keepdims=True) - own[star].mean()) * .3
# Del suelo, lo verde: lo demás son los pies
green = np.clip((own[..., 1] - own[..., 0] + 2) / 10, 0, 1)[..., None] * floor[..., None]
own = own * (1 - green) + (FLOOR + (own - np.float32([115, 129, 48])).mean(2, keepdims=True) * .6) * green
low = 200 + GAP
grain = d.mean(2, keepdims=True) * .8
out[low:, :, :3] = np.clip(own * ink + (SKY + grain) * (1 - ink), 0, 255)[low:]
save(out, 'parada')

# Sigue tu ruta: el mapa de Japón entero y pequeño, en medio de lo que se ve en el móvil, entre nubes y sin fondo; asoma el norte
wide = Image.new('RGBA', (1792, 768))
land = Image.open(src / 'ruta/tierra.webp').convert('RGBA')
land = land.resize((round(land.width * 744 / land.height), 744), Image.LANCZOS)
for f, x, y, w in (('nube-1', 560, 190, 330), ('nube-2', 1400, 300, 360)):
    c = Image.open(f'public/ruta/{f}.webp').convert('RGBA')
    wide.alpha_composite(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS), (x, y))
wide.alpha_composite(land, (1150 - land.width // 2, 8))
c = Image.open('public/ruta/nube-1.webp').convert('RGBA')
wide.alpha_composite(c.resize((400, round(c.height * 400 / c.width)), Image.LANCZOS), (1180, 600))
save(np.asarray(wide), 'ruta')

# Cabeceras de las secciones de Home, a 4:3: el grupo de cada dibujo, con su fondo
for f, name, x in (('misiones/cabecera-japon.png', 'japon', 730), ('canciones/banner.png', 'karaoke', 740), ('historietas/banner.png', 'historietas', 740),
                   ('examenes/header-n5.png', 'examen-n5', 720), ('examenes/header-n4.png', 'examen-n4', 740), ('vocabulario/header.png', 'vocabulario', 768)):
    a = load(f)
    if name == 'examen-n5':  # sin los dos brillos del asa, que son un fallo del original
        bg = np.median(a[:300, :600], axis=(0, 1))
        for box in (a[18:41, 1044:1072], a[52:114, 984:1014]):
            box[nd.binary_dilation(box.min(2) > 105, iterations=6) & (box[..., 2] > 45)] = bg
    im = Image.fromarray(a.astype(np.uint8))
    w = round(im.height * 4 / 3)
    im.crop((min(x, im.width - w), 0, min(x, im.width - w) + w, im.height)).resize((1200, 900), Image.LANCZOS).save(f'public/heads/{name}.webp', quality=84, method=6)

# Japonés de guerrilla: asoman el pelo y el puño del niño y la cabeza de la niña, que van en avión
save(cut(load('ruta/cabecera-avion.png'), 185, 25, 70, biggest((1130, 150), (1290, 175))), 'guerrilla')

# Gangas de la tienda: asoma el toldo del puesto. header.png es el dibujo original (v1.png) bajado 8 px, para que quepa el borde del tejado, y con una línea que cierra el puesto por abajo
save(cut(load('gangas/header.png'), 98, 25, 70, biggest((1300, 25), (900, 70), (1700, 70))), 'gangas')

# Karaoke: el niño, un 22% más grande desde los pies, asoma con el pelo y el puño; lo demás empieza en la línea
a = load('canciones/banner.png').astype(np.uint8)
X, Y, S, FEET, TOP = 1060, 30, 1.22, (1240, 722), 80
m = np.zeros(a.shape[:2], np.float32)
raw = np.asarray(Image.open(src / 'canciones/banner-mascara-nino.png').convert('L')).astype(np.float32) / 255
m[Y:Y + raw.shape[0], X:X + raw.shape[1]] = raw
lab, _ = nd.label(m > .6)
boy = nd.binary_dilation(lab == lab[500, 1240], iterations=1)
m = np.clip((m - .55) / .35, 0, 1) * boy
hole = nd.binary_dilation(boy, iterations=5)
small = cv2.resize(a, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
fill = cv2.inpaint(small, cv2.resize(hole.astype(np.uint8), small.shape[1::-1], interpolation=cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA)
fill = cv2.resize(fill, a.shape[1::-1], interpolation=cv2.INTER_CUBIC).astype(np.float32)
grain = a[600:700, 1210:1260].astype(np.float32)  # grano del papel, del foco claro
grain -= grain.mean((0, 1))
fill += np.random.default_rng(1).normal(0, max(2, grain.std() * .5), a.shape[:2])[..., None]
soft = nd.gaussian_filter(hole.astype(np.float32), 1.5)[..., None]
back = a * (1 - soft) + fill * soft
M = np.float32([[S, 0, FEET[0] * (1 - S)], [0, S, FEET[1] * (1 - S) + TOP]])
size = (a.shape[1], a.shape[0] + TOP)
pre = cv2.warpAffine(a.astype(np.float32) * m[..., None], M, size, flags=cv2.INTER_CUBIC)
al = np.clip(cv2.warpAffine(m, M, size, flags=cv2.INTER_CUBIC), 0, 1)[..., None]
base = np.zeros((size[1], size[0], 4), np.float32)
base[TOP + GAP:] = np.dstack([back[GAP:], np.ones(a.shape[:2])[GAP:]])
alpha = al[..., 0] + base[..., 3] * (1 - al[..., 0])
rgb = np.clip((pre + base[..., :3] * base[..., 3:] * (1 - al)) / np.maximum(alpha, .01)[..., None], 0, 255)
save(np.dstack([rgb, alpha * 255]), 'karaoke')

# Práctica de los exámenes: el niño estudiando, la primera viñeta de su portada
for name in ('exam', 'exam-n4'):
    Image.open(f'public/covers/{name}.webp').convert('RGB').crop((28, 30, 350, 690)).save(f"public/covers/{name.replace('exam', 'practica')}.webp", quality=86, method=6)
