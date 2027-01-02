"""Crea el sonido de la subida de nivel (public/sounds/victoria.m4a): flauta y taikos en crescendo, y un coro de hombres y una mujer que grita «so, so, so, sooo».
Melodía propia, en la menor pentatónica, como el shamisen de la geisha (lib/sounds.ts), para que suenen bien a la vez.
Antes: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy scipy soundfile mido; VOICEVOX ENGINE en marcha en el puerto 50021.
Uso: python3 scripts/victoria.py
Voces: «VOICEVOX:玄野武宏», «VOICEVOX:剣崎雌雄», «VOICEVOX:雀松朱司» y «VOICEVOX:波音リツ» (uso libre citando ese crédito, que está en los términos de la app). Instrumentos: FluidR3 GM (licencia MIT)."""
import io, json, subprocess, tempfile
from pathlib import Path
from urllib.parse import quote
from urllib.request import ProxyHandler, Request, build_opener
import mido, numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/victoria.m4a'
SR, BEAT, TOTAL = 44100, .4, 5.8
ENGINE, FONT = 'http://127.0.0.1:50021', '/usr/share/sounds/sf2/FluidR3_GM.sf2'
SHAKUHACHI, TAIKO = 77, 116
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# Flauta: pulso, duración, nota y desde dónde sube al atacar, en semitonos
FLUTE = [(0, .95, 76, -2), (1, .5, 79, 0), (1.5, .5, 81, 0), (2, .5, 84, -2), (2.5, .25, 81, 0), (2.75, .25, 79, 0), (3, .5, 76, 0), (3.5, .5, 79, 0), (4, 2.9, 81, -2), (7, .5, 84, 0), (7.5, .5, 86, 0), (8, 3.4, 88, -3)]
# Taikos: pulso, fuerza y nota (más baja, más grave). El redoble se aprieta hasta el gran golpe del pulso 8
BIG = [(0, .62, 38), (1.5, .42, 38), (2, .5, 38), (3.5, .5, 38), (4, .68, 38), (5, .74, 38), (6, .82, 38), (7, .9, 38), (8, 1, 36), (9.5, .8, 38), (10, .9, 38), (11, 1, 36)]
SMALL = [(b / 2, .26 + .022 * b, 57) for b in range(1, 12)] + [(6 + b / 4, .55 + .05 * b, 57 + b % 2 * 2) for b in range(8)] + [(8.5 + b / 4, .6, 57) for b in range(4)] + [(10.5, .7, 57), (10.75, .75, 57)]
# Coro: pulso, lo que dura la vocal en segundos, y altura de los hombres; la mujer, una octava más arriba
SHOUTS = [(5, .15, 55), (6, .15, 55), (7, .17, 55), (8, 1.35, 57)]
# Voz, cuántas veces se dobla, volumen, octava y nota en la que aguanta sin romperse: se graba en esa y se baja a la suya, que además hace más graves a los hombres
VOICES = [(40, 3, 1, 0, 60), (21, 3, .9, 0, 60), (52, 3, .9, 0, 60), (65, 2, .8, 12, 69)]


