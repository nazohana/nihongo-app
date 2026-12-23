"""Crea los omamoris de cada marco a partir del de oro. Se ejecuta desde fuente/:  python3 scripts/omamoris_marco.py

Lee public/shop/omamori-oro.webp y lazo-oro.webp y guarda los de los demás metales. El dorado pasa a una rampa
de color (sombra, medio y luz) según su luminosidad, y el morado del medallón y del cordón, a otro tono.
"""
from pathlib import Path

import numpy as np
from PIL import Image

SHOP = Path(__file__).resolve().parent.parent / 'public' / 'shop'
# metal: rampa del dorado (de contorno a brillo) y color que sustituye al morado
TIERS = {
    'bronce': (['#2c160c', '#6d3418', '#b9683a', '#e3a273', '#ffe3c8'], '#1f6b4a'),
    'plata': (['#23232b', '#565b69', '#98a0b0', '#cfd6e0', '#ffffff'], '#22479c'),
    'diamante': (['#0f2c40', '#1f6f9a', '#56bfe2', '#a8ecf6', '#ffffff'], '#c02a78'),
    'platino': (['#2b2440', '#7a6fa3', '#b9b2dd', '#e6e2f8', '#ffffff'], '#8f1f3c'),
}
STOPS = [0, .3, .62, .82, 1]
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def recolour(img, ramp, accent):
    a = np.asarray(img.convert('RGBA')).astype(np.float32) / 255
    c = a[..., :3]
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    top = c.max(2)
    purple = np.clip((b - g) * 5, 0, 1) * np.clip((b - r * .9) * 5, 0, 1)
    red = np.clip((r - g - .42) * 6, 0, 1) * (top > .5) * (b < .35) * (g < .35)  # la cresta de la grulla se queda como está
    light = .5 * top + .5 * (.3 * r + .59 * g + .11 * b)
    metal = np.stack([np.interp(light, STOPS, [rgb(h)[i] for h in ramp]) for i in range(3)], -1)
    dye = np.clip(rgb(accent) * (top / .55)[..., None], 0, 1)
    out = metal * (1 - purple)[..., None] + dye * purple[..., None]
    out = out * (1 - red)[..., None] + c * red[..., None]
    a[..., :3] = out
    return Image.fromarray((a * 255 + .5).astype(np.uint8))


for tier, (ramp, accent) in TIERS.items():
    for name in ('omamori', 'lazo'):
        recolour(Image.open(SHOP / f'{name}-oro.webp'), ramp, accent).save(SHOP / f'{name}-{tier}.webp', quality=80, method=6)
        print(f'{name}-{tier}.webp')
