"""Los torii de la Ruta, los dibujos de sus lados y el suelo en el que están: public/ruta/torii-1.webp… torii-6.webp, lado-1.webp… lado-6.webp y <zona>-0.webp.
Uso: python3 scripts/torii.py <carpeta de los originales>  (nihongo-app/ruta/torii: torii.png, en 3 columnas y 2 filas, y d-<motivo>.png)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.cluster.vq import kmeans2
from scipy.interpolate import PchipInterpolator

src, out = Path(sys.argv[1]), Path('public/ruta')


def cut(path):
    """Quita el verde del fondo y el que se cuela en los bordes"""
    a = np.array(Image.open(path).convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    extra = g - np.maximum(r, b)
    alpha = np.clip(255 - (extra - 40) * 255 // 110, 0, 255)
    a[..., 1] = np.where(extra > 40, np.maximum(r, b), g)
    return Image.fromarray(np.dstack([a, alpha]).astype('uint8'))


def trim(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox())


sheet = cut(src / 'torii.png')
# Por dónde se separan: el último es más ancho que su columna
edges, h = [0, 480, 970, sheet.width], round(sheet.height * .43)
for k in range(6):
    top, bottom = (0, h) if k < 3 else (h, sheet.height)
    one = trim(sheet.crop((edges[k % 3], top, edges[k % 3 + 1], bottom)))
    one.thumbnail((400, 400), Image.LANCZOS)
    one.save(out / f'torii-{k + 1}.webp', quality=84, method=6)

# A cada lado del torii, un motivo distinto cada vez. Se guarda el de la izquierda, hasta su punta; el de la derecha es el mismo, del revés
for k, name in enumerate(['cerezo', 'nubes', 'shimenawa', 'carrozas', 'tejado', 'grullas']):
    side = cut(src / f'd-{name}.png')
    side = side.crop((0, 0, side.width // 2, side.height))
    side = side.crop((0, 0, side.getchannel('A').point(lambda v: 255 * (v > 100)).getbbox()[2], side.height))
    side.resize((round(side.width * 240 / side.height), 240), Image.LANCZOS).save(out / f'lado-{k + 1}.webp', quality=84, method=6)

# El suelo entre el río y la zona siguiente: manchas de los colores de su mapa, con su grano, que acaban en las de la fila donde empalma.
# Las mismas medidas que en src/data/route.ts: TORII_GAP y TORII_ROAD
GAP, JOIN = 335, 112
ROAD = [(512, -40), (512, 40), (512, 100), (531, 160), (541, 220), (531, 290), (512, 376), (512, 435), (512, 480)]
WIDE, TALL = 1024, GAP + JOIN + 24


def noise(rng, size, stretch=1.6):
    n = ndimage.gaussian_filter(rng.standard_normal((TALL, WIDE)), (size, size * stretch), mode='wrap')
    return n / n.std()


for seed, zone in enumerate(['akita', 'nagano', 'kioto', 'osaka', 'matsuyama', 'okinawa']):
    rng = np.random.default_rng(seed + 5)
    land = np.array(Image.open(out / f'{zone}-1.webp').convert('RGB')).astype(float)[:JOIN + 24]
    soft = ndimage.gaussian_filter(land, (3, 3, 0))
    xs = np.arange(WIDE)
    ground = np.abs(xs - 512) > 60
    sample = soft[30:JOIN + 10][:, ground].reshape(-1, 3)
    # Fuera lo muy oscuro: árboles y hierba
    sample = sample[sample.mean(1) > 105]
    colors, label = kmeans2(sample, 5, seed=3, minit='++')
    share = np.bincount(label, minlength=5) / len(label)
    colors, share = colors[share > .04], share[share > .04]
    row = np.linalg.norm(soft[JOIN - 4:JOIN + 4].mean(0)[:, None] - colors[None], axis=2).argmin(1)
    y = np.arange(TALL)[:, None]
    near = np.clip(1 - (GAP + JOIN - y) / 75, 0, 1)
    rough = [noise(rng, 34) + .28 * noise(rng, 5, 1.2) + .07 * noise(rng, 2, 1) + 1.1 * np.log(p + .1) for p in share]
    score = np.stack([r + 7 * near * ndimage.gaussian_filter1d((row == i).astype(float), 14)[None] for i, r in enumerate(rough)])
    img = colors[ndimage.gaussian_filter(score, (0, .7, .7)).argmax(0)]
    grain = 5 * noise(rng, .8, 1) + 4 * noise(rng, 2.5, 1.5) + 3 * noise(rng, 12)
    img = img + grain[..., None]

    # Matas de hierba, como las del mapa
    big = Image.new('L', (WIDE * 2, TALL * 2))
    d = ImageDraw.Draw(big)
    for x, gy in [(90, 150), (300, 205), (420, 140), (690, 190), (820, 130), (960, 215), (210, 330), (780, 340), (640, 400), (360, 410), (930, 390)]:
        x, gy = x + rng.integers(-30, 30), gy + rng.integers(-12, 12)
        for a, h in [(-16, 11), (-8, 19), (0, 23), (8, 18), (16, 10)]:
            d.polygon([((x + a * .35 - 2.5) * 2, gy * 2), ((x + a * .35 + 2.5) * 2, gy * 2), ((x + a) * 2, (gy - h) * 2)], fill=255)
    tuft = np.array(big.resize((WIDE, TALL), Image.LANCZOS))[..., None] / 255
    img = img * (1 - tuft) + np.array([48, 84, 52]) * tuft

    # El camino, del mismo ancho y color que el del mapa
    cream = soft[JOIN - 10:JOIN + 10, 500:524].reshape(-1, 3).mean(0)
    wide = (np.linalg.norm(soft[JOIN - 10:JOIN + 10, 420:604] - cream, axis=2) < 22).sum(1).mean() / 2
    ys = np.arange(TALL)
    px, py = np.array(ROAD).T
    mid = PchipInterpolator(py, px)(ys)
    edge = ndimage.gaussian_filter1d(rng.standard_normal((TALL, 2)), 4, axis=0) * 5
    road = np.clip(np.minimum(xs[None] - (mid - wide + edge[:, 0])[:, None], (mid + wide + edge[:, 1])[:, None] - xs[None]) + .5, 0, 1)[..., None]
    img = img * (1 - road) + (cream + 2.5 * noise(rng, .8, 1)[..., None] + 3 * noise(rng, 6)[..., None]) * road

    alpha = np.clip((GAP + JOIN - y + 5 * noise(rng, 6, 2)) / 3 + .5, 0, 1)
    Image.fromarray(np.dstack([np.clip(img, 0, 255), alpha * 255]).astype('uint8')).save(out / f'{zone}-0.webp', quality=82, method=6)
    print(zone, len(colors), round(wide * 2))
