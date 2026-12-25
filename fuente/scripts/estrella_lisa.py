"""Crea public/icons/estrella.webp: la estrella de XP sin carita, para poner un número dentro. Tapa cada rasgo con la textura de otra zona de la misma estrella.
Uso: python3 scripts/estrella_lisa.py (desde fuente/)"""
from PIL import Image, ImageDraw, ImageFilter

src = Image.open('public/icons/xp.webp').convert('RGBA')
out = src.copy()
# centro del rasgo, medio ancho, medio alto y de cuántos píxeles más arriba (+) o abajo (-) sale la textura
for x, y, w, h, dy in [(98, 133, 12, 12, 27), (158, 133, 12, 12, 27), (89, 152, 12, 11, -30), (168, 152, 12, 11, -30), (128, 152, 19, 12, -32)]:
    mask = Image.new('L', src.size, 0)
    ImageDraw.Draw(mask).ellipse((x - w, y - h, x + w, y + h), fill=255)
    moved = Image.new('RGBA', src.size)
    moved.paste(src, (0, dy))
    out.paste(moved, (0, 0), mask.filter(ImageFilter.GaussianBlur(1.2)))
out.save('public/icons/estrella.webp', quality=90)
