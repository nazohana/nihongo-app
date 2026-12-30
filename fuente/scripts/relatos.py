"""Corta las láminas 3x2 de los relatos de «Conoce más sobre Japón» en public/relatos/<tema>-<1 a 6>.webp.
Uso: python3 scripts/relatos.py /mnt/project-files/nihongo-app/relatos"""
import os, sys
from PIL import Image
from cut_scenes import panel

OUT = 'public/relatos'
os.makedirs(OUT, exist_ok=True)
for f in sorted(os.listdir(sys.argv[1])):
    if not f.endswith('.png'): continue
    im = Image.open(f'{sys.argv[1]}/{f}').convert('RGB')
    g, (W, H) = im.convert('L'), im.size
    for j in range(6):
        r, c = divmod(j, 3)
        b = panel(g, (c * W // 3, r * H // 2, (c + 1) * W // 3, (r + 1) * H // 2))
        s = min(b[2] - b[0], b[3] - b[1]) - 22
        x, y = (b[0] + b[2] - s) // 2, (b[1] + b[3] - s) // 2
        if s < H / 2 * .85: print('revisar', f, j + 1, b, s)
        im.crop((x, y, x + s, y + s)).resize((480, 480), Image.LANCZOS).save(f'{OUT}/{f[:-4]}-{j + 1}.webp', quality=74, method=6)