def play(program, events, bends=(), channel=0):
    """events: (segundo, duración, nota, fuerza 0-1); bends: (segundo, semitonos). Canal 9: percusión, un instrumento por nota"""
    mid = mido.MidiFile(ticks_per_beat=1000)
    track = mido.MidiTrack(); mid.tracks.append(track)
    msgs = [(0, mido.Message('program_change', program=program)), (0, mido.Message('control_change', control=91, value=0)), (0, mido.Message('control_change', control=93, value=0))]
    for t, d, n, v in events:
        msgs += [(t, mido.Message('note_on', note=n, velocity=max(1, min(127, round(v * 127))))), (t + d, mido.Message('note_off', note=n))]
    msgs += [(t, mido.Message('pitchwheel', pitch=int(np.clip(s / 2 * 8191, -8191, 8191)))) for t, s in bends]
    now = 0
    for t, m in sorted(msgs, key=lambda x: (x[0], x[1].type != 'note_off')):
        tick = round(t * 2000); track.append(m.copy(time=tick - now, channel=channel)); now = tick
    with tempfile.TemporaryDirectory() as d:
        mid.save(f'{d}/a.mid')
        subprocess.run(['fluidsynth', '-niq', '-g', '.7', '-r', str(SR), '-F', f'{d}/a.wav', FONT, f'{d}/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        x, _ = sf.read(f'{d}/a.wav')
    x = x.mean(1)[:int(TOTAL * SR)]
    return np.pad(x, (0, int(TOTAL * SR) - len(x)))


def flute():
    bends = []
    for b, d, _, slide in FLUTE:
        t0, dur = b * BEAT, d * BEAT
        for t in np.arange(0, dur, .01):
            vib = .32 * np.clip((t - .25) / .4, 0, 1) * np.sin(2 * np.pi * 5.6 * t)
            fall = -1.6 * np.clip((t - dur + .22) / .22, 0, 1) if d > 3 else 0
            bends.append((t0 + t, max(-2, slide) * np.exp(-t / .035) + vib + fall))
    x = play(SHAKUHACHI, [(b * BEAT, d * BEAT * .97, n, .75 + b * .03) for b, d, n, _ in FLUTE], bends)
    # Más soplo en el ataque, como el golpe de aire de la flauta de bambú
    air = np.zeros_like(x)
    for b, d, n, _ in FLUTE:
        k = np.arange(int(.12 * SR)); i = int(b * BEAT * SR)
        puff = sosfilt(butter(2, [hz(n) * .9, hz(n) * 2.6], 'band', fs=SR, output='sos'), rng.standard_normal(len(k))) * np.exp(-k / SR / .03)
        air[i:i + len(k)] += puff[:len(air) - i]
    return x / np.abs(x).max() + .18 * air


def taiko(hits, spread=.004):
    return play(TAIKO, [(max(0, b * BEAT + rng.normal(0, spread) * (b > 0)), .5, n, v) for b, v, n in hits])


def boom():
    """Cuerpo grave y chasquido del parche, para que el golpe se note también en el altavoz del móvil"""
    out = np.zeros(int(TOTAL * SR))
    for b, v, n in BIG:
        t = np.arange(int(.9 * SR)) / SR; f = 62 if n == 36 else 74
        body = np.sin(2 * np.pi * (f * t + 1.9 * (1 - np.exp(-t / .03)))) * np.exp(-t / .2) + .45 * np.sin(2 * np.pi * (f * 2.4 * t + 1.2 * (1 - np.exp(-t / .02)))) * np.exp(-t / .09)
        slap = sosfilt(butter(2, [500, 3200], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t / .012)
        i = int(b * BEAT * SR); x = (body + .5 * slap)[:len(out) - i]
        out[i:i + len(x)] += x * v ** 1.6
    return out


def post(path, body=None):
    return build_opener(ProxyHandler({})).open(Request(ENGINE + path, b'' if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json'})).read()


def pitch(x, near):
    """Altura de un trozo de voz, buscada a menos de cuatro semitonos de la que se espera"""
    spec, freq = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 17)), np.fft.rfftfreq(1 << 17, 1 / SR)
    tries = near * 2 ** np.linspace(-1 / 3, 1 / 3, 161)
    return tries[np.argmax([sum(np.interp(k * f, freq, spec) / k ** .5 for k in range(1, 6)) for f in tries])]


def shout(style, midi, dur, near, text="そっ"):
    """Un «so» (o `text`) gritado, a esa altura; si es largo, la vocal se mantiene y al final cae"""
    long = dur > .5
    dur *= hz(midi) / hz(near)
    q = json.loads(post(f'/audio_query?speaker={style}&text={quote("そおお" if long else text)}'))
    moras = [m for p in q['accent_phrases'] for m in p['moras']]
    f = np.log(hz(near))
    for i, m in enumerate(moras):
        if m['vowel'] == 'cl': m['vowel_length'] = .05; m['pitch'] = 0; continue
        m['pitch'] = float(f + (.03, .02, -.05)[min(i, 2)] if long else f)
        m['vowel_length'] = dur / len(moras) if long else dur
        if m['consonant']: m['consonant_length'] = .085
    q.update(prePhonemeLength=.05, postPhonemeLength=.1, intonationScale=1, volumeScale=1, outputSamplingRate=SR, outputStereo=False)
    x, _ = sf.read(io.BytesIO(post(f'/synthesis?speaker={style}&enable_interrogative_upspeak=false', q)))
    # El motor no clava la nota: se mide y se corrige, para que griten al unísono
    ratio = hz(midi) / pitch(x[int(.17 * SR):int((.17 + min(.6, dur * .8)) * SR)], hz(near))
    return np.interp(np.arange(0, len(x) - 1, ratio), np.arange(len(x)), x)


def choir():
    left, right = np.zeros(int(TOTAL * SR)), np.zeros(int(TOTAL * SR))
    for style, copies, vol, octave, near in VOICES:
        for b, dur, midi in SHOUTS:
            for c in range(copies):
                x = shout(style, midi + octave + rng.normal(0, .16), dur * rng.uniform(.94, 1.06), near)
                x = x / (np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) + 1e-9) * .2
                # La vocal, y no la «s», cae en el pulso
                i = max(0, int((b * BEAT - .05 - .085 + rng.normal(0, .012)) * SR)); x = x[:len(left) - i]
                pan = rng.uniform(.25, .75); g = vol * (.75 + .06 * (b - 5)) * (1.15 if b == 8 else 1)
                left[i:i + len(x)] += x * g * np.cos(pan * np.pi / 2); right[i:i + len(x)] += x * g * np.sin(pan * np.pi / 2)
    y = np.stack([left, right])
    y = sosfilt(butter(2, 140, 'high', fs=SR, output='sos'), y)
    y = y / np.abs(y).max()
    return np.tanh(2.6 * y) / np.tanh(2.6)  # aprieta la voz, como al gritar


def hall(x, wet, secs=1.5):
    t = np.arange(int(secs * SR)) / SR
    ir = np.stack([sosfilt(butter(1, [250, 5200], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t * 4.2) * (t > .012) for _ in 'lr'])
    ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
    x = np.stack([x, x]) if x.ndim == 1 else x
    return x + wet * np.stack([fftconvolve(x[k], ir[k])[:x.shape[1]] for k in (0, 1)])


def norm(x): return x / np.abs(x).max()


if __name__ == '__main__':
    t = np.arange(int(TOTAL * SR)) / SR
    rise = np.interp(t, [0, 3.2, TOTAL], [.6, 1, 1])
    stems = dict(flauta=hall(norm(flute()) * .42 * rise, .3), grandes=hall(norm(taiko(BIG)) * .5 + norm(boom()) * .55, .16), pequenos=hall(norm(taiko(SMALL)) * .34, .16), coro=hall(choir() * .5, .32))
    mix = sum(stems.values())
    mix *= np.interp(t, [0, TOTAL - .9, TOTAL], [1, 1, 0])
    mix = np.tanh(1.25 * mix / np.abs(mix).max() * 1.15) * .92 / np.tanh(1.25 * 1.15)
    OUT.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    for k, x in stems.items():
        e = [np.sqrt(np.mean(x[:, int(a * SR):int((a + .4) * SR)] ** 2)) for a in np.arange(0, 5.2, .4)]
        print(f'{k:9}', *(f'{v * 100:4.0f}' for v in e))
    e = [np.sqrt(np.mean(mix[:, int(a * SR):int((a + .4) * SR)] ** 2)) for a in np.arange(0, 5.2, .4)]
    print('mezcla   ', *(f'{v * 100:4.0f}' for v in e), OUT.stat().st_size // 1024, 'KB')
