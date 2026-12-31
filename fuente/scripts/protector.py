"""Protector de racha: la llama con su escudo, con el fuego subiendo arremolinado.
  python3 scripts/protector.py /mnt/project-files/nihongo-app/tienda/protector/protector.png
Deja en public/shop, con el fondo de los demás productos (productos.py), protector.webp (quieto) y protector-fuego.webp (animado, en bucle).
El dibujo es uno solo. La cara, el cuerpo y el escudo (STILL) no se deforman; el fuego ondula con olas que suben, más cuanto más lejos está de ellos, y de las puntas se sueltan llamitas que giran y se apagan.
Todo da un número entero de vueltas en el bucle, así que no se nota el corte. Necesita opencv-python-headless."""
import sys
import cv2
import numpy as np
from PIL import Image
from espiritus import box, nobg, save
from productos import SIZE, ground

FRAMES, MS = 40, 75  # 3 s
FILL, DOWN, RIGHT = .77, .055, .035  # alto del dibujo en la tarjeta, y un poco abajo y a la derecha, para que la etiqueta de la esquina no lo tape
PAD = 120  # sitio por encima del dibujo
# Lo que no se mueve, en puntos del dibujo original (1024 x 1024)
STILL = [(480, 480), (560, 470), (690, 490), (720, 590), (830, 640), (840, 960), (320, 960), (350, 890), (440, 760), (500, 690), (460, 600)]
# Llamitas: de qué punta salen, cuándo (vueltas), cuánto suben, tamaño y hacia dónde giran
WISPS = [((490, 75), 0, 105, 24, 1), ((345, 215), .36, 150, 22, -1), ((672, 240), .62, 170, 23, 1), ((262, 345), .82, 140, 18, -1), ((752, 405), .18, 150, 17, 1)]
INK, RED, ORANGE, YELLOW = (58, 32, 21), (216, 66, 32), (243, 135, 32), (255, 216, 98)
TAU = 2 * np.pi


def reach(h, w):
    """Cuánto se mueve cada punto: 0 en la cara, el cuerpo y el escudo; 1 en las puntas"""
    m = np.full((h, w), 255, np.uint8); cv2.fillPoly(m, [np.array(STILL) + (0, PAD)], 0)
    d = np.clip(cv2.distanceTransform(m, cv2.DIST_L2, 5) / 330, 0, 1)
    return cv2.GaussianBlur((d * d * (3 - 2 * d)).astype(np.float32), (0, 0), 14)


def wave(a, k, t):
    """El dibujo en el momento t (0 a 1). Se mira de dónde viene cada punto."""
    h, w = a.shape[:2]; y, x = np.mgrid[:h, :w].astype(np.float32)
    p = TAU * (y / 330 + t) + x / 150         # la ola grande, que sube una vez por bucle
    q = TAU * (y / 170 + 2 * t) - x / 95      # y otra más corta, que riza las puntas
    dx = k * (25 * np.sin(p) + 8 * np.sin(q))
    dy = k * (13 * np.cos(p) + 6 * np.cos(q) + 6 * np.sin(TAU * t))
    return cv2.remap(a, np.float32(x + dx), np.float32(y + dy), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)


def drop(s, turn):
    """Contorno de una llamita de radio s con la punta rizada"""
    u = np.linspace(0, 1, 40); wide = np.sin(np.pi * u ** .62) ** .9 * (1 - u) ** .35
    ang = turn * 1.7 * u ** 1.7; step = 3.1 * s / 40
    cx, cy = np.cumsum(np.sin(ang)) * step, -np.cumsum(np.cos(ang)) * step
    nx, ny = np.cos(ang), np.sin(ang)
    left, right = np.stack([cx - nx * wide * s * .72, cy - ny * wide * s * .72], 1), np.stack([cx + nx * wide * s * .72, cy + ny * wide * s * .72], 1)
    return np.concatenate([left, right[::-1]])


def wisps(shape_of, t):
    a = np.zeros(shape_of, np.uint8)
    for (x, y), at, up, size, turn in WISPS:
        u = (t - at) % 1
        if u > .8: continue
        u /= .8; s = size * np.sin(np.pi * min(1, u * .86 + .14)) ** .7
        if s < 3: continue
        c = np.array([x + turn * 20 * np.sin(TAU * u * .9), PAD + y + 30 - (up + 30) * u])
        r = -turn * .4 + turn * .4 * np.sin(TAU * u * .9 + .8); rot = np.array([[np.cos(r), np.sin(r)], [-np.sin(r), np.cos(r)]])
        shape = lambda k: [np.round((drop(s * k, turn) @ rot + c + (0, s * (k - 1) * .35)) * 16).astype(np.int32)]
        cv2.fillPoly(a, shape(1), (*RED, 255), cv2.LINE_AA, 4)
        cv2.fillPoly(a, shape(.66), (*ORANGE, 255), cv2.LINE_AA, 4)
        cv2.fillPoly(a, shape(.34), (*YELLOW, 255), cv2.LINE_AA, 4)
        cv2.polylines(a, shape(1), True, (*INK, 255), 2, cv2.LINE_AA, 4)
    return a


def frame(a, k, t, b, back):
    # Sin borde oscuro: se deforma con el color ya multiplicado por su transparencia
    f, w = np.clip(wave(a, k, t), 0, 255), wisps(a.shape, t)
    f = (f + w * (1 - f[..., 3:] / 255)).astype(np.uint8)  # las llamitas salen de detrás
    s = SIZE * FILL / (b[3] - b[1]); breath = 1 + .008 * np.sin(TAU * t)
    m = np.float32([[s / breath, 0, SIZE * (.5 + RIGHT) - s / breath * (b[0] + b[2]) / 2], [0, s * breath, SIZE * (1 + FILL) / 2 + DOWN * SIZE - s * breath * b[3]]])
    f = cv2.warpAffine(cv2.GaussianBlur(f, (0, 0), .7), m, (SIZE, SIZE), flags=cv2.INTER_AREA).astype(np.float32)
    return Image.fromarray((back * (1 - f[..., 3:] / 255) + f[..., :3]).clip(0, 255).astype(np.uint8))


if __name__ == '__main__':
    im = nobg(Image.open(sys.argv[1])); b = box(im)
    a = np.asarray(im).astype(np.float32).copy(); a[..., :3] *= a[..., 3:] / 255
    a = np.pad(a, ((PAD, 0), (0, 0), (0, 0))); b = (b[0], b[1] + PAD, b[2], b[3] + PAD)
    k, back = reach(*a.shape[:2]), np.asarray(ground('protector').convert('RGB')).astype(np.float32)
    ims = [frame(a, k, i / FRAMES, b, back) for i in range(FRAMES)]
    save(ims[0], '../shop/protector', 86)
    path = 'public/shop/protector-fuego.webp'
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=MS, loop=0, quality=76, method=6)
    print(path, len(ims))
    if len(sys.argv) > 2:  # muestra para revisar
        sheet = Image.new('RGB', (SIZE * 4, SIZE * 2))
        for i in range(8): sheet.paste(ims[i * FRAMES // 8], (i % 4 * SIZE, i // 4 * SIZE))
        sheet.save(sys.argv[2])
