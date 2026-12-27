"""Icono de la pestaña Home, la casita (original sin fondo en /mnt/project-files/nihongo-app/iconos/home.png).
Desde fuente/: python3 scripts/icono_home.py <home.png>. Mismo tamaño y margen que los de cut_iconos.py."""
import sys
import cv2
import numpy as np
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGBA')
a = np.array(im)
_, lab, stats, _ = cv2.connectedComponentsWithStats((a[..., 3] > 60).astype(np.uint8))
a[lab != 1 + stats[1:, 4].argmax(), 3] = 0  # solo la casa, sin motas
im = Image.fromarray(a)
im = im.crop(im.getbbox())
side = max(im.size)
box = Image.new('RGBA', (side, side))
box.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
out = Image.new('RGBA', (256, 256))
out.paste(box.resize((248, 248), Image.LANCZOS), (4, 4))
out.save('public/icons/home.webp', quality=92)
