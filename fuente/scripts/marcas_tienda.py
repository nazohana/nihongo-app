"""Historietas y canciones de la tienda: el pergamino y el micrófono, iguales para todas, y el elemento propio de cada una, que va encima (components/Medal.tsx).
  python3 scripts/marcas_tienda.py /mnt/project-files/nihongo-app/tienda/historias-y-karaoke
Deja en public/shop pergamino.webp y microfono.webp, y en public/shop/marcas <id>.webp: el id de la historieta (content/historietas.txt) o de la canción (data/songs.ts).
Una historieta o canción nueva necesita el suyo: añádelo a otra lámina de 4 x 4 (texto en prompts.txt, junto a las láminas) y a SHEETS."""
import sys
from PIL import Image
from espiritus import figures, save, square

SHEETS = [
    'manana pescado compra domingo musico gato parque calor amigos futbol tarde noche lluvia cumple carta fuji',
    'medico bici bolsas sueno tele pelota montana lapiz autobus karaoke pintor frio visita deseo carrera recado',
    'museo biblioteca aparcar receta secreto excursion aventura findes resfriado plan ayuda futuro ahorro reto olvido pesca',
    'rutina baile primavera abuela chocho hato kagome katatsumuri komoriuta momotaro musunde sakura toryanse usagi usagikame yuki',
]

if __name__ == '__main__':
    for (im, _), id in zip(figures(Image.open(f'{sys.argv[1]}/base.png'), 2, 1), ('pergamino', 'microfono')): save(square(im, 420), f'../shop/{id}')
    for i, ids in enumerate(SHEETS, 1):
        for (im, _), id in zip(figures(Image.open(f'{sys.argv[1]}/{i}.png'), 4, 4), ids.split()): save(square(im, 200), f'../shop/marcas/{id}')
