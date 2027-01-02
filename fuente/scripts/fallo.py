"""Crea el sonido de las pantallas de fallar (public/sounds/fallo.m4a), al estilo del teatro noh: la flauta tiembla, golpe de kotsuzumi, una voz que sube y suelta «¡ooh!» en seco, y dos golpes casi juntos con la flauta en lo más alto.
Todo propio; el orden y los tiempos siguen los de una danza del león («Shakkyo»), como pidió el usuario. Antes: pip install numpy scipy soundfile; VOICEVOX ENGINE en marcha. Uso: python3 scripts/fallo.py
Voz: «VOICEVOX:玄野武宏» y «VOICEVOX:雀松朱司», con su crédito en los términos."""
import io, json, subprocess, tempfile
from pathlib import Path
from urllib.parse import quote
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/fallo.m4a'
SR, TOTAL = v.SR, 3.3
N = int(TOTAL * SR)
rng = np.random.default_rng(3)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
# Segundos: primer golpe, voz, golpe seco y el grave que lo sigue
HIT, VOICE, CRACK, LOW = .79, 1.2, 2.12, 2.19


def put(out, t, x):
    i = int(t * SR); x = x[:N - i]; out[i:i + len(x)] += x

def pon(vol=1, f=420):
    """Kotsuzumi: golpe corto y hueco; al apretar las cuerdas, la nota sube un poco"""
    t = np.arange(int(.6 * SR)) / SR
    p = 2 * np.pi * np.cumsum(1 - .12 * np.exp(-t / .03)) / SR
    x = sum(g * np.sin(f * k * p) * np.exp(-t / d) for k, g, d in ((1, .8, .09), (1.57, .45, .09), (2.2, .5, .04), (.62, .6, .035)))
    return vol * (x + 1.3 * band(rng.standard_normal(len(t)), 250, 1300) * np.exp(-t / .05) + .8 * band(rng.standard_normal(len(t)), 1300, 4500) * np.exp(-t / .025)) * np.clip(t / .002, 0, 1)

def crack(vol=1):
    """Otsuzumi, el tambor de la cadera: seco y agudo, como madera"""
    t = np.arange(int(.25 * SR)) / SR
    x = sum(g * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, g, d in ((1510, 1, .025), (950, .7, .03), (380, .6, .04)))
    return vol * (x + .8 * band(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t / .012)) * np.clip(t / .001, 0, 1)

def flute():
    """Flauta de noh: casi un silbido, con mucho aire, que tiembla despacio y salta de nota sin cortarse"""
    t = np.arange(N) / SR
    f = np.interp(t, [0, .78, .98, 1.08, 2.06, 2.12, 2.44, 2.56, TOTAL], [1190, 1190, 1000, 1040, 1035, 1340, 1345, 1180, 1190])
    f = f * (1 + .024 * np.sin(2 * np.pi * 3.7 * t - 2.4) * np.interp(t, [0, .05, .6, .8], [.6, 1, 1, .7]))
    p = 2 * np.pi * np.cumsum(f) / SR
    loud = np.interp(t, [0, .03, .75, .85, 1, 1.1, 2.05, 2.15, 2.5, 2.6, 2.95, 3.2], [0, 1, .95, .5, .3, .55, .5, .8, .7, .8, .75, 0])
    breath = band(rng.standard_normal(N), 900, 1700) * .1 + band(rng.standard_normal(N), 2500, 6000) * .05
    return loud * (np.sin(p) + .05 * np.sin(2 * p) + .11 * np.sin(3 * p) + breath)

def ooh(style, secs=.62, throat=1.3):
    """«¡Ooh!»: empieza casi hablando, sube de golpe casi una octava y se corta. Hz en cada momento, como los gritos de los tambores de noh"""
    marks, hz = [0, .1, .2, .27, .34, .48, .62], [280, 310, 380, 490, 520, 500, 470]
    q = json.loads(v.post(f'/audio_query?speaker={style}&text={quote("オオッ")}'))
    first = q['accent_phrases'][0]; m = first['moras'][0]
    n = 9
    first['moras'] = [{**m, 'vowel': 'o', 'pitch': float(np.log(np.interp((i + .5) * secs / n, marks, hz) / throat)), 'vowel_length': secs / n * throat} for i in range(n)]
    first.update(accent=3, pause_mora=None)
    q.update(accent_phrases=[first], speedScale=1, pitchScale=0, intonationScale=1, prePhonemeLength=.02, postPhonemeLength=.05, outputSamplingRate=SR, outputStereo=False)
    x, _ = sf.read(io.BytesIO(v.post(f'/synthesis?speaker={style}&enable_interrogative_upspeak=false', q)))
    x = np.interp(np.arange(0, len(x) - 1, throat), np.arange(len(x)), x)
    t = np.arange(len(x)) / SR
    x = x / (np.sqrt(np.convolve(x ** 2, np.ones(2000) / 2000, 'same')) + .02)  # fuerza pareja: la da la curva de abajo
    # El cuerpo de la voz y el brillo de quien grita
    x = sosfilt(butter(4, 200, 'high', fs=SR, output='sos'), x)
    x = .6 * x + 1.5 * band(x, 260, 620) + .7 * band(x, 2300, 3200)
    return np.tanh(.8 * x) * np.interp(t, [0, .12, .22, .3, .36, .5, .6, .64], [0, .12, .35, 1, 1, .6, .25, 0])


if __name__ == '__main__':
    drum, voice = np.zeros(N), np.zeros(N)
    put(drum, HIT, pon(1)); put(drum, CRACK, crack(.8)); put(drum, LOW, pon(.95)); put(drum, 2.86, pon(.06))
    for style, g, late in ((40, 1, 0), (52, .55, .01)): put(voice, VOICE + late, ooh(style) * g)
    parts = dict(tambor=v.hall(v.norm(drum) * .95, .14, .8), flauta=v.hall(v.norm(flute()) * .095, .2, 1), voz=v.hall(v.norm(voice) * .5, .14, .9))
    mix = sum(parts.values())
    mix *= np.interp(np.arange(N) / SR, [0, TOTAL - .15, TOTAL], [1, 1, 0])
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) * .65 / np.tanh(1.3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(OUT)], check=True)
    print(OUT.stat().st_size // 1024, 'KB')
