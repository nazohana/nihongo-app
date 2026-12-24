"""Crea la llama triste de la barra superior a partir de public/icons/racha.webp. Desde fuente/: python3 scripts/racha_triste.py"""
from PIL import Image, ImageDraw, ImageEnhance

K = 8  # se dibuja a 8x y se reduce
INK, TEAR = (74, 48, 36, 255), (120, 190, 235, 255)
im = Image.open('public/icons/racha.webp').convert('RGBA')
body = im.getpixel((64, 100))
im = im.resize((128 * K, 128 * K), Image.LANCZOS)
d = ImageDraw.Draw(im)
s = lambda *v: [x * K for x in v]
d.rectangle(s(33, 72, 95, 98), fill=body)  # borra la cara
im = ImageEnhance.Color(im).enhance(.62)
d = ImageDraw.Draw(im)
for x in (45, 83):
    d.ellipse(s(x - 5.5, 76, x + 5.5, 87), fill=INK)
for x0, x1 in ((37, 49), (91, 79)):  # cejas caídas
    d.line(s(x0, 70, x1, 64), fill=INK, width=4 * K)
    for x, y in ((x0, 70), (x1, 64)):
        d.ellipse(s(x - 2, y - 2, x + 2, y + 2), fill=INK)
d.arc(s(53, 91, 75, 113), 205, 335, fill=INK, width=4 * K)
d.polygon(s(88, 85, 82, 97, 94, 97), fill=TEAR, outline=INK, width=2 * K)  # lágrima
d.ellipse(s(81.5, 92, 94.5, 105), fill=TEAR, outline=INK, width=2 * K)
d.polygon(s(88, 89, 84.6, 97, 91.4, 97), fill=TEAR)
im.resize((128, 128), Image.LANCZOS).save('public/icons/racha-triste.webp', quality=92)
