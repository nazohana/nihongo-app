"""Crea el sonido de las pantallas de fallar (public/sounds/fallo.m4a), al estilo del teatro noh: la flauta tiembla, golpe de kotsuzumi, una voz que sube y grita «¡yooouuh!», cortada en seco, y dos golpes casi juntos con la flauta en lo más alto.
Todo propio; el orden y los tiempos siguen los de una danza del león («Shakkyo»), como pidió el usuario. Instrumentos grabados (FluidR3 GM, licencia MIT). Antes: lo mismo que victoria.py, menos VOICEVOX, y lo que dice grito.py. Uso: python3 scripts/fallo.py
Voz de AivisSpeech: 澤原玄二郎."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import grito, victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/fallo.m4a'
TAKE = Path(__file__).with_name('fallo-voz.flac')
v.TOTAL = TOTAL = 3.4
SR = v.SR; N = int(TOTAL * SR)
# Segundos: primer golpe, voz, golpe seco y el grave que lo sigue
HIT, VOICE, CRACK, LOW = .79, 1.2, 2.12, 2.19


def put(out, t, x):
    i = int(t * SR); x = x[:N - i]; out[i:i + len(x)] += x

def sample(program, note, channel=0):
    x = v.play(program, [(.01, .5, note, 1)], channel=channel)[int(.01 * SR):int(.7 * SR)]
    return v.norm(x)

def faster(x, r0, r1, secs=.05):
    """Cambia la altura de un golpe grabado: empieza en r0 y se queda en r1, como al apretar las cuerdas"""
    at = np.cumsum(r1 + (r0 - r1) * np.exp(-np.arange(len(x)) / SR / secs)); at = at[at < len(x) - 1]
    return np.interp(at, np.arange(len(x)), x)

def pon():
    """Kotsuzumi: una conga y un taiko grabados, agudos y cortos"""
    a, b = faster(sample(0, 63, 9), 1.3, 1.45), faster(sample(116, 72), 2.0, 2.3)
    n = min(len(a), len(b)); return a[:n] + .5 * b[:n]

def crack():
    """Otsuzumi, el tambor de la cadera: seco, casi de madera"""
    a, b = faster(sample(0, 65, 9), 1.6, 1.7), sample(0, 76, 9)
    n = min(len(a), len(b)); return .7 * a[:n] + b[:n]

def flute():
    """Flauta de bambú grabada, con un temblor lento. Un semitono por encima en la segunda mitad del aire, como en el vídeo"""
    notes = [(.02, .82, 86, .9), (.86, 1.24, 84, .6), (2.11, .42, 88, .85), (2.53, .75, 86, .8)]
    bends = [(t, .25 + .38 * np.sin(2 * np.pi * 3.7 * t - 2.4) - 1.2 * np.exp(-((t - .9) / .05) ** 2)) for t in np.arange(0, TOTAL, .01)]
    return v.norm(v.play(v.SHAKUHACHI, notes, bends)) + .35 * v.norm(v.play(75, notes, bends))

def voice(takes=10):
    """El motor nunca lo dice dos veces igual: se graba varias veces y se queda la que más se parece en duración y melodía. La elegida está en TAKE; para otra, bórrala"""
    if TAKE.exists():
        x, _ = sf.read(TAKE); return x, .15
    best = None
    for k in range(takes):
        grito.made.clear()
        x, start, f0 = grito.cry(grito.MAN, ('よぉーーぅっ！！', 'よぉーーっ！')[k % 2], speedScale=(.9, 1, 1.1)[k % 3], intonationScale=1.2)
        g = f0[f0 > 0]; secs = len(g) * .005
        want = np.interp(np.linspace(0, .62, len(g)), [0, .1, .2, .27, .34, .48, .62], [280, 310, 380, 490, 520, 500, 470])
        miss = np.mean(np.abs(12 * np.log2(g / want))) + 12 * abs(secs - .65) + .5 * abs(12 * np.log2(np.median(g[:12]) / 300)) + 6 * (np.percentile(g, 95) > 540) + 4 * (np.median(g[-8:]) > .8 * np.median(g[-50:-20]))
        if best is None or miss < best[0]: best = miss, x, start, secs, [int(a) for a in g[::12]]
    print('voz', round(best[0], 2), round(best[3], 2), 's', best[4])
    x = best[1][max(0, int((best[2] - .15) * SR)):]
    x = np.pad(x, (max(0, int((.15 - best[2]) * SR)), 0)); sf.write(TAKE, x / np.abs(x).max() * .9, SR)
    return x, .15


if __name__ == '__main__':
    drum, shout = np.zeros(N), np.zeros(N)
    put(drum, HIT, pon()); put(drum, CRACK, crack() * .7); put(drum, LOW, pon() * .95)
    x, start = voice(30)
    # Empieza contenida, estalla y se apaga enseguida, sin el gallo del final
    x = x * np.interp(np.arange(len(x)) / SR - start, [0, .12, .24, .32, .42, .54, .63], [.3, .4, .75, 1, .85, .45, 0]); put(shout, VOICE - start, x)
    shout = sosfilt(butter(2, 200, 'high', fs=SR, output='sos'), shout)
    mix = v.hall(v.norm(drum) * .9, .14, .8) + v.hall(v.norm(flute()) * .14, .22, 1) + v.hall(v.norm(shout) * .46, .18, 1)
    mix *= np.interp(np.arange(N) / SR, [0, TOTAL - .25, TOTAL], [1, 1, 0])
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) * .65 / np.tanh(1.3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    print(OUT.stat().st_size // 1024, 'KB')
