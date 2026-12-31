"""Letreros para leer: cada palabra de content/letreros.txt, escrita a pincel, a mano o como un rótulo, sobre una foto en blanco.

Uso: python3 scripts/letreros.py <carpeta de originales> [public/scenes] [palabra…]
La carpeta lleva fondos-1.png a fondos-4.png (rejillas de 3x2) y letras/ (Google Fonts, licencia OFL).
El sitio y la letra de cada palabra salen de su posición en la lista: añade las nuevas al final de su grupo.
"""
import re, sys, zlib
from pathlib import Path
import random
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SIDE, CELL, UP = 360, 512, 3
BRUSH = ['YujiBoku', 'YujiSyuku', 'YujiMai', 'NewTegomin']
FAT = ['PottaOne', 'ReggaeOne', 'RocknRollOne', 'ZenAntique', 'KaiseiDecol']
HAND = ['YuseiMagic', 'Stick', 'HachiMaruPop', 'ZenKurenaido', 'Yomogi', 'SlacksideOne', 'DarumadropOne']
SIGN = ['DelaGothicOne', 'MochiyPopOne', 'RampartOne', 'ReggaeOne', 'CherryBombOne', 'MonomaniacOne', 'TsukimiRounded', 'Chokokutai', 'RocknRollOne', 'DotGothic16']
WIDE = ['DelaGothicOne', 'MochiyPopOne', 'RocknRollOne', 'MonomaniacOne', 'TsukimiRounded']
GREEN = (0, 118, 62)
BLACK, WHITE, RED, BLUE, BROWN = (24, 20, 18), (247, 243, 232), (178, 32, 26), (24, 52, 112), (66, 34, 18)
# Lámina, columna, fila; recorte; esquinas donde se escribe (de arriba a la izquierda, en el sentido del reloj); sentido; letras; colores; tinta; máximo de letras
PLACES = {
  'madera':    (1, 0, 0, (10, 0, 484), [(48, 160), (464, 160), (464, 355), (48, 355)], 'h', BRUSH + FAT, [WHITE], 'pintura', 7),
  'noren':     (1, 1, 0, (10, 0, 484), [(42, 130), (474, 130), (474, 345), (42, 345)], 'h', BRUSH + FAT, [BLACK, BLACK, RED, BLUE], 'tela', 6),
  'azul':      (1, 2, 0, (10, 0, 484), [(42, 130), (474, 130), (474, 345), (42, 345)], 'h', BRUSH + FAT, [WHITE], 'tela', 6),
  'farol':     (1, 0, 1, (55, 15, 420), [(170, 78), (350, 78), (350, 374), (170, 374)], 'v', FAT + BRUSH[:2], [BLACK, WHITE], 'tela', 4),
  'blanco':    (1, 1, 1, (45, 18, 420), [(182, 66), (332, 66), (332, 400), (182, 400)], 'v', FAT + BRUSH, [BLACK, BLACK, RED], 'tela', 6),
  'tabla':     (1, 2, 1, (30, 4, 470), [(88, 100), (454, 100), (454, 372), (88, 372)], 'h', FAT + BRUSH[:3], [RED, BLACK, BLUE], 'gastada', 5),
  'luminoso':  (2, 0, 0, (6, 0, 490), [(184, 42), (316, 42), (316, 440), (184, 440)], 'v', SIGN + BRUSH[:3], [BLACK, RED, BLUE], 'plana', 7),
  'bolsa':     (2, 1, 0, (10, 0, 480), [(100, 46), (400, 46), (400, 308), (100, 308)], 'v', BRUSH + FAT, [BLACK, BLACK, BROWN], 'pincel', 5),
  'etiqueta':  (2, 2, 0, (60, 50, 410), [(142, 98), (384, 98), (384, 402), (142, 402)], 'v', BRUSH, [BROWN, BLACK], 'pincel', 5),
  'papel':     (2, 0, 1, (12, 0, 490), [(96, 70), (412, 70), (412, 412), (96, 412)], 'h', HAND, [BLACK, RED, BLUE], 'plana', 6),
  'pizarra':   (2, 1, 1, (40, 6, 440), [(120, 52), (386, 52), (388, 376), (116, 376)], 'h', HAND, [WHITE, (250, 214, 120), (250, 180, 190)], 'tiza', 5),
  'amarilla':  (2, 2, 1, (52, 6, 420), [(92, 104), (428, 88), (432, 304), (98, 312)], 'h', HAND[:3] + ['DarumadropOne', 'PottaOne'], [BLACK, RED], 'plana', 6),
  'nobori':    (3, 0, 0, (20, 6, 480), [(188, 48), (328, 48), (324, 462), (180, 462)], 'v', FAT + BRUSH[:2] + SIGN[:2], [WHITE], 'tela', 7),
  'cipres':    (3, 1, 0, (10, 12, 494), [(182, 84), (326, 84), (326, 470), (182, 470)], 'v', BRUSH, [BLACK], 'pincel', 6),
  'esmalte':   (3, 2, 0, (10, 0, 500), [(88, 112), (432, 112), (432, 362), (88, 362)], 'h', SIGN, [BLUE, RED, BLACK], 'gastada', 6),
  'toldo':     (3, 0, 1, (4, 4, 490), [(84, 66), (414, 80), (446, 212), (80, 200)], 'h', SIGN + BRUSH[:2], [WHITE], 'tela', 6),
  'neon':      (3, 1, 1, (8, 8, 490), [(44, 120), (468, 120), (468, 400), (44, 400)], 'h', ['KiwiMaru', 'MochiyPopOne', 'YuseiMagic', 'TrainOne'], [(255, 92, 160), (96, 220, 255), (255, 214, 96)], 'neon', 6),
  # Fachadas: el letrero ocupa casi todo el ancho y caben palabras largas
  'tira':      (4, 0, 0, (4, 0, 500), [(40, 124), (470, 124), (470, 200), (40, 200)], 'h', WIDE, [GREEN, RED, BLUE], 'plana', 11),
  'rojo':      (4, 1, 0, (8, 0, 498), [(46, 108), (477, 108), (477, 200), (46, 200)], 'h', WIDE, [WHITE, (255, 226, 64)], 'plana', 11),
  'acrilico':  (4, 2, 0, (8, 0, 500), [(42, 154), (478, 154), (478, 270), (42, 270)], 'h', WIDE, [WHITE], 'plana', 11),
  'poste':     (4, 0, 1, (0, 8, 500), [(64, 150), (444, 150), (444, 266), (64, 266)], 'h', WIDE, [BLACK, RED, BLUE], 'plana', 11),
  'focos':     (4, 1, 1, (8, 8, 498), [(54, 158), (458, 158), (458, 284), (54, 284)], 'h', WIDE + ['KaiseiDecol'], [(250, 236, 200), WHITE], 'plana', 11),
  'galeria':   (4, 2, 1, (8, 8, 498), [(58, 148), (452, 148), (452, 270), (58, 270)], 'h', WIDE + ['KaiseiDecol', 'ReggaeOne'], [BROWN, RED, BLACK], 'gastada', 11),
  'plato':     (3, 2, 1, (10, 0, 490), [(82, 108), (438, 108), (438, 366), (82, 366)], 'h', BRUSH + ['Stick'], [BLACK, BROWN], 'pincel', 5),
}
WHERE = {
  'comida': ['bolsa', 'papel', 'farol', 'etiqueta', 'pizarra', 'nobori', 'amarilla', 'noren', 'plato', 'madera'],
  'tienda': ['madera', 'luminoso', 'noren', 'tabla', 'neon', 'esmalte', 'blanco', 'azul', 'toldo', 'cipres'],
  'sitios': ['acrilico', 'rojo', 'poste', 'focos', 'galeria'],
  'otros': ['tabla', 'pizarra', 'cipres', 'plato', 'esmalte', 'madera', 'papel', 'blanco', 'neon'],
}
# Lo que se ve alrededor no debe llevar a otra palabra: las galletas, los dulces y las verduras, solo con lo que les va
ONLY = {
  'bolsa': 'おかし あまい からい おいしい さとう しお クッキー チョコレート チーズ バター 一つ 二つ 三つ 四つ 五つ 六つ 七つ 八つ 百円 千円 三百 半分 大きい 小さい 新しい 安い 多い 少し 有名 今日'.split(),
  'amarilla': 'やさい みかん りんご くだもの じゃがいも トマト レモン メロン キウイ バナナ キャベツ サラダ おいしい 一つ 二つ 三つ 四つ 五つ 六つ 七つ 八つ 百円 千円 三百 半分 大きい 小さい 新しい 高い 安い 多い 少し 今日'.split(),
}
ONLY['tira'] = 'コンビニ ドラッグストア ペットショップ ホームセンター リサイクルショップ'.split()  # se ven sus estantes
ONLY['etiqueta'] = ONLY['bolsa'] + ['キャラメル', 'キャンディー', 'デザート', '白い', '長い', '古い']
SMALL = 'ゃゅょっャュョッァィゥェォ'

