"""Cabecera y burbuja de Favoritos, de la misma lámina (Figma 124:2).
Uso, desde fuente/: python3 scripts/favoritos.py <favoritos.png>   Crea public/heads/favoritos.webp y public/burbujas/favoritos.webp."""
import sys
from PIL import Image

art = Image.open(sys.argv[1]).convert('RGB')
art.resize((1200, 900), Image.LANCZOS).save('public/heads/favoritos.webp', quality=84, method=6)
# El gato abrazado al marcapáginas (en la lámina de 1280x960)
x, y, side = 545, 375, 680
art.crop((x - side // 2, y - side // 2, x + side // 2, y + side // 2)).resize((216, 216), Image.LANCZOS).save('public/burbujas/favoritos.webp', quality=84, method=6)
