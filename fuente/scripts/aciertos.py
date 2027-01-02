"""Crea las nueve músicas de acertar (public/sounds/acierto/), que se turnan en la app: tres de obon (taiko, palmadas, silbidos, sanshin y mujeres y hombres que se contestan a gritos), tres solo de taiko y tres de shamisen y koto.
Todo propio. El pulso y el sitio de las palmadas de obon-1 siguen los de un vídeo que enseñó el usuario. Antes, lo mismo que victoria.py, menos VOICEVOX, y para las de obon lo que dice grito.py. Uso: python3 scripts/aciertos.py [nombre…]
Voces de AivisSpeech: まお, コハク, みちのくあいり, 花音 y zonoko, 阿井田茂, fumifumi y にせ (grito.py). Instrumentos: FluidR3 GM (licencia MIT)."""
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import capas as c, taiko, victoria as v
from grito import GIRLS, MEN, cry

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/acierto'
SR = v.SR
KOTO, SHAMISEN = 107, 106
rng = np.random.default_rng(5)
band = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


class Song:
    """Una música: pulso en segundos, pulsos que dura y lo que se adelanta al primero. Cada instrumento se suma con su volumen y su eco"""
    def __init__(self, beat, beats, lead=.05, tail=.95):
        self.beat, self.lead = beat, lead
        v.BEAT, v.TOTAL = beat, lead + beats * beat + tail
        self.n = int(v.TOTAL * SR); self.out = np.zeros((2, self.n))
    def at(self, b): return self.lead + b * self.beat
    def put(self, out, t, x):
        i = max(0, int(t * SR)); x = x[:self.n - i]; out[i:i + len(x)] += x
    def add(self, x, vol, wet=.12): self.out += v.hall(v.norm(x)[..., :self.n] * vol, wet, .8)
    def late(self, x): return np.pad(x, (int(self.lead * SR), 0))[:self.n]

    def taiko(self, big, small=(), vol=.7):
        """big y small: (pulso, fuerza). Muestra grabada más el cuerpo del parche (scripts/taiko.py)"""
        for hits, note, base, k in ((big, 38, 142, 1), (small, 57, 235, .42)):
            hits = [(b, min(1, f), note) for b, f in hits]
            if hits: self.add(self.late(v.norm(v.taiko(hits)) * .45 + v.norm(taiko.skin(hits, base)) * .7), vol * k)
    def each(self, hits, make, vol, wet=.1):
        out = np.zeros(self.n)
        for b, f in hits: self.put(out, self.at(b), make() * f)
        self.add(out, vol, wet)
    def rim(self, hits, vol=.22): self.each(hits, lambda: c.clack(rng.uniform(780, 860)), vol)
    def bell(self, hits, vol=.1): self.each(hits, lambda: c.ting(2350, .5), vol)
    def strings(self, program, notes, vol, bends=()):
        """notes: (pulso, duración en pulsos, nota, fuerza)"""
        self.add(v.play(program, [(self.at(b), d * self.beat, n, f) for b, d, n, f in notes], bends), vol, .14)

    def claps(self, hits, vol=.8, people=7):
        """Cada persona da su palmada con su tono, su sitio y unas milésimas de diferencia"""
        out = np.zeros((2, self.n)); t = np.arange(int(.12 * SR)) / SR
        for _ in range(people):
            tone, pan, late = rng.uniform(1100, 2300), rng.uniform(.15, .85), rng.normal(0, .007)
            for b, f in hits:
                n = rng.standard_normal(len(t))
                x = f * rng.uniform(.7, 1) * (band(n, tone * .7, tone * 1.5) * np.exp(-t / .018) + .35 * band(n, 2500, 7000) * np.exp(-t / .006))
                for ch, g in enumerate((np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2))): self.put(out[ch], self.at(b) + late + rng.normal(0, .004), x * g)
        self.add(out, vol)
    def whistles(self, hits, vol=.12):
        """Silbidos con los dedos, que suben. (pulso, si es largo)"""
        out = np.zeros(self.n)
        for b, long in hits:
            secs, lo, hi = (.26, 1230, 1600) if long else (.13, 1200, 2000)
            t = np.arange(int(secs * SR)) / SR
            x = np.sin(2 * np.pi * np.cumsum(lo * (hi / lo) ** ((t / secs) ** 1.2)) / SR) + .06 * band(rng.standard_normal(len(t)), 1000, 3000)
            self.put(out, self.at(b), x * np.clip(t / .012, 0, 1) * np.clip((secs - t) / .03, 0, 1))
        self.add(out, vol, .2)
    def shout(self, shouts, vol=.55):
        """Mujeres y hombres que se contestan. shouts: (quién, pulso, texto, nota): 'm', mujeres; 'h', hombres, una octava más abajo; 'mh', todos. La vocal, y no la consonante, cae en el pulso"""
        out = np.zeros((2, self.n))
        for style, g in [*zip(GIRLS, (1, 1, 1, 1, .6)), *((m, 1.15) for m in MEN)]:
            pan = rng.uniform(.15, .85)
            man = style in MEN
            for who, b, text, midi in shouts:
                if ('h' if man else 'm') not in who: continue
                try: x, vowel, _ = cry(style, text, v.hz(midi - 12 * man + rng.normal(0, .25)), speedScale=1.15)
                except ValueError: continue
                x = x * g; d = self.at(b) - vowel + rng.normal(0, .012)
                for ch, k in enumerate((np.cos(pan * np.pi / 2), np.sin(pan * np.pi / 2))): self.put(out[ch], d, x * k)
        y = v.norm(sosfilt(butter(2, 220, 'high', fs=SR, output='sos'), out))
        self.add(np.tanh(1.5 * y), vol, .14)


