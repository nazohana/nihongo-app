"""Recorta las láminas de actividades (rejillas 3x3 o 4x4) en viñetas sueltas para public/scenes/.
Uso: python3 cut_scenes.py <carpeta de láminas> <carpeta de salida>"""
import sys, os
from PIL import Image

SHEETS = {
 'e0-parque': 'correr recoger lanzar caminar cruzar dar dormir despertar dientes',
 'e1-casa': 'comer beber leer escribir tele musica banar tren volver',
 'e2-salir': 'esperar foto comprar cocinar telefono nadar guitarra cantar limpiar',
 'e3-ocio': 'bici ventana montana futbol pintar bailar platos descansar salir',
 'h1-tiras': 'nubes mojarse paraguas pescado gato-roba plato-vacio dormido prisa tren-perdido',
 'h2-tiras': 'sombrero regalo feliz fiebre medico pastilla maleta avion fuji',
 'h3-normas': 'no-fotos no-comer no-bici ayudar prestar aire gato-encima gato-debajo gato-dentro',
 'v1-comida': 'v-arroz v-pan v-huevo v-carne v-pescado v-verdura v-fruta v-agua v-te v-leche v-cafe v-cerveza v-sushi v-ramen v-curry v-manzana',
 'v2-casa': 'v-casa v-habitacion v-cocina v-aseo v-banera v-ventana v-puerta v-escritorio v-silla v-cama v-tele v-nevera v-libro v-bolso v-llave v-reloj',
 'v3-ciudad': 'v-estacion v-banco v-correos v-biblioteca v-parque v-escuela v-hospital v-templo v-cine v-super v-tren v-bus v-bici v-coche v-avion v-taxi',
 'v4-cosas': 'v-camisa v-zapatos v-sombrero v-gafas v-paraguas v-regalo v-lapiz v-foto v-lluvia v-nieve v-primavera v-verano v-otono v-invierno v-nublado v-guitarra',
 'v5-kanji': 'v-sol v-luna v-fuego v-arbol v-rio v-ojo v-oreja v-boca v-mano v-pie v-padre v-madre v-profesora v-medico v-estudiante v-oro',
 'v7-naturaleza': 'v-perro v-gato v-pajaro v-vaca v-caballo v-cerdo v-conejo v-insecto v-flor v-mar v-cielo v-estrella v-bosque v-isla v-piedra v-elefante',
 'v6-adj': 'v-grande v-pequeno v-nuevo v-viejo v-caro v-barato v-calor v-frio v-ocupado v-libre v-tranquilo v-animado v-rico v-dificil v-divertido v-mono',
}

def panel(gray, box):
    """Interior del marco oscuro dentro de una celda."""
    q = gray.crop(box).point(lambda v: 255 if v < 100 else 0)
    w, h = q.size
    px = q.load()
    cols = [sum(1 for y in range(0, h, 2) if px[x, y]) / (h / 2) for x in range(w)]
    rows = [sum(1 for x in range(0, w, 2) if px[x, y]) / (w / 2) for y in range(h)]
    def edges(v, n):
        lim = n // 6  # el marco siempre está cerca del borde de la celda
        a = [i for i in range(lim) if v[i] > .5]
        b = [i for i in range(n - lim, n) if v[i] > .5]
        lo, hi = (a[0], b[-1]) if a and b else (12, n - 12)
        # solo el trazo exterior: lo que sigue pegado al borde del marco
        while lo + 1 in a and lo - a[0] < 9: lo += 1
        while hi - 1 in b and b[-1] - hi < 9: hi -= 1
        return lo + 3, hi - 3
    (x0, x1), (y0, y1) = edges(cols, w), edges(rows, h)
    return box[0] + x0, box[1] + y0, box[0] + x1, box[1] + y1

if __name__ == '__main__':
    src, out = sys.argv[1:3]
    os.makedirs(out, exist_ok=True)
    for sheet, ids in SHEETS.items():
        ids = ids.split()
        n = 3 if len(ids) == 9 else 4
        im = Image.open(f'{src}/{sheet}.png').convert('RGB')
        g, (W, H) = im.convert('L'), im.size
        for j, sid in enumerate(ids):
            r, c = divmod(j, n)
            b = panel(g, (c * W // n, r * H // n, (c + 1) * W // n, (r + 1) * H // n))
            s = min(b[2] - b[0], b[3] - b[1])
            x, y = (b[0] + b[2] - s) // 2, (b[1] + b[3] - s) // 2
            if s < W / n * .8: print('revisar', sid, b, s)
            im.crop((x, y, x + s, y + s)).save(f'{out}/{sid}.webp', quality=72, method=6)
    # Las dos viñetas de la portada: la montaña y el pez
    if os.path.exists(f'{src}/home.png'):
        im = Image.open(f'{src}/home.png').convert('RGB'); W, H = im.size
        for sid, cx, cy in (('v-montana', .8286, .250), ('v-pez', .8286, .735)):
            s = .285 * W
            im.crop((int(cx * W - s / 2), int(cy * H - s / 2), int(cx * W + s / 2), int(cy * H + s / 2))).resize((300, 300), Image.LANCZOS).save(f'{out}/{sid}.webp', quality=72, method=6)
