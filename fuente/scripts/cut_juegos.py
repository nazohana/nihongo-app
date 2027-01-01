"""Dibujos sueltos de los minijuegos (public/games/<id>.webp), sin fondo.
- Láminas propias, sobre magenta: recipientes, sitios, ingredientes y estados, en /mnt/project-files/nihongo-app/actividades/juegos/.
- Objetos de las viñetas (public/scenes): se quita su fondo liso.
Uso, desde fuente/: python3 scripts/cut_juegos.py <carpeta de láminas>"""
import os, re, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from cut_scenes import SHEETS as SCENES, panel

GAMES = open('src/data/games.ts').read() + open('src/components/GameAct.tsx').read()
ACTS = os.path.dirname(sys.argv[1].rstrip('/'))

SHEETS = {
 'recipientes': (3, 640, 'bol cesta maleta fiambrera plato caja mochila olla bandeja'),
 'sitios': (3, 640, 'calendario ventana-abierta marco mundo habitacion aparcamiento paisaje ficha agenda'),
 'ingredientes': (4, 260, 'fideos huevo-cocido nori chashu naruto cebolleta maiz caldo onigiri salmon fresa seta zanahoria agua hielo huevo-frito'),
 'estados': (4, 440, 'ventana-marco ventana-hoja - - nevera-cerrada nevera-abierta caja-cerrada caja-abierta libro-cerrado libro-abierto paraguas-cerrado paraguas-abierto lampara tele ventilador cortina'),
}
VINETAS = '''v-arroz v-pan v-carne v-te v-leche v-cafe v-cerveza v-ramen v-curry v-manzana v-libro v-bolso v-llave v-reloj v-camisa v-zapatos v-sombrero v-gafas
v-paraguas v-regalo v-lapiz v-foto v-guitarra v-perro v-gato v-conejo v-flor v-chocolate v-pudin v-tarta v-helado v-zumo v-repollo v-hamburguesa v-pizza v-platano v-tomate v-limon
v-melon v-galleta v-mermelada v-caramelo v-queso v-camara v-tenedor v-cuchillo v-corbata v-abrigo v-jersey v-sandwich v-radio v-jamon v-mantequilla v-vino v-azucar v-soja v-patata
v-mandarina v-tofu v-carta v-mapa v-kimono v-billete v-muneca v-telefono v-palillos v-bento v-silla v-ordenador v-pescado v-sushi v-verdura v-fruta
k-falda k-mascarilla k-casco k-toalla k-pantalon k-gafas-sol k-mochila k-chaqueta k-cuaderno k-boli k-nota k-papel k-kiwi k-ensalada k-yogur k-mando k-panuelos k-revista k-pasaporte
k-diccionario k-calendario k-champu k-tulipan k-apio k-pollo k-menu k-pendientes'''.split()
VINETAS = [n for n in VINETAS if re.search(rf"'{n}'", GAMES)]
# Se ve el fondo entre sus partes
HOLES = ['v-cafe', 'v-silla', 'v-bolso']
OUT = 'public/games'
# En estados.png: la puerta entera y su hoja (izquierda, arriba, derecha, abajo)
DOOR, LEAF = (562.5, 24.5, 705.5, 247.5), (575.5, 37.5, 692, 247.5)
USED = {n for _, _, names in SHEETS.values() for n in names.split() if re.search(rf"'{n}'", GAMES)}
WIDE = sorted(set(re.findall(r"\['((?!games/|pos-)[a-z][a-z0-9-]+)', '", GAMES[GAMES.index('const PLACES'):GAMES.index('type Rest')]) + re.findall(r"s\('([a-z0-9-]+)'\)", GAMES)))

K = 4
def big(path):
    """La lámina, ampliada x4 (tarda unos 10 s; se guarda en /tmp)"""
    out = '/tmp/x4-' + os.path.basename(path)
    if not os.path.exists(out):
        from ampliar import up
        im = Image.open(path).convert('RGBA')  # Figma la da a veces ya sin fondo: entonces, sobre magenta
        up(Image.alpha_composite(Image.new('RGBA', im.size, '#ff00ff'), im)).save(out, compress_level=1)
    return Image.open(out).convert('RGB')

