"""Gritos con AivisSpeech Engine (github.com/Aivis-Project/AivisSpeech-Engine, en marcha en el puerto 10101), que suena más humano que VOICEVOX. Las voces se bajan de hub.aivis-project.com en AIVMX, a la carpeta Models del motor; todas son ACML 1.0 o CC0, de uso libre. Además: pip install pyworld"""
import io, json
from urllib.parse import quote
from urllib.request import ProxyHandler, Request, build_opener
import numpy as np, pyworld, soundfile as sf

SR = 44100
# 澤原玄二郎, grito de lejos. まお, コハク, みちのくあいり (contenta), 花音 y zonoko
MAN, GIRLS = 2029042372, (888753760, 1878365376, 1717361478, 1325133120, 1599412416)
# 阿井田茂 (grito y sorpresa), fumifumi y にせ
MEN = (1310138981, 1310138982, 606865152, 1937616896)
made = {}


def post(path, body=None):
    return build_opener(ProxyHandler({})).open(Request('http://127.0.0.1:10101' + path, b'' if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json'})).read()


def cry(style, text, hz=None, **how):
    """Devuelve la onda (fuerza media 0,2), en qué segundo empieza la vocal y su altura cada 5 ms. Con `hz`, se lleva ahí entera, con la melodía natural de la voz, sin tocar el timbre"""
    key = (style, text, *how.items())
    if key not in made:
        q = json.loads(post(f'/audio_query?speaker={style}&text={quote(text)}'))
        q.update(outputSamplingRate=SR, outputStereo=False, prePhonemeLength=.05, postPhonemeLength=.1, **how)
        made[key] = sf.read(io.BytesIO(post(f'/synthesis?speaker={style}', q)))[0].astype(float)
    x = made[key]
    f0, t = pyworld.harvest(x, SR, f0_floor=90, f0_ceil=800)
    said = np.where(f0 > 0)[0]
    if not len(said): raise ValueError(f'{style} {text}: sin voz')
    if hz:
        ratio = hz / np.median(f0[said])
        x = pyworld.synthesize(f0 * ratio, pyworld.cheaptrick(x, f0, t, SR), pyworld.d4c(x, f0, t, SR), SR); f0 = f0 * ratio
    # Nada de ruido antes ni después de la voz
    x = x * np.interp(np.arange(len(x)) / SR, [said[0] * .005 - .16, said[0] * .005 - .12, said[-1] * .005 + .03, said[-1] * .005 + .09], [0, 1, 1, 0])
    loud = x[np.abs(x) > .05 * np.abs(x).max()]
    return x / np.sqrt(np.mean(loud ** 2)) * .2, said[0] * .005, f0
