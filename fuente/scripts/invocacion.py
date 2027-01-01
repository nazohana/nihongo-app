"""Crea la música de la invocación de un espíritu (public/sounds/invocacion.m4a): taikos y el coro que grita «so, so, so, sooo», como la de subir de nivel (victoria.py), de la que salen la escala, la flauta, los tambores y las voces.
Va seguida, desde que sale la última pieza hasta que se ve el espíritu: pulso grave mientras la pieza se coloca (la app entra por el golpe de los 2 s, PLACE_MS antes de LAND); golpe al encajar; redoble y coro que se aprietan mientras la piedra se enciende; y el gran grito con el destello, con el espíritu.
Melodía propia, en la menor pentatónica, como los sonidos de la pieza (lib/sounds.ts), que suenan a la vez.
Antes: lo mismo que victoria.py, con VOICEVOX ENGINE en marcha en el puerto 50021.
Uso: python3 scripts/invocacion.py
Los tiempos son los de la animación (LAND, GLOW_MS y FLASH_MS, en components/Stone.tsx): si cambian, cambian LAND y FLASH. La piedra que ya estaba completa empieza la música en LAND."""
import subprocess, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
import victoria as v

SR, TOTAL = v.SR, 12.6
OUT = v.OUT.with_name('invocacion.m4a')
# La pieza encaja en LAND, el blanco lo tapa todo en FLASH y el espíritu llega a lo más alto de su bote en POP
LAND, FLASH = 2.9, 6.36
POP = FLASH + .55
BEAT = (FLASH - LAND) / 8
START = LAND - 6 * BEAT  # el pulso 0; el 6 es LAND y el 14, FLASH
v.TOTAL, v.BEAT = TOTAL, BEAT
t = np.arange(int(TOTAL * SR)) / SR
rng = np.random.default_rng(5)

# Pulso, fuerza y nota (más baja, más grave)
BIG = [(0, .4, 38), (2, .46, 38), (4, .52, 38), (5.5, .5, 38), (6, .95, 36),
       (8, .6, 38), (9.5, .5, 38), (10, .68, 38), (11, .7, 38), (12, .8, 38), (12.5, .6, 38), (13, .86, 38), (13.5, .7, 38), (14, 1, 36),
       (15.5, .7, 38), (16, .85, 38), (17, .75, 38), (17.5, .7, 38), (18, .95, 36), (19.5, .7, 38), (20, .85, 38), (21, .85, 38), (21.5, .8, 38), (22, 1, 36)]
SMALL = ([(4 + b / 2, .2 + .04 * b, 57) for b in range(4)] + [(6.5 + b / 2, .3 + .025 * b, 57) for b in range(11)] + [(12 + b / 4, .5 + .06 * b, 57 + b % 2 * 2) for b in range(8)]
         + [(b + s, .55, 57 + (s > .5) * 2) for b in range(15, 21) for s in (0, .5, .75)] + [(21 + b / 4, .65 + .06 * b, 57) for b in range(4)])
# Coro: pulso, duración de la vocal y altura. Bajo al empezar a encenderse, y el grito, en el destello
SHOUTS = [(8, .15, 55), (10, .15, 55), (12, .15, 55), (13, .17, 55), (14, 1.35, 57), (18, .15, 57), (19, .15, 57), (20, .15, 60), (21, .17, 60), (22, 1.35, 57)]
LOUD = {8: .5, 10: .6, 12: .75, 13: .85, 14: 1.2, 18: .7, 19: .75, 20: .8, 21: .85, 22: 1.1}
# Flauta: pulso, duración, nota y desde dónde sube al atacar. Solo cuando ya se ve el espíritu
FLUTE = [(14, 1.4, 81, -2), (15.5, .5, 84, 0), (16, .5, 86, 0), (16.5, .5, 84, 0), (17, .95, 81, 0), (18, .95, 88, -2), (19, .5, 86, 0), (19.5, .5, 84, 0), (20, .5, 81, 0), (20.5, .5, 84, 0), (21, .95, 86, 0), (22, 3.6, 88, -3)]


def late(x):
    """Todo se escribe en pulsos: lo retrasa hasta el pulso 0"""
    n = int(START * SR)
    return np.concatenate([np.zeros((*x.shape[:-1], n)), x], -1)[..., :len(t)]


def rise():
    """Viento que sube con la luz y se corta en el destello"""
    noise = rng.standard_normal(len(t)); out = np.zeros(len(t))
    for lo, a, b in ((500, LAND, FLASH - .06), (1400, LAND + .9, FLASH - .01), (3600, LAND + 1.7, FLASH)):
        out += sosfilt(butter(2, [lo, lo * 2.2], 'band', fs=SR, output='sos'), noise) * np.interp(t, [a, b, b + .5], [0, 1, 0]) ** 2
    return out


def crash(at):
    x = np.maximum(0, t - at)
    return sosfilt(butter(2, 3500, 'high', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-x / .5) * (t >= at) * np.minimum(1, x / .004)


if __name__ == '__main__':
    v.BIG, v.SHOUTS, v.FLUTE = BIG, [(b, d, n) for b, d, n in SHOUTS], FLUTE
    # Cada grito con su fuerza: el coro se canta por separado y se junta
    choir = np.zeros((2, len(t)))
    for s in SHOUTS:
        v.SHOUTS = [s]
        choir += late(v.choir()) * LOUD[s[0]]
    drone = v.play(52, [(LAND, FLASH - LAND, n, .7) for n in (45, 52, 57)]) * np.interp(t, [LAND, LAND + .8, FLASH - .1, FLASH + .1], [0, .4, 1, 0])
    stems = dict(
        flauta=v.hall(late(v.norm(v.flute())) * .34, .3),
        grandes=v.hall(late(v.norm(v.taiko(BIG)) * .5 + v.norm(v.boom()) * .6), .18),
        pequenos=v.hall(late(v.norm(v.taiko(SMALL))) * .32, .16),
        coro=v.hall(choir / np.abs(choir).max() * .62, .34),
        hombres=v.hall(v.norm(drone) * .16, .4),
        viento=v.hall(v.norm(rise()) * .12, .2),
        platillo=v.hall(v.norm(crash(FLASH) + .6 * crash(START + 22 * BEAT)) * .14, .3))
    mix = sum(stems.values()) * np.interp(t, [0, TOTAL - 1.3, TOTAL], [1, 1, 0])
    mix = sosfilt(butter(2, 45, 'high', fs=SR, output='sos'), mix)
    mix = np.tanh(1.35 * mix / np.abs(mix).max()) * .92 / np.tanh(1.35)
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', mix.T, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', str(OUT)], check=True)
    for k, x in [*stems.items(), ('mezcla', mix)]:
        print(f'{k:8}', *(f'{100 * np.sqrt(np.mean(x[:, int(a * SR):int((a + .5) * SR)] ** 2)):3.0f}' for a in np.arange(0, TOTAL - .4, .5)))
    print(OUT.stat().st_size // 1024, 'KB')
