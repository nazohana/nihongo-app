"""Da expresión a los ojos de los animales: en vez de dos círculos perfectos, una ceja o párpado los recorta por arriba y el moflete por abajo.
Aquí está el pincel (`shape`), los de «Conoce Japón» (ZONES) y los de la Ruta (RUTA). Para un dibujo nuevo, añadir sus ojos.
Uso: python3 scripts/ojos.py <originales> <salida> [zonas]  (necesita scipy)
- nihongo-app/home/redondos (ya pasados por pupilas.py) a nihongo-app/home; después, scripts/headers_home.py
- nihongo-app/ruta/yokai/laminas-redondos a ruta/yokai/laminas; después, scripts/cartas_ruta.py"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

rng = np.random.default_rng(7)


def mirror(v, n):
    v = v.astype(int) % (2 * n)
    return np.where(v < n, v, 2 * n - 1 - v)


def shape(a, eye, skin, lid=None, cheek=None, keep=False, ring=13, low=None, spare=None, guard=None, ink=(60, 43, 29), heavy=.27):
    """Recorta un ojo. eye: centro, radios y giro de su elipse. skin: color y grano de la piel (low: los de abajo, si son otros). ring: lo que ocupa, como mucho, el contorno redondo que se borra.
    lid y cheek: (ángulo en grados, distancia al centro, curva), en partes del radio. keep: el ojo sobresale de la cabeza, así que su contorno se queda y lo de encima es párpado."""
    cx, cy, rx, ry, t = eye
    R = (rx + ry) / 2
    H, W = a.shape[:2]
    m = int(R * 1.6 + ring)
    ys, xs = slice(max(0, int(cy) - m), min(H, int(cy) + m)), slice(max(0, int(cx) - m), min(W, int(cx) + m))
    yy, xx = np.mgrid[ys, xs].astype(np.float32)
    dx, dy = xx - cx, yy - cy
    c, s = np.cos(np.radians(t)), np.sin(np.radians(t))
    out = np.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry)
    b = a[ys, xs]
    grain = nd.gaussian_filter(rng.standard_normal(out.shape), .8)[..., None]
    grain /= grain.std()
    wave = nd.gaussian_filter(rng.standard_normal(out.shape), 5)
    wave /= np.abs(wave).max()
    reach = 1 + (.5 if keep else ring) / R
    disc = np.clip((reach - out) * R + .5, 0, 1)

    # Ni el fondo ni lo que va por delante del ojo (spare: su color, como el pico del cuervo; guard: su elipse, como el hocico)
    free = b[..., 3] > 30
    # El contorno de la cabeza, donde el ojo llega al borde, se queda
    free = free & ~((nd.distance_transform_edt(b[..., 3] > 128) < 9) & (b[..., :3].max(2) < 100))
    if spare is not None:
        free = free & ~nd.binary_dilation(np.linalg.norm(b[..., :3] - spare, axis=2) < 48, iterations=4)
    if guard:
        free = free & (np.hypot((xx - guard[0]) / guard[2], (yy - guard[1]) / guard[3]) > 1)

    def paint(k, color, g):
        k = (k * free)[..., None]
        # g: un número (tinta) o un trozo de piel de verdad, que se repite en espejo para tener el mismo papel
        tex = grain * g if np.isscalar(g) else g[mirror(yy, len(g)), mirror(xx, len(g))]
        b[..., :3] = b[..., :3] * (1 - k) + np.clip(np.array(color, float) + tex, 0, 255) * k

    strokes = []
    for part, side, color in ((lid, 1, skin), (cheek, -1, low if low is not None else skin)):
        if not part:
            continue
        ang, far, bend = part
        c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
        u, v = (dx * c + dy * s) / R, (-dx * s + dy * c) / R
        # Distancia a la curva: negativa en lo que se tapa
        d = (v + far - bend * u * u) if side > 0 else (far + bend * u * u - v)
        paint(np.clip(.5 - d * R, 0, 1) * disc, *color)
        half = np.sqrt(max(.05, 1 - far * far))
        end = half + (.2 if side > 0 and not keep else .04)
        q = np.clip(np.abs(u) / end, 0, 1)
        # El pincel aprieta en medio y se afila en las puntas
        th = R * (heavy if side > 0 else heavy * .45) * (1 - q ** 3) * (1 + .16 * wave) + 1.2
        k = np.clip(th / 2 + .5 - np.abs(d + (.03 if side > 0 else 0)) * R, 0, 1) * (np.abs(u) < end)
        if keep:
            k *= disc
        strokes.append(k)
    for k in strokes:
        # Algún punto sin tinta, como en el resto del trazo
        paint(k * (1 - .5 * (nd.gaussian_filter(rng.standard_normal(out.shape), 1) > .75)), ink, 5)
    a[ys, xs] = b


def tone(a, x, y, r=11):
    """Color de la piel alrededor de un punto, y su papel"""
    p = a[y - r:y + r, x - r:x + r, :3]
    m = np.median(p.reshape(-1, 3), axis=0)
    return m, np.clip(p - m, -22, 22)


def pair(a, eyes, tilt, skins, brow, far, puff, up, bend=.1, curve=.3, keep=(0, 0), lows=(None, None), sides=(1, -1), **more):
    """Los dos ojos de una cara. tilt: inclinación de la cabeza. brow: grados que bajan las cejas hacia la nariz (negativo, suben: susto o pena). puff: lo mismo con los mofletes, que suben por fuera. far y up: a qué distancia del centro cortan"""
    for k, eye in enumerate(eyes):
        side = sides[k]
        shape(a, eye, skins[k], far and (tilt + side * brow, far, bend), up and (tilt + side * puff, up, curve), keep=bool(keep[k]), low=lows[k], **more)


# Elipse de cada ojo; puntos de piel de cada uno (y, si es otra, la de debajo); expresión
ZONES = {
    'edo': dict(eyes=[(732.6, 231.9, 59.2, 65.7, 93.8), (918.2, 303.6, 39.7, 40.5, 110.4)], skin=[(825, 232)] * 2, brow=26, far=0.56, puff=16, up=0.6),
    'nikko': dict(eyes=[(668.7, 317.9, 49.5, 53.8, 13.9), (816.5, 403.6, 45.3, 45.6, 47)], skin=[(742, 326)] * 2, brow=-14, far=0.64, puff=10, up=0.62),
    'akita': dict(eyes=[(685.5, 302.8, 33.7, 33.9, 151), (839, 365.6, 32.7, 32.9, 138.2)], skin=[(780, 285)] * 2, low=[(884, 428)] * 2, brow=24, far=0.48, puff=14, up=0.62),
    'hokkaido': dict(eyes=[(553.2, 310.1, 54.3, 55.2, 19.3), (703.7, 237.7, 40.9, 42.2, 156.9)], skin=[(645, 265)] * 2, brow=10, far=0.62, puff=16, up=0.45),
    'nagano': dict(eyes=[(514.6, 369.8, 56.9, 62.7, 68.4), (771.1, 270.4, 57, 64.2, 93.6)], skin=[(593, 320)] * 2, brow=-8, far=0.25, puff=8, up=0.7, keep=(1, 1)),
    'shirakawa': dict(eyes=[(676.6, 258.4, 32.1, 36.1, 97.6), (885.5, 334.2, 60.6, 65.2, 114.8)], skin=[(721, 206), (816, 221)], brow=14, far=0.6, puff=14, up=0.62),
    'kioto': dict(eyes=[(779.2, 323, 55.8, 57.3, 71.4), (932.1, 403.3, 38.9, 40.7, 106.2)], skin=[(880, 303)] * 2, brow=22, far=0.46, puff=16, up=0.58),
    'kumano': dict(eyes=[(693.3, 448.2, 50.7, 55.1, 35.4), (883, 343, 46, 46, 0)], skin=[(785, 365)] * 2, brow=20, far=0.5, puff=14, up=0.64, keep=(0, 1)),
    'osaka': dict(eyes=[(701.5, 387.2, 68.9, 72.7, 46.8), (856.5, 430.2, 46.8, 48.3, 45)], skin=[(769, 478)] * 2, brow=20, far=0.56, puff=16, up=0.58),
    'miyajima': dict(eyes=[(857.3, 374.7, 39.7, 40.2, 28.1), (995.1, 464.4, 27, 30.6, 5.9)], skin=[(946, 375)] * 2, brow=-15, far=0.62, puff=10, up=0.62),
    'matsuyama': dict(eyes=[(608.2, 340.8, 38, 40.7, 51.2), (733.8, 268.6, 42.4, 43.9, 104)], skin=[(680, 290)] * 2, brow=10, far=0.62, puff=14, up=0.4),
    'aso': dict(eyes=[(621.3, 260.5, 41, 41.8, 158.1), (783, 220.6, 18.1, 20.2, 65.1)], skin=[(687, 240)] * 2, brow=22, far=0.44, puff=12, up=0.64),
    'okinawa': dict(eyes=[(786.5, 240.4, 49.8, 53.7, 14.2), (926.8, 306, 35, 45, 177.8)], skin=[(862, 270)] * 2, brow=-12, far=0.6, puff=12, up=0.62, keep=(1, 1)),
}

def near(a, eye, ang, ring, want, r=5):
    """La piel lisa más cercana al ojo hacia ese lado (grados), parecida a la de ese animal (want)"""
    cx, cy, rx, ry, _ = eye
    R, best = (rx + ry) / 2, None
    for turn in range(-70, 71, 14):
        for far in range(2, 32, 4):
            t, d = np.radians(ang + turn), R * 1.05 + ring + r + far
            x, y = int(cx + d * np.cos(t)), int(cy + d * np.sin(t))
            p = a[y - r:y + r, x - r:x + r]
            if p.shape[:2] != (2 * r, 2 * r) or p[..., 3].min() < 250:
                continue
            m = np.median(p[..., :3].reshape(-1, 3), axis=0)
            score = p[..., :3].mean(2).std() + far * .12 + abs(turn) * .04 + np.linalg.norm(m - want) * .3
            if best is None or score < best[0]:
                best = score, x, y
    color, paper = tone(a, best[1], best[2], r)
    return color, paper if color.max() > 84 else paper * .4


# Piel de cada animal de la Ruta, por encima y por debajo de sus ojos (si son distintas, de cada uno)
CREAM, ORANGE, GREEN, DARK = (238, 212, 170), (222, 120, 38), (125, 135, 45), (58, 42, 32)
SKIN = {'edo': ([CREAM], [CREAM]), 'nikko': ([(222, 138, 100)], [(222, 138, 100)]), 'akita': ([ORANGE], [CREAM]), 'hokkaido': ([(108, 72, 52)], [CREAM]),
        'nagano': ([(95, 130, 50)], [(95, 130, 50)]), 'shirakawa': ([DARK, (240, 228, 205)], [DARK, (240, 228, 205)]), 'kioto': ([ORANGE], [CREAM]), 'kumano': ([(98, 84, 74)], [(98, 84, 74)]),
        'osaka': ([(205, 66, 42)], [(205, 66, 42)]), 'miyajima': ([(190, 125, 70)], [(190, 125, 70)]), 'matsuyama': ([DARK], [DARK]), 'aso': ([(150, 74, 38)], [(150, 74, 38)]), 'okinawa': ([GREEN], [GREEN])}

# Los de la Ruta (nihongo-app/ruta/yokai/laminas-redondos/<zona>.png), solo los que tenían los ojos redondos. De cada uno: elipses, cejas, corte de arriba, mofletes y corte de abajo
RUTA = {
    'edo': [
        dict(eyes=[(694.2, 133.4, 29.4, 31.3, 128.6), (789.1, 103.2, 23.5, 29.3, 144.7)], brow=18, far=0.56, puff=14, up=0.6),
        dict(eyes=[(1268.3, 116.8, 35.8, 38.0, 119.8), (1380.4, 125.5, 23.1, 30.7, 169.9)], brow=22, far=0.5, puff=14, up=0.6),
        dict(eyes=[(151.6, 648.9, 26.8, 27.9, 141.3), (403.9, 654.9, 24.0, 25.7, 21.9)], brow=20, far=0.52, puff=14, up=0.58, sides=(1, -1), tilt=0),
        dict(eyes=[(756.1, 639.2, 27.4, 27.6, 44.1), (858.5, 683.2, 28.8, 29.0, 126.9)], brow=16, far=0.58, puff=14, up=0.6),
        dict(eyes=[(1200.1, 869.9, 25.9, 32.7, 135.7), (1323.2, 867.8, 27.6, 33.9, 46.8)], brow=-14, far=0.5, puff=8, up=0.66),
    ],
    'nikko': [
        dict(eyes=[(209.5, 160.2, 36.5, 39.7, 4.0), (304.0, 151.7, 32.3, 37.2, 6.1)], brow=16, far=0.5, puff=0, up=None),
        dict(eyes=[(756.5, 122.0, 28.4, 33.9, 31.4), (830.9, 157.5, 30.5, 35.2, 26.6)], brow=-20, far=0.6, puff=10, up=0.66),
        dict(eyes=[(1165.3, 173.1, 27.0, 33.9, 170.8), (1227.5, 154.1, 20.1, 31.9, 170.3)], brow=-8, far=0.68, puff=8, up=0.66),
        dict(eyes=[(235.5, 626.5, 30.6, 36.0, 176.7), (311.4, 605.8, 25.4, 32.2, 163.3)], brow=-20, far=0.56, puff=8, up=0.7),
    ],
    'akita': [
        dict(eyes=[(261, 133, 22, 22, 0), (351, 153, 22.5, 23, 0)], ring=15, brow=28, far=0.45, puff=14, up=0.62, guard=(306, 154, 21, 16)),
        dict(eyes=[(219.7, 637, 28, 29, 0), (305.7, 624, 26, 28, 0)], brow=12, far=0.56, puff=12, up=0.6),
        dict(eyes=[(760, 719.7, 19, 18, 0), (819, 738, 17, 19, 0)], brow=12, far=0.6, puff=12, up=0.62),
        dict(eyes=[(1160, 651, 24, 25, 0), (1227, 632.7, 20, 22, 0)], brow=14, far=0.56, puff=12, up=0.6),
    ],
    'hokkaido': [
        dict(eyes=[(216.6, 165.6, 35.2, 39.5, 27.0), (335.6, 133.0, 31.6, 35.6, 141.5)], brow=-20, far=0.56, puff=8, up=0.66),
        dict(eyes=[(695.9, 127.6, 32.0, 35.9, 31.4), (813.3, 123.0, 32.0, 35.1, 148.4)], brow=18, far=0.54, puff=14, up=0.6),
        dict(eyes=[(217.7, 615.0, 29.3, 33.1, 58.8), (334.3, 600.1, 23.8, 30.1, 126.6)], brow=24, far=0.48, puff=14, up=0.62),
        dict(eyes=[(740.3, 641.9, 29.8, 31.0, 47.1), (839.5, 638.8, 25.5, 28.1, 1.1)], brow=16, far=0.4, puff=8, up=0.68, keep=(1, 1,)),
        dict(eyes=[(1155.9, 618.2, 15.1, 23.3, 42.5), (1234.8, 625.6, 26.5, 27.7, 53.1)], brow=-18, far=0.5, puff=10, up=0.62, guard=(1171, 636, 19, 15)),
    ],
    'nagano': [
        dict(eyes=[(129.9, 176.0, 20.8, 22.4, 60.4), (220.1, 165.8, 21.6, 22.3, 76.1)], brow=12, far=0.6, puff=12, up=0.62, keep=(1, 1,)),
        dict(eyes=[(484.3, 94.2, 24.7, 27.0, 28.0), (554.1, 110.2, 22.0, 25.5, 14.6)], brow=-16, far=0.5, puff=8, up=0.7, keep=(1, 1,)),
        dict(eyes=[(840.8, 90.3, 23.9, 26.9, 32.4), (906.8, 105.0, 20.3, 25.0, 28.4)], brow=16, far=0.42, puff=8, up=0.7, keep=(1, 1,)),
        dict(eyes=[(164.6, 404.4, 20.9, 22.4, 76.4), (228.4, 428.1, 16.1, 18.3, 20.5)], brow=-14, far=0.42, puff=12, up=0.6, keep=(1, 1,)),
    ],
    'shirakawa': [
        dict(eyes=[(1188.2, 114.6, 42.5, 45.0, 35.1), (1291.0, 82.3, 35.0, 38.3, 127.6)], brow=-20, far=0.62, puff=10, up=0.66),
    ],
    'kioto': [
        dict(eyes=[(164.7, 152.7, 17.3, 20.3, 162.2), (260.0, 158.3, 17.5, 24.6, 47.6)], brow=18, far=0.5, puff=12, up=0.64),
        dict(eyes=[(255.2, 719.0, 23.6, 30.9, 165.0)], brow=18, far=0.5, puff=12, up=0.64, sides=(1,), tilt=8),
    ],
    'kumano': [
        dict(eyes=[(741.4, 179.9, 29.0, 38.9, 4.7), (863.4, 174.0, 25.2, 37.0, 165.4)], brow=18, far=0.52, puff=12, up=0.66),
        dict(eyes=[(1317.2, 164.5, 31.6, 39.6, 5.2), (1422, 163, 22, 26, 0)], brow=-18, far=0.56, puff=10, up=0.68),
        dict(eyes=[(117, 624, 22, 36, 15), (203.2, 609.6, 33.4, 41.3, 164.5)], brow=-20, far=0.46, puff=10, up=0.62),
        dict(eyes=[(733.2, 605.3, 29.3, 40.2, 31.0), (841.7, 626.1, 32.6, 40.9, 177.4)], brow=-14, far=0.5, puff=8, up=0.68),
    ],
    'osaka': [
        dict(eyes=[(687.6, 212.5, 23.6, 33.7, 13.8), (802.5, 233.0, 31.4, 37.2, 19.3)], brow=16, far=0.56, puff=14, up=0.62),
        dict(eyes=[(1205.3, 93.3, 43.4, 54.9, 27.6), (1318.0, 126.1, 39.8, 50.0, 23.5)], brow=-20, far=0.62, puff=8, up=0.7, keep=(1, 1,)),
        dict(eyes=[(188.1, 666.5, 32.1, 42.7, 19.8), (302.8, 700.5, 31.1, 41.6, 21.6)], brow=22, far=0.5, puff=14, up=0.6),
        dict(eyes=[(664.0, 697.7, 35.8, 41.7, 6.4), (792.1, 671.9, 31.1, 38.0, 171.6)], brow=-18, far=0.52, puff=8, up=None),
    ],
    'miyajima': [
        dict(eyes=[(294.1, 152.0, 27.2, 34.0, 55.1)], brow=18, far=0.52, puff=14, up=0.62, sides=(1,), tilt=20, guard=(295, 201, 18, 14), below=[CREAM]),
        dict(eyes=[(697.2, 181.1, 34.3, 36.3, 6.2), (794.9, 137.6, 33.2, 35.4, 127.0)], brow=14, far=0.6, puff=14, up=0.6, below=[(190, 125, 70), CREAM]),
        dict(eyes=[(1161, 194, 31, 35, 0), (1248, 174, 33, 37, 0)], brow=-20, far=0.52, puff=0, up=None),
        dict(eyes=[(682, 782, 32, 40, 0), (770.5, 756.8, 29.8, 35.4, 150.8)], brow=0, far=None, puff=12, up=0.62, below=[CREAM]),
        dict(eyes=[(1293.8, 624.9, 28.6, 33.1, 43.6), (1359.4, 679.6, 28.2, 33.2, 36.1)], brow=-18, far=0.54, puff=8, up=0.66, below=[CREAM, (190, 125, 70)]),
    ],
    'matsuyama': [
        dict(eyes=[(752.1, 181.8, 24.1, 28.2, 158.4), (817, 158, 18, 24, -15)], brow=16, far=0.56, puff=12, up=0.62),
        dict(eyes=[(1215, 182, 25, 30, 15), (1295.7, 195.4, 26.6, 30.8, 15.1)], brow=-20, far=0.6, puff=8, up=0.68),
        dict(eyes=[(1215.7, 631.7, 22.9, 29.4, 28.0), (1290.3, 656.1, 25.7, 30.4, 19.5)], brow=-18, far=0.58, puff=10, up=0.64),
    ],
    'aso': [
        dict(eyes=[(189.8, 177.9, 26.1, 32.9, 174.5)], brow=24, far=0.42, puff=14, up=0.6, sides=(1,), tilt=8),
        dict(eyes=[(758.8, 140.0, 25.1, 33.3, 26.6), (850.2, 158.6, 20.4, 30.8, 9.5)], brow=-18, far=0.56, puff=8, up=0.66),
        dict(eyes=[(1295.4, 159.2, 19.3, 27.9, 164.3)], brow=-20, far=0.4, puff=8, up=0.6, sides=(-1,), tilt=15),
        dict(eyes=[(178.4, 638.6, 21.3, 28.7, 38.6), (273.0, 680.0, 25.4, 31.8, 30.2)], brow=22, far=0.5, puff=14, up=0.6),
        dict(eyes=[(744.1, 684.5, 26.0, 33.2, 6.4), (840.8, 678.5, 18.0, 28.4, 172.5)], brow=14, far=0.56, puff=12, up=0.6),
        dict(eyes=[(1326.1, 610.0, 25.4, 31.4, 3.6), (1410, 602, 15, 22, 0)], brow=18, far=0.54, puff=12, up=0.62),
    ],
    'okinawa': [
        dict(eyes=[(161.2, 154.0, 26.5, 33.7, 175.5), (243.9, 129.2, 21.4, 31.6, 151.9)], brow=-18, far=0.56, puff=8, up=0.68, keep=(1, 1,)),
        dict(eyes=[(763.5, 136.0, 19.0, 30.5, 38.6), (851.3, 157.3, 23.6, 32.0, 32.3)], brow=20, far=0.5, puff=12, up=0.64, keep=(1, 1,)),
        dict(eyes=[(1239.0, 124.5, 19.5, 23.3, 150.9), (1307.5, 98.5, 16.6, 23.0, 147.6)], brow=16, far=0.54, puff=12, up=0.64, keep=(1, 1,)),
        dict(eyes=[(150.2, 620.9, 21.4, 27.1, 166.5), (219.9, 575.8, 20.1, 27.3, 141.9)], brow=-10, far=0.22, puff=8, up=0.66, keep=(1, 1,)),
        dict(eyes=[(783.9, 567.0, 18.3, 28.6, 33.4), (857.3, 589.0, 20.1, 27.9, 29.1)], brow=22, far=0.46, puff=12, up=0.64, keep=(1, 1,)),
        dict(eyes=[(1164.1, 645.9, 21.7, 26.2, 159.8), (1239.3, 611.9, 20.3, 28.0, 149.5)], brow=12, far=0.42, puff=12, up=0.62, keep=(1, 1,)),
    ],
}

if __name__ == '__main__':
    src, out = map(Path, sys.argv[1:3])
    out.mkdir(parents=True, exist_ok=True)
    ruta = not (src / 'zonas-edo.png').exists()
    for name in sys.argv[3:] or ZONES:
        file = f'{name}.png' if ruta else f'zonas-{name}.png'
        a = np.asarray(Image.open(src / file).convert('RGBA')).astype(np.float32)
        for z in RUTA[name] if ruta else [ZONES[name]]:
            z = dict(z)
            eyes = z['eyes']
            tilt = z.pop('tilt', None)
            if tilt is None:
                tilt = np.degrees(np.arctan2(eyes[1][1] - eyes[0][1], eyes[1][0] - eyes[0][0]))
            if ruta:
                ring = 0 if z.get('keep') else 8
                lid, low = SKIN[name]
                low = z.pop('below', low)
                skins, lows = [near(a, e, tilt - 90, ring, lid[k % len(lid)]) for k, e in enumerate(eyes)], [near(a, e, tilt + 90, ring, low[k % len(low)]) for k, e in enumerate(eyes)]
                z.setdefault('ring', 8)
                z.update(spare=(246, 186, 84) if name == 'kumano' else None)
            else:
                skins, lows = [tone(a, *p) for p in z.pop('skin')], [tone(a, *p) for p in z.pop('low', [])] or (None, None)
            pair(a, tilt=tilt, skins=skins, lows=lows, **z)
        Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(out / file)
