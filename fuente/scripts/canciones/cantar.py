"""Genera la grabación propia de cada canción (voz cantada sintética + acompañamiento) y src/data/songs.ts.
Antes hay que tener VOICEVOX ENGINE en marcha en el puerto 50021 (github.com/VOICEVOX/voicevox_engine).
Uso: pip install soundfile numpy scipy; python cantar.py [id…]
Voces: «VOICEVOX:四国めたん» y «VOICEVOX:波音リツ» (uso libre citando ese crédito, que la app muestra con cada canción)."""
import io, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path
from urllib.request import ProxyHandler, Request, build_opener
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve
from letras import SONGS

ROOT = Path(__file__).resolve().parents[2]
SR, FPS = 24000, 93.75
ENGINE, TEACHER = 'http://127.0.0.1:50021', 6000
# Las dos voces se alternan canción a canción, en el orden de SONGS
VOICES = [('四国めたん', 3002), ('波音リツ', 3009)]
SHIFT = 0  # semitonos: tesitura cómoda para la voz
SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
midi = lambda n: 12 * (int(n[-1]) + 1) + SEMI[n[0]] - n.count('b')
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
VOWEL = dict(A='あ', I='い', U='う', E='え', O='お', N='ん')
vowel = lambda k: VOWEL[unicodedata.name(k[-1]).replace('SMALL ', '').split()[-1][-1]]
MORA = re.compile(r'[ぁ-ん][ゃゅょぁぃぅぇぉ]?|ー')

def call(path, body):
    req = Request(ENGINE + path, json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return build_opener(ProxyHandler({})).open(req).read()

def sing(notes, singer):
    """notes: [(inicio s, dur s, mora, [(midi, dur s)…])] -> señal de voz a SR."""
    out, pos = [], 0
    def add(key, end, lyric):
        nonlocal pos
        if end > pos: out.append(dict(key=key, frame_length=end - pos, lyric=lyric)); pos = end
    for t0, d, k, ps in notes:
        b = round(t0 * FPS)
        if b - pos > 1 or not out: add(None, b, '')
        t = t0
        for i, (m, dd) in enumerate(ps):  # varias notas en una sílaba: las siguientes repiten la vocal
            t += dd; add(int(m), round(t * FPS), k if i == 0 else vowel(k))
    add(None, pos + 60, '')
    q = json.loads(call(f'/sing_frame_audio_query?speaker={TEACHER}', dict(notes=out)))
    # las notas cortas quedan a medio camino: se centra cada una en su altura sin tocar el deslizamiento
    f0 = np.array(q['f0']); off = np.zeros(len(f0)); i = 0
    for n in out:
        j = i + n['frame_length']
        if n['key'] is not None:
            w = f0[i + (j - i) * 2 // 5:i + (j - i) * 4 // 5]; w = w[w > 0]
            if len(w): off[i:j] = n['key'] - np.median(69 + 12 * np.log2(w / 440))
        i = j
    off = np.convolve(np.pad(off, 2, 'edge'), np.ones(5) / 5, 'valid')
    q['f0'] = (f0 * 2 ** (off / 12)).tolist()
    q.update(outputSamplingRate=SR, outputStereo=False)
    x, sr = sf.read(io.BytesIO(call(f'/frame_synthesis?speaker={singer}', q)))
    assert sr == SR
    return x

def pluck(m, d, bright=1.0):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * r) for k, a, r in ((1, 1, 3.2), (2, .35 * bright, 5), (3, .16 * bright, 7), (4, .08 * bright, 10)) if f * k < SR / 2)
    y[:60] *= np.linspace(0, 1, 60); y[-400:] *= np.linspace(1, 0, 400)
    return y

