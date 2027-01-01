"""Monta los badges de estudio. En una semana hay UN solo personaje, siempre con la misma forma.

  python3 componer_badges.py kami    <dibujo.png> <public/badges/AAAA-MM-DD>   el de cada semana: 8.webp, puzzle.webp, omamori-azul.webp y omamori-verde.webp.
                                     El dibujo es cuadrado y ya lleva el fondo, con el kami centrado en el 65 % del medio.

Ya no se usan; quedan por si hay que rehacer algo antiguo:
  python3 componer_badges.py puzzle  <carpeta> <public/badges/AAAA-MM-DD> <lámina> <n> <casilla>   el badge de la semana (8.webp), las piezas (puzzle.webp) y omamori.webp.
                                     Lo que ya exista no se rehace, salvo puzzle.webp.
                                     La lámina tiene n x n fondos sin personaje (sirve una para todo el mes); con n = 1, es un solo fondo.
                                     Usa el último de "badges" de la paleta, que puede ser el único, y el último de "alto".
  python3 componer_badges.py semana  <carpeta> <public/badges/AAAA-MM-DD>                  8 dibujos (los 7 de la semana y el diamante) y omamori.webp
  python3 componer_badges.py platino <fondo.png> <public/badges/platino/AAAA-MM.webp> <carpeta> <carpeta>…   junta el personaje de cada semana del mes
  python3 componer_badges.py leyenda <dibujo.png> <public/badges/leyenda.webp>
  python3 componer_badges.py marcos-leyenda <carpeta> <originales de badges/anuales>             un marco por animal del zodiaco japonés; después, scripts/marcos_anuales.py les da cada metal
  python3 componer_badges.py marcos  <carpeta de láminas> <public/badges>

Carpeta de una semana (la fecha es la de su lunes):
  personaje.png   recorte transparente del personaje, con el cuerpo y los detalles en dos colores claros y lisos
  fondos.png      rejilla 3x3 de fondos sin personaje, con el centro despejado, del más sencillo al más espectacular
  paleta.json     {"fondos": [8 casillas], "alto": [primero, último] (alto del personaje respecto al hueco del marco; menos si es ancho),
                   "zonas": {"cuerpo": color, "aletas": color} (colores originales que se cambian; lo demás se queda igual),
                   "badges": [8 × {"cuerpo", "aletas", "detalle": 0-1}]}
  regiones.png    opcional, en lugar de "zonas": mismo tamaño que el personaje y el color de cada zona (rojo cuerpo, verde aletas,
                  y manchas en azul, cian, magenta y amarillo, que se colorean con "manchas": [4 colores o null]). Lo negro no cambia.
  Opcional en paleta.json: "omamori": {"cuerpo", "aletas"} (tela y ribete del omamori; si falta, los del badge de oro) y
  "personaje_omamori" (cuál de los 8 colores del personaje lleva; 8 si falta).
Un color puede ser una lista: hace un degradado de arriba abajo.

Sin fuego en ningún espíritu."""
import colorsys, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Marco de cada badge de la semana: los dos con más relieve de cada material y el mejor de oro y de diamante
WEEK = [('madera', 6), ('madera', 7), ('bronce', 5), ('bronce', 6), ('plata', 5), ('plata', 6), ('oro', 6), ('diamante', 6)]
TIERS = [('madera', 7), ('bronce', 6), ('plata', 6), ('oro', 6), ('diamante', 6)]
HOLE = (.80, .64)    # hueco del marco respecto a su diámetro: fino al principio, grueso al final
HEIGHT = (.6, .86)   # alto del personaje respecto al hueco
PLATINUM_HOLE, LEGEND_HOLE = .56, .52
ART = .84            # tamaño del dibujo respecto al marco (.medal-art en styles.css)
SIZE = 400

def ring_t(tier, level):
    """Grosor del marco: de 0 (el primero de madera) a 1 (el último de diamante)."""
    i = 0
    for t, c in TIERS:
        if t == tier: return (i + level - 1) / 30
        i += c

def lerp(ab, t): return ab[0] + (ab[1] - ab[0]) * t
def hexa(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)

# ---------- personaje ----------
ZONES = {'cuerpo': (255, 0, 0), 'aletas': (0, 255, 0), 0: (0, 0, 255), 1: (0, 255, 255), 2: (255, 0, 255), 3: (255, 255, 0)}

