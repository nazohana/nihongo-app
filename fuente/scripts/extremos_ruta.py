"""Los dos extremos del mapa de la Ruta, con su mismo suelo y trazo: el pie (la otra orilla del río de Edo, detrás del botón), las nubes que lo cierran por debajo del botón y la cima (el horizonte, sobre la última zona).
Uso: python3 scripts/extremos_ruta.py <carpeta de los originales>  (pie.png, entero, con el camino recto por el centro; nubes.png y cima.png, de lado a lado y sin fondo; nihongo-app/ruta/extremos)"""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from suelo import ground

src = Path(sys.argv[1])
W = 1240


def road(a):
    """Centra el camino y lo deja del ancho del del mapa (60 px a cada lado del centro)"""
    h, w = a.shape[:2]
    soft = cv2.GaussianBlur(a, (0, 0), 5).astype(int)
    tone = np.median(soft[:, w // 2 - 10:w // 2 + 10], (0, 1))
    same = np.abs(soft - tone).sum(2) < 60
    left, right = np.array([(w // 2 - np.argmin(r[w // 2::-1]), w // 2 + np.argmin(r[w // 2:])) for r in same]).T
    ys, ends = np.arange(h), []
    for side in (left, right):
        ok = np.abs(side - w / 2) < w * .09
        for _ in range(4):
            fit = np.polyval(np.polyfit(ys[ok], side[ok], 2), ys)
            ok = np.abs(side - fit) < 9
        ends.append(fit)
    l, r = ends
    print('camino, de', round(l[0]), round(r[0]), 'a', round(l[-1]), round(r[-1]))
    x = np.arange(w)
    back = np.stack([np.interp(x, [0, w / 2 - 190, w / 2 - 60, w / 2 + 60, w / 2 + 190, w], [0, w / 2 - 190, l[y], r[y], w / 2 + 190, w]) for y in ys]).astype(np.float32)
    return cv2.remap(a, back, np.tile(ys.astype(np.float32)[:, None], (1, w)), cv2.INTER_CUBIC)


pie = Image.open(src / 'pie.png').convert('RGB')
# El borde del papel viene gastado
pie = np.asarray(pie.crop((14, 10, pie.width - 14, pie.height - 14)).resize((W, round((pie.height - 24) * W / (pie.width - 28))), Image.LANCZOS))
pie = road(pie)
# Más suelo por arriba, con un trozo de más abajo, para que la montaña no quede bajo el río
MORE, FROM, SEAM = 130, 610, 26
extra, mix = pie[FROM:FROM + MORE + SEAM].astype(float), np.linspace(0, 1, SEAM)[:, None, None]
seam = extra[MORE:] * (1 - mix) + pie[:SEAM] * mix
pie = np.concatenate([extra[:MORE], seam, pie[SEAM:]]).clip(0, 255).astype(np.uint8)
# El grano, algo más suave y más claro, como el suelo de Edo, para que no se note el paso de uno a otro
pie = cv2.addWeighted(pie, .5, cv2.bilateralFilter(pie, 9, 45, 5), .5, 0)
pie = (pie * 1.06).clip(0, 255).astype(np.uint8)
Image.fromarray(pie[:1100]).save('public/ruta/pie.webp', quality=58, method=6)
print('pie', pie[:1100].shape)

for name in ('nubes', 'cima'):
    im = Image.open(src / f'{name}.png').convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, (v - 60) * 255 // 150))))
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()
    im = im.crop((max(x0, 6), y0, min(x1, im.width - 6), y1 - (14 if name == 'nubes' else 0)))
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(f'public/ruta/{name}.webp', quality=74, method=6)
    a = im.getchannel('A')
    print(name, im.size, 'borde de arriba y de abajo en x=0, centro y final:', [(a.crop((x, 0, x + 1, im.height)).getbbox() or (0,) * 4)[1::2] for x in (0, 310, 620, 930, 1239)])

# Y sus lados, para las pantallas más anchas que el mapa (las nubes de abajo se repiten en espejo, ya en la app)
pie = pie[:235].astype(np.float32)
hole = np.zeros(pie.shape[:2], 'uint8')
hole[136:, 40:560] = 1
pie = ground(pie, hole, hole).clip(0, 255).astype(np.uint8)
turn = 540
at = np.arange(W) % (2 * turn)
at = W - 1 - np.where(at < turn, at, 2 * turn - 1 - at)
for side, a in (('der', pie[:, at]), ('izq', pie[:, ::-1][:, at][:, ::-1])):
    Image.fromarray(a).save(f'public/ruta/pie-{side}.webp', quality=58, method=6)

# El horizonte: las nubes de la cima en espejo y, detrás, otros cerros (cima-lados.png, sobre verde), que empiezan a la altura a la que acaban los suyos: ni el Fuji ni la pagoda se repiten
cima = np.asarray(Image.open('public/ruta/cima.webp').convert('RGBA')).astype(np.float32)
high = len(cima)
# Por dónde va, más o menos, el contorno de arriba de las nubes; luego se ajusta a la línea oscura
LINE = [(0, 167), (25, 163), (50, 170), (75, 180), (95, 196), (120, 192), (145, 198), (165, 175), (185, 158), (205, 152), (235, 155), (260, 172), (285, 185), (310, 205), (325, 220), (335, 205), (350, 195), (365, 185), (385, 172), (410, 167), (440, 170), (465, 185), (475, 205), (480, 228), (505, 225), (535, 230), (572, 236), (585, 205), (605, 180), (635, 170), (665, 166), (695, 175), (715, 188), (745, 190), (768, 200), (778, 183), (800, 170), (830, 165), (860, 175), (880, 190), (900, 200), (920, 210), (932, 228), (962, 248), (970, 230), (985, 220), (1005, 215), (1020, 200), (1045, 190), (1080, 186), (1105, 190), (1125, 205), (1145, 210), (1165, 202), (1185, 196), (1240, 200)]
near = np.interp(np.arange(W), *zip(*LINE))
cost = cv2.GaussianBlur(cima[..., :3].mean(2), (0, 0), 1.2) + 9 * np.maximum(0, np.abs(np.arange(high)[:, None] - near) - 7)
best, back = cost[:, 0].copy(), []
for x in range(1, W):
    steps = np.stack([np.roll(best, d) + abs(d) * 2 for d in range(-7, 8)])
    back.append(steps.argmin(0) - 7)
    best = steps.min(0) + cost[:, x]
row = [int(best[60:300].argmin()) + 60]
for b in back[::-1]:
    row.append(row[-1] - b[row[-1]])
clouds = cima.copy()
clouds[..., 3] *= np.clip(np.arange(high)[:, None] - np.array(row[::-1]) + 3, 0, 1)
strip = np.asarray(Image.open(src / 'cima-lados.png').convert('RGB')).astype(np.float32)
r, g, b = strip.transpose(2, 0, 1)
seen = np.clip((70 - (g - np.maximum(r, b))) / 40, 0, 1)
strip[..., 1] = np.minimum(g, np.maximum(r, b) + 12)
# Los colores apagados y el trazo limpio de la cima
strip = cv2.bilateralFilter(strip, 7, 40, 4)
lab = cv2.cvtColor(strip / 255, cv2.COLOR_RGB2LAB) * (.86, .62, .72) + (6, 0, 2)
strip = np.dstack([cv2.cvtColor(lab.astype(np.float32), cv2.COLOR_LAB2RGB) * 255, seen * 255])
for side, x0, edge in (('der', 0, 473), ('izq', strip.shape[1] - W, 448)):
    hills = np.zeros((high, W, 4), np.float32)
    up = edge - 140
    part = strip[up:min(up + 250, 638), x0:x0 + W]
    hills[:len(part)] = part
    front = clouds[:, ::-1]
    k = front[..., 3:] / 255
    alpha = k + hills[..., 3:] / 255 * (1 - k)
    a = np.dstack([(front[..., :3] * k + hills[..., :3] * hills[..., 3:] / 255 * (1 - k)) / np.maximum(alpha, .01), alpha * 255])
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(f'public/ruta/cima-{side}.webp', quality=74, method=6)
