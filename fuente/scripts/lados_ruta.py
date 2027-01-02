"""El paisaje de los lados de cada zona de la Ruta, que solo se ve en pantallas más anchas que el mapa. El mapa no se toca.
Uso: python3 scripts/lados_ruta.py <carpeta de los originales> [zonas]  (nihongo-app/ruta/lados: <id>.png, 1024x1536, solo naturaleza y sin nada en los bordes)
Sale public/ruta/<id>-izq.webp y -der.webp, del alto del mapa. Junto al mapa y en el río se sigue con el propio mapa en espejo, para que nada quede cortado; de ahí hacia fuera, el dibujo nuevo, cosido por donde menos se nota.
Hace falta que estén ya los mapas (scripts/ruta.py)."""
import re
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from suelo import around, ground

src, out = Path(sys.argv[1]), Path('public/ruta')
WIDE, OVER = 1024, 200
# El lago de Uji pide más sitio que los demás
FAR = {'uji'}
PLAIN = {'hokkaido', 'okinawa'}
# Hasta dónde puede llegar la costura, de normal y donde algo grande sigue en espejo (SPANS)
NEAR = 230
# Lo que el borde del mapa deja a medias (una copa, una mata) se completa en espejo hasta KEEP px. Y donde hace falta más o nada: de qué fila a qué fila y hasta dónde
KEEP = 45
SPANS = {
    'uji-izq': [(1080, 1420, 372)], 'uji-der': [(200, 620, 432), (1560, 1890, 372)], 'nagasaki-der': [(300, 700, 0), (1380, 1680, 0), (1760, 2060, 0)], 'nagasaki-izq': [(1160, 1440, 0)],
    'hokkaido-izq': [(840, 1240, 372)], 'hokkaido-der': [(860, 1170, 372)], 'nagano-der': [(890, 1120, 372)], 'shirakawa-der': [(800, 1130, 372)],
    'osaka-der': [(180, 590, 0)], 'okinawa-der': [(530, 710, 372), (1210, 1850, 300)], 'aso-der': [(1070, 1290, 230), (1380, 1505, 110)], 'miyajima-izq': [(200, 455, 0), (470, 760, 372)], 'miyajima-der': [(1080, 1860, 372)],
}
# Árboles del dibujo nuevo (su recuadro en él) y dónde van: a qué distancia del borde y a qué altura su pie
CEDAR, CEDARS = (372, 340, 598, 520), (842, 108, 1020, 274)
TALL, TALLS = (108, 24, 294, 238), (688, 986, 932, 1204)
GROVES = {
    'nagasaki-der': [(0, 625, (98, 808, 306, 970)), (0, 1625, (630, 138, 788, 296)), (0, 1985, (722, 936, 852, 1076))],
    'nikko-der': [(0, 300, CEDARS), (30, 420, CEDAR), (0, 540, CEDARS), (0, 890, CEDARS), (0, 1035, CEDAR)],
    'kumano-der': [(0, 745, TALL), (20, 890, TALLS), (0, 1020, TALL), (10, 1160, TALLS)], 'kumano-izq': [(0, 400, TALL), (10, 580, TALLS)],
    'kioto-der': [(0, 735, (88, 1258, 222, 1374)), (2, 1195, (40, 886, 230, 1102))], 'okinawa-der': [(325, 748, (95, 895, 242, 1085))],
    'akita-der': [(3, 1190, (742, 384, 922, 557))], 'aso-der': [(3, 985, (218, 755, 430, 920)), (3, 460, (832, 563, 966, 680))]}
