"""Corta las piezas de los gatos animados (pausa «¡¡Gambareow!!», components/Gambare.tsx, y los de subir de nivel, components/LevelCats.tsx) y las deja en public/aseo.
Uso: python3 scripts/gato_aseo.py <carpeta con las láminas de SHEETS> [solo esta lámina]
Las láminas ya son transparentes, con un halo suave alrededor que aquí se quita. Todas las piezas salen a la misma escala:
su sitio sobre el cuerpo se ajusta en gambare.css, en % del marco."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Caja de cada pieza en su lámina. mira y parpadea van con las orejas a la misma altura, para que al parpadear no salte la cabeza.
# Primero, la escala de la lámina. Si el centro de la caja cae fuera de la figura, detrás va un punto que sí es suyo; None: son varias figuras sueltas
SHEETS = {
    'neko-pata-piezas.png': (.66, {'cuerpo': (20, 90, 880, 940), 'mira': (705, 125, 1115, 480), 'parpadea': (1115, 126, 1525, 481), 'lame': (1020, 525, 1440, 935)}),
    'neko-espaldas-piezas.png': (.66, {'espalda': (15, 80, 755, 925), 'espalda-mira': (740, 150, 1140, 505), 'espalda-parpadea': (1130, 151, 1530, 506), 'espalda-nuca': (910, 530, 1380, 895)}),
    'neko-taiko-piezas.png': (.6, {'taiko-tambor': (905, 355, 1520, 995)}),
    'neko-taiko-entero.png': (.48, {'taiko-gato': (72, 79, 712, 945)}),
    'neko-taiko-brazos.png': (.38, {'taiko-arriba': (50, 80, 505, 860, (200, 740)), 'taiko-abajo': (460, 290, 985, 890, (740, 400)), 'taiko-golpe': (1015, 500, 1527, 795, None)}),
    'neko-caja-piezas.png': (.8, {'caja': (15, 410, 790, 790), 'caja-derecha': (765, 165, 1140, 490), 'caja-izquierda': (1148, 165, 1523, 490), 'caja-fijo': (767, 532, 1142, 857), 'caja-zarpa': (1200, 655, 1326, 765)}),
    'neko-samurai-piezas.png': (.6, {'samurai-cuerpo': (10, 320, 800, 1015), 'samurai-mira': (613, 9, 1061, 446), 'samurai-respira': (1082, 9, 1530, 446), 'samurai-viento': (805, 450, 1495, 640, (1100, 560)), 'samurai-viento2': (885, 612, 1335, 785, (1000, 705)), 'samurai-hoja': (952, 772, 1212, 1008, (1075, 870)), 'samurai-petalo': (1297, 830, 1435, 968)}),
    # Las tres cabezas comparten la altura y el borde de la nuca, para que no salten al cambiar
    'neko-sushi-gato-piezas.png': (.45, {'sushi-cuerpo': (90, 465, 978, 1003), 'sushi-abre': (11, 6, 467, 445), 'sushi-mastica': (513, 6, 987, 445), 'sushi-espera': (1033, 6, 1500, 445)}),
    'neko-sushi-cinta-piezas.png': (.28, {'sushi-cinta': (12, 217, 1154, 1151, (600, 410)), 'sushi-salmon': (22, 635, 388, 860), 'sushi-atun': (395, 635, 750, 860), 'sushi-tortilla': (764, 635, 1118, 860), 'sushi-gamba': (1132, 635, 1524, 860)}),
    # La cola sale del cuerpo (split_tail) y los párpados se pintan encima de los ojos (lids)
    'neko-ninja-piezas.png': (.62, {'ninja-cuerpo': (25, 25, 785, 795), 'ninja-cola': (500, 325, 710, 580, (640, 480)), 'ninja-parpadea': (200, 248, 480, 350, None), 'ninja-brazo': (975, 25, 1200, 530), 'ninja-bola': (762, 500, 1190, 975), 'ninja-humo': (1190, 735, 1522, 982)}),
    'neko-samurai-tronco-piezas.png': (.66, {'corte-listo': (20, 158, 460, 832), 'corte-tajo': (482, 158, 1445, 832), 'corte-tronco1': (1050, 538, 1214, 692), 'corte-tronco2': (1218, 538, 1363, 692), 'corte-tronco3': (1364, 538, 1514, 696), 'corte-astilla1': (1100, 745, 1205, 830, (1146, 780)), 'corte-astilla2': (1275, 720, 1360, 812, (1325, 763))}),
    # Los dos pasos comparten el sitio del cuerpo, para que no tiemble al andar
    'neko-samurai-camina.png': (.6, {'corte-paso1': (4, 150, 480, 872), 'corte-paso2': (518, 150, 994, 872)}),
    'neko-geisha-camina.png': (.6, {'geisha-paso1': (26, 95, 441, 905), 'geisha-paso2': (574, 95, 989, 905)}),
    # Las dos caras tienen la misma forma y van a la misma altura
    'neko-geisha-piezas.png': (.6, {'geisha-cuerpo': (25, 100, 995, 975, (470, 720)), 'geisha-canta': (1020, 0, 1472, 361), 'geisha-mira': (1020, 353, 1472, 714), 'geisha-brazo': (1042, 702, 1510, 1024, (1180, 860))}),
}


def belt(sheet):
    """La cinta, más corta (se le quita un tramo a cada lado de la rueda del centro) y con las patas más largas"""
    out = Image.new('RGBA', (1154, 1151))
    x = 0
    for a, b in ((0, 300), (485, 900), (1085, 1524)):
        out.paste(sheet.crop((a, 217, b, 523)), (x, 217))
        x += b - a
    for a, at in ((44, 44), (1428, 1058)):
        leg = sheet.crop((a, 440, a + 66, 505))
        for y in range(505, 1110, 65):
            out.paste(leg, (at, y))
            leg = leg.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        out.paste(sheet.crop((a, 505, a + 66, 555)), (at, 1091))
    return out


def squint(sheet):
    """El gato del taiko con los ojos apretados de alegría, > <, en lugar de los redondos de la lámina"""
    out = sheet.copy()
    paper = sheet.crop((351, 288, 419, 352))  # papel liso, de entre los ojos
    soft = Image.new('L', paper.size, 0)
    ImageDraw.Draw(soft).ellipse((3, 1, 64, 62), fill=255)
    soft = soft.filter(ImageFilter.GaussianBlur(1.5))
    ink = sheet.crop((250, 337, 280, 367)).resize((90, 90), Image.LANCZOS)  # la tinta, del propio ojo
    for x, way in ((265, 1), (505, -1)):
        out.paste(paper, (x - 34, 352 - 32), soft)
        mask = Image.new('L', (360, 360), 0)  # a 4x, para que el borde salga suave
        d = ImageDraw.Draw(mask)
        pts = [(180 + way * a * 4, 180 + b * 4) for a, b in ((-24, -21), (22, 0), (-24, 21))]
        d.line(pts, fill=255, width=60)
        for a, b in pts:
            d.ellipse((a - 30, b - 30, a + 30, b + 30), fill=255)
        out.paste(ink, (x - 45, 352 - 45), mask.resize((90, 90), Image.LANCZOS))
    return out


def split_tail(sheet, tail):
    """El ninja sin la cola o, con tail, solo la cola, que se alarga un poco para quedar metida debajo del pantalón"""
    edge = [(490, 512), (507, 517), (539, 527), (557, 533), (609, 558), (620, 565)]
    over = Image.new('L', sheet.size, 0)
    ImageDraw.Draw(over).polygon([(x, y + 14 if tail else y) for x, y in edge] + [(720, 565), (720, 320), (560, 320), (560, 440)], fill=255)
    out = sheet.copy()
    a = sheet.getchannel('A')
    out.putalpha(Image.composite(a, Image.new('L', a.size, 0), over if tail else over.point(lambda v: 255 - v)))
    return out


def lids(sheet):
    """Los ojos del ninja cerrados, sobre papel de su propia cara"""
    out = Image.new('RGBA', sheet.size)
    paper = sheet.crop((306, 262, 376, 338)).resize((92, 88), Image.LANCZOS)
    ink = sheet.crop((235, 306, 275, 334)).resize((92, 88), Image.LANCZOS)
    for x, way in ((256, 1), (424, -1)):
        at = (x - 46, 258)
        soft = Image.new('L', paper.size, 0)
        ImageDraw.Draw(soft).rounded_rectangle((3, 3, 88, 84), 26, fill=255)
        out.paste(paper, at, soft.filter(ImageFilter.GaussianBlur(.8)))
        mask = Image.new('L', (368, 352), 0)
        d = ImageDraw.Draw(mask)
        for pts in ([(-30, 38), (-16, 50), (0, 54), (16, 50), (30, 38)], [(-32, 4), (32, 34)]):
            line = [(184 + way * a * 4, (b + 6) * 4) for a, b in pts]
            d.line(line, fill=255, width=26, joint='curve')
            for a, b in line:
                d.ellipse((a - 13, b - 13, a + 13, b + 13), fill=255)
        out.paste(ink, at, mask.resize((92, 88), Image.LANCZOS))
    return out


def cut(im, seed):
    a = np.asarray(im).copy()
    # El dibujo es lo opaco; el halo no pasa de medio transparente
    alpha = np.clip((a[..., 3].astype(np.float32) - 200) / 50, 0, 1)
    # Restos sueltos (el borde de otra pieza): solo queda la figura del punto seed
    mask = Image.fromarray(np.where(alpha > .3, 255, 0).astype(np.uint8)).copy()
    if seed:
        ImageDraw.floodfill(mask, seed, 128)
        figure = Image.fromarray(np.where(np.asarray(mask) == 128, 255, 0).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))
        alpha[np.asarray(figure) == 0] = 0
    a[..., 3] = (alpha * 255).astype(np.uint8)
    return Image.fromarray(a)


out = Path('public/aseo')
out.mkdir(exist_ok=True)
for file, (scale, boxes) in SHEETS.items():
    if sys.argv[2:] and file not in sys.argv[2:]:
        continue
    sheet = Image.open(Path(sys.argv[1]) / file).convert('RGBA')
    if 'cuerpo' in boxes:  # raya suelta en el suelo, entre la barriga y la pata de delante
        ImageDraw.Draw(sheet).polygon([(637, 894), (658, 882), (686, 864), (707, 894)], fill=(0, 0, 0, 0))
    if 'taiko-gato' in boxes:
        sheet = squint(sheet)
    for name, (x0, y0, x1, y1, *seed) in boxes.items():
        x, y = (seed[0] or (0, 0)) if seed else ((x0 + x1) // 2, (y0 + y1) // 2)
        whole = belt(sheet) if name == 'sushi-cinta' else split_tail(sheet, name == 'ninja-cola') if name in ('ninja-cuerpo', 'ninja-cola') else lids(sheet) if name == 'ninja-parpadea' else sheet
        im = cut(whole.crop((x0, y0, x1, y1)), None if seed == [None] else (x - x0, y - y0))
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        im.save(out / f'{name}.webp', quality=88, method=6)
        print(name, im.size, (out / f'{name}.webp').stat().st_size)
