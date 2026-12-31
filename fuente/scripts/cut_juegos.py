"""Dibujos sueltos de los minijuegos (public/games/<id>.webp), sin fondo.
- Láminas propias, sobre magenta: recipientes, ingredientes y estados, en /mnt/project-files/nihongo-app/actividades/juegos/.
- Objetos de las viñetas (public/scenes): se quita su fondo liso.
Uso, desde fuente/: python3 scripts/cut_juegos.py <carpeta de láminas>"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SHEETS = {
 'recipientes': (3, 300, 'bol cesta maleta fiambrera plato caja mochila olla bandeja'),
 'ingredientes': (4, 180, 'fideos huevo-cocido nori chashu naruto cebolleta maiz caldo onigiri salmon fresa seta zanahoria agua hielo huevo-frito'),
 'estados': (4, 256, 'ventana-marco ventana-hoja puerta-cerrada puerta-abierta nevera-cerrada nevera-abierta caja-cerrada caja-abierta libro-cerrado libro-abierto paraguas-cerrado paraguas-abierto lampara tele ventilador cortina'),
}
VINETAS = '''v-arroz v-pan v-carne v-te v-leche v-cafe v-cerveza v-ramen v-curry v-manzana v-libro v-bolso v-llave v-reloj v-camisa v-zapatos v-sombrero v-gafas
v-paraguas v-regalo v-lapiz v-foto v-guitarra v-perro v-gato v-conejo v-flor v-chocolate v-pudin v-tarta v-helado v-zumo v-repollo v-hamburguesa v-pizza v-platano v-tomate v-limon
v-melon v-galleta v-mermelada v-caramelo v-queso v-camara v-tenedor v-cuchillo v-corbata v-abrigo v-jersey v-sandwich v-radio v-jamon v-mantequilla v-vino v-azucar v-soja v-patata
v-mandarina v-tofu v-carta v-mapa v-kimono v-billete v-muneca v-telefono v-palillos v-bento v-silla v-ordenador v-pescado v-sushi v-verdura v-fruta
k-falda k-mascarilla k-casco k-toalla k-pantalon k-gafas-sol k-mochila k-chaqueta k-cuaderno k-boli k-nota k-papel k-kiwi k-ensalada k-yogur k-mando k-panuelos k-revista k-pasaporte
k-diccionario k-calendario k-champu k-tulipan k-apio k-pollo k-menu k-pendientes'''.split()
# Se ve el fondo entre sus partes
HOLES = ['v-cafe', 'v-silla', 'v-bolso']
OUT = 'public/games'

def save(rgb, alpha, name, size):
    im = Image.fromarray(np.dstack([rgb, alpha]).astype('uint8'), 'RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=82, method=6)

def sheet(path, n, size, names):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # Cuánto magenta puro queda en cada punto: 1, fondo; el borde se mezcla
    m = np.clip((np.minimum(r, b) - g) / 200, 0, 1) * (np.abs(r - b) < 110)
    solid = nd.binary_opening(m < .45, iterations=1)
    lab, k = nd.label(solid)
    c = nd.center_of_mass(solid, lab, range(1, k + 1)); area = nd.sum(solid, lab, range(1, k + 1))
    H, W = solid.shape
    for i, name in enumerate(names.split()):
        ids = [j + 1 for j in range(k) if area[j] > 60 and int(c[j][0] * n / H) == i // n and int(c[j][1] * n / W) == i % n]
        me = np.isin(lab, ids)
        # Un punto hacia dentro y suavizado: no queda ribete rosa
        alpha = nd.gaussian_filter(nd.binary_erosion(me, iterations=1).astype(float), .8)
        core = nd.binary_erosion(me, iterations=3)
        near = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
        rgb = np.where(core[..., None], a, a[near[0], near[1]])
        save(rgb, np.clip(alpha * 1.3, 0, 1) * 255, name, size)

def tile(name):
    a = np.asarray(Image.open(f'public/scenes/{name}.webp').convert('RGB')).astype(float)
    H, W, _ = a.shape
    ring = np.zeros((H, W), bool); ring[2:9, 2:-2] = ring[-9:-2, 2:-2] = ring[2:-2, 2:9] = ring[2:-2, -9:-2] = True
    bg = np.median(a[ring], axis=0)
    d = nd.gaussian_filter(np.sqrt(((a - bg) ** 2).sum(-1)), .7)
    like = d < 62
    like[:3] = like[-3:] = True; like[:, :3] = like[:, -3:] = True
    lab, _ = nd.label(like)
    out = like if name in HOLES else lab == lab[0, 0]
    me = nd.binary_opening(~out if name in HOLES else nd.binary_fill_holes(~out), iterations=2)
    lab, k = nd.label(me)
    if k > 1:
        area = nd.sum(me, lab, range(1, k + 1)); tall = [s[0].stop - s[0].start for s in nd.find_objects(lab)]; me = np.isin(lab, [j + 1 for j in range(k) if area[j] > max(area) * .06 and tall[j] > 12])  # la raya de la mesa, fuera
    alpha = nd.gaussian_filter(nd.binary_erosion(me, iterations=1).astype(float), .7)
    save(a, np.clip(alpha * 1.25, 0, 1) * 255, name, 180)

def dial():
    """El reloj sin agujas: las dibuja la app"""
    im = Image.open(f'{OUT}/v-reloj.webp').convert('RGBA'); a = np.asarray(im).astype(float).copy()
    H, W, _ = a.shape; y, x = np.mgrid[:H, :W]; r = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2))
    light = a[(r < .6) & (a[..., :3].sum(-1) > 600)][:, :3]
    ang = np.degrees(np.arctan2(y - H / 2, x - W / 2)) % 30
    me = (r < .66) | ((r < .78) & (ang > 7) & (ang < 23))
    a[me, :3] = light[np.random.default_rng(1).integers(0, len(light), me.sum())] * .5 + np.median(light, axis=0) * .5
    Image.fromarray(a.astype('uint8'), 'RGBA').save(f'{OUT}/esfera.webp', quality=85, method=6)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for s, (n, size, names) in SHEETS.items(): sheet(f'{sys.argv[1]}/{s}.png', n, size, names)
    for v in VINETAS: tile(v)
    dial()
