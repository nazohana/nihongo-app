"""Cabecera de Favoritos (Figma 124:2).
Uso, desde fuente/: python3 scripts/favoritos.py <favoritos.png>   Crea public/heads/favoritos.webp."""
import sys
from PIL import Image

art = Image.open(sys.argv[1]).convert('RGB')
art.resize((1200, 900), Image.LANCZOS).save('public/heads/favoritos.webp', quality=84, method=6)
