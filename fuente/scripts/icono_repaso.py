"""Icono de Repaso: dos flechas en círculo con el libro verde (el de lamina-1.png) dentro.
Desde fuente/: python3 scripts/icono_repaso.py <carpeta con lamina-1.png>
Las flechas se dibujan aquí, no se recortan, para que el aro sea ancho y quepa el libro. Mide lo mismo que la llama de la racha
(unos 248 px de 256), con su contorno marrón, su filete dorado y sus olas.
Saca también las flechas y el libro por separado, para que las flechas se muevan alrededor del libro en la barra superior."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt

SIZE, K = 256, 4                       # K: se dibuja a cuatro veces su tamaño
R, HALF = 95.5, 11                     # radio del aro y medio ancho de lo rojo
HEAD, LONG = 23, 38                    # medio ancho y largo de la punta
GOLD, INK = 4.5, 10.5                  # filete y contorno
START, END = 198, 319                  # grados del arco de arriba (0 = derecha, en el sentido del reloj)
BOOK = 134                             # ancho del libro

n = SIZE * K
y, x = (np.mgrid[0:n, 0:n] + .5) / K - SIZE / 2
r, a = np.hypot(x, y), np.degrees(np.arctan2(y, x)) % 360
arc = (abs(r - R) < HALF) & (a > START) & (a < END)
s = np.radians(START)
arc |= np.hypot(x - R * np.cos(s), y - R * np.sin(s)) < HALF
# Punta: un triángulo que sale del final del arco, un poco girado hacia dentro para seguir la curva
e = np.radians(END)
px, py = R * np.cos(e), R * np.sin(e)
t = e + np.pi / 2 + np.radians(13)
u = (x - px) * np.cos(t) + (y - py) * np.sin(t)
v = -(x - px) * np.sin(t) + (y - py) * np.cos(t)
arc |= (u > -3) & (u < LONG) & (abs(v) < HEAD * (1 - u / LONG))
shape = arc | arc[::-1, ::-1]          # la otra flecha es la misma, girada media vuelta
d = edt(~shape) / K

# Olas (seigaiha) y grano, como en los demás iconos
W = 22
wave = np.zeros((n, n))
for row in range(-25, 27):
    cy = row * W / 4
    cx = np.round((x - (row % 2) * W / 2) / W) * W + (row % 2) * W / 2
    q = np.hypot(x - cx, y - cy)
    inside = (q < W / 2) & (y <= cy)
    wave = np.where(inside, (np.abs((q % 3.7) - 1.85) < .75) * 1.0, wave)
grain = np.array(Image.fromarray(np.random.default_rng(7).normal(0, 1, (SIZE, SIZE)).astype('f4')).resize((n, n), Image.BICUBIC))

img = np.zeros((n, n, 4))
img[d <= GOLD + INK] = (68, 36, 16, 255)
img[d <= GOLD] = (243, 176, 48, 255)
img[shape] = (228, 62, 36, 255)
img[..., 0] += shape * wave * 8
img[..., 1] += shape * wave * 26
img[..., 2] += shape * wave * 16
img[..., :3] += grain[..., None] * 3
out = Image.fromarray(img.clip(0, 255).astype('uint8')).resize((SIZE, SIZE), Image.LANCZOS)

sheet = Image.open(f'{sys.argv[1]}/lamina-1.png').convert('RGBA')
sheet.putalpha(sheet.getchannel('A').point(lambda v: 0 if v < 60 else v))
w, h = sheet.size
book = sheet.crop((0, h // 3, w // 3, 2 * h // 3))
book = book.crop(book.getbbox())
book = book.resize((BOOK, round(BOOK * book.height / book.width)), Image.LANCZOS)
out.save('public/icons/repaso-flechas.webp', quality=92)
only = Image.new('RGBA', out.size)
only.alpha_composite(book, ((SIZE - book.width) // 2, (SIZE - book.height) // 2))
only.save('public/icons/repaso-libro.webp', quality=92)
out.alpha_composite(book, ((SIZE - book.width) // 2, (SIZE - book.height) // 2))
out.save('public/icons/repaso.webp', quality=92)
print(out.getbbox())
