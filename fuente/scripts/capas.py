"""Crea las capas que suenan encima del taiko del final de una lección, una por tipo de animación (public/sounds/capas/*.m4a).
Cada archivo empieza a la vez que la animación y va al compás de MOVES (src/data/animos.ts): si allí cambia un tiempo, cámbialo aquí. Qué capa lleva cada una se decide en src/lib/animos.ts.
Todo en la menor pentatónica, como el resto. Antes: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy scipy soundfile mido.
Uso: python3 scripts/capas.py [nombre…]
Instrumentos: FluidR3 GM (licencia MIT); lo demás, creado aquí."""
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/capas'
SR = v.SR
v.TOTAL = 7.5
N = int(v.TOTAL * SR)
rng = np.random.default_rng(5)
SHAMISEN, GUITAR, SHAKUHACHI = 106, 30, 77


# ---- Piezas: cada una es una lista de (segundo, onda) que se suman en mix() ----
def mix(*parts):
    out = np.zeros(N)
    for t, x in (p for part in parts for p in (part if isinstance(part, list) else [part])):
        i = int(t * SR); x = x[:N - i]; out[i:i + len(x)] += x
    return out

def ax(d): return np.arange(int(d * SR)) / SR
def noise(d, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.standard_normal(int(d * SR)))

def swish(d=.2, lo=700, hi=5000, vol=.5):
    """Algo que corta el aire: el ruido sube de tono y vuelve a bajar"""
    t = ax(d); u = t / d; x = np.zeros(len(t)); w = np.sin(np.pi * u) ** 2
    bands = np.geomspace(lo, hi, 7)
    for k, f in enumerate(bands):
        x += noise(d, f * .8, f * 1.25) * np.exp(-((w * 6 - k) / 1.1) ** 2)
    return vol * 2 * x * np.sin(np.pi * u ** .7) ** 1.5

def ting(f=2637, d=.8, vol=.25):
    t = ax(d); return vol * sum(g * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * .3 / k ** .5)) for k, g in ((1, 1), (1.503, .5), (2.76, .35), (4.1, .15)))

def thud(f=95, d=.3, vol=.7):
    t = ax(d); return vol * (np.sin(2 * np.pi * (f * t + 2.2 * (1 - np.exp(-t / .03)))) * np.exp(-t / .08) + .5 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / .04) + .35 * noise(d, 300, 2500) * np.exp(-t / .012))

def clack(f=1100, vol=.5):
    """Madera contra madera"""
    t = ax(.14); return vol * (np.sin(2 * np.pi * f * t) * np.exp(-t / .02) + .7 * np.sin(2 * np.pi * f * 1.72 * t) * np.exp(-t / .012) + .5 * noise(.14, 1500, 7000) * np.exp(-t / .004))

def drum(f=260, vol=.6):
    """Tambor pequeño y tenso: se distingue del taiko de debajo"""
    t = ax(.35); return vol * (sum(g * np.sin(2 * np.pi * (f * k * t + .7 * (1 - np.exp(-t / .02)))) * np.exp(-t / d) for k, g, d in ((1, 1, .09), (1.59, .6, .06), (2.3, .4, .04))) + .5 * noise(.35, 1200, 6000) * np.exp(-t / .008))

def tone(f, to, d, vol=.3, a=.02, wave='sin'):
    t = ax(d); f = f * (to / f) ** (t / d); p = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(p) if wave == 'sin' else 2 / np.pi * np.arcsin(np.sin(p))
    return vol * x * np.clip(t / a, 0, 1) * np.clip((d - t) / (d * .5), 0, 1)

def boing(f=230, vol=.4):
    t = ax(.42); p = 2 * np.pi * np.cumsum(f * (1 + .9 * t / .42) * (1 + .18 * np.exp(-t / .15) * np.sin(2 * np.pi * 17 * t))) / SR
    return vol * (np.sin(p) + .3 * np.sin(2 * p)) * np.exp(-t / .13) * np.clip(t / .004, 0, 1)

