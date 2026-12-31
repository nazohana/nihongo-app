"""Lo que comparten scripts/ruta.py y scripts/lados_ruta.py: qué hay dibujado sobre el suelo y cómo taparlo con más suelo."""
import cv2
import numpy as np


def things(a):
    """Lo dibujado sobre el suelo: 1 donde hay edificios, árboles, montes o agua"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2).transpose(2, 0, 1)
    ink = ((r + g + b < 200) | (b > r + 25) & (g > r + 10) & (b > 90)).astype('uint8')
    shape = cv2.morphologyEx(ink, cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(shape)
    keep = np.array([False] + [stats[i][4] > 500 for i in range(1, n)])
    return keep[lab].astype('uint8')


def around(a):
    """Lo dibujado y lo que tiene cerca, también lo claro o marrón: de ahí no se copia suelo"""
    r, g, b = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.2).transpose(2, 0, 1)
    brown = ((r > g + 18) & (r + g + b < 330) | (b > r + 12) & (r + g + b > 300)).astype('uint8')
    brown = cv2.morphologyEx(brown, cv2.MORPH_OPEN, np.ones((3, 3), 'uint8'))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((15, 15), 'uint8')))
    keep = np.array([False] + [stats[i][4] > 60 for i in range(1, n)])
    # El humo, salvo donde todo es claro, como la nieve
    pale = ((r + g + b > 480) & (r - b < 62)).astype('uint8')
    if pale.mean() < .15:
        brown |= cv2.morphologyEx(pale, cv2.MORPH_OPEN, np.ones((5, 5), 'uint8'))
        n, lab, stats, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(brown, cv2.MORPH_CLOSE, np.ones((15, 15), 'uint8')))
        keep = np.array([False] + [stats[i][4] > 60 for i in range(1, n)])
    return cv2.dilate(things(a) | keep[lab].astype('uint8'), np.ones((21, 21), 'uint8'))


def ground(a, hole, busy):
    """Rellena un hueco con trozos del suelo de alrededor, los que mejor casan con lo que lo rodea"""
    a, todo = a.astype(np.float32), hole.astype(bool).copy()
    bad = np.pad((todo | (busy > 0)).astype(np.float64), ((1, 0), (1, 0))).cumsum(0).cumsum(1)
    small = cv2.GaussianBlur(a, (0, 0), 2)
    S, G = 88, 60
    h, w = todo.shape
    for y in range(0, h - S + G, G):
        for x in range(0, w - S + G, G):
            y0, x0 = min(y, h - S), min(x, w - S)
            gap = todo[y0:y0 + S, x0:x0 + S]
            if not gap.any():
                continue
            know = ~gap
            here, best = small[y0:y0 + S:4, x0:x0 + S:4], None
            seen = know[::4, ::4, None]
            for dy in range(-240, 241, 16):
                for dx in range(-480, 481, 16):
                    q, p = y0 + dy, x0 + dx
                    if q < 0 or p < 0 or q + S > h or p + S > w or bad[q + S, p + S] - bad[q, p + S] - bad[q + S, p] + bad[q, p] > 0:
                        continue
                    miss = (((small[q:q + S:4, p:p + S:4] - here) ** 2) * seen).sum() + (dx * dx + dy * dy) * .002
                    if best is None or miss < best[0]:
                        best = miss, q, p
            if best is None:
                continue
            _, q, p = best
            soft = np.clip(cv2.GaussianBlur(cv2.dilate(gap.astype(np.float32), np.ones((9, 9))), (0, 0), 4), 0, 1)
            soft[gap] = 1
            patch = a[q:q + S, p:p + S]
            a[y0:y0 + S, x0:x0 + S] = a[y0:y0 + S, x0:x0 + S] * (1 - soft[..., None]) + patch * soft[..., None]
            small[y0:y0 + S, x0:x0 + S] = cv2.GaussianBlur(a[y0:y0 + S, x0:x0 + S], (0, 0), 2)
            todo[y0:y0 + S, x0:x0 + S] = False
    return a
