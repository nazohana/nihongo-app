"""El megáfono de «Escuchar» en amarillo, para el botón redondo azul clarito: el mismo dibujo que icons/audio.webp, cambiando solo el verde.
Desde fuente/: python3 scripts/icono_escuchar.py"""
import colorsys
from PIL import Image

im = Image.open('public/icons/audio.webp').convert('RGBA')
px = im.load()
for y in range(im.height):
    for x in range(im.width):
        r, g, b, a = px[x, y]
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        # Del filete dorado (40°) al verde (80°), poco a poco, para que el borde no se escalone
        k = min(1, max(0, (h * 360 - 46) / 16)) if s > .25 and v > .2 and h * 360 < 130 else 0
        if k:
            light = min(1, v / .6)  # el verde más claro pasa a amarillo pleno; las olas se conservan
            to = (255 * light, 216 * light, 77 * light)
            px[x, y] = tuple(round(c + (t - c) * k) for c, t in zip((r, g, b), to)) + (a,)
im.save('public/icons/audio-amarillo.webp', quality=92, method=6)