def voice(f, d, vol=.4, vowel=((750, 1), (1250, .6), (2700, .25)), slide=.92, rough=0):
    """Una voz sin palabras: diente de sierra por los formantes de una vocal"""
    t = ax(d); vib = 1 + .018 * np.clip((t - .2) / .2, 0, 1) * np.sin(2 * np.pi * 5.8 * t) + rough * noise(d, 10, 45)
    p = np.cumsum(f * (1 - (1 - slide) * np.exp(-t / .05)) * vib) / SR
    saw = 2 * (p % 1) - 1
    x = sum(g * sosfilt(butter(1, [c * .88, c * 1.13], 'band', fs=SR, output='sos'), saw) for c, g in vowel)
    return vol * x / np.abs(x).max() * np.clip(t / .025, 0, 1) * np.clip((d - t) / .07, 0, 1)

def breath(d, lo, hi, vol):
    t = ax(d); x = noise(d, lo, hi); return vol * x / np.abs(x).max() * np.sin(np.pi * (t / d) ** .6) ** 1.4

def crunch(vol=.4):
    """Bocado: varios crujidos muy juntos"""
    out = np.zeros(int(.13 * SR))
    for t0 in np.sort(rng.uniform(0, .07, 7)):
        k = noise(.03, 900, 5200) * np.exp(-ax(.03) / .006); i = int(t0 * SR); out[i:i + len(k)] += k * rng.uniform(.4, 1)
    return vol * out

def munch(vol=.22):
    t = ax(.12); return vol * (noise(.12, 350, 1500) * np.exp(-((t - .035) / .025) ** 2) + .5 * np.sin(2 * np.pi * (190 * t - 300 * t * t)) * np.exp(-t / .03))

def play(program, events, bends=()):
    x = v.play(program, events, bends); return x / (np.abs(x).max() + 1e-9)

def strum(t, notes, d, vol, gap=.012): return [(t + i * gap, d, n, vol) for i, n in enumerate(notes)]


# ---- Las capas ----
def guitarra():
    """Eléctrica con distorsión: golpe al agacharse, cuatro acordes con la cabeza, nota estirada y acorde final"""
    A, C, D = (45, 52, 57), (48, 55, 60), (50, 57, 62)
    ev = strum(1, A, .22, .95) + strum(1.24, A, .1, .7, .006) + strum(1.45, C, .17, .85, .008) + strum(1.66, D, .17, .85, .008) + strum(1.87, C, .17, .85, .008) + strum(3.12, (45, 52, 57, 64, 69), 1.5, 1, .018)
    lead = [(2.08, .62, 74, 1), (2.7, .12, 72, .8), (2.82, .12, 69, .8), (2.94, .14, 67, .8)]
    ts = np.arange(0, .6, .01)
    bends = [(2.08 + t, 2 * min(1, t / .14) - .22 * (t > .25) * (1 - np.cos(2 * np.pi * 6.5 * (t - .25)))) for t in ts] + [(2.69, 0)]
    scrape = noise(.16, 1500, 5000) * np.sin(np.pi * ax(.16) / .16) * .2
    x = play(GUITAR, ev) * .8 + play(GUITAR, lead, bends) * .5 + mix((2.98, scrape))
    return sosfilt(butter(2, [110, 5500], 'band', fs=SR, output='sos'), np.tanh(1.6 * x)), 4.9

def shamisen():
    ev = strum(1, (57, 64, 69), .3, 1, .014)
    ev += [(1.24 + i * .105, .1, n, .8 + .1 * (i % 2 == 0)) for i, n in enumerate((67, 69, 72, 74, 72, 69, 67, 72))]
    t, gap = 2.08, .13
    while t < 2.95: ev.append((t, gap, 76, .7 + .3 * (t - 2.08))); t += gap; gap = max(.045, gap * .86)
    ev += strum(3.14, (57, 64, 69, 76), 1.2, 1, .02)
    return play(SHAMISEN, ev), 4.6

