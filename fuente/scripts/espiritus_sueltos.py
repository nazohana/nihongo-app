"""Pasa a public/spirits los dibujos de los espíritus que se salen del círculo, a partir de los recortes que eligió el usuario:
  python3 scripts/espiritus_sueltos.py <carpeta con los recortes> <elegidos.json> [id …]
De cada ánimo salen dos: <id>/suelto/<ánimo>.webp, sin fondo y más grande que el círculo, para ponerlo por encima del marco (components/Face.tsx), y <id>/<ánimo>.webp,
cuadrado, con el fondo de su color y solo lo que cabe en el círculo, para lo demás (avisos, premios…).
elegidos.json: { id: { ánimo: [recorte, radio] } }. Los recortes miden 720 y tienen el centro del círculo en el suyo; `radio` es el del hueco por el que se cortó lo que queda detrás.
Recortes y elegidos.json están en /mnt/project-files/nihongo-app/espiritus/personalidad/."""
import json, re, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

OUT, SIZE, FLAT = Path('public/spirits'), 640, 480
HOLE = .55  # lo que mide el hueco dentro del dibujo suelto: el mismo que en components/Face.tsx
BG = dict(re.findall(r"(\w+): '#(\w{6})'", Path('src/data/spirits.ts').read_text().split('SPIRIT_BG')[1].split('}')[0]))


def one(job):
    id, mood, src, r = job
    im = Image.open(src).convert('RGBA').convert('RGBa')
    def put(size, hole):
        k = r / (size * hole / 2)
        return im.transform((size, size), Image.AFFINE, (k, 0, 360 - k * size / 2, 0, k, 360 - k * size / 2), Image.BICUBIC).convert('RGBA') if k <= 1 else \
            (lambda s: im.resize((s, s), Image.LANCZOS).transform((size, size), Image.AFFINE, (1, 0, (s - size) / 2, 0, 1, (s - size) / 2), Image.BICUBIC).convert('RGBA'))(round(720 / k))
    d = OUT / id; (d / 'suelto').mkdir(parents=True, exist_ok=True)
    put(SIZE, HOLE).save(d / 'suelto' / f'{mood}.webp', quality=80, alpha_quality=85, method=6)
    # Un pelo más grande, para que el corte de abajo quede tapado por el borde del círculo
    flat = Image.new('RGBA', (FLAT, FLAT), '#' + BG[id]); flat.alpha_composite(put(FLAT, 1.02)); flat.convert('RGB').save(d / f'{mood}.webp', quality=80, method=6)


if __name__ == '__main__':
    folder, chosen, only = Path(sys.argv[1]), json.load(open(sys.argv[2])), sys.argv[3:]
    jobs = [(id, mood, folder / f'{f}.png', r) for id, moods in chosen.items() if not only or id in only for mood, (f, r) in moods.items()]
    with ProcessPoolExecutor() as pool: list(pool.map(one, jobs))
    print(len(jobs), 'ánimos')