def words(path):
  """(id, palabra sin lecturas, sitio) de cada entrada"""
  script = where = None; n = {}
  for line in path.read_text(encoding='utf8').splitlines():
    line = line.strip()
    if not line or line.startswith('//'): continue
    if line.startswith('@'): script, where = line[1:].split(); continue
    for x in line.split(';'):
      i = n.get((script, where), 0); n[script, where] = i + 1
      yield f'l-{script}-{where}-{i + 1:02d}', re.sub(r'\{[^}]*\}', '', x.split('=')[0]).strip(), where, i, script

def font(folder, name, size): return ImageFont.truetype(str(next(folder.glob(f'letras/{name}-*.ttf'))), size)

def lettering(folder, name, word, way, w, h, rnd, wild):
  """La palabra en blanco sobre negro, lo más grande que quepa en w x h, con las letras algo desiguales si es a mano"""
  big, step = 200, []
  f, glyphs = font(folder, name, big), []
  for c in word:
    g = Image.new('L', (big * 2, big * 2)); d = ImageDraw.Draw(g)
    if way == 'v' and c in 'ー':  # En vertical, la raya va de arriba abajo
      d.text((big, big), c, font=f, fill=255, anchor='mm')
      g = g.rotate(-90).transpose(Image.FLIP_LEFT_RIGHT)
    else: d.text((big, big), c, font=f, fill=255, anchor='mm')
    if wild: g = g.rotate(rnd.uniform(-wild, wild) * 3, Image.BICUBIC).resize([int(big * 2 * rnd.uniform(1 - wild * .03, 1 + wild * .03))] * 2)
    box = g.getbbox(); glyphs.append((c, g.crop(box), box, g.size[0]))
  gap = int(big * .07)
  # Las pequeñas se quedan pegadas a su esquina: abajo a la izquierda en horizontal, arriba a la derecha en vertical
  if way == 'h':
    W = sum(g.width for _, g, _, _ in glyphs) + gap * (len(glyphs) - 1); out = Image.new('L', (W, big * 2)); x = 0
    for c, g, box, s in glyphs: out.paste(g, (x, int(big + box[1] - s / 2))); x += g.width + gap
  else:
    H = sum(g.height for _, g, _, _ in glyphs) + gap * (len(glyphs) - 1); out = Image.new('L', (big * 2, H)); y = 0
    for c, g, box, s in glyphs: out.paste(g, (int(big - g.width / 2 + (big * .17 if c in SMALL else 0)), y)); y += g.height + gap
  out = out.crop(out.getbbox())
  k = min(w / out.width, h / out.height)
  # Que no se estire demasiado: una palabra corta no llena el letrero entero
  k = min(k, (h if way == 'h' else w) / big * (.95 if way == 'h' else 1.3))
  if way == 'h': k2 = min(k * 1.25, h / out.height)  # algo más alta que ancha, como en los rótulos
  else: k2 = min(k * 1.12, h / out.height)
  out = out.resize((max(1, int(out.width * k)), max(1, int(out.height * k2))), Image.LANCZOS)
  full = Image.new('L', (w, h)); full.paste(out, ((w - out.width) // 2, (h - out.height) // 2)); return full

def warp(mask, quad, size):
  """Lleva el texto a las cuatro esquinas del letrero"""
  w, h = mask.size; src = [(0, 0), (w, 0), (w, h), (0, h)]; m = []
  for (x, y), (u, v) in zip(quad, src): m += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
  k = np.linalg.solve(np.array(m, float), np.array(src, float).reshape(8)); return mask.transform(size, Image.PERSPECTIVE, k, Image.BICUBIC)

def noise(rnd, size, grain, stretch=1):
  """Manchas suaves entre 0 y 1"""
  g = np.random.default_rng(rnd.randrange(1 << 30)).random((max(2, size[1] // grain), max(2, size[0] // (grain * stretch))))
  return np.asarray(Image.fromarray((g * 255).astype('uint8')).resize(size, Image.BICUBIC), float) / 255

def paint(photo, mask, color, ink, rnd):
  a = np.asarray(photo, float); size = photo.size; m = np.asarray(mask, float) / 255; light = np.asarray(photo.convert('L'), float)
  soft = np.asarray(photo.convert('L').filter(ImageFilter.GaussianBlur(14)), float); grain = light / np.maximum(soft, 1)  # vetas y arrugas del fondo
  c = np.array(color, float)
  if ink == 'neon':
    glow = np.zeros_like(m)
    for r, k in ((26, 1.5), (9, .9)): glow += k * np.asarray(mask.filter(ImageFilter.GaussianBlur(r)), float) / 255
    core = np.asarray(mask.filter(ImageFilter.GaussianBlur(1)), float) / 255
    out = a + glow[..., None] * c * .75; body = c * .35 + 255 * .65
    return Image.fromarray(np.clip(out * (1 - core[..., None]) + body * core[..., None], 0, 255).astype('uint8'))
  keep = np.ones_like(m)
  if ink == 'pintura': keep = np.clip(.95 - .9 * np.clip(.93 - grain, 0, 1) * 3, .35, 1) * np.clip(1.25 - .5 * noise(rnd, size, 5, 4), .6, 1)
  if ink == 'gastada': keep = np.clip(2.1 - 1.5 * noise(rnd, size, 3) * (noise(rnd, size, 60) + .35), .35, .96)
  if ink == 'pincel': keep = np.clip(1.5 - .75 * noise(rnd, size, 3, 1) * noise(rnd, size, 40), .5, 1)
  if ink == 'tiza': keep = np.clip(1.15 - .55 * noise(rnd, size, 3, 2), .5, .93)
  if ink == 'tela': keep = np.full_like(m, .94)
  m = m * keep
  # La tinta oscura deja pasar la sombra del fondo; la clara coge sus arrugas
  tone = np.clip(grain, .7, 1.2)[..., None] * (np.clip(soft / 120, .9, 1)[..., None] if ink == 'tela' and sum(color) > 500 else 1)
  return Image.fromarray(np.clip(a * (1 - m[..., None]) + c * tone * m[..., None], 0, 255).astype('uint8'))

def draw(folder, sheets, word, place, seed):
  sheet, col, row, (cx, cy, cs), quad, way, fonts, colors, ink, _ = PLACES[place]
  rnd = random.Random(seed)
  if 'い' in word: fonts = [f for f in fonts if f != 'YujiMai']  # su い suelta parece otra letra
  fonts = [f for f in fonts if all(ord(c) in cmap(folder, f) for c in word)]
  # Los kanji tienen muchos trazos: en neón, solo con letra fina
  if place == 'neon' and any(ord(c) >= 0x4e00 for c in word): fonts = ['KiwiMaru', 'YuseiMagic']
  name, color = fonts[seed % len(fonts)], colors[(seed // 7) % len(colors)]
  photo = sheets[sheet].crop((col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL))
  w = int(max(quad[1][0] - quad[0][0], quad[2][0] - quad[3][0]) * UP); h = int(max(quad[3][1] - quad[0][1], quad[2][1] - quad[1][1]) * UP)
  wild = 1 if place in ('papel', 'pizarra', 'amarilla', 'tabla', 'bolsa', 'etiqueta') else .5 if fonts is BRUSH else 0
  mask = lettering(folder, name, word, way, w, h, rnd, wild)
  if name in ('ZenKurenaido', 'Yomogi', 'NewTegomin', 'HachiMaruPop', 'Stick', 'YujiMai', 'YujiBoku', 'YujiSyuku'):  # Letras finas: se engordan para que se lean en pequeño
    mask = mask.filter(ImageFilter.MaxFilter(9 if name in ('ZenKurenaido', 'Yomogi', 'HachiMaruPop') else 5))
  mask = warp(mask, [(x * UP, y * UP) for x, y in quad], (CELL * UP, CELL * UP)).resize((CELL, CELL), Image.LANCZOS)
  out = paint(photo, mask, color, ink, rnd).crop((cx, cy, cx + cs, cy + cs))
  return out.resize((SIDE, SIDE), Image.LANCZOS), name

_cmap = {}
def cmap(folder, name):
  if name not in _cmap:
    from fontTools.ttLib import TTFont
    _cmap[name] = set(TTFont(next(folder.glob(f'letras/{name}-*.ttf'))).getBestCmap())
  return _cmap[name]

def place_of(word, pool, i, start):
  # Las que van bien en una bolsa o entre verduras, una de cada dos veces ahí
  fits = [p for p in ('amarilla', 'bolsa', 'etiqueta', 'tira') if (p in pool or p == 'tira') and word in ONLY[p] and len(word) <= PLACES[p][9]]
  if fits and (i % 2 or fits == ['tira']): return fits[(i // 2) % len(fits)]
  return next(p for k in range(len(pool)) if (p := pool[(start + k) % len(pool)]) not in ONLY and len(word) <= PLACES[p][9])

def one(job):
  id, word, place, folder, out = job
  sheet = PLACES[place][0]
  img, name = draw(folder, {sheet: Image.open(folder / f'fondos-{sheet}.png').convert('RGB')}, word, place, zlib.crc32(word.encode()))
  img.save(out / f'{id}.webp', quality=76, method=6); return f'{id} {word} {place} {name}'

def main():
  folder = Path(sys.argv[1]); out = Path(sys.argv[2] if len(sys.argv) > 2 else 'public/scenes'); only = sys.argv[3:]; jobs = []
  for id, word, where, i, script in words(Path(__file__).parent.parent / 'content/letreros.txt'):
    if only and word not in only: continue
    pool = WHERE[where]; start = i + {'hira': 0, 'kata': 3, 'kanji': 6}[script]
    jobs.append((id, word, place_of(word, pool, i, start), folder, out))
  with Pool() as pool: print(*pool.map(one, jobs), sep='\n')

if __name__ == '__main__': main()
