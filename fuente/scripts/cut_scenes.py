"""Recorta las láminas de actividades (rejillas 3x3 o 4x4) en viñetas sueltas para public/scenes/.
Uso: python3 cut_scenes.py <carpeta de láminas> <carpeta de salida>"""
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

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
 'k1-comida': 'v-chocolate v-pudin v-tarta v-helado v-zumo v-repollo v-hamburguesa v-pizza v-platano v-tomate v-limon v-melon v-galleta v-mermelada v-caramelo v-queso',
 'k2-cosas': 'v-camara v-piano v-sofa v-tenedor v-cuchillo v-corbata v-abrigo v-jersey v-sandwich v-mesa v-radio v-ordenador v-tenis v-jamon v-mantequilla v-vino',
 'k3-hiragana': 'v-azucar v-sal v-soja v-patata v-mandarina v-tofu v-carta v-mapa v-kimono v-billete v-pez-colores v-muneca v-telefono v-barco v-palillos v-bento',
 'k4-kanji': 'v-hombre v-mujer v-nino v-amigos estudiar v-bebe v-empresa v-camino v-tierra v-luz entrar de-pie v-largo v-muchos v-globo v-cometa',
 'k5-escenas': 'comprar-pudin comer-chocolate comer-helado piano beber-zumo comer-hamburguesa sofa fiesta tenis',
 'r-rana': 'rana-despertar rana-soba rana-calle rana-puente rana-manzana rana-castillo rana-montana rana-onsen rana-casa',
 # Las zonas de la Ruta (originales en ruta/escenas/<zona>.png)
 'edo': 'edo-saludo edo-estudiante edo-profesor edo-medica edo-sushi edo-turista edo-noche edo-escuela edo-dormir',
 'nikko': 'nikko-paraguas nikko-torii nikko-libro nikko-templo nikko-clase nikko-bolso nikko-tres nikko-mapa nikko-cascada',
 'akita': 'akita-familia akita-abuela akita-tarta akita-padre akita-madre akita-casa akita-nieve akita-abuelo akita-cena',
 'hokkaido': 'hokkaido-ramen hokkaido-salmon hokkaido-libro hokkaido-leche hokkaido-esqui hokkaido-correr hokkaido-verdura hokkaido-tele hokkaido-cangrejo',
 'shirakawa': 'shirakawa-despertar shirakawa-desayuno shirakawa-arroz shirakawa-onigiri shirakawa-estudiar shirakawa-bano shirakawa-dormir shirakawa-nieve shirakawa-bus',
 'kioto': 'kioto-guitarra kioto-pintar kioto-foto kioto-entradas kioto-te kioto-fiesta kioto-bici kioto-dulces kioto-fuegos',
 'kumano': 'kumano-tren kumano-bici kumano-bus kumano-escalera kumano-cascada kumano-correos kumano-enfermo kumano-casa kumano-lluvia',
 'osaka': 'osaka-takoyaki osaka-pagar osaka-manzanas osaka-botellas osaka-guitarra osaka-regalo osaka-flores osaka-noche osaka-sombrero',
 'miyajima': 'miyajima-barco miyajima-torii miyajima-montana miyajima-cria miyajima-dulces miyajima-sueno miyajima-lluvia miyajima-dormir miyajima-foto',
 'matsuyama': 'matsuyama-entrada matsuyama-onsen matsuyama-leche matsuyama-museo matsuyama-mandarinas matsuyama-escribir matsuyama-tranvia matsuyama-castillo matsuyama-dormir',
 'aso': 'aso-manos aso-curry aso-nadar aso-arco aso-medicina aso-volcan aso-piano aso-estirar aso-dientes',
 'okinawa': 'okinawa-mar okinawa-caja okinawa-cumbre okinawa-sanshin okinawa-baile okinawa-castillo okinawa-fuerte okinawa-hielo okinawa-hamaca',
 'g1-viaje': 'g-noche g-desayuno g-cartera g-cafe g-brindis g-comer g-museo g-paloma g-presentarse',
 'g2-viaje': 'g-precio g-probar g-tarjeta g-picante g-cuenta g-agua g-taxi g-billetes g-revisor',
 'g3-viaje': 'g-foto g-asiento g-equipaje g-perdido g-barriga g-pasaporte g-bienvenida g-calentar g-bolsa',
 # Conversaciones para escuchar (content/conversaciones.txt)
 'c1-charlas': 'c-restaurante c-cafe c-ramen c-konbini c-ropa c-fruta c-correos c-museo c-regalo',
 'c2-charlas': 'c-oficina c-calle c-objetos c-almacenes c-familia c-parque c-visita c-piso c-gato',
 'c3-charlas': 'c-tarde c-dentista c-biblioteca c-cine c-festival c-taxi c-anden c-bus c-recuerdos',
 'c4-charlas': 'c-hotel c-fotos c-medico c-lapiz c-ryokan c-farmacia c-movil c-fuji c-koban',
 'w1-mundo': 'k-tokio k-eeuu k-italia k-francia k-suiza k-mexico k-rusia k-brasil k-alemania k-espana k-india k-londres k-finlandia k-california k-hotel k-cohete',
 'w2-ropa': 'k-falda k-mascarilla k-casco k-lana k-toalla k-pendientes k-pantalon k-gafas-sol k-mochila k-chaqueta k-boton k-tela k-cuaderno k-boli k-nota k-papel',
 'w3-comida': 'k-salsa k-tortilla k-pollo k-apio k-kiwi k-mousse k-ensalada k-yogur k-tempura k-gyoza k-konjac k-arroz-crudo k-te-leche k-whisky k-menu k-cafeteria',
 'w4-naturaleza': 'k-oveja k-mariposa k-dragon k-leon k-puma k-tulipan k-estanque k-cordillera k-viento k-tifon k-humo k-tiempo k-animales k-ciudad k-metro k-pared',
 'w5-objetos': 'k-mando k-camion k-yoyo k-videojuego k-ascensor k-calendario k-video k-robot k-pesas k-ducha k-champu k-carrete k-ajedrez k-archivo k-panuelos k-revista',
 'w6-gente': 'k-esqui k-canoa k-heroe k-equipo k-oficinista k-golf k-noticias k-acampada k-espectaculo k-barbacoa k-jazz k-entrevista k-discoteca k-chef k-halloween k-camarero',
 'w7-cuerpo': 'k-yo k-cabeza k-cara k-espalda k-dedo k-garganta k-rodilla k-familia k-hermanos k-sueno k-magia k-hambre k-nombre k-color k-costura k-universidad',
 'w8-varios': 'k-azul k-blanco k-negro k-derecha k-izquierda k-pasaporte k-almacenes k-apartamento k-fan k-comprobar k-atencion k-numero k-presentacion k-al-reves k-diccionario k-delgado',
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