# Y lo que, dentro de eso, no debe repetirse: x0, y0, x1, y1 contando desde el borde, y con qué se tapa: 'agua', 'suelo' o lo que hay tantos px más abajo
WIPE = {'miyajima-der': [(30, 1235, 225, 1540, 'agua'), (22, 1240, 232, 1345, 150)], 'okinawa-der': [(20, 330, 372, 556, 'suelo'), (20, 1350, 160, 1610, 'agua'), (60, 1355, 125, 1460, 115), (90, 1196, 335, 1252, 'suelo')]}
# Restos sueltos que quedan en la costura (x0, y0, x1, y1 desde el borde): se cubren de suelo, o de lo que hay a tantos px más allá
LOOSE = {
    'nagasaki-der': [(0, 385, 178, 522, 210), (85, 1550, 225, 1655), (80, 1835, 225, 2035)], 'nagasaki-izq': [(75, 1190, 235, 1375)], 'uji-der': [(425, 480, 475, 790)],
    'kioto-der': [(200, 385, 312, 560)], 'shirakawa-izq': [(165, 360, 350, 570)], 'aso-der': [(3, 1255, 245, 1318)], 'hokkaido-izq': [(335, 1085, 480, 1185), (92, 1195, 162, 1252)],
    'osaka-der': [(115, 1055, 235, 1335), (90, 1712, 195, 1775), (115, 580, 230, 720), (30, 2148, 160, 2235, 210), (610, 2148, 740, 2235, -140)], 'nagano-der': [(28, 1490, 98, 1558)], 'edo-der': [(255, 470, 345, 532), (80, 1505, 160, 1552)],
}
# Lo que no debe salir repetido (barcas): x0, y0, x1, y1 en el mapa, contando y desde abajo, y de cuántos px más allá se copia el agua que lo tapa
HIDE = {'edo': [(845, 192, 1014, 108, -190)], 'osaka': [(780, 182, 893, 104, -105), (887, 182, 1010, 104, -213)]}
route = Path('src/data/route.ts').read_text()


def inked(a):
    """Contornos marrones, copas de árboles y agua"""
    r, g, b = cv2.GaussianBlur(a, (0, 0), 1).transpose(2, 0, 1)
    light = (r + g + b) / 3
    return ((light < 85) | (b > r + 15) & (b > 80)).astype(np.float32)


def ground_tone(a, plain):
    """Media y variación del suelo, sin lo dibujado encima"""
    lab = cv2.cvtColor((a / 255).clip(0, 1).astype(np.float32), cv2.COLOR_RGB2LAB)
    keep = cv2.dilate(inked(a), np.ones((9, 9))) == 0
    # Donde manda un color (la nieve, la hierba de Okinawa), el tono es el suyo, no la media con las manchas
    return lab, (np.median if plain else np.mean)(lab[keep], 0), lab[keep].std(0)


def cut(cost):
    """El corte más barato de arriba abajo: en qué columna va en cada fila"""
    cost = cost.copy()
    for y in range(1, len(cost)):
        c = np.pad(cost[y - 1], 2, constant_values=1e12)
        cost[y] += np.min([c[:-4] + 9, c[1:-3] + 3, c[2:-2], c[3:-1] + 3, c[4:] + 9], 0)
    at = np.empty(len(cost), int)
    at[-1] = cost[-1].argmin()
    for y in range(len(cost) - 2, -1, -1):
        k = at[y + 1]
        near = np.arange(max(0, k - 2), min(cost.shape[1], k + 3))
        at[y] = near[(cost[y, near] + np.abs(near - k) * 3).argmin()]
    return at


def price(a, b, seed):
    """Lo que se nota coser `a` con `b` en cada punto: no se corta nada dibujado, y entre suelos, con el borde ondulado de sus manchas"""
    ink = cv2.GaussianBlur(cv2.dilate(np.maximum(inked(a), inked(b)), np.ones((9, 9))), (0, 0), 3)
    noise = cv2.GaussianBlur(np.random.default_rng(seed).random(a.shape[:2]).astype(np.float32), (0, 0), 9)
    diff = np.abs(cv2.GaussianBlur(a, (0, 0), 3) - cv2.GaussianBlur(b, (0, 0), 3)).sum(2)
    return diff + 6000 * ink + 2500 * np.abs(noise - .5)


def sprite(a, box, plain):
    """Un árbol o un grupo, recortado de su suelo"""
    x0, y0, x1, y1 = box
    art = a[y0:y1, x0:x1]
    m = inked(art)
    if plain:
        # Las hojas claras de las palmeras: lo más oscuro o más rojo que la hierba
        lab, tone, _ = ground_tone(a, True)
        lab = cv2.GaussianBlur(lab, (0, 0), 1)[y0:y1, x0:x1]
        m = np.maximum(m, (lab[..., 0] < tone[0] - 9) | (lab[..., 1] > tone[1] + 12))
    m = cv2.morphologyEx(m.astype('uint8'), cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
    m = np.isin(lab, [i for i in range(1, n) if stats[i][4] > 150]).astype('uint8')
    edges, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = cv2.drawContours(np.zeros_like(m), edges, -1, 1, -1)
    return art, cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)[..., None]


