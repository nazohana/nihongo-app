"""Crea public/iconos/splash.png: el gato de la pantalla de inicio que pinta Android al abrir la app instalada, y el mismo con el que empieza la nuestra.

Chrome elige para esa pantalla el icono «maskable» que más se acerca por arriba a su tamaño ideal (entre 128 y 192dp,
según la versión), y para el lanzador el que más se acerca a 83dp, que son 332 px en la pantalla más densa. Por eso el
icono va a 332 px (neko-332.png) y esto a 768. Android lo pinta a 288dp y recorta un círculo de 2/3 del lienzo (192dp):
el dibujo va más pequeño que en el icono, para que quepa entero. En la web, el mismo círculo: .splash-cat, en styles.css.
"""
from PIL import Image

SIZE = 768
ART = SIZE * 2 // 3

# El mismo dibujo y encuadre que la foto del gato cuando está muy contento (public/spirits)
cat = Image.open('public/spirits/neko/feliz.webp').convert('RGB')
canvas = Image.new('RGB', (SIZE, SIZE), cat.resize((1, 1), box=(4, 4, 60, 30)).getpixel((0, 0)))
canvas.paste(cat.resize((ART, ART), Image.LANCZOS), ((SIZE - ART) // 2,) * 2)
canvas.save('public/iconos/splash.png')
