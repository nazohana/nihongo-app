"""Recorta los gatos dibujados sobre verde liso (resultado, Test JLPT, test a medias y duelo) y los deja en public/covers y public/duelo. Uso: python3 scripts/recortar_gatos.py <carpeta de los originales>
En los dibujos con tinta gastada el verde asoma por las motas de dentro del gato: ahí se rellena con el color de alrededor y solo se hace transparente lo que rodea la figura."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def cut(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    other = np.maximum(a[..., 0], a[..., 2])
    speck = Image.fromarray(np.where(a[..., 1] > other, 255, 0).astype(np.uint8))  # ningún color del gato es verde
    speck = np.asarray(speck.filter(ImageFilter.MaxFilter(3))) > 0  # y el píxel de alrededor, que se ha teñido
    alpha = np.clip(1 - (a[..., 1] - other - 8) / 150, 0, 1)
    # Lo de fuera: el verde al que se llega desde el borde de la lámina
    mask = Image.fromarray(np.where(alpha < .5, 0, 255).astype(np.uint8))
    mask = Image.fromarray(np.pad(np.asarray(mask), 1)).copy()
    ImageDraw.floodfill(mask, (0, 0), 128)
    outside = Image.fromarray(np.where(np.asarray(mask)[1:-1, 1:-1] == 128, 255, 0).astype(np.uint8))
    # También los huecos cerrados grandes, como el de entre la V y la S; las motas de tinta gastada son más pequeñas
    holes = Image.fromarray(np.where(alpha < .5, 255, 0).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(13))
    outside = Image.fromarray(np.maximum(np.asarray(outside), np.asarray(holes)))
    inside = np.asarray(outside.filter(ImageFilter.MaxFilter(5))) == 0
    a[..., 1] = np.minimum(a[..., 1], other + 2)  # quita el reflejo verde del borde
    solid = np.clip(a / np.maximum(alpha, .35)[..., None], 0, 255)
    filled = np.clip(a, 0, 255)
    around = np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(7)))
    filled[speck] = around[speck]
    rgb = np.where(inside[..., None], filled, solid)
    im = Image.fromarray(np.dstack([rgb, np.where(inside, 1, alpha) * 255]).astype(np.uint8), 'RGBA')
    return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())


def trim(im):
    """Para un original que ya viene con fondo transparente: quita el halo tenue de alrededor"""
    im = im.copy()
    im.putalpha(im.getchannel('A').point(lambda v: max(0, min(255, round((v - 150) * 255 / 95)))))
    return im.crop(im.getchannel('A').getbbox())


def save(im, out, height, quality):
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    im.save(f'public/{out}.webp', quality=quality, method=6)
    print(out, im.size)


src = Path(sys.argv[1])
for name in ('pulgar', 'banzai', 'bandana'):
    save(cut(Image.open(src / f'neko-{name}.png')), f'covers/gato-{name}', 720, 88)
# Tarjeta para continuar un test a medias
save(trim(Image.open(src / 'neko-libreta.png')), 'covers/gato-libreta', 400, 88)
# Duelo: el blanco mira a la derecha y el añil a la izquierda, los dos apoyados en el borde de abajo
duel = Image.open(src / 'duelo.png')
half = duel.width // 2
save(cut(duel.crop((0, 0, half, duel.height))), 'duelo/blanco', 640, 86)
save(cut(duel.crop((half, 0, duel.width, duel.height))), 'duelo/anil', 640, 86)
# El VS y el fondo de rayos del duelo
save(cut(Image.open(src / 'duelo-vs.png')), 'duelo/vs', 360, 86)
rays = Image.open(src / 'duelo-rayos.png').convert('RGB')
rays.resize((1000, round(rays.height * 1000 / rays.width)), Image.LANCZOS).save('public/duelo/rayos.webp', quality=78, method=6)