def canto():
    a, o = ((800, 1), (1250, .7), (2800, .3)), ((480, 1), (900, .6), (2600, .2))
    hz = v.hz
    return mix((1, voice(hz(69), .22, .5, o)), (1.24, voice(hz(72), .18, .5, a)), (1.45, voice(hz(74), .18, .5, a)), (1.66, voice(hz(72), .18, .5, o)), (1.87, voice(hz(74), .19, .5, a)),
               (2.08, voice(hz(76), .8, .55, a)), (3.14, voice(hz(81), .95, .6, a, .8))), 4.5

def ninja():
    return mix([(t, thud(210, .06, .1)) for t in (.05, .13, .21, .29)], (.3, swish(.24, 500, 3600, .7)), (.52, swish(.22, 600, 4200, .7)),
               (.84, swish(.16, 1500, 8500, .7)), (.96, swish(.16, 1700, 9500, .7)), (.92, ting(4186, .3, .08)), (1.04, ting(4699, .3, .08)),
               (1.17, thud(85, .3, .6)), (1.2, breath(.4, 400, 1800, .16)), (1.62, ting(3520, 1, .24)), (2.24, swish(.2, 900, 6500, .6)), (2.4, ting(2637, .7, .12))), 3.3

def espada():
    return mix((.5, swish(.32, 2500, 9000, .25)), (.62, ting(3136, .9, .15)), [(1.4 + i * .13, swish(.13, 400, 1500, .16 + .05 * i)) for i in range(6)],
               (2.13, swish(.15, 1800, 9500, 1)), (2.17, ting(3951, .5, .16)), (2.27, swish(.17, 1500, 9000, .9)), (2.3, clack(620, .6)),
               [(t, clack(f, .55)) for t, f in ((2.95, 480), (3.02, 610), (3.1, 410))], [(t, thud(150, .15, .3)) for t in (2.95, 3.1)], (3.45, ting(2637, 1, .2))), 4.5

def golpe():
    return mix([(t, drum(f, g)) for t, f, g in ((1.16, 300, .8), (1.91, 300, .8), (2.92, 250, 1))], [(t, clack(1500, .4)) for t in (1.16, 1.91, 2.92)],
               [(2.3 + i * .09, drum(380, .22 + .06 * i)) for i in range(6)], (.6, thud(100, .2, .3))), 3.7

def mazo():
    """El mazo en el mortero de hacer mochi: madera hueca y masa"""
    hit = lambda t, g: [(t, clack(430, g)), (t, thud(120, .25, g * .7)), (t + .05, munch(g * .6))]
    return mix((.6, thud(100, .2, .3)), [(t - .16, swish(.16, 300, 1600, .4)) for t in (1.16, 1.91)], hit(1.16, .9), hit(1.91, .9), hit(2.92, 1)), 3.6

def fiesta(steps, jump, pose, twirl=()):
    """Abanicos: cada paso, el aire del abanico y la campanilla de los bailes de fiesta; al final se abren de golpe"""
    kane = lambda t, g, f=2350: (t, ting(f, .22, g))
    return mix([(t, swish(.17, 900, 4500, .4)) for t in steps], [kane(t + .02, .2) for t in steps], [kane(t + .25, .09, 2790) for t in steps], (jump, tone(500, 1050, .3, .12)),
               [kane(t, .13, 2790 if i % 2 else 2350) for i, t in enumerate(twirl)], (pose, noise(.09, 1500, 7000) * np.exp(-ax(.09) / .03) * .5), (pose, ting(2637, 1.1, .26)), (pose + .07, ting(3520, 1, .18))), pose + 1.2

def baila(): return fiesta([i * .47 for i in range(6)], 2.82, 3.34)
def baila_neko(): return fiesta([i * .47 for i in range(4)], 1.88, 3.18, [2.4 + i * .13 for i in range(6)])
def baila_kasa(): return fiesta([i * .5 for i in range(4)], 2, 2.78)

