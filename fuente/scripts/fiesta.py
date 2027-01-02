"""Crea el sonido de acertar (public/sounds/fiesta.m4a): un trocito de fiesta de Okinawa, con taiko, palmadas, silbidos con los dedos, sanshin y un grupo que grita «¡oh, so, so, so, so!» dos veces.
Todo propio. El pulso, el sitio de las palmadas y los silbidos que suben siguen los de un vídeo que enseñó el usuario. Antes, lo mismo que victoria.py. Uso: python3 scripts/fiesta.py
Voces: «VOICEVOX:波音リツ», «VOICEVOX:四国めたん», «VOICEVOX:玄野武宏» y «VOICEVOX:雀松朱司», con su crédito en los términos."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/fiesta.m4a'
# LEAD: lo que se adelanta el primer «¡oh!» al primer pulso. SWING: dónde cae el contratiempo
SR, BEAT, LEAD, SWING = v.SR, .485, .36, .42
v.TOTAL = TOTAL = LEAD + 8 * BEAT + .95
N = int(TOTAL * SR)
rng = np.random.default_rng(5)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
at = lambda b: LEAD + b * BEAT
# Pulso y fuerza
DON = [(b + o, f) for b in (0, 2, 4, 6) for o, f in ((0, .6), (SWING, 1), (1, .8))] + [(3 + SWING, .5), (7 + SWING, .7), (8, 1)]
CLAPS = [(b + SWING, 1) for b in (0, 2, 4, 6)] + [(7 + SWING, .8), (8, 1.1)]
WHISTLES = [(-.62, .26, 1230, 1600), *((b, .13, 1200, 2000) for b in (1, 2, 3)), (3.4, .26, 1230, 1600), (5, .13, 1200, 2000), (7, .13, 1200, 2000)]
# Pulso, texto y nota de los hombres; las mujeres, una octava más arriba
SHOUTS = [(s + b, t, n) for s in (0, 4) for b, t, n in ((-.6, 'おっ', 55), (0, 'そっ', 57), (1, 'そっ', 55), (2, 'そっ', 57), (3, 'そっ', 55))]
VOICES = [(65, 2, 1, 12, 69), (2, 2, .9, 12, 69), (40, 2, .8, 0, 60), (52, 1, .7, 0, 60)]
# Sanshin, en la escala de Okinawa (sol, si, do, re, fa sostenido)
RIFF = [(0, 67), (SWING, 71), (1, 72), (1 + SWING, 74), (2, 78), (2 + SWING, 79), (3, 74), (3 + SWING, 72), (4, 71), (4 + SWING, 72), (5, 74), (5 + SWING, 72), (6, 71), (6 + SWING, 67), (7, 71), (7 + SWING, 66), (8, 67)]


def put(out, t, x):
    i = max(0, int(t * SR)); x = x[:out.shape[-1] - i]; out[i:i + len(x)] += x

def don(f):
    t = np.arange(int(.5 * SR)) / SR
    x = np.sin(2 * np.pi * (88 * t + 1.6 * (1 - np.exp(-t / .03)))) * np.exp(-t / .13) + .7 * np.sin(2 * np.pi * (225 * t + .8 * (1 - np.exp(-t / .02)))) * np.exp(-t / .07)
    return f * (x + .7 * band(rng.standard_normal(len(t)), 300, 1800) * np.exp(-t / .016))

def claps(people=7):
    """Cada persona da su palmada con su tono, su sitio y unas milésimas de diferencia"""
    out = np.zeros((2, N)); t = np.arange(int(.12 * SR)) / SR
    for p in range(people):
        tone, pan, late = rng.uniform(1100, 2300), rng.uniform(.15, .85), rng.normal(0, .007)
        for b, f in CLAPS:
            n = rng.standard_normal(len(t))
            x = f * rng.uniform(.7, 1) * (band(n, tone * .7, tone * 1.5) * np.exp(-t / .018) + .35 * band(n, 2500, 7000) * np.exp(-t / .006))
            d = at(b) + late + rng.normal(0, .004)
            put(out[0], d, x * np.cos(pan * np.pi / 2)); put(out[1], d, x * np.sin(pan * np.pi / 2))
    return out

def whistles():
    out = np.zeros(N)
    for b, secs, lo, hi in WHISTLES:
        t = np.arange(int(secs * SR)) / SR; k = t / secs
        f = lo * (hi / lo) ** (k ** 1.2)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .06 * band(rng.standard_normal(len(t)), 1000, 3000)
        put(out, at(b), x * np.clip(t / .012, 0, 1) * np.clip((secs - t) / .03, 0, 1))
    return out

def crowd():
    out = np.zeros((2, N))
    for style, copies, vol, octave, near in VOICES:
        for b, text, midi in SHOUTS:
            for _ in range(copies):
                x = v.shout(style, midi + octave + rng.normal(0, .2), (.2 if text == 'おっ' else .13) * rng.uniform(.94, 1.06), near, text)
                x = x / (np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) + 1e-9) * .2 * vol
                pan = rng.uniform(.2, .8)
                # La vocal, y no la «s», cae en el pulso
                d = at(b) - .05 - (0 if text == 'おっ' else .085) + rng.normal(0, .012)
                put(out[0], d, x * np.cos(pan * np.pi / 2)); put(out[1], d, x * np.sin(pan * np.pi / 2))
    y = v.norm(sosfilt(butter(2, 160, 'high', fs=SR, output='sos'), out))
    return np.tanh(2.2 * y) / np.tanh(2.2)


if __name__ == '__main__':
    drum = np.zeros(N)
    for b, f in DON: put(drum, at(b), don(f))
    sanshin = v.play(106, [(at(b), .3, n, .8) for b, n in RIFF])[:N]
    stems = dict(taiko=v.hall(v.norm(drum) * .62, .1, .6), palmas=v.hall(v.norm(claps()) * .85, .12, .6), silbidos=v.hall(v.norm(whistles()) * .13, .2, .7), sanshin=v.hall(v.norm(sanshin) * .24, .1, .6), voces=v.hall(crowd() * .5, .14, .7))
    for k, x in stems.items(): print(f'{k:9}', *(f'{np.sqrt(np.mean(x[:, i:i + SR // 5] ** 2)) * 100:3.0f}' for i in range(0, N - SR // 5, SR // 5)))
    mix = sum(stems.values()) * np.interp(np.arange(N) / SR, [0, TOTAL - .4, TOTAL], [1, 1, 0])
    mix = np.tanh(1.5 * mix / np.abs(mix).max()) * .85 / np.tanh(1.5)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    print(round(TOTAL, 2), 's', OUT.stat().st_size // 1024, 'KB')