def cleared(a, rows, spans, wipe):
    """La tira junto al borde (la columna 0), sin lo dibujado: así el suelo sigue hacia fuera y no se repite ninguna casa. Solo se queda lo que el borde deja a medias, hasta KEEP px o lo que diga `spans`"""
    busy = around(a[:rows])
    ink = cv2.morphologyEx(inked(a[:rows]).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    keep = np.full(rows, KEEP)
    for y0, y1, far in spans:
        keep[y0:y1] = far
    ink *= np.arange(a.shape[1])[None] < keep[:, None]
    _, lab = cv2.connectedComponents(ink)
    kept = cv2.dilate((np.isin(lab, np.setdiff1d(lab[:, :3], 0))).astype('uint8'), np.ones((15, 15), 'uint8')) > 0
    for y0, y1, far in spans:
        kept[y0:y1, :far] = far > KEEP
    hole = (busy > 0) & ~kept
    out = a.copy()
    out[:rows] = ground(a[:rows], hole, busy)
    for x0, y0, x1, y1, kind in wipe:
        if isinstance(kind, int):
            soft = cv2.GaussianBlur(np.pad(np.ones((y1 - y0 - 12, x1 - x0 - 12), np.float32), 6), (0, 0), 3)[..., None]
            out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - soft) + out[y0 + kind:y1 + kind, x0:x1] * soft
            continue
        hole = np.zeros(out.shape[:2], 'uint8')
        hole[y0:y1, x0:x1] = 1
        r, g, b = cv2.GaussianBlur(out, (0, 0), 1).transpose(2, 0, 1)
        other = (b < r + 15) & (r < 170) | (r > b + 40) if kind == 'agua' else around(out)
        out = ground(out, hole, other.astype('uint8') | hole)
    return out


def stacked(a, tall):
    """El dibujo, y debajo él mismo del revés, hasta llenar el alto"""
    LAP = 130
    done, turn = a, a[:, ::-1]
    while len(done) < tall:
        top, low = done[-LAP:], turn[:LAP]
        at = cut(price(top, low, 4).T)
        mix = np.clip((np.arange(LAP)[:, None] - at) / 3 + .5, 0, 1)[..., None]
        done = np.concatenate([done[:-LAP], top * (1 - mix) + low * mix, turn[LAP:]])
        turn = turn[:, ::-1]
    return done[:tall]