def paint(c, h):
    """Color liso, o degradado vertical si es una lista."""
    if isinstance(c, str): return np.broadcast_to(hexa(c), (h, 1, 3))
    y = np.linspace(0, len(c) - 1, h); i = np.minimum(y.astype(int), len(c) - 2); f = (y - i)[:, None]
    cs = np.array([hexa(x) for x in c])
    return (cs[i] * (1 - f) + cs[i + 1] * f)[:, None]

def recolor(char, zones, p):
    rgb, h = char[..., :3], char.shape[0]
    lum = rgb @ np.array([.3, .59, .11], np.float32) / 255
    d = p.get('detalle', 1)
    out = rgb.copy()
    for z, code in ZONES.items():
        w = zones[z][..., None]
        c = p['cuerpo'] if z == 'cuerpo' else p['aletas'] if z == 'aletas' else ((p.get('manchas') or [None] * 4)[z] or p['cuerpo'])
        col = paint(c, h)
        # La luz del dibujo original da el volumen: trazo oscuro, líneas de escamas, color y brillo
        line = np.clip((lum - .22) / .22, 0, 1)[..., None]
        shade = np.clip((lum - .44) / .24, 0, 1)[..., None]
        light = np.clip((lum - .72) / .24, 0, 1)[..., None]
        shade = 1 - (1 - shade) * (.45 + .55 * d)
        base = col * (.66 + .34 * shade)
        base = base + (255 - base) * light * (.14 + .34 * d)
        ink = np.array([60, 38, 24], np.float32)
        out = out * (1 - w) + (ink * (1 - line) + base * line) * w
    return out

# ---------- fondos ----------
def cells(path, n=4):
    """Interior de cada casilla: se busca dónde acaba el papel crema y se salta el borde marrón."""
    im = Image.open(path).convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, '#f5e6cc'), Image.fromarray(np.dstack([np.asarray(im)[..., :3], np.where(np.asarray(im)[..., 3] > 200, 255, 0).astype(np.uint8)]), 'RGBA')).convert('RGB')
    dark = np.asarray(im.convert('L')) < 115
    s, out = im.width / n, []
    for j in range(n * n):
        r, c = divmod(j, n); x0, y0 = round(c * s), round(r * s)
        a = dark[y0:round(y0 + s), x0:round(x0 + s)]
        xs, ys = np.where(a.mean(0) > .5)[0], np.where(a.mean(1) > .5)[0]
        e = round(s * .035)
        out.append(im.crop((x0 + xs[0] + e, y0 + ys[0] + e, x0 + xs[-1] - e, y0 + min(ys[-1], ys[0] + xs[-1] - xs[0]) - e)))
    return out

def hue_zones(char, colors):
    """Por tono: cada punto va a la zona de tono más parecido; los poco saturados (cara, brillos) y los negros se quedan igual."""
    hsv = np.asarray(Image.fromarray(char[..., :3].astype(np.uint8)).convert('HSV')).astype(np.float32)
    zones = {z: np.zeros(char.shape[:2], np.float32) for z in ZONES}
    want = {z: [v * 255 for v in colorsys.rgb_to_hsv(*(hexa(c) / 255))[:2]] for z, c in colors.items()}
    far = {z: np.minimum(np.abs(hsv[..., 0] - h), 256 - np.abs(hsv[..., 0] - h)) for z, (h, _) in want.items()}
    near = np.min(list(far.values()), axis=0)
    for z, (_, sat) in want.items():
        m = Image.fromarray(((far[z] == near) & (near < 34) & (hsv[..., 1] > sat * .5)).astype(np.uint8) * 255)
        zones[z] = np.asarray(m.filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) / 255
    return zones

def character(src):
    """Personaje, sus zonas y su paleta."""
    pal = json.load(open(f'{src}/paleta.json'))
    char = np.asarray(Image.open(f'{src}/personaje.png').convert('RGBA'))
    ys, xs = np.where(char[..., 3] > 128)
    box = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    char = char[box].astype(np.float32)
    if os.path.exists(f'{src}/regiones.png'):
        zimg = np.asarray(Image.open(f'{src}/regiones.png').convert('RGB')).astype(np.float32)[box]
        return char, {z: (np.abs(zimg - np.array(c)).sum(2) < 120).astype(np.float32) for z, c in ZONES.items()}, pal
    return char, hue_zones(char, pal['zonas']), pal

