"""Protector de racha: un muñeco daruma de papel maché con un solo ojo pintado. El otro se le pinta al ganarlo (components/Daruma.tsx).
  python3 scripts/ampliar.py /mnt/project-files/nihongo-app/tienda/daruma/daruma.png /tmp/daruma-x4.png
  python3 scripts/daruma.py /tmp/daruma-x4.png
El dibujo (sobre verde, con los dos ojos vacíos) se amplía antes, porque en la ventana del premio se ve muy de cerca. Deja en public/shop:
  daruma.webp y daruma-ojo.webp: el muñeco sin su segundo ojo, y ese ojo aparte, vacío, para poder guiñarlo. Su sitio está en Daruma.tsx (EYE)
  protector.webp y protector-suelto.webp: quieto, tuerto, con el fondo de los demás productos y sin él
y en public/icons, protector.webp. Necesita opencv-python-headless."""
import sys
import cv2
import numpy as np
from PIL import Image
from espiritus import box, nobg, save, square
from productos import SIZE, ground

K = 4                                          # lo que se ha ampliado
LEFT, RIGHT = (386.9, 368.9), (633.7, 368.6)    # centro de cada ojo en el dibujo original
INSIDE, RING = 72, 84                          # radio de lo blanco y de todo el ojo, con su aro
WHITE, PUPIL = (253, 244, 222), (43, 24, 18)
HIGH = 1640                                    # alto de daruma.webp


def disc(shape, at, r, soft=3):
    y, x = np.mgrid[:shape[0], :shape[1]]
    return np.clip((r * K - np.hypot(x - at[0] * K, y - at[1] * K)) / soft + .5, 0, 1)[..., None]


def pupil(shape, at):
    """Una pupila a pincel: casi redonda"""
    y, x = np.mgrid[:shape[0], :shape[1]]; dx, dy = x - at[0] * K, y - at[1] * K; a = np.arctan2(dy, dx)
    return np.clip((K * (37 + 1.6 * np.sin(2 * a + .6) + .9 * np.sin(3 * a)) - np.hypot(dx, dy)) / 3 + .5, 0, 1)[..., None]


if __name__ == '__main__':
    im = nobg(Image.open(sys.argv[1])); a = np.asarray(im).astype(np.float32).copy(); rgb = a[..., :3]
    for at in (LEFT, RIGHT):
        d = disc(a.shape, at, INSIDE - 5, 12); rgb[:] = rgb * (1 - d) + np.array(WHITE) * d
    one = pupil(a.shape, RIGHT); rgb[:] = rgb * (1 - one) + np.array(PUPIL) * one
    full = Image.fromarray(a.astype(np.uint8)); b = box(full); print('caja', [v / K for v in b])
    # El ojo vacío, aparte, y la cara lisa donde estaba
    eye = a.copy(); eye[..., 3:] *= disc(a.shape, LEFT, RING + 1)
    x, y, r = (round(v * K) for v in (*LEFT, RING + 2)); cutout = Image.fromarray(eye.astype(np.uint8)).crop((x - r, y - r, x + r, y + r))
    save(cutout.resize((360, 360), Image.LANCZOS), '../shop/daruma-ojo')
    small = cv2.resize(rgb.astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); m = np.zeros(small.shape[:2], np.uint8)
    cv2.circle(m, tuple(round(v) for v in LEFT), RING + 2, 255, -1)
    flat = cv2.resize(cv2.inpaint(small, m, 9, cv2.INPAINT_TELEA), (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    d = disc(a.shape, LEFT, RING + 2, 8); bare = a.copy(); bare[..., :3] = rgb * (1 - d) + flat * d
    bare = Image.fromarray(bare.astype(np.uint8)).crop(b); save(bare.resize((round(bare.width * HIGH / bare.height), HIGH), Image.LANCZOS), '../shop/daruma', 84)
    save(square(full, 420), '../shop/protector-suelto')
    save(square(full, 256, .015), '../icons/protector', 92)
    card = ground('protector').convert('RGBA'); on = square(full, round(SIZE * .74), 0); card.alpha_composite(on, ((SIZE - on.width) // 2, round(SIZE * .535 - on.height / 2)))
    save(card.convert('RGB'), '../shop/protector', 86)