for f in sorted(src.glob('*.png')):
    name = f.stem
    if sys.argv[2:] and name not in sys.argv[2:]:
        continue
    tall = int(re.search(rf"id: '{name}'.*?tall: (\d+)", route, re.S)[1])
    TURN, REACH = (445, 440) if name in FAR else (380, 372)
    whole = Image.new('RGBA', (WIDE, tall))
    for k in range(3):
        whole.paste(Image.open(out / f'{name}-{k + 1}.webp').convert('RGBA'), (0, k * tall // 3))
    whole = np.asarray(whole).astype(np.float32)
    for x0, y0, x1, y1, dx in HIDE.get(name, []):
        box = np.s_[tall - y0:tall - y1, x0:x1]
        soft = cv2.GaussianBlur(np.pad(np.ones((y0 - y1 - 12, x1 - x0 - 12), np.float32), 6), (0, 0), 3)[..., None]
        whole[box] = whole[box] * (1 - soft) + np.roll(whole, -dx, 1)[box] * soft
    new = np.asarray(Image.open(f).convert('RGB').resize((WIDE, 1536), Image.LANCZOS)).astype(np.float32)
    # Los mismos colores que el suelo del mapa
    lab, mean, dev = ground_tone(new, name in PLAIN)
    _, want, wide = ground_tone(whole[:tall - OVER, :, :3], name in PLAIN)
    lab = (lab - mean) * np.clip(wide / dev, .8, 1.05) + want
    new = (cv2.cvtColor(lab.astype(np.float32), cv2.COLOR_LAB2RGB) * 255).clip(0, 255)
    for side in ('izq', 'der'):
        # Se trabaja siempre hacia la derecha: el lado izquierdo, en espejo
        base = whole if side == 'der' else whole[:, ::-1]
        x = np.arange(WIDE) % (2 * TURN)
        near = base[:, WIDE - 1 - np.where(x < TURN, x, 2 * TURN - 1 - x)]
        spans = SPANS.get(f'{name}-{side}', [])
        near, alpha = near[..., :3].copy(), near[..., 3]
        near[:, :TURN] = cleared(near[:, :TURN], tall - OVER - 60, spans, WIPE.get(f'{name}-{side}', []))
        # Los dos lados, a distinta altura, para que no se repita lo mismo a la par
        far = stacked(new, tall) if side == 'der' else stacked(new[:, ::-1], tall + 768)[768:]
        cost = price(near, far, 7)
        # Cuanto más cerca del mapa, mejor: menos se repite de él
        # Serpentea despacio, como el borde de una mancha grande
        slow = cv2.GaussianBlur(np.random.default_rng(11).random(cost.shape).astype(np.float32), (0, 0), 28)[:, 30:REACH]
        way = cost[:, 30:REACH] + 9000 * np.abs(slow - .5)
        # Lo dibujado al lado se rodea entero: un cerro no se queda en media ladera
        _, _, boxes, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(inked(far).astype('uint8'), cv2.MORPH_CLOSE, np.ones((13, 13), 'uint8')))
        for x0, y0, w, h, size in boxes[1:]:
            if size > 500 and w < 400:
                way[max(0, y0 - 6):y0 + h + 14, max(0, x0 - 40):max(0, x0 + w - 20)] += 3000
        rows = np.arange(tall)
        free = np.zeros(tall, bool)
        for y0, y1, end in spans:
            free |= (end > KEEP) & (rows > y0 - 190) & (rows < y1 + 190)
        way[~free, NEAR - 30:] += 1e4
        for y0, y1, end in spans:
            if end > KEEP:
                way[y0:y1, :min(end, REACH - 20) - 30] += 1e5
        at = 30 + cut(way)
        # Y lo que aun así queda a medias, fuera
        mark = cv2.morphologyEx(inked(far).astype('uint8'), cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
        hole = np.zeros(mark.shape, 'uint8')
        n, lab, boxes, _ = cv2.connectedComponentsWithStats(mark)
        for i in range(1, n):
            x0, y0, w, h, size = boxes[i]
            if x0 < REACH and size > 60:
                here = lab[y0:y0 + h, x0:x0 + w] == i
                hidden = (here & (np.arange(x0, x0 + w)[None] < at[y0:y0 + h, None])).sum() / here.sum()
                if .02 < hidden < 1:
                    hole[max(0, y0 - 14):y0 + h + 14, max(0, x0 - 14):x0 + w + 14] = 1
        far = ground(far, hole, around(far) | hole)
        # Un grupo de árboles del dibujo nuevo, donde el borde corta una ladera o un muro
        front = [(where, [p if side == 'der' else p[:, ::-1] for p in sprite(new, box, name in PLAIN)]) for *where, box in GROVES.get(f'{name}-{side}', [])]
        # El río, por debajo de toda la costura
        shore = tall - OVER // 2
        r, g, b = cv2.GaussianBlur(near, (0, 0), 2).transpose(2, 0, 1)
        water = (b > r + 20) & (np.arange(tall)[:, None] > shore - 260)
        first = int(np.percentile(np.where(water.any(0), water.argmax(0), shore), 5))
        low = first - 370 + cut((cost[first - 370:first - 25] + np.arange(345)[::-1, None] * 4).T)
        rows, cols = np.mgrid[:tall, :WIDE]
        keep = np.maximum(np.clip((at[:, None] - cols) / 3 + .5, 0, 1), np.clip((rows - low[None]) / 3 + .5, 0, 1))[..., None]
        both = near * keep + far * (1 - keep)
        for x0, y0, x1, y1, *dx in LOOSE.get(f'{name}-{side}', []):
            hole = np.zeros(both.shape[:2], 'uint8')
            hole[y0:y1, x0:x1] = 1
            if dx:
                soft = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 3)[..., None]
                both = both * (1 - soft) + np.roll(both, -dx[0], 1) * soft
            else:
                both = ground(both, hole, around(both.astype(np.float32)) | hole)
        for (x0, foot), (art, mask) in front:
            spot = np.s_[foot - len(art):foot, x0:x0 + art.shape[1]]
            both[spot] = both[spot] * (1 - mask) + art * mask
        done = np.dstack([both, alpha]).clip(0, 255).astype(np.uint8)
        done = done if side == 'der' else done[:, ::-1]
        im = Image.fromarray(done, 'RGBA')
        im.save(out / f'{name}-{side}.webp', quality=58, method=6)
        print(name, side, im.size, (out / f'{name}-{side}.webp').stat().st_size // 1024, 'KB')