def painted(char, zones, p, h):
    """Personaje recoloreado, con el alto pedido. Premultiplicado, para que el borde no arrastre colores del fondo original."""
    rgb = recolor(char, zones, p)
    im = Image.fromarray(np.dstack([rgb, char[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')
    return im.convert('RGBa').resize((round(h * im.width / im.height), round(h)), Image.LANCZOS).convert('RGBA')

def place(im, fig, x, y):
    """Centra por el peso del dibujo, no por sus extremos: así una cola o una oreja largas no lo descolocan."""
    ys, xs = np.where(np.asarray(fig)[..., 3] > 128)
    im.alpha_composite(fig, (max(0, round(x - xs.mean())), max(0, round(y - ys.mean()))))

def omamori(char, zones, pal, out):
    """Amuleto de la semana: scripts/omamori.png con los colores de la semana y su personaje en el medallón. El lazo va aparte, en la app."""
    base = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'omamori.png')).convert('RGBA')).astype(np.float32)
    im = painted(base, hue_zones(base, {'cuerpo': '#7CC49A', 'aletas': '#F2BE45'}), {'detalle': 1, **(pal.get('omamori') or pal['badges'][min(6, len(pal['badges']) - 1)])}, base.shape[0])
    w, h = im.size
    room = w * .6                                    # diámetro del medallón
    tall = min(1, char.shape[0] / char.shape[1])     # un personaje ancho se ajusta por el ancho
    place(im, painted(char, zones, pal['badges'][pal.get('personaje_omamori', len(pal['badges'])) - 1], room * .9 * tall), w / 2, h * .496)
    im.save(f'{out}/omamori.webp', quality=86, method=6)

def week(src, out):
    os.makedirs(out, exist_ok=True)
    char, zones, pal = character(src)
    bgs = cells(f'{src}/fondos.png', 3)
    for i, frame in enumerate(WEEK):
        vis = lerp(HOLE, ring_t(*frame)) / ART * SIZE   # diámetro que deja ver el marco
        side = round(vis * 1.03)
        pad = (SIZE - side + 1) // 2
        bg = np.pad(np.asarray(bgs[pal['fondos'][i] - 1].resize((side, side), Image.LANCZOS)), ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:SIZE, :SIZE]
        im = Image.fromarray(bg).convert('RGBA')
        place(im, painted(char, zones, pal['badges'][i], vis * lerp(pal.get('alto', HEIGHT), i / 7)), SIZE / 2, SIZE / 2)
        im.convert('RGB').save(f'{out}/{i + 1}.webp', quality=82, method=6)
    omamori(char, zones, pal, out)

def scene(char, zones, pal, back, size):
    """Personaje sobre su fondo. El centro es lo que se ve sin marco; alrededor va un relleno, que asoma si se usa de foto con un marco fino."""
    vis = lerp(HOLE, ring_t('diamante', 6)) / ART * size
    side = round(vis * 1.03); pad = (size - side + 1) // 2
    pic = back.resize((side, side), Image.LANCZOS)
    if side > back.width * 2:  # muy ampliado: se recupera el filo y se le da el grano del papel
        pic = pic.filter(ImageFilter.UnsharpMask(side / back.width, 70, 2))
        grain = np.random.default_rng(1).normal(0, 7, (side, side, 1))
        pic = Image.fromarray((np.asarray(pic) + grain).clip(0, 255).astype(np.uint8))
    im = Image.fromarray(np.pad(np.asarray(pic), ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:size, :size]).convert('RGBA')
    place(im, painted(char, zones, pal['badges'][-1], vis * pal.get('alto', HEIGHT)[-1]), size / 2, size / 2)
    return im.convert('RGB')

CENTER = 100 / 127   # lo que se ve del dibujo sin marco (el resto es relleno)
def puzzle(src, out, sheet, n, cell):
    """El badge de la semana (8.webp), el dibujo de las piezas (puzzle.webp: solo el centro, al doble de detalle, porque la pieza nueva se ve ampliada) y el omamori."""
    os.makedirs(out, exist_ok=True)
    char, zones, pal = character(src)
    back = Image.open(sheet).convert('RGB') if n == '1' else cells(sheet, int(n))[int(cell) - 1]
    if not os.path.exists(f'{out}/8.webp'): scene(char, zones, pal, back, 800).save(f'{out}/8.webp', quality=84, method=6)
    big = 1640; e = round(big * (1 - CENTER) / 2)
    scene(char, zones, pal, back, big).crop((e, e, big - e, big - e)).save(f'{out}/puzzle.webp', quality=80, method=6)
    if not os.path.exists(f'{out}/omamori.webp'): omamori(char, zones, pal, out)

# Tela de cada omamori: el azul y el verde son iguales todas las semanas, porque el color dice qué puede traer (lib/pearls.ts)
CLOTHS = {'azul': '#2f62ab', 'verde': '#5da03f'}
def kami(src, out):
    """Un solo dibujo con su fondo: el badge, el puzzle y los omamoris, que lo llevan dentro del medallón."""
    os.makedirs(out, exist_ok=True)
    pic = Image.open(src).convert('RGB')
    side = round(800 * CENTER); pad = (801 - side) // 2
    small = np.asarray(pic.resize((side, side), Image.LANCZOS))
    Image.fromarray(np.pad(small, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:800, :800]).save(f'{out}/8.webp', quality=86, method=6)
    pic.resize((1292, 1292), Image.LANCZOS).save(f'{out}/puzzle.webp', quality=82, method=6)
    base = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'omamori.png')).convert('RGBA')).astype(np.float32)
    zones = hue_zones(base, {'cuerpo': '#7CC49A', 'aletas': '#F2BE45'})
    for name, cloth in CLOTHS.items():
        im = painted(base, zones, {'cuerpo': cloth, 'aletas': '#e3ab3b', 'detalle': 1}, base.shape[0])
        d = round(im.width * .635)
        m = Image.new('L', (d * 4, d * 4)); ImageDraw.Draw(m).ellipse((0, 0, d * 4 - 1, d * 4 - 1), fill=255)
        im.paste(pic.resize((d, d), Image.LANCZOS), (round(im.width / 2 - d / 2), round(im.height * .496 - d / 2)), m.resize((d, d), Image.LANCZOS))
        im.save(f'{out}/omamori-{name}.webp', quality=86, method=6)

