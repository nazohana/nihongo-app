"""Llama triste de la racha (icons/racha-triste.webp): la de la lámina, congelada: azul hielo, borde de escarcha, carámbanos y copos.
La forma, la carita y el tamaño son los de siempre, iguales a los de racha.webp.
Desde fuente/: python3 scripts/racha_triste.py <carpeta con lamina-1.png> (original en /mnt/project-files/nihongo-app/iconos)"""
import sys
import cv2
import numpy as np
from PIL import Image

K = 4  # se trabaja a cuatro veces el tamaño de la lámina
im = Image.open(f'{sys.argv[1]}/lamina-1.png').convert('RGBA')
im.putalpha(im.getchannel('A').point(lambda a: 0 if a < 60 else a))
im = im.crop((im.width // 3, 0, im.width * 2 // 3, im.height // 3))
im = im.crop(im.getbbox())
im = im.resize((im.width * K, im.height * K), Image.LANCZOS)
a = np.asarray(im).astype(np.float32)
rgb, alpha = a[..., :3], a[..., 3]
h, w = alpha.shape
yy, xx = np.mgrid[:h, :w].astype(np.float32)
lum = rgb @ np.float32([.3, .59, .11])

# Cada zona por su color: a cuál de los del dibujo se parece más
KEYS = np.float32([(64, 33, 15), (165, 112, 98), (235, 175, 45), (250, 226, 182), (240, 130, 130), (45, 100, 165)])
INK, FILL, GOLD, CREAM, PINK, TEAR = range(6)
zone = np.argmin(((rgb[:, :, None] - KEYS) ** 2).sum(-1), -1)
soft = lambda m, s=2.2: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)[..., None]
biggest = lambda m: (lambda n, l, s, _: l == 1 + np.argmax(s[1:, 4]))(*cv2.connectedComponentsWithStats(m.astype(np.uint8)))


def fill_holes(m):
    c, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return cv2.drawContours(np.zeros((h, w), np.uint8), c, -1, 1, -1).astype(bool)


inner = fill_holes(biggest((zone != INK) & (alpha > 200)))              # todo lo de dentro del contorno
heart = fill_holes(biggest(cv2.erode(((zone == CREAM) & inner).astype(np.uint8), np.ones((9, 9))) > 0))
heart = cv2.dilate(heart.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))) > 0  # la llama de la cara
dist = cv2.distanceTransform(inner.astype(np.uint8), cv2.DIST_L2, 5)
body = inner & ~heart

# Azul hielo: claro arriba y más hondo abajo, con las olas y el grano del dibujo
t = np.clip(yy / h, 0, 1)[..., None]
ice = np.float32([150, 216, 246]) * (1 - t) + np.float32([52, 134, 206]) * t
grain = lum - cv2.GaussianBlur(lum, (0, 0), 30)
ice = ice + np.where(zone == FILL, np.clip(grain, -22, 22), 0)[..., None] * 1.1
face = np.float32([232, 246, 253]) + np.clip(lum - 226, -14, 14)[..., None] * .6
ink = np.float32([24, 50, 88]) + np.clip(lum - 38, -12, 12)[..., None] * .5

out = ink
out = out * (1 - soft(inner)) + ice * soft(inner)
out = out * (1 - soft(heart)) + face * soft(heart)
edge = heart & (cv2.erode(heart.astype(np.uint8), np.ones((3, 3)), iterations=5) == 0)
out = out * (1 - soft(edge)) + np.float32([255, 255, 255]) * soft(edge)
core = cv2.erode(heart.astype(np.uint8), np.ones((3, 3)), iterations=9) > 0
for z, col in ((PINK, (236, 150, 178)), (TEAR, (38, 112, 190)), (INK, (24, 50, 88))):
    m = soft(core & (zone == z), 1.6)
    out = out * (1 - m) + np.float32(col) * m

# Escarcha: el filete, en blanco, y carámbanos que cuelgan de cada borde que mira hacia arriba
WHITE, SHADE = np.float32([250, 254, 255]), np.float32([112, 186, 230])
rim = inner & (dist < 17)
drip = np.full(w, 30, np.float32)
x = 0
for i in range(99):
    wide, long = [(54, 118), (40, 62), (62, 150), (44, 80), (50, 104), (38, 56)][i % 6]
    if x >= w: break
    u = np.abs(np.arange(w) - x - wide / 2) / (wide / 2)
    drip = np.maximum(drip, np.where(u < 1, 30 + long * np.clip(1 - u, 0, 1) ** .8, 0))
    x += wide
top = np.zeros((h, w), np.float32)
for c in range(w):  # distancia de cada punto al borde que tiene justo encima
    col = inner[:, c]
    idx = np.where(col, np.arange(h), 0)
    start = np.maximum.accumulate(np.where(~col, np.arange(h), -1))
    top[:, c] = np.where(col, idx - start, 0)
frost = body & (rim | (top < drip))
frost = cv2.GaussianBlur(frost.astype(np.float32), (0, 0), 4) > .5
shadow = np.roll(frost, (9, 5), (0, 1)) & body & ~frost
out = out * (1 - soft(shadow, 2) * .75) + SHADE * soft(shadow, 2) * .75
out = out * (1 - soft(frost, 1.8)) + WHITE * soft(frost, 1.8)

# Copos sobre el azul
flakes = np.zeros((h, w), np.uint8)
for cx, cy, r in ((.20, .66, 46), (.83, .73, 40)):
    cx, cy = cx * w, cy * h
    for k in range(6):
        d = np.array([np.cos(np.pi * k / 3 + .52), np.sin(np.pi * k / 3 + .52)]); n = np.array([-d[1], d[0]])
        p = np.array([cx, cy])
        line = lambda a, b: cv2.line(flakes, tuple(int(v) for v in a), tuple(int(v) for v in b), 255, 9, cv2.LINE_AA)
        line(p, p + d * r)
        for s in (1, -1): line(p + d * r * .55, p + d * r * .85 + n * s * r * .3)
f = (flakes / 255. * body)[..., None]
out = out * (1 - f) + WHITE * f

art = Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8), 'RGBA')
art.thumbnail((248, 248), Image.LANCZOS)
icon = Image.new('RGBA', (256, 256))
icon.paste(art, ((256 - art.width) // 2, (256 - art.height) // 2))
icon.save('public/icons/racha-triste.webp', quality=92)
