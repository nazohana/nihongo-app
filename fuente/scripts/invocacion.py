"""Crea la música de la invocación de un espíritu (public/sounds/invocacion.m4a), hermana de la de subir de nivel (victoria.py) pero más mística:
campana de templo, voces lejanas y una flauta de bambú que sube mientras la piedra se ilumina; gran taiko en el destello; y koto, cascabeles y flauta cuando aparece.
Melodía propia, en la escala miyako-bushi (la, si bemol, re, mi, fa).
Antes: apt install fluidsynth fluid-soundfont-gm ffmpeg; pip install numpy scipy soundfile mido.
Uso: python3 scripts/invocacion.py
Los tiempos son los de la animación (GLOW_MS y FLASH_MS, en components/Stone.tsx): si cambian, cambia FLASH. Instrumentos: FluidR3 GM (licencia MIT)."""
import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

SR, TOTAL = v.SR, 8.4
v.TOTAL = TOTAL
OUT = v.OUT.with_name('invocacion.m4a')
# El blanco lo tapa todo en FLASH; el espíritu llega a lo más alto de su bote en POP
FLASH, POP = 3.46, 4.01
SHAKUHACHI, KOTO, OOH, AAH = 77, 107, 53, 52
rng = np.random.default_rng(11)
t = np.arange(int(TOTAL * SR)) / SR

# Flauta: segundo, duración, nota, desde dónde sube y cuánto vibra, en semitonos
FLUTE = [(.45, 1.05, 76, -2, .3), (1.5, .28, 77, 0, 0), (1.78, .5, 76, 0, .2), (2.28, .3, 81, -1, 0), (2.58, .8, 82, -1, .35),
         (POP + .1, .5, 81, -2, .1), (POP + .6, .25, 82, 0, 0), (POP + .85, .25, 81, 0, 0), (POP + 1.1, .3, 86, 0, 0), (POP + 1.4, 2.5, 88, -2, .4)]
BEATS = [(1.0, .3, 38), (1.75, .36, 38), (2.3, .44, 38), (2.7, .52, 38), (2.98, .6, 38), (3.18, .68, 38), (3.32, .76, 38), (FLASH, 1, 36), (POP + 1.4, .55, 36)]


def flute():
    bends = []
    for s, d, _, slide, deep in FLUTE:
        for x in np.arange(0, d, .01):
            vib = deep * np.clip((x - .3) / .5, 0, 1) * np.sin(2 * np.pi * 4.8 * x)
            fall = -1.4 * np.clip((x - d + .35) / .35, 0, 1) if d > 2 else 0
            bends.append((s + x, max(-2, slide) * np.exp(-x / .07) + vib + fall))
    x = v.play(SHAKUHACHI, [(s, d * .98, n, .72 if s < FLASH else .86) for s, d, n, *_ in FLUTE], bends)
    x /= np.abs(x).max()
    for s, d, n, *_ in FLUTE:  # el soplo del ataque, más largo y suave que en la victoria
        k = np.arange(int(.3 * SR)); i = int(s * SR)
        puff = sosfilt(butter(2, [v.hz(n) * .9, v.hz(n) * 2.4], 'band', fs=SR, output='sos'), rng.standard_normal(len(k))) * np.exp(-k / SR / .07) * np.minimum(1, k / SR / .02)
        x[i:i + len(k)] += .16 * puff
    return sosfilt(butter(4, 320, 'high', fs=SR, output='sos'), x)  # sin el retumbar del soplo


def bell(at, f, decay, partials):
    """Campana: parciales que no son múltiplos exactos, los agudos se apagan antes"""
    x = np.maximum(0, t - at)
    out = sum(a * np.sin(2 * np.pi * f * r * x + r) * np.exp(-x * r ** .8 / decay) for r, a in partials)
    return out * (t >= at) * np.minimum(1, x / .003)


TEMPLE = [(1, .7), (1.007, .5), (2.01, 1), (2.42, .45), (3.03, .5), (4.1, .35), (5.4, .2)]


