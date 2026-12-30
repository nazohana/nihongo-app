"""Bebidas de experiencia: recorta las dos calabazas-cantimplora (X2, azul; X3, lila) de su lámina sobre verde #00FF00 y las deja sin fondo, cuadradas y a la misma escala, en public/shop/x2.webp y x3.webp. Aparte, para destaparlas (Gourd.tsx): el tapón con su cordón (x2-tapon, x3-tapon) y la calabaza abierta, con la boca dibujada (x2-abierta, x3-abierta).
  python3 scripts/calabazas.py /mnt/project-files/nihongo-app/tienda/calabazas/calabazas.png"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from espiritus import box, figures, save

SIZE, FILL = 640, .96
# Sobre el dibujo de 640: por dónde se separa el tapón (hasta el aro dorado) y su cordón (por el hueco que deja con la calabaza, hasta el nudo)
RING = 101
LID = [(0, 0), (470, 0), (470, 262), (434, 293), (414, 291), (411, 280), (424, 250), (427, 215), (421, 180), (404, 140), (384, RING), (0, RING)]


def lid(im):
    m = Image.new('L', (SIZE * 4, SIZE * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in LID], fill=255)
    return np.asarray(m.resize((SIZE, SIZE), Image.LANCZOS)).astype(np.float32) / 255


def mouth(cx):
    """La boca, abierta: el borde de atrás del aro y el hueco. Lo de delante lo tapa el aro."""
    k = 4; im = Image.new('RGBA', (SIZE * k, SIZE * k)); d = ImageDraw.Draw(im)
    for rx, ry, c in ((40, 13, '#4a3226'), (36.5, 10, '#e3b04a'), (31, 7, '#4a3226'), (29, 5.6, '#1d120d')):
        d.ellipse([(cx - rx) * k, (RING + 2 - ry) * k, (cx + rx) * k, (RING + 2 + ry) * k], fill=c)
    return im.resize((SIZE, SIZE), Image.LANCZOS)

def plug(cx):
    """El corcho de debajo del tapón, que al estar cerrado no se ve"""
    k = 4; im = Image.new('RGBA', (SIZE * k, SIZE * k)); d = ImageDraw.Draw(im)
    p = lambda *v: [(x * k, y * k) for x, y in v]
    d.rounded_rectangle([(cx - 38) * k, (RING - 7) * k, (cx + 38) * k, (RING + 3.5) * k], 4 * k, fill='#4a2a18')
    d.polygon(p((cx - 30, RING), (cx + 30, RING), (cx + 25, RING + 27), (cx - 25, RING + 27)), fill='#4a2a18')
    d.polygon(p((cx - 26, RING + 3), (cx + 26, RING + 3), (cx + 21.5, RING + 23.5), (cx - 21.5, RING + 23.5)), fill='#c98f56')
    d.polygon(p((cx + 9, RING + 3), (cx + 26, RING + 3), (cx + 21.5, RING + 23.5), (cx + 7, RING + 23.5)), fill='#a9713f')
    for x, y in ((-15, 9), (-6, 16), (2, 8), (13, 14), (-12, 19), (17, 8)): d.ellipse([(cx + x - 1.6) * k, (RING + y - 1.1) * k, (cx + x + 1.6) * k, (RING + y + 1.1) * k], fill='#7c4c28')
    return im.resize((SIZE, SIZE), Image.LANCZOS)


if __name__ == '__main__':
    cut = [im.crop(box(im)) for im, _ in figures(Image.open(sys.argv[1]), 2, 1)]
    s = SIZE * FILL / max(max(im.size) for im in cut)
    for im, id in zip(cut, ('x2', 'x3')):
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        # Centrada por la calabaza y no por la borla, para que al mecerse gire sobre su eje
        a = np.asarray(im)[..., 3]; row = np.where(a[round(im.height * .86)] > 128)[0]
        out = Image.new('RGBA', (SIZE, SIZE))
        out.paste(im, (round(SIZE / 2 - (row[0] + row[-1]) / 2), (SIZE - im.height) // 2))
        save(out, f'../shop/{id}', 90)
        a = np.asarray(out).astype(np.float32); m = lid(out)[..., None]
        part = lambda k: Image.fromarray(np.dstack([a[..., :3], a[..., 3:] * k]).clip(0, 255).astype(np.uint8), 'RGBA')
        ring = np.where(a[110, :, 3] > 128)[0]; ring = ring[ring < 380]
        cx = (ring[0] + ring[-1]) / 2
        save(Image.alpha_composite(plug(cx), part(m)), f'../shop/{id}-tapon', 90)
        save(Image.alpha_composite(mouth(cx), part(1 - m)), f'../shop/{id}-abierta', 90)
