"""Crea public/iconos/splash.png: el dibujo de la pantalla de inicio que pinta Android al abrir la app instalada.

Chrome elige para esa pantalla el icono «maskable» que más se acerca por arriba a su tamaño ideal (entre 128 y 192dp,
según la versión), y para el lanzador el que más se acerca a 83dp, que son 332 px en la pantalla más densa. Por eso el
gato va a 332 px (neko-332.png) y esto a 768: el gato sigue siendo el icono y esto sale solo al abrir.
Android recorta un círculo de 2/3 del lienzo, así que el cuadro tiene que caber dentro; lo demás es el fondo de la app.
"""
from PIL import Image, ImageDraw

SIZE, ART = 768, 350  # ART / SIZE * 288 = 131dp en pantalla (SYSTEM_PX, en src/lib/splash.ts)
BG, INK = '#e3d7bf', '#463226'
S = 4  # se dibuja más grande para suavizar los bordes

canvas = Image.new('RGB', (SIZE * S, SIZE * S), BG)
art = Image.open('public/covers/home.webp').convert('RGB').resize((ART * S, ART * S), Image.LANCZOS)
mask = Image.new('L', art.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, ART * S - 1, ART * S - 1), 7 * S, fill=255)
at = (SIZE - ART) // 2 * S
canvas.paste(INK, (at + 6 * S, at + 6 * S), mask)
canvas.paste(art, (at, at), mask)
ImageDraw.Draw(canvas).rounded_rectangle((at, at, at + ART * S - 1, at + ART * S - 1), 7 * S, outline=INK, width=3 * S)
canvas.resize((SIZE, SIZE), Image.LANCZOS).save('public/iconos/splash.png')