def save(rgb, alpha, name, size):
    im = Image.fromarray(np.dstack([rgb, alpha]).astype('uint8'), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=80, method=6)

def sheet(path, n, size, names):
    a = np.asarray(big(path)).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # Cuánto magenta puro queda en cada punto: 1, fondo; el borde se mezcla
    m = np.clip((np.minimum(r, b) - g) / 200, 0, 1) * (np.abs(r - b) < 110)
    solid = nd.binary_opening(m < .45, iterations=K)
    lab, k = nd.label(solid)
    box = nd.find_objects(lab); c = nd.center_of_mass(solid, lab, range(1, k + 1)); area = nd.sum(solid, lab, range(1, k + 1))
    H, W = solid.shape
    for i, name in enumerate(names.split()):
        if name == '-' or name not in USED: continue
        ids = [j for j in range(k) if area[j] > 60 * K * K and int(c[j][0] * n / H) == i // n and int(c[j][1] * n / W) == i % n]
        s = tuple(slice(max(0, min(box[j][q].start for j in ids) - 16), max(box[j][q].stop for j in ids) + 16) for q in (0, 1))
        me = np.isin(lab[s], [j + 1 for j in ids])
        # Un punto hacia dentro y suavizado: no queda ribete rosa
        alpha = nd.gaussian_filter(nd.binary_erosion(me, iterations=K).astype(float), K * .5)
        core = nd.binary_erosion(me, iterations=3 * K)
        near = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
        rgb = np.where(core[..., None], a[s], a[s][near[0], near[1]])
        save(rgb, np.clip(alpha * 1.3, 0, 1) * 255, name, size)

def door(path):
    """La puerta, en dos piezas: el marco con el jardín detrás (puerta-marco) y la hoja (puerta-hoja), que gira sola. El trozo de jardín que tapaba la hoja abierta es el resto en espejo: con la hoja abierta tampoco se ve"""
    im = big(path); q = lambda x0, y0, x1, y1: im.crop(tuple(int(v * K) for v in (x0, y0, x1, y1)))
    leaf = q(*LEAF); garden = q(866, 39, 952.5, 246)
    base = q(*DOOR); w, h = int((LEAF[2] - LEAF[0] - 3) * K), int((LEAF[3] - LEAF[1] - 1.5) * K)
    garden = garden.resize((garden.width * h // garden.height, h), Image.LANCZOS)
    hole = Image.new('RGB', (w, h)); hole.paste(garden.transpose(Image.FLIP_LEFT_RIGHT), (w - 2 * garden.width, 0)); hole.paste(garden, (w - garden.width, 0))
    base.paste(hole, (int((LEAF[0] - DOOR[0] + 1.5) * K), int((LEAF[1] - DOOR[1] + 1.5) * K)))
    for x, name in ((base, 'puerta-marco'), (leaf, 'puerta-hoja')):
        x.thumbnail((480 * x.height // base.height, 480 * x.height // base.height), Image.LANCZOS); x.save(f'{OUT}/{name}.webp', quality=82, method=6)

def scene(name):
    """El dibujo tal como lo recorta cut_scenes.py, sacado de su lámina; sin lámina (v-montana), el de la app"""
    s, ids = next(((s, v.split()) for s, v in SCENES.items() if name in v.split()), ('', []))
    path = next((p for p in (f'{ACTS}/{s}.png', f'{ACTS}/../ruta/escenas/{s}.png') if os.path.exists(p)), None)
    if not path: return Image.open(f'public/scenes/{name}.webp').convert('RGB')
    im = Image.open(path).convert('RGB'); (W, H), n = im.size, 3 if len(ids) == 9 else 4; r, c = divmod(ids.index(name), n)
    b = panel(im.convert('L'), (c * W // n, r * H // n, (c + 1) * W // n, (r + 1) * H // n)); s = min(b[2] - b[0], b[3] - b[1])
    x, y = (b[0] + b[2] - s) // 2, (b[1] + b[3] - s) // 2
    return im.crop((x, y, x + s, y + s))

def tile(name):
    from ampliar import up
    small = scene(name); large = up(small)
    a = np.asarray(small).astype(float)
    H, W, _ = a.shape
    ring = np.zeros((H, W), bool); ring[2:9, 2:-2] = ring[-9:-2, 2:-2] = ring[2:-2, 2:9] = ring[2:-2, -9:-2] = True
    bg = np.median(a[ring], axis=0)
    # La silueta se busca en grande, con las mismas medidas
    a = np.asarray(large).astype(float)
    d = nd.gaussian_filter(np.sqrt(((a - bg) ** 2).sum(-1)), .7 * K)
    like = d < 62
    e = 3 * K; like[:e] = like[-e:] = True; like[:, :e] = like[:, -e:] = True
    lab, _ = nd.label(like)
    out = like if name in HOLES else lab == lab[0, 0]
    me = nd.binary_opening(~out if name in HOLES else nd.binary_fill_holes(~out), iterations=2 * K)
    lab, k = nd.label(me)
    if k > 1:
        area = nd.sum(me, lab, range(1, k + 1)); tall = [s[0].stop - s[0].start for s in nd.find_objects(lab)]; me = np.isin(lab, [j + 1 for j in range(k) if area[j] > max(area) * .06 and tall[j] > 12 * K])  # la raya de la mesa, fuera
    alpha = nd.gaussian_filter(nd.binary_erosion(me, iterations=K).astype(float), K * .5)
    save(a, np.clip(alpha * 1.25, 0, 1) * 255, name, {'v-reloj': 640, 'v-mapa': 560}.get(name, 260))

def dial():
    """El reloj sin agujas: las dibuja la app"""
    im = Image.open(f'{OUT}/v-reloj.webp').convert('RGBA'); a = np.asarray(im).astype(float).copy()
    H, W, _ = a.shape; y, x = np.mgrid[:H, :W]; r = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
    light = a[(r < .6) & (a[..., :3].sum(-1) > 600)][:, :3]
    ang = np.degrees(np.arctan2(y - H / 2, x - W / 2)) % 30
    me = (r < .66) | ((r < .78) & (ang > 7) & (ang < 23))
    soft = nd.gaussian_filter(me.astype(float), 1.5)[..., None]
    grain = nd.gaussian_filter(np.random.default_rng(1).normal(0, 1, (H, W)), 1.6)[..., None] * 9
    a[..., :3] = a[..., :3] * (1 - soft) + np.clip(np.median(light, axis=0) + grain, 0, 255) * soft
    Image.fromarray(a.astype('uint8'), 'RGBA').save(f'{OUT}/esfera.webp', quality=82, method=6)
    im.thumbnail((260, 260), Image.LANCZOS); im.save(f'{OUT}/v-reloj.webp', quality=80, method=6)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    src, only = sys.argv[1], sys.argv[2:]
    if not only or 'laminas' in only:
        for s, (n, size, names) in SHEETS.items(): sheet(f'{src}/{s}.png', n, size, names)
        door(f'{src}/estados.png')
    if not only or 'vinetas' in only:
        with Pool(4) as p: p.map(tile, VINETAS)
        dial()
    # Las viñetas que en los juegos se ven grandes, al doble; y las de tocar, sin reducir. Si se vuelve a usar cut_scenes.py, repetir esto después
    if not only or 'escenas' in only:
        from ampliar import up
        for v in WIDE: up(scene(v)).resize((440, 440), Image.LANCZOS).save(f'public/scenes/{v}.webp', quality=74, method=6)
        for sid, top in (('salon', 100), ('cuarto', 0), ('parque', 0), ('cocina', 0)):
            Image.open(f'{ACTS}/posiciones/{sid}.png').convert('RGB').crop((0, top, 1024, top + 880)).save(f'public/scenes/pos-{sid}.webp', quality=74, method=6)