def palillos():
    """Baquetas al aire, sin tambor: se chocan"""
    return mix([(.02 + i * .25, clack(1250 if i % 2 else 1000, .42)) for i in range(8)], [(t + .02, clack(f, .75)) for t in (2.36, 3.14) for f in (900, 1350)], (2, swish(.3, 500, 2500, .25)), (2.78, swish(.3, 500, 2500, .25))), 3.5

def tamborilero():
    return mix([(.35 + i * .33, drum(330 if i % 2 else 280, .6)) for i in range(6)], [(t, drum(f, .7)) for t in (2.59, 3.45) for f in (240, 330)], (2.96, tone(420, 900, .3, .12))), 3.9

def comida(bite, chews, happy):
    return mix((bite, crunch(.7)), (bite + .06, munch(.35)), [(t, munch(.4 if i % 2 else .5)) for i, t in enumerate(chews)], [(t, crunch(.18)) for t in chews[::2]],
               (happy, voice(330, .22, .22, ((300, 1), (900, .15)), .95)), (happy + .24, voice(440, .5, .24, ((300, 1), (900, .15)), .9)), (happy + .3, ting(2093, .7, .1))), happy + 1.1
def comer(): return comida(1.2, [1.54 + i * .19 for i in range(8)], 3.1)
def comer_neko(): return comida(1.2, [1.98 + i * .17 for i in range(8)], 3.36)

def aseo():
    """Lametones, y un «¿eh?» cuando nota que lo miran"""
    lick = lambda t: [(t, breath(.2, 900, 3800, .16)), (t + .02, tone(420, 780, .15, .09))]
    return mix(*[lick(t) for t in (.26, 1.06, 1.86)], (2.42, tone(700, 1250, .13, .22)), (2.42, ting(3520, .4, .1))), 3.1

def caja():
    """Roces en el cartón, cada vez más, y sale de golpe"""
    rub = lambda t, n, g: [(t + i * .07, noise(.06, 500, 3200) * np.sin(np.pi * ax(.06) / .06) * g * rng.uniform(.5, 1)) for i in range(n)]
    return mix(rub(.9, 3, .2), rub(1.8, 4, .25), rub(2.7, 11, .3), (3.97, boing(260, .5)), (3.97, clack(500, .3)), (4.02, ting(2637, .8, .2)), (4.12, ting(3520, .8, .16))), 5

def triste():
    """Flauta que se viene abajo y una gota"""
    ev = [(.5, .7, 76, .7), (1.2, .5, 74, .62), (1.7, 1.5, 69, .6)]
    bends = [(1.7 + t, .2 * np.sin(2 * np.pi * 4.6 * t) - 1.9 * np.clip((t - .7) / .7, 0, 1)) for t in np.arange(0, 1.45, .01)]
    return play(SHAKUHACHI, ev, bends) * .4 + mix((3.35, tone(900, 1900, .07, .24, .003)), (3.43, tone(1300, 2300, .06, .1, .003))), 3.9

def growl(d, vol): return voice(95, d, vol, ((420, 1), (950, .6), (2100, .25)), .8, .5)

def enfado(stomps, roar, huff):
    parts = [(t, thud(80, .3, .9)) for t in stomps] + [(t, clack(260, .25)) for t in stomps]
    if roar: parts.append((roar, growl(.85, .5)))
    return mix(parts, (huff, breath(.5, 700, 4200, .3))), huff + .7
def enfadado(): return enfado((1.37, 1.77, 2.17), 2.42, 3.65)
def enfadado_kasa(): return enfado((1.67, 2.1, 2.53), 0, 2.85)
def enfadado_cara(): return enfado((), 1.5, 2.15)
def enfadado_neko():
    """La cola golpea el suelo, empuja la taza poco a poco y la taza se rompe"""
    t = ax(1.05); slip = np.interp((t * 9) % 1, [0, .5, 1], [0, 1, 0])
    scrape = noise(1.05, 1400, 3800) * slip * np.clip(t / .3, 0, 1) * .14
    shards = [(4.84 + float(d), ting(float(f), .3, float(g))) for d, f, g in zip(np.r_[0, 0, 0, rng.uniform(.03, .4, 9)], np.r_[2100, 2950, 3700, rng.uniform(2300, 6000, 9)], np.r_[.3, .25, .2, rng.uniform(.05, .14, 9)])]
    return mix([(x, thud(120, .15, .35)) for x in (1.52, 2.08)], (3.25, scrape), (4.46, tone(900, 420, .36, .1)), shards, (4.84, noise(.12, 1800, 9000) * np.exp(-ax(.12) / .025) * .6), (5.3, growl(.5, .3))), 6

