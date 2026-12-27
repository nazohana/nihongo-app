"""Fondos impresos del duelo, sin color: solo tinta oscura y crema con transparencia, para ponerlos sobre el color de cada espíritu (components/Versus.tsx).
kami: rayos de sol; yokai: remolino de humo. Uso: python3 scripts/fondos_duelo.py. Salen en public/duelo/."""
import numpy as np
from PIL import Image, ImageFilter

W, H = 900, 1000
rng = np.random.default_rng(4)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)


def noise(cell):
    """Manchas suaves de ese tamaño, de 0 a 1"""
    n = Image.fromarray((rng.random((H // cell + 2, W // cell + 2)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    return np.asarray(n, np.float32) / 255


wobble, stain, grain = noise(28) - .5, noise(140), noise(3)
cx, cy = W * .5, H * .42
r = np.hypot(x - cx, y - cy)
a = np.arctan2(y - cy, x - cx)


def save(name, dark, light):
    """dark y light: dónde va la tinta y dónde el crema (0 a 1)"""
    worn = np.clip((grain - .07) * 9, 0, 1) * (.75 + .25 * stain)  # tinta gastada
    dark, light = dark * worn * .3 + np.clip(stain - .55, 0, 1) * .25, light * worn * .34
    alpha = np.maximum(dark, light)
    rgb = np.where((light > dark)[..., None], (255, 240, 208), (52, 26, 18))
    im = Image.fromarray(np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    im.save(f'public/duelo/{name}.webp', quality=70, alpha_quality=70, method=6)
    print(name, im.size)


soft = lambda v, k: np.clip(v * k + .5, 0, 1)
beam = np.cos(a * 14 + wobble * 90 / np.maximum(r, 60))
save('kami', soft(-beam - .35, 9), soft(beam - .72, 9))
curl = np.cos(a * 3 + r / 19 + wobble * 1.3)
save('yokai', soft(curl - .1, 6), soft(-curl - .9, 12))
