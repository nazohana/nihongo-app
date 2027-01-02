"""Crea el sonido de las pantallas de fallar (public/sounds/fallo.m4a), al estilo del teatro noh: golpe suave de kotsuzumi, flauta y una voz que suelta un «¡ooh!» corto y seco; enseguida, otro golpe. Tres segundos.
Todo propio. Antes, lo mismo que scripts/victoria.py (fluidsynth, FluidR3 y VOICEVOX ENGINE). Uso: python3 scripts/fallo.py
Voz: «VOICEVOX:玄野武宏» y «VOICEVOX:雀松朱司», con su crédito en los términos. Flauta: FluidR3 GM (licencia MIT)."""
import io, json, subprocess, tempfile
from pathlib import Path
from urllib.parse import quote
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/fallo.m4a'
SR, TOTAL = v.SR, 3.3
v.TOTAL = TOTAL
N = int(TOTAL * SR)
rng = np.random.default_rng(3)


def put(out, t, x):
    i = int(t * SR); x = x[:N - i]; out[i:i + len(x)] += x

def pon(f=255, vol=1):
    """Kotsuzumi: se aprietan las cuerdas tras el golpe y la nota sube, «pon»"""
    t = np.arange(int(.75 * SR)) / SR
    p = 2 * np.pi * np.cumsum(f * (1 + .2 * (1 - np.exp(-t / .07)))) / SR
    x = np.sin(p) * np.exp(-t / .17) + .35 * np.sin(1.53 * p) * np.exp(-t / .07) + .18 * np.sin(2.31 * p) * np.exp(-t / .04)
    tap = sosfilt(butter(2, [500, 2600], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t / .008)
    return vol * (x + .35 * tap) * np.clip(t / .003, 0, 1)

def flute():
    """Sube rozando la nota, tiembla cada vez más y se viene abajo"""
    notes = [(.3, .42, 81, .7), (.72, 1.75, 86, .95)]
    ts = np.arange(0, 1.75, .01)
    bends = [(.3 + t, -2 * np.exp(-t / .07)) for t in np.arange(0, .41, .01)]
    bends += [(.72 + t, -1.8 * np.exp(-t / .09) + .5 * np.clip((t - .3) / .6, 0, 1) * np.sin(2 * np.pi * 5.4 * t) - 1.9 * np.clip((t - 1.25) / .45, 0, 1)) for t in ts]
    x = v.norm(v.play(v.SHAKUHACHI, notes, bends))
    air = sosfilt(butter(2, [1100, 4200], 'band', fs=SR, output='sos'), rng.standard_normal(N)) * np.interp(np.arange(N) / SR, [.28, .34, .5, .72, .8, 2, 2.4], [0, 1, .3, .8, .3, .2, 0])
    return x + .05 * air

def ooh(style, hz, secs):
    """«¡Ooh!»: ataca de golpe, sube y se corta en seco"""
    q = json.loads(v.post(f'/audio_query?speaker={style}&text={quote("オオッ")}'))
    first = q['accent_phrases'][0]; m = first['moras'][0]
    curve = (-2, 2, 3, 1)
    first['moras'] = [{**m, 'vowel': 'o', 'pitch': float(np.log(hz * 2 ** (s / 12))), 'vowel_length': secs / len(curve)} for s in curve]
    first.update(accent=3, pause_mora=None)
    q.update(accent_phrases=[first], speedScale=1, pitchScale=0, intonationScale=1, prePhonemeLength=.03, postPhonemeLength=.1, outputSamplingRate=SR, outputStereo=False)
    x, _ = sf.read(io.BytesIO(v.post(f'/synthesis?speaker={style}&enable_interrogative_upspeak=false', q)))
    return np.tanh(3 * v.norm(x)) / np.tanh(3) * np.interp(np.arange(len(x)) / SR, [0, .03, secs * .8, secs + .03, secs + .06], [1, 1, .9, .5, 0])


if __name__ == '__main__':
    drum, voice = np.zeros(N), np.zeros(N)
    put(drum, 0, pon(250, .8)); put(drum, 2.05, pon(262, 1))
    for style, hz, g, late in ((40, 233, 1, 0), (52, 233, .7, .008), (11, 175, .5, .012)): put(voice, 1.55 + late, ooh(style, hz, .3) * g)
    parts = dict(tambor=v.hall(v.norm(drum) * .6, .25, 1.2), flauta=v.hall(flute() * .28, .4, 1.4), voz=v.hall(v.norm(voice) * .85, .16, .9))
    mix = sum(parts.values())
    t = np.arange(N) / SR
    mix *= np.interp(t, [0, TOTAL - .35, TOTAL], [1, 1, 0])
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) * .6 / np.tanh(1.3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(OUT)], check=True)
    for k, x in parts.items(): print(k, [round(float(np.sqrt(np.mean(x[:, int(a * SR):int((a + .3) * SR)] ** 2))), 3) for a in np.arange(0, 3, .3)])
    print(OUT.stat().st_size // 1024, 'KB')
