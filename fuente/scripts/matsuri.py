"""Crea lo que se oye encima del taiko en las pantallas de acierto (public/sounds/matsuri.m4a): palmadas, campanilla de fiesta y un grupo que anima con «oh, so so, so so».
Va al mismo compás que scripts/taiko.py y siempre suena con él: los dos acaban juntos en el golpe del pulso 8. Ritmo y melodía propios, en la menor pentatónica.
Antes, lo mismo que scripts/victoria.py (con VOICEVOX ENGINE en marcha). Uso: python3 scripts/matsuri.py
Voces: «VOICEVOX:ずんだもん», «VOICEVOX:春日部つむぎ», «VOICEVOX:白上虎太郎», «VOICEVOX:波音リツ» y «VOICEVOX:玄野武宏», con su crédito en los términos."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/matsuri.m4a'
SR, BEAT, TOTAL = v.SR, .378, 4.2
N = int(TOTAL * SR)
rng = np.random.default_rng(21)
T = 1 / 3
# Pulso, sílaba, lo que dura la vocal en segundos y nota
CHANT = [(0, 'お', .26, 69), (1, 'そ', .13, 69), (2, 'そ', .13, 72), (3, 'そ', .12, 69), (3 + 2 * T, 'そ', .13, 67),
         (4, 'お', .26, 69), (5, 'そ', .13, 69), (6, 'そ', .13, 72), (7, 'そ', .12, 74), (8, 'そ', .6, 76)]
CLAPS = [(1, .8), (2, .8), (3, .7), (3 + 2 * T, .85), (5, .85), (6, .9), (7, .8), (7 + T, .7), (7 + 2 * T, .85), (8, 1)]
# Voz, cuántas veces se dobla, volumen, octava y nota en la que aguanta sin romperse
CREW = [(3, 2, 1, 0, 67), (8, 2, 1, 0, 65), (32, 2, .9, 0, 65), (9, 2, .8, 0, 65), (39, 2, .8, -12, 57)]


def put(out, t, x, pan=.5):
    i = max(0, int(t * SR)); x = x[:N - i]
    out[0, i:i + len(x)] += x * np.cos(pan * np.pi / 2); out[1, i:i + len(x)] += x * np.sin(pan * np.pi / 2)

def clap():
    t = np.arange(int(.12 * SR)) / SR; f = rng.uniform(1000, 1700)
    return sosfilt(butter(2, [f * .6, f * 2.2], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * (np.exp(-t / .012) + .25 * np.exp(-t / .035))

def claps():
    out = np.zeros((2, N))
    for b, g in CLAPS:
        for _ in range(7): put(out, b * BEAT + abs(rng.normal(0, .009)), clap() * g * rng.uniform(.5, 1), rng.uniform(.1, .9))
    return out / np.abs(out).max()

def kane():
    """La campanilla de mano de las fiestas: «chan, chiki»"""
    out = np.zeros((2, N)); t = np.arange(int(.25 * SR)) / SR
    for b in range(8):
        for s, g, d in ((0, 1, .07), (2 * T, .5, .03)):
            put(out, (b + s) * BEAT, g * np.exp(-t / d) * sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2350, 1), (3710, .6), (5480, .3))), .65)
    return out / np.abs(out).max()

def crew():
    out = np.zeros((2, N))
    for style, copies, vol, octave, near in CREW:
        for b, word, dur, midi in CHANT:
            for _ in range(copies):
                x = v.shout(style, midi + octave + rng.normal(0, .18), dur * rng.uniform(.92, 1.08), near, word)
                x = x / (np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) + 1e-9) * .2
                # En el pulso cae la vocal, no la «s»
                put(out, b * BEAT - .05 - (.085 if word == 'そ' else 0) + rng.normal(0, .01), x * vol * (1.15 if b == 8 else 1), rng.uniform(.2, .8))
    out = sosfilt(butter(2, 160, 'high', fs=SR, output='sos'), out); out /= np.abs(out).max()
    return np.tanh(2.4 * out) / np.tanh(2.4)


if __name__ == '__main__':
    parts = dict(voces=v.hall(crew() * .5, .2, 1), palmas=v.hall(claps() * 1.1, .2, .9), campanilla=v.hall(kane() * .07, .15, .9))
    mix = sum(parts.values())
    mix *= np.interp(np.arange(N) / SR, [0, TOTAL - .6, TOTAL], [1, 1, 0])
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) * .5 / np.tanh(1.3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    for k, x in parts.items(): print(k, [round(float(np.sqrt(np.mean(x[:, int(b * BEAT * SR):int((b + .5) * BEAT * SR)] ** 2))), 3) for b in range(10)])
    print(OUT.stat().st_size // 1024, 'KB')
