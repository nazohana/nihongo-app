"""Crea el sonido del final de una lección (public/sounds/taiko.m4a): taikos de fiesta, a galope, que se aprietan hasta el golpe final.
Ritmo propio. Antes: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy scipy soundfile mido. No hace falta VOICEVOX.
Uso: python3 scripts/taiko.py
Instrumentos: FluidR3 GM (licencia MIT), más el cuerpo y el chasquido de cada golpe, creados aquí."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/taiko.m4a'
SR = v.SR
v.BEAT, v.TOTAL = .378, 4.2
rng = np.random.default_rng(11)
T = 1 / 3  # tresillo: el galope es «lar-go corto»

# Pulso, fuerza y nota (más baja, más grave)
BIG = [(0, .95, 38), (2, .6, 38), (3 + 2 * T, .62, 38), (4, .85, 38), (5 + 2 * T, .6, 38), (6, .8, 38), (7, .9, 38), (8, 1, 36)]
SMALL = [(b + s, f + .03 * b, 57) for b in range(6) for s, f in ((0, .42), (2 * T, .56)) if b or s] + [(6 + i * T, .56 + .06 * i, 57 + i % 2 * 2) for i in range(6)] + [(8, .9, 57)]


def skin(hits, base):
    """El parche: sus modos, que no son armónicos, con la nota cayendo tras el golpe, y el chasquido de las baquetas. Se nota también en el altavoz del móvil."""
    out = np.zeros(int(v.TOTAL * SR))
    for b, vol, n in hits:
        t = np.arange(int(1.2 * SR)) / SR
        low = .8 if n == 36 else 1
        f = base * low * rng.uniform(.985, 1.015)
        x = sum(g * np.sin(2 * np.pi * (f * k * t + .9 * k * (1 - np.exp(-t / .03)))) * np.exp(-t / (d / low)) for k, g, d in ((1, 1, .2), (1.59, .6, .13), (2.14, .4, .09), (2.65, .25, .06), (3.5, .15, .04)))
        x += .5 * sosfilt(butter(2, [700, 4200], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t / .009)
        i = int(max(0, b * v.BEAT + rng.normal(0, .003) * (b > 0)) * SR)
        x = x[:len(out) - i]
        out[i:i + len(x)] += x * vol ** 1.7
    return out


if __name__ == '__main__':
    big = v.norm(v.taiko(BIG)) * .45 + v.norm(skin(BIG, 142)) * .7
    small = v.norm(v.taiko(SMALL)) * .22 + v.norm(skin(SMALL, 230)) * .26
    mix = v.hall(big, .2, 1.3) + v.hall(small, .22, 1.3)
    t = np.arange(mix.shape[1]) / SR
    mix *= np.interp(t, [0, v.TOTAL - .6, v.TOTAL], [1, 1, 0])
    # Sin lo más grave, que solo retumba, y por debajo de la melodía de subir de nivel
    mix = sosfilt(butter(2, 90, 'high', fs=SR, output='sos'), mix)
    mix = np.tanh(1.5 * mix / np.abs(mix).max()) * .55 / np.tanh(1.5)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    print(OUT.stat().st_size // 1024, 'KB')