# Sitio (x, y desde el centro) y tamaño de cada personaje en el platino, según cuántas semanas tenga el mes
SPOTS = {
    1: (.6, [(0, .05)]), 2: (.5, [(-.21, .06), (.21, .08)]), 3: (.42, [(0, -.17), (-.22, .15), (.22, .15)]),
    4: (.38, [(-.19, -.13), (.19, -.13), (-.2, .2), (.2, .2)]), 5: (.35, [(-.2, -.17), (.2, -.17), (-.28, .13), (.28, .13), (0, .2)]),
}

def platinum(bg, out, *srcs):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    size = 640; vis = PLATINUM_HOLE / ART * size
    side = round(vis * 1.03); pad = (size - side + 1) // 2
    back = np.asarray(Image.open(bg).convert('RGB').resize((side, side), Image.LANCZOS))
    im = Image.fromarray(np.pad(back, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:size, :size]).convert('RGBA')
    box, spots = SPOTS[len(srcs)]
    for src, (x, y) in zip(srcs, spots):
        char, zones, pal = character(src)
        h, w = char.shape[:2]
        place(im, painted(char, zones, pal['badges'][-1], box * vis * min(1.15 if h > w else 1, h / w)), size / 2 + x * vis, size / 2 + y * vis)
    im.convert('RGB').save(out, quality=84, method=6)

def legend(src, out):
    """La llama llena el hueco de su marco."""
    size = 900; side = round(LEGEND_HOLE / ART * size * 1.04); pad = (size - side + 1) // 2
    pic = np.asarray(Image.open(src).convert('RGB').resize((side, side), Image.LANCZOS))
    Image.fromarray(np.pad(pic, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:size, :size]).save(out, quality=84, method=6)