CREAM, PINK, BROWN = (244, 230, 200), (242, 168, 160), (70, 42, 30)
def numbers(out):
    """Viñetas de los kanji de números: de 1 a 10 manzanas (n-1…n-10) y etiquetas de precio (n-0, n-100, n-300, n-600, n-1000, n-10000)."""
    apple = Image.open(f'{out}/v-manzana.webp').convert('RGB')
    mask, (w, h) = apple.copy(), apple.size
    for xy in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)): ImageDraw.floodfill(mask, xy, (0, 0, 255), thresh=70)
    alpha = mask.convert('RGB').split()[2].point(lambda v: 0 if v > 250 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    box = alpha.getbbox()
    apple, alpha = apple.crop(box), alpha.crop(box)
    rows = {1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [3, 3, 3], 10: [4, 3, 3]}
    paper = Image.effect_noise((300, 300), 14).point(lambda v: v - 128 + 120)
    def save(im, name): Image.blend(im, Image.merge('RGB', [paper] * 3), .05).save(f'{out}/{name}.webp', quality=78, method=6)
    for n, lines in rows.items():
        im = Image.new('RGB', (300, 300), CREAM)
        size = min(200, int(270 / max(max(lines), len(lines))) - 6)
        a, m = apple.resize((size, size), Image.LANCZOS), alpha.resize((size, size), Image.LANCZOS)
        for r, k in enumerate(lines):
            y = 150 + int((r - (len(lines) - 1) / 2) * (size + 8)) - size // 2
            for c in range(k): im.paste(a, (150 + int((c - (k - 1) / 2) * (size + 6)) - size // 2, y), m)
        save(im, f'n-{n}')
    for n in (0, 100, 300, 600, 1000, 10000):
        im = Image.new('RGB', (900, 900), PINK); d = ImageDraw.Draw(im)
        tag = [(60, 450), (230, 230), (840, 230), (840, 670), (230, 670)]
        d.line([(170, 450), (60, 330), (0, 250)], fill=BROWN, width=16)
        d.polygon(tag, fill=CREAM); d.line(tag + tag[:2], fill=BROWN, width=26, joint='curve')
        d.ellipse((150, 415, 220, 485), fill=PINK, outline=BROWN, width=14)
        f = ImageFont.truetype(FONT, {4: 175, 5: 145}.get(len(str(n)), 220))
        d.text((535, 450), str(n), font=f, fill=BROWN, anchor='mm')
        save(im.resize((300, 300), Image.LANCZOS), f'n-{n}')

if __name__ == '__main__':
    src, out = sys.argv[1:3]
    os.makedirs(out, exist_ok=True)
    for sheet, ids in SHEETS.items():
        if not os.path.exists(f'{src}/{sheet}.png'): continue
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
    # Los dibujos con varios elementos (¿dónde está?), sin el suelo que sobra: uno por archivo y al doble de tamaño, porque se ven más grandes
    for sid, top in (('salon', 100), ('cuarto', 0), ('parque', 0), ('cocina', 0)):
        if os.path.exists(f'{src}/posiciones/{sid}.png'):
            Image.open(f'{src}/posiciones/{sid}.png').convert('RGB').crop((0, top, 1024, top + 880)).resize((640, 550), Image.LANCZOS).save(f'{out}/pos-{sid}.webp', quality=76, method=6)
    # La farmacia se repitió en una lámina propia; al reloj del pasillo se le tapa la hora, que daría la respuesta
    if os.path.exists(f'{src}/c5-farmacia.png'):
        im = Image.open(f'{src}/c5-farmacia.png').convert('RGB')
        im.crop((50, 50, 974, 974)).resize((300, 300), Image.LANCZOS).save(f'{out}/c-farmacia.webp', quality=72, method=6)
    if os.path.exists(f'{out}/c-tarde.webp') and os.path.exists(f'{src}/c3-charlas.png'):
        im = Image.open(f'{src}/c3-charlas.png').convert('RGB')
        im.paste(im.crop((222, 18, 302, 98)), (133, 18))
        im.crop((20, 20, 326, 326)).save(f'{out}/c-tarde.webp', quality=72, method=6)
    if os.path.exists(f"{out}/v-manzana.webp"): numbers(out)
