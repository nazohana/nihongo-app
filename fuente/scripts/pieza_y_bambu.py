"""Recorta la pieza del puzzle y la caña de bambú del camino de niveles (components/LevelPath.tsx).
Uso, desde fuente/: python3 scripts/pieza_y_bambu.py <lámina>   (original en /mnt/project-files/nihongo-app/tienda/pieza-y-bambu.png)
"""
import sys
from PIL import Image

im = Image.open(sys.argv[1]).convert('RGBA')
# Fuera el halo casi transparente que rodea los dibujos
im.putalpha(im.getchannel('A').point(lambda a: max(0, min(255, (a - 90) * 2))))
s = 700
im.crop((450 - s // 2, 453 - s // 2, 450 + s // 2, 453 + s // 2)).resize((320, 320), Image.LANCZOS).save('public/shop/pieza.webp', quality=88)
# Un tramo de la caña, con el nudo en el centro: se repite en vertical. Los dos, a la misma altura, para que casen.
for name, x in ('verde', 1037), ('seco', 1376):
    im.crop((x - 60, 236, x + 60, 415)).resize((80, 120), Image.LANCZOS).save(f'public/shop/bambu-{name}.webp', quality=90)
