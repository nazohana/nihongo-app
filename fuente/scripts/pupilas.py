"""Recoloca las pupilas de los animales de «Conoce Japón» (zonas-<zona>.png) para que los dos ojos miren al mismo sitio: el generador los hace bizcos.
Uso: python3 scripts/pupilas.py <carpeta de los originales> <carpeta de salida>  (necesita opencv-python-headless y scipy)
Después, scripts/headers_home.py con la carpeta de salida."""
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

# De cada animal, un punto claro de cada ojo (lejos de su pupila) y hacia dónde mira, en partes del radio del ojo
EYES = {
    'edo': [(746, 250), (905, 295), (.32, .16)],
    'nikko': [(665, 295), (825, 400), (.32, .14)],
    'akita': [(680, 295), (835, 355), (.32, .18)],
    'hokkaido': [(560, 310), (690, 230), (.36, .06)],
    'nagano': [(500, 370), (765, 260), (.34, -.12)],
    'shirakawa': [(690, 255), (860, 320), (-.32, .04)],
    'kioto': [(790, 320), (945, 410), (-.34, -.12)],
    'kumano': [(720, 440), (870, 320), (.34, -.12)],
    'osaka': [(720, 370), (890, 420), (-.32, .1)],
    'miyajima': [(840, 365), (985, 455), (.3, .2)],
    'matsuyama': [(590, 325), (725, 255), (.34, .08)],
    'aso': [(610, 260), (775, 220), (.34, .1)],
    'okinawa': [(810, 230), (930, 295), (.36, .1)],
}
# Ojos con la pupila tan pegada al borde que la elipse no se puede medir: centro, radios y giro
FIXED = {(870, 320): (883, 343, 46, 46, 0)}
SIZE = .35
rng = np.random.default_rng(3)


def eye(a, seed):
    """Elipse del blanco del ojo, sin contar el mordisco de la pupila."""
    x, y = seed
    light = (a[..., :3].min(2) > 135) & (a[..., 3] > 200)
    light = nd.binary_opening(nd.binary_closing(light, iterations=2), iterations=3)
    lab, _ = nd.label(light)
    if not lab[y, x]:
        raise SystemExit(f'sin ojo en {seed}')
    m = nd.binary_fill_holes(lab == lab[y, x]).astype(np.uint8)
    pts = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)[:, 0].astype(np.float32)
    # El mordisco queda por dentro de la envolvente: fuera sus puntos
    hull = cv2.convexHull(pts)
    pts = pts[[abs(cv2.pointPolygonTest(hull, (float(p[0]), float(p[1])), True)) < 2 for p in pts]]
    for _ in range(4):
        (cx, cy), (w, h), t = cv2.fitEllipse(pts)
        c, s = np.cos(np.radians(t)), np.sin(np.radians(t))
        d = pts - (cx, cy)
        r = np.hypot((d[:, 0] * c + d[:, 1] * s) / (w / 2), (-d[:, 0] * s + d[:, 1] * c) / (h / 2))
        pts = pts[np.abs(r - 1) < max(.03, np.percentile(np.abs(r - 1), 85))]
    return cx, cy, w / 2, h / 2, t


def look(a, seed, gaze):
    cx, cy, rx, ry, t = FIXED.get(seed) or eye(a, seed)
    H, W = a.shape[:2]
    yy, xx = np.mgrid[:H, :W].astype(np.float32)
    c, s = np.cos(np.radians(t)), np.sin(np.radians(t))
    dx, dy = xx - cx, yy - cy
    out = np.hypot((dx * c + dy * s) / (rx + .5), (-dx * s + dy * c) / (ry + .5))
    inside = out < 1
    # Pupila vieja: lo oscuro del blanco del ojo. Se tapa con el papel del lado contrario del mismo ojo
    dark = (a[..., :3].max(2) < 165) & inside
    lab, _ = nd.label(dark)
    n = np.bincount(lab.ravel())
    n[0] = 0
    ink = np.median(a[lab == n.argmax()][:, :3], axis=0)
    # También las manchas sueltas, si no son el propio contorno
    old = np.isin(lab, [i for i in np.unique(lab[dark & (out < .85)]) if n[i] > 25])
    spot = nd.binary_dilation(old, iterations=5) & inside
    back = cv2.remap(a[..., :3], 2 * cx - xx, 2 * cy - yy, cv2.INTER_LINEAR)
    paper = np.median(a[inside & ~nd.binary_dilation(dark, iterations=5)][:, :3], axis=0)
    # Si el lado contrario también cae en tinta, papel liso
    back = np.where((np.abs(back - paper).max(2) > 42)[..., None], paper + rng.normal(0, 4, (H, W, 1)), back)
    k = nd.gaussian_filter(spot.astype(np.float32), .9)[..., None] * inside[..., None]
    a[..., :3] = a[..., :3] * (1 - k) + back * k
    # Pupila nueva: tinta con el borde y el grano irregulares, como el resto
    R = min(rx, ry)
    px, py, r = cx + gaze[0] * rx, cy + gaze[1] * ry, SIZE * R
    ang = np.arctan2(yy - py, xx - px)
    f = rng.uniform(0, 6.28, 3)
    edge = r * (1 + .035 * np.sin(2 * ang + f[0]) + .025 * np.sin(3 * ang + f[1]) + .015 * np.sin(7 * ang + f[2]))
    k = np.clip(edge - np.hypot(xx - px, yy - py) + .5, 0, 1)[..., None]
    grain = nd.gaussian_filter(rng.standard_normal((H, W)), .8)[..., None] * 16
    a[..., :3] = a[..., :3] * (1 - k) + np.clip(ink + grain, 0, 255) * k
    return round(cx), round(cy), round(rx), round(ry)


if __name__ == '__main__':
    src, out = map(Path, sys.argv[1:3])
    out.mkdir(parents=True, exist_ok=True)
    for name, (one, two, gaze) in EYES.items():
        a = np.asarray(Image.open(src / f'zonas-{name}.png').convert('RGBA')).astype(np.float32)
        print(name, look(a, one, gaze), look(a, two, gaze))
        Image.fromarray(a.astype(np.uint8), 'RGBA').save(out / f'zonas-{name}.png')
