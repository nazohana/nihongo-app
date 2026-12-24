"""Icono de la app para cada foto de perfil posible: public/iconos/<nombre>.png y su <nombre>.webmanifest.
Uso, desde fuente/: python3 scripts/iconos_app.py   (hace falta al añadir badges; si falta alguno, el build avisa)
El nombre sale de la ruta del dibujo, igual que en src/lib/appIcon.ts. PNG y sin transparencia, como pide iOS.
"""
import json, pathlib
from PIL import Image, ImageDraw

pub = pathlib.Path('public'); out = pub / 'iconos'; out.mkdir(exist_ok=True)
base = json.loads((pub / 'manifest.webmanifest').read_text())
badges = pub / 'badges'

def legend(ring):
    """La llama con el marco del animal, como en la foto de perfil, sobre un fondo oscuro."""
    ring = Image.open(ring).convert('RGBA'); w = ring.width; a = round(w * .84); o = round(w * .08)
    im = Image.new('RGB', (w, w), '#2b0f0c')
    mask = Image.new('L', (w, w), 0); ImageDraw.Draw(mask).ellipse((o, o, o + a, o + a), fill=255)
    art = Image.new('RGB', (w, w)); art.paste(Image.open(badges / 'leyenda.webp').convert('RGB').resize((a, a)), (o, o))
    im.paste(art, mask=mask); im.paste(ring, mask=ring)
    big = Image.new('RGB', (round(w * 1.04),) * 2, '#2b0f0c'); big.paste(im, (round(w * .02),) * 2)
    return big

arts = [*sorted(pub.glob('avatar/*.webp')), *sorted(badges.glob('leyenda/*.webp')), *sorted(badges.glob('platino/*.webp')), *sorted(f for f in badges.glob('20*/*.webp') if f.stem not in ('omamori', 'puzzle'))]
for f in arts:
    bird = f.parent.name == 'avatar'
    name = f.stem if bird else '-'.join(f.relative_to(badges).with_suffix('').parts)
    leg = f.parent.name == 'leyenda'
    im = legend(f) if leg else Image.open(f).convert('RGB')
    # Los badges tienen mucho fondo alrededor: se acercan para que se distingan en pequeño
    m = 0 if bird or leg else round(im.width * .14)
    im = im.crop((m, m, im.width - m, im.height - m)).resize((360, 360), Image.LANCZOS)
    im.quantize(256, dither=Image.Dither.NONE).save(out / f'{name}.png')
    icon = {'src': f'{name}.png', 'sizes': '360x360', 'type': 'image/png'}
    man = {**base, 'start_url': '../index.html', 'icons': [{**icon, 'purpose': 'any'}, {**icon, 'purpose': 'maskable'}]}
    (out / f'{name}.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=2) + '\n')
