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