CH = dict(C=(48, 55, 60, 64), F=(53, 57, 60, 65), G=(43, 55, 59, 62), Bb=(46, 58, 62, 65))
def render(song, singer=VOICES[0][1]):
    q = 60 / song['bpm'] / 2  # una corchea
    up = SHIFT + song.get('shift', 0)
    beat_bar = 8 if song.get('koto') else 4
    t = beat_bar * q * (1 if song.get('koto') else 2); intro = t
    notes, words, lines, mel = [], [], [], []
    for ws, ns in song['phrases']:
        seq = [None if tok[0] == 'r' else [(midi(p.split(':')[0]) + up, float(p.split(':')[1]) * q) for p in tok.split('+')] for tok in ns.split()]
        rests = [float(tok[2:]) * q if tok[0] == 'r' else 0 for tok in ns.split()]
        syl = [(wi, s) for wi, w in enumerate(ws) for s in w[3].split()]
        assert sum(map(bool, seq)) == len(syl), (song['id'], ns, len(syl))
        if seq[0] is None: t += rests[0]
        gap = rests[-1] if seq[-1] is None else 0  # solo se admiten silencios al empezar o acabar la frase
        seq = [x for x in seq if x]
        assert len(seq) == len(syl), (song['id'], ns)
        line, times = [], {}
        for (wi, s), ps in zip(syl, seq):
            d = sum(x[1] for x in ps); t0 = t
            for m, dd in ps: mel.append((t0, dd, m)); t0 += dd
            stop = s.endswith('っ'); ms = MORA.findall(s.replace('ー', '').rstrip('っ'))
            sound = d * (.72 if stop else 1)
            if len(ms) == 1: notes.append((t, sound, ms[0], ps if len(ps) > 1 else [(ps[0][0], sound)]))
            else:
                a = min(.6 * sound, sound - .15)
                notes += [(t, a, ms[0], [(ps[0][0], a)]), (t + a, sound - a, ms[1], [(ps[-1][0], sound - a)])]
            times.setdefault(wi, [t, t]); times[wi][1] = t + d; t += d
        a0, d0, k0, p0 = notes[-1]
        if d0 > .3: notes[-1] = (a0, d0 - .1, k0, p0)  # respiración al final de la frase
        for wi, w in enumerate(ws):
            line.append(dict(jp=w[0], dic=w[1], es=w[2], t=[round(x, 2) for x in times[wi]]))
        lines.append(line); t += gap
    voice = sing(notes, singer)
    dur = t + 1.0; L = int(dur * SR); band = np.zeros(L + SR * 3)
    def put(at, y, g): i = int(at * SR); band[i:i + len(y)] += g * y[:max(0, len(band) - i)]
    if song.get('koto'):
        bars = round((t - 0) / (8 * q))
        for b in range(bars):
            for j, m in enumerate((45, 52, 57, 52) if b % 2 == 0 else (40, 52, 59, 52)): put(b * 8 * q + j * 2 * q, pluck(m + up, 1.6, 1.6), .16)
        for a, d, m in mel: put(a, pluck(m, 1.4, 1.8), .10)
    else:
        bars = round((t - intro) / (4 * q)); cs = song['chords'].split(); assert len(cs) == bars, (song['id'], len(cs), bars)
        for b, c in enumerate(([song['tonic'], 'C'] if 'tonic' in song else ['C', 'G']) + cs):
            lo, *hi = CH[c]
            for j in range(4):
                put((b * 4 + j) * q, pluck((lo if j == 0 else hi[(j - 1) % 3]) + up, 1.2), .22 if j == 0 else .13)
        for a, d, m in mel: put(a, pluck(m + 12, .9, .6), .05)
        end = CH[song.get('tonic', 'C')][0] + up
        put(t, pluck(end, 1), .2); put(t, pluck(end + 12, 1), .15)
    voice = np.pad(voice, (0, max(0, L - len(voice))))[:L]; band = band[:L]
    voice *= .16 / np.sqrt(np.mean(voice[np.abs(voice) > np.abs(voice).max() * .05] ** 2))
    ir = np.random.default_rng(1).standard_normal(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR * 11); ir /= np.sqrt((ir ** 2).sum())
    mix = voice + band * .8 + .13 * fftconvolve(voice + band * .5, ir)[:L]
    mix = np.tanh(mix / np.abs(mix).max() * 1.15) * .85
    mix[-SR // 4:] *= np.linspace(1, 0, SR // 4)
    return voice, mix, lines, round(dur, 2), mel

if __name__ == '__main__':
    # Con ids, las demás canciones se dejan como están
    ts = ROOT / 'src/data/songs.ts'
    old = {s['id']: s for s in json.loads(ts.read_text().split('Song[] = ')[1])}
    out = []; only = set(sys.argv[1:]); (ROOT / 'public/songs').mkdir(exist_ok=True)
    for i, s in enumerate(SONGS):
        name, singer = VOICES[i % len(VOICES)]
        if only and s['id'] not in only:
            out.append(old[s['id']]); continue
        voice, mix, lines, dur, mel = render(s, singer)
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, mix, SR)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', str(ROOT / f"public/songs/{s['id']}.m4a")], check=True)
        out.append(dict(id=s['id'], title=s['title'], es=s['es'], credit=s['credit'], meaning=s['meaning'], voice=f'VOICEVOX:{name}', dur=dur, **({'locked': True} if s.get('locked') else {}), lines=lines))
        print(s['id'], name, dur, 's')
    ts.write_text("// Generado por scripts/canciones/cantar.py: no editar a mano.\nimport type { Song } from '../lib/types'\n\nexport const SONGS: Song[] = " + json.dumps(out, ensure_ascii=False, indent=1) + '\n')
