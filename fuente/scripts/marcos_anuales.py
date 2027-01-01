"""Marcos anuales: el animal del zodiaco de cada año, en los cuatro metales de los marcos del ranking.
  python3 scripts/marcos_anuales.py <carpeta con un marco por animal> <public/badges/anual> [animal…]
Los originales (900 px, redondos y con el hueco ya hecho) están en /mnt/project-files/nihongo-app/badges/anuales/. Salen de allí y no de otro color ya hecho.
El relieve viene de su luz y cada metal le da su escala de color: lo dorado del original (animales, emblemas y cordones) es el metal; lo rojo y lo verde, un esmalte más oscuro del mismo tono."""
import os, sys
import numpy as np
from PIL import Image

SIZE = 560
# De lo más oscuro a lo más claro, y el esmalte de las nubes y las hojas
METALS = {
    'bronce': (['#2a120a', '#5d2712', '#a54f27', '#d98352', '#ffd0a4'], '#8a3a1c'),
    'oro': (['#2e1a04', '#6b4307', '#c08a12', '#f0c63c', '#fff3b0'], '#9a6508'),
    'diamante': (['#12242f', '#2f5266', '#6f9db4', '#b4d6e4', '#f6feff'], '#4b8099'),
    'platino': (['#1c1a24', '#4a4858', '#9896a8', '#d2d1dc', '#ffffff'], '#737186'),
}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)

def paint(src, metal):
    im = np.asarray(src).astype(float)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    light = (.35 * r + .5 * g + .15 * b) / 255
    top, low = im[..., :3].max(-1), im[..., :3].min(-1)
    sat = (top - low) / np.maximum(top, 1)
    # Rojo: poco verde frente al rojo. Verde: más verde que rojo
    red = np.clip((r - 1.75 * g) / 60, 0, 1) * (sat > .45)
    green = np.clip((g - r * .98) / 25, 0, 1) * (sat > .2)
    enamel = np.maximum(red, green)[..., None]
    stops, tone = [rgb(c) for c in METALS[metal][0]], rgb(METALS[metal][1])
    at = [.06, .2, .42, .66, .9]
    base = np.stack([np.interp(light, at, [s[c] for s in stops]) for c in range(3)], -1)
    glaze = tone * np.clip(.62 + light * 1.1, 0, 1.25)[..., None]
    out = np.clip(base * (1 - enamel) + glaze * enamel, 0, 255)
    return Image.fromarray(np.dstack([out, im[..., 3]]).astype(np.uint8), 'RGBA').resize((SIZE, SIZE), Image.LANCZOS)

if __name__ == '__main__':
    src, out, only = sys.argv[1], sys.argv[2], sys.argv[3:]
    os.makedirs(out, exist_ok=True)
    for f in sorted(os.listdir(src)):
        name = f.rsplit('.', 1)[0]
        if only and name not in only: continue
        im = Image.open(f'{src}/{f}').convert('RGBA')
        for metal in METALS: paint(im, metal).save(f'{out}/{name}-{metal}.webp', quality=80, method=6)