# ---- Obon ----
def obon_1():
    """Okinawa: «¡oh, so, so, so, so!»"""
    s, w = Song(.485, 8, .36), .42
    s.taiko([(b + o, f) for b in (0, 2, 4, 6) for o, f in ((0, .6), (w, 1), (1, .8))] + [(3 + w, .5), (7 + w, .7), (8, 1)])
    s.claps([(b + w, 1) for b in (0, 2, 4, 6)] + [(7 + w, .8), (8, 1.1)])
    s.whistles([(-.62, 1), (1, 0), (2, 0), (3, 0), (3.4, 1), (5, 0), (7, 0)])
    s.strings(SHAMISEN, [(b + o * w, .6, n, .8) for (b, o), n in zip([(i // 2, i % 2) for i in range(17)], (67, 71, 72, 74, 78, 79, 74, 72, 71, 72, 74, 72, 71, 67, 71, 66, 67))], .24)
    s.shout([('m', -.6, 'おーっ！', 67), ('m', 0, 'そっ！', 69), ('m', 1, 'そっ！', 67), ('h', 2, 'そっ！', 69), ('h', 3, 'そっ！', 67), ('h', 3.4, 'おーっ！', 67), ('h', 4, 'そっ！', 69), ('h', 5, 'そっ！', 67), ('m', 6, 'そっ！', 69), ('m', 7, 'そっ！', 67)])
    return s

def obon_2():
    """Baile en corro alrededor de la torre: «¡a, sore, sore! ¡a, yoisho!», con campanilla y aro del tambor"""
    s, w = Song(.5, 8, .3), .64
    s.taiko([(0, 1), (1, .7), (1 + w, .55), (2, .95), (4, 1), (5, .7), (5 + w, .55), (6, .95), (7, .7), (7 + w, .8), (8, 1)])
    s.rim([(b + o, f) for b in (2, 3, 6) for o, f in ((w, .7), (1, 1))])
    s.bell([(b + o, f) for b in range(8) for o, f in ((0, 1), (w, .5))])
    s.claps([(3, 1), (3 + w, .8), (7, 1), (8, 1.1)])
    s.strings(SHAMISEN, [(0, .6, 69, .9), (w, .3, 72, .7), (1, .6, 74, .9), (1 + w, .3, 76, .7), (2, 1, 79, .9), (3, .6, 76, .8), (3 + w, .3, 74, .7), (4, .6, 76, .9), (4 + w, .3, 74, .7), (5, .6, 72, .9), (5 + w, .3, 69, .7), (6, 1, 72, .9), (7, .6, 74, .8), (7 + w, .3, 72, .7), (8, 1.5, 69, 1)], .3)
    s.shout([('m', -.4, 'あっ！', 67), ('m', 2, 'それっ！', 69), ('h', 3, 'それっ！', 69), ('m', 5 + w, 'あっ！', 67), ('h', 6.6, 'よいしょっ！', 69)])
    return s

def obon_3():
    """Rápida, de tambores en marcha: «¡ha, iya, sa, sa!»"""
    s = Song(.42, 10, .3)
    s.taiko([(b + o, f) for b in (0, 4) for o, f in ((0, 1), (1, .6), (1.5, .7), (2, 1), (3, .8), (3.5, .6))] + [(8, 1), (8.5, .7), (9, .9), (9.5, .8), (10, 1)], [(b / 2, .5 + .2 * (b % 2)) for b in range(20)])
    s.claps([(b, 1) for b in (1, 3, 5, 7, 9, 10)])
    s.whistles([(3.3, 1), (7.3, 1), (8, 0), (9, 0)])
    s.strings(SHAMISEN, [(i / 2, .45, n, .8 + .15 * (i % 2 == 0)) for i, n in enumerate((79, 78, 74, 72, 71, 72, 74, 78, 79, 78, 74, 72, 71, 67, 66, 67, 71, 72, 74, 78))] + [(10, 1.5, 79, 1)], .26)
    s.shout([('m', -.5, 'あっ！', 67), ('m', .8, 'いやっ！', 69), ('h', 2, 'さっ！', 69), ('h', 3, 'さっ！', 67), ('h', 3.5, 'あっ！', 67), ('h', 4.8, 'いやっ！', 69), ('m', 6, 'さっ！', 69), ('m', 7, 'さっ！', 67), ('m', 8, 'さっ！', 69), ('h', 9, 'さっ！', 69), ('mh', 10, 'さっ！', 71)])
    return s

# ---- Solo taiko ----
def taiko_1():
    """Dos tambores que se contestan"""
    s = Song(.44, 8)
    s.taiko([(0, 1), (1, .8), (1.5, .8), (2, 1), (4, 1), (5, .8), (5.5, .8), (6, 1), (7, .85), (7.5, .9), (8, 1)], [(b, f) for b, f in ((2.5, .6), (2.75, .7), (3, .9), (3.5, .9), (6.25, .6), (6.5, .7), (6.75, .8), (7, .9), (7.25, .9), (7.5, 1), (7.75, 1))], .8)
    s.rim([(.5, .8), (4.5, .8), (3.25, .6), (3.75, .6)])
    return s

def taiko_2():
    """Un redoble que se va apretando hasta tres golpes"""
    s, t, gap, roll = Song(.4, 10), 0, 1.0, []
    while t < 6: roll.append((t, .35 + .1 * t)); t += gap; gap = max(.2, gap * .84)
    s.taiko([*roll, (7, 1), (8, 1), (9, .75), (9.5, .85), (10, 1)], [(6 + i / 4, .5 + .1 * i) for i in range(4)] + [(8.5, .7), (8.75, .8), (9.25, .8), (9.75, .9)], .8)
    s.rim([(7.5, .9), (8.25, .7)])
    return s

def taiko_3():
    """De desfile: galope con aro y campanilla"""
    s, w = Song(.46, 8), 2 / 3
    s.taiko([(0, 1), (w, .5), (1, .8), (2, 1), (3, .7), (3 + w, .8), (4, 1), (4 + w, .5), (5, .8), (6, 1), (6 + w, .8), (7, .9), (7 + w, .9), (8, 1)], [(b + o, f) for b in range(8) for o, f in ((0, .5), (w, .75))], .75)
    s.rim([(b + o, f) for b in (1, 3, 5) for o, f in ((1 / 3, .6), (w, .9))])
    s.bell([(b + o, f) for b in range(8) for o, f in ((0, 1), (w, .6))] + [(8, 1)], .08)
    return s

# ---- Cuerda ----
def cuerda_1():
    """Shamisen: frase rápida que acelera en una nota y se abre en acorde"""
    s = Song(.42, 9); ev = [(0, .9, n, 1) for n in (57, 64, 69)]
    ev += [(1 + i / 2, .45, n, .8 + .2 * (i % 2 == 0)) for i, n in enumerate((69, 72, 74, 76, 79, 76, 74, 72, 74, 76))]
    t, gap = 6, .34
    while t < 7.9: ev.append((t, gap, 81, .6 + .2 * (t - 6))); t += gap; gap = max(.13, gap * .88)
    s.strings(SHAMISEN, ev + [(8 + i * .04, 2, n, 1) for i, n in enumerate((57, 64, 69, 76, 81))], .8)
    s.taiko([(0, .7), (8, 1)], vol=.3)
    return s

def cuerda_2():
    """Koto: la mano recorre las cuerdas, una melodía con su eco grave y un arpegio que sube"""
    s = Song(.46, 8); scale = (57, 59, 60, 64, 65, 69, 71, 72, 76, 77, 81, 83, 84)
    ev = [(i * .075, 1.5, n, .5 + .03 * i) for i, n in enumerate(scale)]
    for b, n, low in ((1.25, 81, 57), (2, 83, None), (2.5, 84, 60), (3.25, 83, None), (3.5, 81, 57), (4, 77, 53), (4.75, 76, None), (5, 77, None), (5.5, 76, 52), (6, 72, None), (6.5, 71, 52)):
        ev.append((b, 1.2, n, .95)); ev += [(b, 1.4, low, .8)] if low else []
    s.strings(KOTO, ev + [(7 + i * .09, 2.2, n, .6 + .05 * i) for i, n in enumerate((57, 64, 69, 72, 76, 81, 84, 88))], .8)
    return s

def cuerda_3():
    """Los dos: el koto acompaña en olas y el shamisen canta, con un tambor suave"""
    s = Song(.44, 8)
    s.strings(KOTO, [(b + i * .25, 1, n, .6 + .1 * (i == 0)) for b, ch in zip(range(8), ((50, 57, 62, 65), (57, 62, 65, 69), (48, 55, 60, 64), (55, 60, 64, 67), (53, 57, 60, 65), (57, 60, 65, 69), (52, 57, 64, 69), (57, 64, 69, 72))) for i, n in enumerate(ch)] + [(8 + i * .06, 2, n, .9) for i, n in enumerate((50, 57, 62, 69, 74, 81))], .5)
    s.strings(SHAMISEN, [(0, .9, 74, 1), (1, .45, 77, .8), (1.5, .45, 79, .8), (2, .9, 81, 1), (3, .45, 79, .8), (3.5, .45, 77, .8), (4, .7, 81, 1), (4.75, .25, 84, .8), (5, .9, 86, 1), (6, .45, 84, .9), (6.5, .45, 81, .9), (7, .45, 79, .9), (7.5, .45, 81, .9), (8, 1.6, 86, 1)], .5)
    s.taiko([(0, .7), (2, .6), (4, .7), (6, .6), (7, .6), (7.5, .7), (8, 1)], vol=.28)
    return s


def save(make):
    name = make.__name__.replace('_', '-')
    x = make().out; n = x.shape[1]
    x = sosfilt(butter(2, 80, 'high', fs=SR, output='sos'), x) * np.interp(np.arange(n), [0, n - .5 * SR, n], [1, 1, 0])
    # Todas igual de fuertes, medido donde suenan, y con los picos redondeados
    m = x.mean(0); frames = np.sqrt(np.mean(m[:n // 882 * 882].reshape(-1, 882) ** 2, 1)); loud = frames[frames > frames.max() * .15]
    x = np.tanh(x * .17 / np.sqrt(np.mean(loud ** 2)) / .8) * .8
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', str(OUT / f'{name}.m4a')], check=True)
    print(f'{name} {n / SR:.2f} s pico {np.abs(x).max():.2f} {(OUT / f"{name}.m4a").stat().st_size // 1024} KB |', *(f'{np.sqrt(np.mean(x[:, i:i + SR // 4] ** 2)) * 100:.0f}' for i in range(0, n - SR // 4, SR // 4)))


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for make in (obon_1, obon_2, obon_3, taiko_1, taiko_2, taiko_3, cuerda_1, cuerda_2, cuerda_3):
        if not sys.argv[1:] or make.__name__.replace('_', '-') in sys.argv[1:]: save(make)