def suzu(at, n=16, spread=.5):
    """Cascabeles de santuario: muchos toques agudos seguidos"""
    out = np.zeros(len(t))
    for k in range(n):
        s = at + spread * (k / n) + rng.uniform(0, .02)
        out += bell(s, rng.uniform(3000, 5200), .16, [(1, 1), (1.51, .6), (2.3, .3)]) * np.exp(-2.2 * k / n)
    return out


def voices():
    slow = v.play(OOH, [(.1, 3.3, n, .7) for n in (45, 52, 57, 62)]) * np.interp(t, [0, 1.2, 3.3, 3.45, 3.6], [0, .35, 1, 1, 0])
    open_ = v.play(AAH, [(FLASH, 4, n, .8) for n in (45, 52, 57, 62, 64, 69)]) * np.interp(t, [FLASH - .01, FLASH + .1, FLASH + .9, 7, TOTAL], [0, 1, .75, .5, 0])
    return v.norm(slow) * .75 + v.norm(open_)


def rise():
    """Viento de luz: sube hasta el destello y se corta"""
    noise = rng.standard_normal(len(t)); out = np.zeros(len(t))
    for lo, a, b in ((500, 1, 3.4), (1400, 1.8, 3.45), (3600, 2.4, 3.46)):
        out += sosfilt(butter(2, [lo, lo * 2.2], 'band', fs=SR, output='sos'), noise) * np.interp(t, [a, b, b + .5], [0, 1, 0]) ** 2
    return out


if __name__ == '__main__':
    v.BIG, v.BEAT = [(s, p, n) for s, p, n in BEATS], 1
    pon = lambda s, f: (np.sin(2 * np.pi * (f * np.maximum(0, t - s) + 7 * (1 - np.exp(-np.maximum(0, t - s) / .05)))) * np.exp(-np.maximum(0, t - s) / .13)) * (t >= s)
    koto = [(FLASH + .1 + i * .062, 1.6, n, .5 + i * .035) for i, n in enumerate((57, 58, 62, 64, 65, 69, 70, 74, 76, 81))] + [(POP + 1.4 + i * .09, 2.4, n, .7) for i, n in enumerate((57, 64, 69, 76))]
    stems = dict(
        flauta=v.hall(v.norm(flute()) * .5 * np.interp(t, [0, 3.3, FLASH], [.75, 1, 1]), .55, 2.6),
        voces=v.hall(v.norm(voices()) * .3, .5, 2.6),
        templo=v.hall(v.norm(bell(0, 110, 2.6, TEMPLE)) * .42 + v.norm(bell(FLASH, 110, 2.8, TEMPLE)) * .4, .3, 2.6),
        taikos=v.hall(v.norm(v.taiko(v.BIG, 0)) * .5 + v.norm(v.boom()) * .75, .25, 2),
        koto=v.hall(v.norm(v.play(KOTO, koto)) * .6, .4, 2.6),
        suzu=v.hall(v.norm(suzu(.02, 9, .4) * .4 + suzu(FLASH, 22, .8) + suzu(POP + 1.4, 14, .7) * .7) * .13, .5, 2.6),
        viento=v.hall(v.norm(rise()) * .17, .2),
        bote=v.hall(v.norm(pon(POP, 330) + .6 * pon(POP + .3, 392)) * .2, .3))
    mix = sum(stems.values()) * np.interp(t, [0, TOTAL - 1.6, TOTAL], [1, 1, 0])
    mix = sosfilt(butter(2, 45, 'high', fs=SR, output='sos'), mix)
    mix = np.tanh(1.3 * mix / np.abs(mix).max()) * .9 / np.tanh(1.3)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    for k, x in [*stems.items(), ('mezcla', mix)]:
        print(f'{k:8}', *(f'{100 * np.sqrt(np.mean(x[:, int(a * SR):int((a + .5) * SR)] ** 2)):4.0f}' for a in np.arange(0, TOTAL - .4, .5)))
    print(OUT.stat().st_size // 1024, 'KB')
