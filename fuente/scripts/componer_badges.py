"""Monta los 31 badges de un mes con UN solo personaje, siempre con la misma forma.

  python3 componer_badges.py <carpeta del mes> <public/badges/AAAA-MM>
  python3 componer_badges.py --marcos <carpeta de láminas de marcos> <public/badges>

Carpeta del mes:
  personaje.png   recorte transparente del personaje
  regiones.png    mismo tamaño; color de cada zona: rojo cuerpo, verde aletas (o detalles), y manchas en azul, cian, magenta y amarillo.
                  Lo negro no se recolorea (ojos).
  fondos-1.png y fondos-2.png   rejillas 4x4 de fondos sin personaje, con el centro despejado
  paleta.json     {"fondos": [31 casillas, de 1 a 32], "badges": [31 × {"cuerpo", "aletas", "manchas": [4 colores o null], "detalle": 0-1}],
                   "mover": {"n": [x, y]}}   (opcional: desplaza el fondo liso del badge n, en partes de su lado)
Un color puede ser una lista: hace un degradado de arriba abajo.

El personaje crece y el marco se ensancha poco a poco, de HOLE[0] a HOLE[1]."""
import json, os, sys
import numpy as np
from PIL import Image

TIERS = [('madera', 7), ('bronce', 6), ('plata', 6), ('oro', 6), ('diamante', 6)]
HOLE = (.80, .64)    # hueco del marco respecto a su diámetro: fino al principio, grueso al final
HEIGHT = (.44, .86)  # alto del personaje respecto al hueco
ART = .84            # tamaño del dibujo respecto al marco (.medal-art en styles.css)
SIZE = 400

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

def month(src, out):
    os.makedirs(out, exist_ok=True)
    char = np.asarray(Image.open(f'{src}/personaje.png').convert('RGBA')).astype(np.float32)
    zimg = np.asarray(Image.open(f'{src}/regiones.png').convert('RGB')).astype(np.float32)
    zones = {z: (np.abs(zimg - np.array(c)).sum(2) < 120).astype(np.float32) for z, c in ZONES.items()}
    pal = json.load(open(f'{src}/paleta.json'))
    bgs = cells(f'{src}/fondos-1.png') + cells(f'{src}/fondos-2.png')
    # Se centra por el peso del dibujo, no por sus extremos: así una cola o una oreja largas no lo descolocan
    ys, xs = np.where(char[..., 3] > 128)
    mid = xs.mean() / char.shape[1], ys.mean() / char.shape[0]
    for n in range(1, 32):
        t = (n - 1) / 30
        vis = lerp(HOLE, t) / ART * SIZE   # diámetro que deja ver el marco
        side = round(vis * 1.03)
        bg = bgs[pal['fondos'][n - 1] - 1].resize((side, side), Image.LANCZOS)
        dx, dy = pal.get('mover', {}).get(str(n), (0, 0))
        bg = np.roll(np.asarray(bg), (round(dy * side), round(dx * side)), (0, 1))
        pad = (SIZE - side + 1) // 2
        bg = np.pad(bg, ((pad, pad), (pad, pad), (0, 0)), mode='reflect')[:SIZE, :SIZE]
        im = Image.fromarray(bg).convert('RGBA')
        rgb = recolor(char, zones, pal['badges'][n - 1])
        fish = Image.fromarray(np.dstack([rgb, char[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA')
        h = round(vis * lerp(HEIGHT, t)); w = round(h * fish.width / fish.height)
        # Premultiplicado, para que el borde no arrastre colores del fondo original
        fish = fish.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
        im.alpha_composite(fish, (round(SIZE / 2 - mid[0] * w), round(SIZE / 2 - mid[1] * h)))
        im.convert('RGB').save(f'{out}/{n:02d}.webp', quality=80, method=6)

# ---------- marcos ----------
def ring(cell, hole_to, plain=False, size=420):
    """Redibuja un marco en coordenadas polares: redondo del todo y con el hueco pedido.
    Si el marco es fino, el dibujo se repite más veces alrededor en lugar de aplastarse."""
    solid = cell[..., 3] > 190  # lo demás es un halo semitransparente
    ys, xs = np.where(solid)
    cx, cy, rx, ry = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2, (ys.max() - ys.min()) / 2
    row, col = solid[round(cy)], solid[:, round(cx)]
    def gap(v, m): return next(d for d in range(300) if v[m - d]) + next(d for d in range(300) if v[m + d])
    hole = (gap(row, round(cx)) / rx + gap(col, round(cy)) / ry) / 4
    ratio = ((1 + hole_to) / (1 + hole)) / ((1 - hole_to) / (1 - hole))
    k = max(1, round(ratio * 2) / 2)  # con vueltas y media la unión queda abajo, entre dos emblemas
    N = size * 2
    v = (np.arange(N) + .5) / N * 2 - 1
    X, Y = np.meshgrid(v, v)
    rad, ang = np.hypot(X, Y), np.arctan2(X, -Y) * k + (np.radians(20) if k % 1 else 0)
    # El trazo oscuro de los bordes conserva su grosor; solo se adapta la banda de dentro
    u = (rad - hole_to) / (1 - hole_to)
    e_src, e_dst = .055 / (1 - hole), .032 / (1 - hole_to)
    u = np.interp(u, [0, e_dst, 1 - e_dst, 1], [0, e_src, 1 - e_src, 1])
    if plain: u = np.where((u > e_src) & (u < 1 - e_src), e_src + (u - e_src) * .4, u)  # solo la veta, sin la línea grabada
    r = np.clip(hole + u * (1 - hole), hole + .012, .988)
    sx, sy = np.clip(cx + np.sin(ang) * r * rx, 0, 510), np.clip(cy - np.cos(ang) * r * ry, 0, 510)
    x0, y0 = sx.astype(int), sy.astype(int)
    fx, fy = (sx - x0)[..., None], (sy - y0)[..., None]
    rgb = cell[..., :3]
    pic = (rgb[y0, x0] * (1 - fx) + rgb[y0, x0 + 1] * fx) * (1 - fy) + (rgb[y0 + 1, x0] * (1 - fx) + rgb[y0 + 1, x0 + 1] * fx) * fy
    alpha = ((rad >= hole_to) & (rad <= .995)) * 255
    return Image.fromarray(np.dstack([pic, alpha]).astype(np.uint8), 'RGBA').resize((size, size), Image.LANCZOS)

def rings(src, out):
    """marcos-<material>.png: 3x2 marcos, del relieve más sencillo al más complejo. El primero de madera, sin relieve, sale de alisar el segundo."""
    os.makedirs(out, exist_ok=True)
    i = 0
    for tier, count in TIERS:
        sheet = np.asarray(Image.open(f'{src}/marcos-{tier}.png').convert('RGBA')).astype(np.float32)
        cs = [sheet[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512] for r in range(2) for c in range(3)]
        if count == 7: cs.insert(0, cs[0])
        for lv, cell in enumerate(cs, 1):
            ring(cell, lerp(HOLE, i / 30), plain=i == 0).save(f'{out}/{tier}-{lv}.webp', quality=80, method=6)
            i += 1

if __name__ == '__main__':
    (rings if sys.argv[1] == '--marcos' else month)(*sys.argv[-2:])
