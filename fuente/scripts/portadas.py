"""Portadas propias con títulos reales de películas y discos (content/portadas.txt): el título, en grande, sobre un fondo hecho para esto. Nunca lleva nada de la portada original.

Uso: python3 scripts/portadas.py <carpeta de fondos> <carpeta de letras> [public/scenes] [id…]
fondos-1.png y fondos-2.png, rejillas de 4x2 para el cine; fondos-3.png, de 5x3 para la música.
"""
import re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SIDE, UP = 440, 3
S = SIDE * UP
INK = {'blanco': ((255, 250, 238), (20, 16, 22)), 'negro': ((26, 20, 20), (248, 238, 214)), 'rojo': ((206, 28, 22), (250, 240, 220)), 'azul': ((18, 44, 110), (250, 248, 238)), 'amarillo': ((255, 222, 52), (30, 18, 24)), 'rosa': ((255, 70, 140), (255, 250, 240))}

def covers(path):
  kind = None
  for line in path.read_text(encoding='utf8').splitlines():
    line = line.strip()
    if not line or line.startswith('//'): continue
    if line.startswith('@'): kind = line[1:]; continue
    id, title, _, by, back, font, ink = [x.strip() for x in line.split('|')]
    yield kind, id, re.sub(r'\{[^}]*\}', '', title).split('/'), by, back, font, ink

def art(folder, back):
  sheet, n = map(int, back.split('-')); im = Image.open(folder / f'fondos-{sheet}.png').convert('RGB'); cols, rows = (5, 3) if sheet == 3 else (4, 2)
  w, h = im.width / cols, im.height / rows; x, y = (n - 1) % cols * w, (n - 1) // cols * h; m = 9
  return im.crop((int(x + m), int(y + m), int(x + w - m), int(y + h - m)))

def cover_fit(im, w, h):
  k = max(w / im.width, h / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
  x, y = (im.width - w) // 2, (im.height - h) // 2; return im.crop((x, y, x + w, y + h))

def title(img, lines, font, box, ink):
  """Las líneas, tan grandes como quepan en box, con un borde que las separa del fondo"""
  x0, y0, x1, y1 = box; big = 400; f = ImageFont.truetype(str(font), big); rows = []
  for t in lines:
    b = f.getbbox(t); g = Image.new('L', (b[2] - b[0] + 40, b[3] - b[1] + 40)); ImageDraw.Draw(g).text((20 - b[0], 20 - b[1]), t, font=f, fill=255); rows.append(g.crop(g.getbbox()))
  # Todas las líneas, a la misma letra
  gap = big * .16; k = min((x1 - x0) / max(g.width for g in rows), (y1 - y0) / (sum(g.height for g in rows) + gap * (len(rows) - 1)), 1.5 * UP * 100 / big)
  rows = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k * 1.0))), Image.LANCZOS) for g in rows]
  H = sum(g.height for g in rows) + gap * k * (len(rows) - 1); y = y0 + (y1 - y0 - H) / 2; mask = Image.new('L', img.size)
  for g in rows: mask.paste(g, (round(x0 + (x1 - x0 - g.width) / 2), round(y))); y += g.height + gap * k
  if font.name.startswith(('Yuji', 'NewTegomin', 'YuseiMagic')): mask = mask.filter(ImageFilter.MaxFilter(7))
  color, edge = INK[ink]
  halo = mask.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(4)); glow = mask.filter(ImageFilter.GaussianBlur(26)).point(lambda v: min(255, int(v * 1.1)))
  img.paste(edge, mask=glow.point(lambda v: int(v * .75))); img.paste(edge, mask=halo); img.paste(color, mask=mask)

def film(folder, letters, lines, by, back, font, ink):
  """El cartel, enmarcado, sobre su mismo fondo desenfocado"""
  a = art(folder, back); out = cover_fit(a, S, S).filter(ImageFilter.GaussianBlur(40)); out = Image.blend(out, Image.new('RGB', out.size, (20, 14, 16)), .55)
  w, h = round(S * .75), S - 2 * 18; x, y = (S - w) // 2, 18
  sh = Image.new('L', out.size); ImageDraw.Draw(sh).rectangle((x + 10, y + 16, x + w + 10, y + h + 16), fill=190); out.paste((0, 0, 0), mask=sh.filter(ImageFilter.GaussianBlur(18)))
  p = cover_fit(a, w, h); low = back.startswith('2'); up = (int(w * .05), int(h * .05), int(w * .95), int(h * .55)); down = (int(w * .05), int(h * .5), int(w * .95), int(h * .96))
  title(p, lines, letters, down if low else up, ink); out.paste(p, (x, y)); return out

def disc(folder, letters, lines, by, back, font, ink):
  """La caja del disco: el lomo a la izquierda y el brillo del plástico"""
  p = cover_fit(art(folder, back), S, S); title(p, lines, letters, (int(S * .13), int(S * .14), int(S * .95), int(S * .86)), ink)
  a = np.asarray(p, float); w = int(S * .07); a[:, :w] = a[:, :w] * .28 + 18; a[:, w:w + 5] = 235
  yy, xx = np.mgrid[0:S, 0:S]; shine = np.clip(1 - np.abs(xx + yy * .55 - S * 1.18) / (S * .1), 0, 1)[..., None] * .13
  a = a * (1 - shine) + 255 * shine; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))

def main():
  folder, letters = Path(sys.argv[1]), Path(sys.argv[2]); out = Path(sys.argv[3] if len(sys.argv) > 3 else 'public/scenes'); only = sys.argv[4:]
  for kind, id, lines, by, back, font, ink in covers(Path(__file__).parent.parent / 'content/portadas.txt'):
    if only and id not in only: continue
    f = next(letters.glob(font + '-*.ttf')); from_font = ImageFont.truetype(str(f), 40)
    for c in ''.join(lines):
      if from_font.getmask(c).getbbox() == from_font.getmask('\uffff').getbbox() and c not in '・。': print('sin letra', id, c, font)
    (film if kind == 'cine' else disc)(folder, f, lines, by, back, font, ink).resize((SIDE, SIDE), Image.LANCZOS).save(out / f'p-{id}.webp', quality=78, method=6)

if __name__ == '__main__': main()
