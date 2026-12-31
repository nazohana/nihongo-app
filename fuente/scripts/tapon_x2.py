"""Arregla la lámina del X2: en las dos poses cerradas, la luna salió colgando y no sobre el tapón. La quita, pone la del X3 y ata el tapón al nudo.
  python3 scripts/tapon_x2.py <destape-x2.png original> <destape-x3.png> <salida.png>"""
import sys
import numpy as np
from PIL import Image, ImageDraw

K = 1.024  # las medidas se tomaron sobre la lámina a 1500 px de ancho
x2, x3 = (Image.open(p).convert('RGBA') for p in sys.argv[1:3])
at = lambda pts: [(x * K, y * K) for x, y in pts]
gone = Image.new('L', x2.size); d = ImageDraw.Draw(gone)
d.polygon(at([(314, 176), (322, 168), (335, 172), (378, 219), (430, 219), (430, 290), (374, 290), (362, 262), (362, 242), (326, 196)]), fill=255)
d.polygon(at([(787, 244), (800, 244), (864, 285), (925, 285), (925, 352), (884, 350), (854, 322), (848, 303), (790, 263)]), fill=255)
a = np.asarray(x2).copy(); a[np.asarray(gone) > 0] = 0; x2 = Image.fromarray(a, 'RGBA')

back = Image.new('RGBA', (x2.width * 4, x2.height * 4)); d = ImageDraw.Draw(back)
for p in (((306, 150), (372, 190), (352, 300)), ((772, 232), (842, 262), (826, 345))):
    p = np.array(p) * K * 4; t = np.linspace(0, 1, 80)[:, None]
    line = [tuple(v) for v in (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t ** 2 * p[2]]
    for w, c in ((28, '#35201a'), (13, '#c5422c')): d.line(line, fill=c, width=w, joint='curve')
back = back.resize(x2.size, Image.LANCZOS)
moon = x3.crop([round(v * K) for v in (243, 68, 305, 117)])
for x, y in ((283, 133), (748, 216)): back.alpha_composite(moon, (round((x - 30) * K), round((y - 49) * K)))
back.alpha_composite(x2); back.save(sys.argv[3])