# ---------- marcos ----------
def ring(cell, hole_to, plain=False, size=420, once=False):
    """Redibuja un marco en coordenadas polares: redondo del todo y con el hueco pedido.
    Si el marco es fino, el dibujo se repite más veces alrededor en lugar de aplastarse; con once, da una sola vuelta."""
    solid = cell[..., 3] > 190  # lo demás es un halo semitransparente
    ys, xs = np.where(solid)
    cx, cy, rx, ry = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    row, col = solid[round(cy)], solid[:, round(cx)]
    def gap(v, m): return next(d for d in range(m) if v[m - d]) + next(d for d in range(m) if v[m + d])
    # El hueco puede no estar en el centro justo: se corrige poco a poco hacia dentro
    def off(v, m): return (next(d for d in range(m) if v[m + d]) - next(d for d in range(m) if v[m - d])) / 2
    ox, oy = off(row, round(cx)), off(col, round(cy))
    hole = (gap(row, round(cx)) / rx + gap(col, round(cy)) / ry) / 4
    ratio = ((1 + hole_to) / (1 + hole)) / ((1 - hole_to) / (1 - hole))
    k = 1 if once else max(1, round(ratio * 2) / 2)  # con vueltas y media la unión queda abajo, entre dos emblemas
    N = size * 2
    v = (np.arange(N) + .5) / N * 2 - 1
    X, Y = np.meshgrid(v, v)
    rad, ang = np.hypot(X, Y), np.arctan2(X, -Y) * k + (np.radians(20) if k % 1 else 0)
    # El trazo oscuro de los bordes conserva su grosor; solo se adapta la banda de dentro
    u = (rad - hole_to) / (1 - hole_to)
    e_src, e_dst = (.03 / (1 - hole), .03 / (1 - hole_to)) if once else (.055 / (1 - hole), .032 / (1 - hole_to))
    u = np.interp(u, [0, e_dst, 1 - e_dst, 1], [0, e_src, 1 - e_src, 1])
    if plain: u = np.where((u > e_src) & (u < 1 - e_src), e_src + (u - e_src) * .4, u)  # solo la veta, sin la línea grabada
    r = np.clip(hole + u * (1 - hole), hole + .012, .988)
    near = np.clip((1 - r) / (1 - hole), 0, 1)
    cx, cy = cx + ox * near, cy + oy * near
    sx, sy = np.clip(cx + np.sin(ang) * r * rx, 0, len(cell) - 2), np.clip(cy - np.cos(ang) * r * ry, 0, len(cell) - 2)
    x0, y0 = sx.astype(int), sy.astype(int)
    fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
    rgb = cell[..., :3]
    pic = (rgb[y0, x0] * (1 - fx) + rgb[y0, x0 + 1] * fx) * (1 - fy) + (rgb[y0 + 1, x0] * (1 - fx) + rgb[y0 + 1, x0 + 1] * fx) * fy
    alpha = ((rad >= hole_to) & (rad <= .995)) * 255
    return Image.fromarray(np.dstack([pic, alpha]).astype(np.uint8), 'RGBA').resize((size, size), Image.LANCZOS)

def rings(src, out):
    """marcos-<material>.png: 3x2 marcos, del relieve más sencillo al más complejo. El primero de madera, sin relieve, sale de alisar el segundo.
    marco-platino.png: un solo marco. De bronce en adelante solo se guardan los que se usan."""
    os.makedirs(out, exist_ok=True)
    for tier, count in TIERS:
        sheet = np.asarray(Image.open(f'{src}/marcos-{tier}.png').convert('RGBA')).astype(np.float32)
        cs = [sheet[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512] for r in range(2) for c in range(3)]
        if count == 7: cs.insert(0, cs[0])
        for lv, cell in enumerate(cs, 1):
            if tier != 'madera' and (tier, lv) not in WEEK: continue
            ring(cell, lerp(HOLE, ring_t(tier, lv)), plain=tier == 'madera' and lv == 1).save(f'{out}/{tier}-{lv}.webp', quality=80, method=6)
    cell = np.asarray(Image.open(f'{src}/marco-platino.png').convert('RGBA')).astype(np.float32)
    ring(cell, PLATINUM_HOLE, size=640, once=True).save(f'{out}/platino.webp', quality=84, method=6)
    platinum_corner(cell, out)

def platinum_corner(cell, out):
    """Cuarto del marco de platino, de arriba a la izquierda, con más detalle: en el banner del ranking se ve muy grande."""
    ring(cell, PLATINUM_HOLE, size=1100, once=True).crop((0, 0, 550, 550)).save(f'{out}/platino-cuarto.webp', quality=84, method=6)

def legend_rings(src, out):
    os.makedirs(out, exist_ok=True)
    for f in sorted(os.listdir(src)):
        cell = np.asarray(Image.open(f'{src}/{f}').convert('RGBA')).astype(np.float32)
        ring(cell, LEGEND_HOLE, size=900, once=True).save(f'{out}/{f[:-4]}.webp', quality=78, method=6)

if __name__ == '__main__':
    {'kami': kami, 'puzzle': puzzle, 'semana': week, 'platino': platinum, 'leyenda': legend, 'marcos-leyenda': legend_rings, 'marcos': rings}[sys.argv[1]](*sys.argv[2:])
