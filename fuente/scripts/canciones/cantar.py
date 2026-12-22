"""Genera la grabación propia de cada canción (voz sintética + acompañamiento) y src/data/songs.ts.
Uso: pip install pyopenjtalk-plus pyworld soundfile numpy scipy; python cantar.py [id…]
Voz: HTS Voice «Mei» (c) 2009-2013 Nagoya Institute of Technology, CC BY 3.0."""
import json, re, subprocess, sys, tempfile
from functools import lru_cache
from pathlib import Path
import numpy as np, pyopenjtalk, pyworld, soundfile as sf
from scipy.signal import resample_poly, fftconvolve
from letras import SONGS

ROOT = Path(__file__).resolve().parents[2]
SR, HOP = 24000, .005
SHIFT = -3  # semitonos: tesitura cómoda para la voz
SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
midi = lambda n: 12 * (int(n[-1]) + 1) + SEMI[n[0]]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
MORA = re.compile(r'[ぁ-ん][ゃゅょぁぃぅぇぉ]?|ー')

@lru_cache(None)
def unit(k):
    """Sílaba suelta en parámetros WORLD: (log-espectro, aperiodicidad, inicio de vocal, tramo estable)."""
    nasal = k == 'ん'  # suelta sale casi sin voz: se toma del centro de «アンア»
    if nasal: k = 'あんあ'
    lab = [re.sub(r'-([IU])\+', lambda m: '-' + m[1].lower() + '+', l) for l in pyopenjtalk.extract_fullcontext(''.join(chr(ord(c) + 96) for c in k))]  # en katakana: «は» suelta se leería «wa»
    x, sr = pyopenjtalk.synthesize(lab)
    x = resample_poly(x / 32768, 1, sr // SR).astype(np.float64)
    f0, t = pyworld.harvest(x, SR, f0_floor=100, f0_ceil=500, frame_period=HOP * 1000)
    sp, ap = pyworld.cheaptrick(x, f0, t, SR), pyworld.d4c(x, f0, t, SR)
    e = 10 * np.log10(sp.mean(1) + 1e-12)
    lo = np.flatnonzero(e > e.max() - 32)
    a = max(0, lo[0] - 1)
    low = 10 * np.log10(sp[:, 5:int(1000 / SR * 2 * (sp.shape[1] - 1))].mean(1) + 1e-12)  # la vocal domina por debajo de 1 kHz
    voiced = np.flatnonzero((f0 > 0) & (low > low.max() - 9))
    if len(voiced) < 12: voiced = np.flatnonzero(low > low.max() - 6)
    v = voiced[0]
    end = voiced[-1]
    s = min(v + max(4, int((end - v) * .35)), end)
    s2 = max(s + 1, min(end, s + max(3, int((end - v) * .3))))
    if nasal:
        mid = (v + end) // 2; a, v, s, s2 = mid - 5, mid - 3, mid - 1, mid + 3
    lsp = np.log(sp + 1e-12)
    gain = np.log(sp[s:s2 + 1].sum(1).mean())
    return lsp - gain, ap, a, v, s, s2

def sing(notes):
    """notes: [(inicio s, dur s, mora, [(midi, dur s)…])] -> señal de voz."""
    total = max(n[0] + n[1] for n in notes) + 1
    N = int(total / HOP)
    B = unit('あ')[0].shape[1]
    S = np.full((N, B), -30.0); A = np.ones((N, B)); F = np.zeros(N)
    items = []
    for t0, d, k, ps in notes:
        lsp, ap, a, v, s, s2 = unit(k)
        items.append((round(t0 / HOP), round((t0 + d) / HOP), v - a, lsp, ap, a, v, s, s2, ps))
    for i, (b, e, c, lsp, ap, a, v, s, s2, ps) in enumerate(items):
        c = min(c, 26)
        nxt = items[i + 1] if i + 1 < len(items) and items[i + 1][0] - e < 4 else None
        end = (nxt[0] - min(nxt[2], 26)) if nxt else e
        end = max(end, b + 6)
        idx = list(range(v - c, v))
        n = end - b
        idx += list(range(v, min(s, v + n)))
        rest = b + n - (b - c + len(idx))
        span = s2 - s
        idx += [s + (span - abs((j // 4) % (2 * span) - span)) for j in range(max(0, rest))]
        idx = np.array(idx); fr = np.arange(b - c, b - c + len(idx))
        ok = (fr >= 0) & (fr < N); idx, fr = idx[ok], fr[ok]
        seg, segA = lsp[idx].copy(), ap[idx].copy()
        if not nxt:  # final de frase: se apaga
            r = min(24, len(seg)); seg[-r:] -= np.linspace(0, 7, r)[:, None] ** 1.2
        else:
            r = 3; seg[-r:] -= np.linspace(0, .8, r)[:, None]
        # une el espectro con el de la sílaba anterior cuando el ataque es sonoro
        if fr[0] > 0 and S[fr[0] - 1, 10] > -29 and c < 9:
            m = min(8, len(seg)); w = np.linspace(0, 1, m + 1)[1:, None]
            seg[:m] = (1 - w) * S[fr[0] - 1] + w * seg[:m]; segA[:m] = (1 - w) * A[fr[0] - 1] + w * segA[:m]
        S[fr], A[fr] = seg, segA
        t = b
        for m, d in ps:
            q = t + round(d / HOP); F[max(0, t - (c if t == b else 0)):min(N, q + 2)] = m; t = q
        F[t:min(N, e + 2)] = ps[-1][0]
    # altura continua con portamento y vibrato en las notas largas
    on = F > 0
    last = np.maximum.accumulate(np.where(on, np.arange(N), 0)); f = F[last]; f[f == 0] = f[f > 0][0]
    ker = np.hanning(13); ker /= ker.sum(); f = np.convolve(np.pad(f, 6, 'edge'), ker, 'valid')
    vib = np.zeros(N)
    for b, e, *_r in items:
        n = e - b
        if n * HOP > .45:
            k = np.arange(n - 60); vib[b + 60:b + n][:len(k)] = np.minimum(1, k / 60) * .22 * np.sin(2 * np.pi * 5.4 * k * HOP)
    f0 = hz(f + vib) * on
    y = pyworld.synthesize(f0.astype(np.float64), np.exp(S).copy(order='C'), np.clip(A, 1e-6, 1).copy(order='C'), SR, HOP * 1000)
    return y

def pluck(m, d, bright=1.0):
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * r) for k, a, r in ((1, 1, 3.2), (2, .35 * bright, 5), (3, .16 * bright, 7), (4, .08 * bright, 10)) if f * k < SR / 2)
    y[:60] *= np.linspace(0, 1, 60); y[-400:] *= np.linspace(1, 0, 400)
    return y

CH = dict(C=(48, 55, 60, 64), F=(53, 57, 60, 65), G=(43, 55, 59, 62))
def render(song):
    q = 60 / song['bpm'] / 2  # una corchea
    beat_bar = 8 if song.get('koto') else 4
    t = beat_bar * q * (1 if song.get('koto') else 2); intro = t
    notes, words, lines, mel = [], [], [], []
    for ws, ns in song['phrases']:
        seq = [[(midi(p.split(':')[0]) + SHIFT, float(p.split(':')[1]) * q) for p in tok.split('+')] for tok in ns.split()]
        syl = [(wi, s) for wi, w in enumerate(ws) for s in w[3].split()]
        assert len(seq) == len(syl), (song['id'], ns, len(seq), len(syl))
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
        lines.append(line)
    voice = sing(notes)
    dur = t + 1.0; L = int(dur * SR); band = np.zeros(L + SR * 3)
    def put(at, y, g): i = int(at * SR); band[i:i + len(y)] += g * y[:max(0, len(band) - i)]
    if song.get('koto'):
        bars = round((t - 0) / (8 * q))
        for b in range(bars):
            for j, m in enumerate((45, 52, 57, 52) if b % 2 == 0 else (40, 52, 59, 52)): put(b * 8 * q + j * 2 * q, pluck(m + SHIFT + 0, 1.6, 1.6), .16)
        for a, d, m in mel: put(a, pluck(m, 1.4, 1.8), .10)
    else:
        bars = round((t - intro) / (4 * q)); cs = song['chords'].split(); assert len(cs) == bars, (song['id'], len(cs), bars)
        for b, c in enumerate(['C', 'G'] + cs):
            lo, *hi = CH[c]
            for j in range(4):
                put((b * 4 + j) * q, pluck((lo if j == 0 else hi[(j - 1) % 3]) + SHIFT, 1.2), .22 if j == 0 else .13)
        for a, d, m in mel: put(a, pluck(m + 12, .9, .6), .05)
        put(t, pluck(48 + SHIFT, 1), .2); put(t, pluck(60 + SHIFT, 1), .15)
    voice = np.pad(voice, (0, max(0, L - len(voice))))[:L]; band = band[:L]
    voice *= .16 / np.sqrt(np.mean(voice[np.abs(voice) > np.abs(voice).max() * .05] ** 2))
    ir = np.random.default_rng(1).standard_normal(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR * 11); ir /= np.sqrt((ir ** 2).sum())
    mix = voice + band * .8 + .13 * fftconvolve(voice + band * .5, ir)[:L]
    mix = np.tanh(mix / np.abs(mix).max() * 1.15) * .85
    mix[-SR // 4:] *= np.linspace(1, 0, SR // 4)
    return voice, mix, lines, round(dur, 2), mel

if __name__ == '__main__':
    out = []; only = set(sys.argv[1:]); (ROOT / 'public/songs').mkdir(exist_ok=True)
    for s in SONGS:
        voice, mix, lines, dur, mel = render(s)
        if not only or s['id'] in only:
            with tempfile.NamedTemporaryFile(suffix='.wav') as f:
                sf.write(f.name, mix, SR)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', str(ROOT / f"public/songs/{s['id']}.m4a")], check=True)
        out.append(dict(id=s['id'], title=s['title'], es=s['es'], credit=s['credit'], meaning=s['meaning'], dur=dur, lines=lines))
        print(s['id'], dur, 's')
    (ROOT / 'src/data/songs.ts').write_text("// Generado por scripts/canciones/cantar.py: no editar a mano.\nimport type { Song } from '../lib/types'\n\nexport const SONGS: Song[] = " + json.dumps(out, ensure_ascii=False, indent=1) + '\n')
