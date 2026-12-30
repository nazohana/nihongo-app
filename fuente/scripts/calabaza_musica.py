"""Crea la música de las bebidas de experiencia (public/sounds/calabaza-2.m4a, X2, y calabaza-3.m4a, X3): golpe suave y campanillas al abrirse las nubes, un coro de luz que crece mientras flota y, en PEAK, salta el tapón («pop» y el aire que se escapa) con más campanillas, que se apagan despacio.
Todo propio, hecho aquí con ondas y ruido, sin grabaciones, en la pentatónica de la app. La del X3 lleva una voz y una octava de campanillas más.
Antes: pip install numpy scipy soundfile mido. Uso: python3 scripts/calabaza_musica.py
PEAK es GOURD_PEAK, en components/Gourd.tsx: si cambia uno, cambia el otro."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds'
SR, TOTAL, PEAK = v.SR, 8, 3
t = np.arange(int(TOTAL * SR)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def add(out, x, at, pan=.5):
    i = int(at * SR); x = x[:out.shape[1] - i]
    out[0, i:i + len(x)] += x * np.cos(pan * np.pi / 2); out[1, i:i + len(x)] += x * np.sin(pan * np.pi / 2)


def boom(rng, vol):
    """Golpe mullido, con cuerpo también para el altavoz del móvil"""
    k = np.arange(int(1.8 * SR)) / SR
    x = sum(g * np.sin(2 * np.pi * (f * k + f * .05 * (1 - np.exp(-k / .05)))) * np.exp(-k / d) for f, g, d in ((55, .8, .5), (110, 1, .38), (220, .5, .2), (330, .2, .12)))
    x += .5 * band(rng.standard_normal(len(k)), 300, 2400) * np.exp(-k / .16)
    return vol * x * np.minimum(1, k / .008)


def pop(rng):
    """El tapón que salta: chasquido, nota hueca que sube de golpe y se apaga en una décima, y el aire que se escapa"""
    k = np.arange(int(.6 * SR)) / SR
    f = 640 - 330 * np.exp(-k / .007)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .03) + .35 * np.sin(2 * np.pi * np.cumsum(f * 1.9) / SR) * np.exp(-k / .012)
    x += .55 * band(rng.standard_normal(len(k)), 900, 7000) * np.exp(-k / .004)
    x += .12 * band(rng.standard_normal(len(k)), 2500, 8000) * np.exp(-k / .13) * np.clip((k - .02) / .02, 0, 1)
    return x * np.minimum(1, k / .0008)


def bell(n, d):
    k = np.arange(int(min(d * 5, 4) * SR)) / SR; f = hz(n)
    return sum(g * np.sin(2 * np.pi * f * r * k) * np.exp(-k / (d * q)) for r, g, q in ((1, 1, 1), (2.76, .35, .45), (5.4, .12, .2)) if f * r < 17000) * np.minimum(1, k / .003)


def voice(rng, n, env):
    """Coro sin palabras: cinco voces apenas desafinadas, con las resonancias de una «a»"""
    out = np.zeros((2, len(t)))
    for _ in range(5):
        f = hz(n + rng.normal(0, .06)) * (1 + .004 * np.sin(2 * np.pi * rng.uniform(4.2, 5.4) * t + rng.uniform(0, 6)))
        ph = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6)
        x = sum(np.sin(h * ph + rng.uniform(0, 6)) / h ** 1.1 * (.25 + np.exp(-((h * hz(n) - 850) / 380) ** 2) + .5 * np.exp(-((h * hz(n) - 2700) / 600) ** 2)) for h in range(1, 13) if h * hz(n) < 9000)
        add(out, x * env, 0, rng.uniform(.15, .85))
    return out


def song(boost):
    rng = np.random.default_rng(20 + boost)
    hit, bells, pad, dust, cork = (np.zeros((2, len(t))) for _ in range(5))
    add(cork, pop(rng), PEAK)
    add(hit, boom(rng, .75), 0); add(hit, boom(rng, .7), PEAK + .1)  # un poco después, para no tapar el «pop»
    # Campanillas: suben al aparecer, gotean mientras flota y se derraman con el destello
    scale = [84, 86, 88, 91, 93, 96, 98, 100, 103, 105]
    for i, n in enumerate(scale[:7 + (boost == 3)]): add(bells, bell(n, .5) * .5, .06 + i * .075, .2 + .6 * (i % 2))
    for i in range(4): add(bells, bell(rng.choice(scale[2:8]), .45) * (.12 + .04 * i), 1.1 + i * .45 + rng.uniform(0, .15), rng.uniform(.1, .9))
    for i, n in enumerate(scale[2:] + ([108, 110] if boost == 3 else [])): add(bells, bell(n, .8) * .6, PEAK + .12 + i * .06, .15 + .7 * (i % 2))
    for i in range(6): add(bells, bell(scale[7 - i], .7) * (.34 - .045 * i), PEAK + .95 + i * .36, rng.uniform(.1, .9))
    # Coro: la menor que se abre a do mayor en el destello
    cross = np.clip((t - PEAK + .25) / .3, 0, 1)
    grow = np.clip(t / PEAK, 0, 1) ** 1.6 * .85 + .15 * np.clip(t / .6, 0, 1)
    fall = np.where(t < PEAK, 1, np.exp(-np.maximum(t - PEAK - .5, 0) / 1.5))
    for notes, e in (((57, 64, 67, 72) + ((76,) if boost == 3 else ()), 1 - cross), ((60, 67, 72, 76) + ((79,) if boost == 3 else ()), cross)):
        for n in notes: pad += voice(rng, n, grow * fall * e)
    # Polvo de luz, y el soplo que lleva hasta el destello
    for c in (0, 1):
        w = rng.standard_normal(len(t))
        dust[c] = band(w, 6000, 11000) * (.35 + .3 * np.sin(2 * np.pi * (.7 + .2 * c) * t)) * grow * fall + 1.3 * band(w, 1800, 7000) * np.exp(-np.maximum(PEAK - t, 0) / .5) * (t < PEAK + .02)
    n = v.norm
    mix = v.hall(n(hit), .15, 1.6) * .5 + v.hall(n(bells), .35, 2.2) * .34 + v.hall(n(pad), .5, 2.4) * .42 + n(dust) * .05
    mix = sosfilt(butter(2, 45, 'high', fs=SR, output='sos'), mix) * np.interp(t, [0, TOTAL - 1.4, TOTAL], [1, 1, 0])
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) / np.tanh(1.3) * .6
    # Todo lo demás se aparta un instante para que el «pop» se oiga limpio
    mix *= 1 - .75 * np.exp(-((t - PEAK - .03) / .06) ** 2)
    return mix + .8 * n(cork)


if __name__ == '__main__':
    for boost in (2, 3):
        out = OUT / f'calabaza-{boost}.m4a'
        with tempfile.TemporaryDirectory() as d:
            sf.write(f'{d}/a.wav', song(boost).T, SR)
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(out)], check=True)
        print(out.name, out.stat().st_size // 1024, 'KB')