def sueno(yawn, shock, drop, snores):
    snore = lambda t: [(t, voice(82, .75, .22, ((300, 1), (650, .4)), .9, .8)), (t + .95, breath(.7, 900, 2600, .07))]
    return mix((yawn, voice(300, .75, .16, ((650, 1), (1050, .5)), 1.35)), (shock, tone(620, 1300, .1, .22, .004)), (drop, thud(130, .25, .7)), (drop, noise(.2, 600, 3000) * np.exp(-ax(.2) / .04) * .25), *[snore(t) for t in snores]), snores[-1] + 1.7
def agotado(): return sueno(1.25, 2.22, 3.72, (4.1,))
def agotado_lento(): return sueno(1.5, 2.65, 5.1, (5.6,))
def agotado_cara(): return mix((.9, voice(300, 1.1, .2, ((650, 1), (1050, .5)), 1.35)), (2.45, breath(.9, 500, 2400, .16))), 3.5

def rebote(): return mix((0, tone(300, 900, .5, .14)), [(t, boing(f, .42)) for t, f in ((.6, 230), (1.08, 275), (1.56, 310), (2.26, 230))], (2.26, ting(2637, .9, .2)), (2.36, ting(3520, .9, .14))), 3.3
def cascabel(): return mix([(i * .38, ting(3136 if i % 2 else 2637, .3, .16)) for i in range(9)], [(i * .38, noise(.05, 5000, 11000) * np.exp(-ax(.05) / .012) * .16) for i in range(9)]), 3.5
def suave(): return mix((.8, ting(1760, 1, .16)), (1.05, ting(2093, 1.1, .16)), (2.4, ting(2637, 1.2, .13))), 3.7

ROOM = dict(guitarra=.12, shamisen=.14, canto=.18)
LAYERS = [guitarra, shamisen, canto, ninja, espada, golpe, mazo, baila, baila_neko, baila_kasa, palillos, tamborilero, comer, comer_neko, aseo, caja, triste, enfadado, enfadado_kasa, enfadado_cara, enfadado_neko, agotado, agotado_lento, agotado_cara, rebote, cascabel, suave]
# Lo fuerte que suena cada una, en RMS de lo que se oye. Es una capa: por debajo del taiko (0,18)
LEVEL = dict(guitarra=.085, shamisen=.085, canto=.075, triste=.055, suave=.045, aseo=.045, agotado=.05, agotado_lento=.05, agotado_cara=.05)


def save(fn):
    name = fn.__name__.replace('_', '-')
    x, end = fn()
    n = int(end * SR)
    x = v.hall(x, ROOM.get(fn.__name__, .1), .9).mean(0)[:n]
    x *= np.interp(np.arange(n), [0, n - .25 * SR, n], [1, 1, 0])
    # Volumen medido solo donde hay sonido, y picos redondeados
    frames = np.sqrt(np.mean(x[:n // 882 * 882].reshape(-1, 882) ** 2, 1)); loud = frames[frames > frames.max() * .1]
    x *= LEVEL.get(fn.__name__, .07) / np.sqrt(np.mean(loud ** 2))
    x = np.tanh(x / .5) * .5
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', str(OUT / f'{name}.m4a')], check=True)
    print(f'{name:15}{end:4.1f} s  pico {np.abs(x).max():.2f}  {(OUT / f"{name}.m4a").stat().st_size // 1024} KB')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for fn in LAYERS:
        if not sys.argv[1:] or fn.__name__.replace('_', '-') in sys.argv[1:]: save(fn)
