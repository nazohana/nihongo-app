"""Dibujos de «Mitología e historia de Japón», al estilo ukiyo-e: las seis escenas de cada relato y la cabecera.
Uso: python3 scripts/leyendas.py /mnt/project-files/nihongo-app/leyendas [id…]   (necesita scipy, onnx y onnxruntime; con ids, solo esos)
Lee <id>.png (lámina 3x2) y cabecera.png, y crea public/leyendas/<id>-<1 a 6>.webp, public/media/leyendas.webp, public/heads/leyendas.webp y public/burbujas/leyendas.webp. Después, scripts/tramas_home.py leyendas."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, SIZE = sys.argv[1], 720
os.makedirs('public/leyendas', exist_ok=True)
names = sys.argv[2:] or sorted(f[:-4] for f in os.listdir(SRC) if f.endswith('.png'))


def frame(dark, x0, x1, y0, y1):
    """Lo de dentro del marco negro de una viñeta: el primer trazo desde cada lado de su casilla, aunque el dibujo sea oscuro."""
    cell = dark[y0:y1, x0:x1]
    cols, rows = cell[60:-60].mean(0) > .6, cell[:, 60:-60].mean(1) > .6
    first = lambda v: int(np.argmax(v)) if v.any() else 20
    return x0 + first(cols), y0 + first(rows), x1 - first(cols[::-1]), y1 - first(rows[::-1])


def scenes(name):
    from ampliar import up  # se ven grandes: ampliadas, las líneas quedan limpias
    im = Image.open(f'{SRC}/{name}.png').convert('RGB')
    (W, H), dark = im.size, np.asarray(im.convert('L')) < 90
    for j in range(6):
        r, c = divmod(j, 3)
        b = frame(dark, c * W // 3, (c + 1) * W // 3, r * H // 2, (r + 1) * H // 2)
        s = min(b[2] - b[0], b[3] - b[1]) - 14
        x, y = (b[0] + b[2] - s) // 2, (b[1] + b[3] - s) // 2
        if not H / 2 * .86 < s < H / 2 * .96: print('revisar', name, j + 1, b, s)
        up(im.crop((x, y, x + s, y + s))).resize((SIZE, SIZE), Image.LANCZOS).save(f'public/leyendas/{name}-{j + 1}.webp', quality=68, method=6)


# A qué altura de la lámina empieza el color: por encima solo asoman la cabeza del dragón y las puntas
LINE, LOW, HIGH = 88, 18, 48
def header():
    im = Image.open(f'{SRC}/cabecera.png').convert('RGB')
    a = np.asarray(im).astype(np.float32)
    n = LINE + 5
    bg = np.median(a[:n, :600], axis=(0, 1))
    dist = np.linalg.norm(a[:n] - bg, axis=2)
    # El trazo negro se parece al granate: lo separa lo que le falta de rojo
    ink = np.clip((bg[0] - 10 - a[:n, :, 0]) / (bg[0] * .55), 0, 1)
    alpha = np.maximum(np.clip((dist - LOW) / (HIGH - LOW), 0, 1), ink)
    lab, _ = nd.label(alpha > .4, np.ones((3, 3)))
    shape = np.isin(lab, [i for i in np.unique(lab[-1]) if i])  # lo que llega hasta la línea
    shape = nd.binary_fill_holes(nd.binary_closing(shape, iterations=1) | shape)
    alpha = np.where(nd.binary_erosion(shape, iterations=2, border_value=1), 1, alpha) * nd.binary_dilation(shape, iterations=1)
    rgb = np.clip((a[:n] - bg * (1 - alpha[..., None])) / np.maximum(alpha, .3)[..., None], 0, 255)
    out = np.dstack([a, np.full(a.shape[:2], 255)])
    out[:n] = np.dstack([np.where(alpha[..., None] > 0, rgb, a[:n]), alpha * 255])
    Image.fromarray(out.astype(np.uint8), 'RGBA').save('public/media/leyendas.webp', quality=86, method=6)
    print('color de fondo: #%02x%02x%02x' % tuple(int(v) for v in np.median(a[:, :400], axis=(0, 1))))
    # Cabecera de su página: 1200x900, con el fondo prolongado por arriba
    left, w = 700, 1200
    art = im.crop((left, 0, 1792, 768))
    h = round(art.height * w / art.width)
    page = im.crop((20, 20, 520, 240)).resize((w, 900), Image.LANCZOS)
    mask = Image.fromarray(np.clip(np.arange(h)[:, None] * 6, 0, 255).astype(np.uint8).repeat(w, 1))
    page.paste(art.resize((w, h), Image.LANCZOS), (0, 900 - h), mask)
    page.save('public/heads/leyendas.webp', quality=82, method=6)
    im.crop((1110, 30, 1430, 350)).resize((216, 216), Image.LANCZOS).save('public/burbujas/leyendas.webp', quality=84, method=6)


for name in names:
    header() if name == 'cabecera' else scenes(name)
