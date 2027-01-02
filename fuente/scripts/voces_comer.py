"""Graba lo que dice cada espíritu mientras come, con la boca llena: «oishiiii» los kamis y «umaaai» los yokais (public/sounds/comer/<espíritu>.m4a).
Cada uno con su voz: VOICEVOX y, encima, su altura, su velocidad y el tamaño de su garganta. La boca llena se hace aquí: suena tapada y a golpes de mandíbula, al ritmo con que mastica.
Empieza justo cuando se pone a masticar: el momento está en voiceAt (src/lib/animos.ts).
Antes: pip install numpy scipy soundfile; VOICEVOX ENGINE en marcha en el puerto 50021. Uso: python3 scripts/voces_comer.py [espíritu…]
Voces de uso libre citando su crédito, que está en los términos de la app (components/Terms.tsx). Un espíritu nuevo necesita la suya aquí y en COMER, en public/sw.js."""
import io, json, subprocess, sys, tempfile
from pathlib import Path
from urllib.parse import quote
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from victoria import post

OUT = Path(__file__).resolve().parents[1] / 'public/sounds/comer'
SR = 44100
KAMI, YOKAI = 'オイシイ', 'ウマイ'
# Voz de VOICEVOX; garganta (menos de 1, más grande y grave); altura media en Hz; cuánto dura; y cómo acaba: sube, cae, tiembla u ondea
CAST = {
    'neko': (KAMI, 58, 1.12, 400, 1.35, 'ondea'),       # 猫使ビィ
    'carpa': (KAMI, 53, .9, 125, 1.5, 'ondea'),         # 麒ヶ島宗麟
    'daruma': (KAMI, 39, .94, 165, 1.3, 'sube'),        # 玄野武宏
    'tambor': (KAMI, 52, 1, 190, 1.2, 'sube'),          # 雀松朱司
    'abanico': (KAMI, 46, 1, 290, 1.4, 'ondea'),        # 小夜/SAYO
    'piedra': (KAMI, 11, .78, 82, 1.5, 'cae'),          # 玄野武宏
    'kokeshi': (KAMI, 45, 1.06, 390, 1.3, 'sube'),      # 櫻歌ミコ
    'espejo': (KAMI, 16, .97, 240, 1.45, 'cae'),        # 九州そら
    'pincel': (KAMI, 42, .97, 175, 1.45, 'tiembla'),    # ちび式じい
    'pergamino': (KAMI, 53, 1.08, 185, 1.5, 'tiembla'),  # 麒ヶ島宗麟
    'abaco': (KAMI, 74, 1, 270, 1.15, 'sube'),          # 琴詠ニア
    'temari': (KAMI, 70, 1.1, 430, 1.2, 'sube'),        # 満別花丸
    'campanilla': (KAMI, 1, 1.18, 470, 1.35, 'tiembla'),  # ずんだもん
    'zorro': (KAMI, 65, .96, 225, 1.45, 'cae'),         # 波音リツ
    'mortero': (KAMI, 61, 1.08, 360, 1.25, 'ondea'),    # 中国うさぎ
    'kasa': (YOKAI, 32, 1.06, 300, 1.2, 'sube'),        # 白上虎太郎
    'taza': (YOKAI, 57, 1.04, 330, 1.2, 'ondea'),       # 猫使アル
    'sandalia': (YOKAI, 40, .88, 120, 1.15, 'cae'),     # 玄野武宏
    'kotatsu': (YOKAI, 10, .92, 210, 1.5, 'cae'),       # 雨晴はう
    'peonza': (YOKAI, 6, 1.12, 420, 1.05, 'sube'),      # 四国めたん
    'cojin': (YOKAI, 8, 1.02, 310, 1.35, 'ondea'),      # 春日部つむぎ
    'bento': (YOKAI, 73, .98, 260, 1.25, 'sube'),       # 満別花丸
    'kendama': (YOKAI, 7, 1.08, 350, 1.1, 'sube'),      # ずんだもん
    'furoshiki': (YOKAI, 9, .93, 205, 1.3, 'ondea'),    # 波音リツ
    'tetera': (YOKAI, 12, .84, 150, 1.35, 'ondea'),     # 白上虎太郎
    'farolillo': (YOKAI, 34, 1.16, 340, 1.15, 'tiembla'),  # 白上虎太郎
    'armadura': (YOKAI, 21, .82, 92, 1.3, 'cae'),       # 剣崎雌雄
}
# Semitonos sobre su altura en cada sílaba (o-i-shi-iii, u-maa-i) y qué parte del tiempo ocupa
TUNE = {KAMI: ((-3, .11), (1.5, .11), (2.5, .2), (1, .58)), YOKAI: ((-2.5, .17), (3, .58), (0, .25))}


def speak(word, style, throat, hz, secs, end):
    q = json.loads(post(f'/audio_query?speaker={style}&text={quote(word)}'))
    phrase = q['accent_phrases'][0]
    moras = [m for p in q['accent_phrases'] for m in p['moras']]
    assert ''.join(m['text'] for m in moras) == word, moras
    # La última vocal, en trozos, para poder moverle la altura
    parts = []
    for m, (semi, share) in zip(moras, TUNE[word]):
        n = 4 if share > .5 else 1
        for i in range(n):
            u = i / 3 if n > 1 else 0
            bend = {'sube': 2.5 * u, 'cae': -4 * u, 'tiembla': (0, 1.6, -.6, 1)[i], 'ondea': (0, 2, 1, -1.5)[i]}[end] if n > 1 else 0
            c = dict(m) if not i else {**m, 'text': {'a': 'ア', 'i': 'イ'}[m['vowel'].lower()], 'consonant': None, 'consonant_length': None}
            # Al volver a muestrear, la garganta sube o baja todo: aquí se compensa
            parts.append({**c, 'vowel': m['vowel'].lower(), 'pitch': float(np.log(hz * 2 ** ((semi + bend) / 12) / throat)), 'vowel_length': secs * share * throat / n})
            if c['consonant']: parts[-1]['consonant_length'] = (.13 if word == KAMI else .08) * throat
    q['accent_phrases'] = [{**phrase, 'moras': parts, 'accent': 2, 'pause_mora': None}]
    q.update(speedScale=1, pitchScale=0, intonationScale=1, prePhonemeLength=.03, postPhonemeLength=.08, outputSamplingRate=SR, outputStereo=False)
    x, _ = sf.read(io.BytesIO(post(f'/synthesis?speaker={style}&enable_interrogative_upspeak=false', q)))
    return np.interp(np.arange(0, len(x) - 1, throat), np.arange(len(x)), x)


def full(x, rng):
    """La boca llena: la comida tapa los agudos, los carrillos resuenan y la mandíbula abre y cierra al masticar"""
    t = np.arange(len(x)) / SR
    jaw = .5 - .5 * np.cos(2 * np.pi * t / .2)  # a 5 bocados por segundo, como el dibujo
    band = lambda lo, hi, y: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), y)
    shut = sosfilt(butter(2, 850, 'low', fs=SR, output='sos'), x)
    ajar = sosfilt(butter(2, 3200, 'low', fs=SR, output='sos'), x)
    cheeks = band(230, 520, x)
    # Ni la «sh» ni lo que distingue la «i» de la «u» se tapan del todo: si no, no se entiende
    clear = band(1800, 7500, x)
    y = shut * (1 - jaw) * .7 + ajar * (.45 + .55 * jaw) + .3 * cheeks
    # La misma claridad para todos: unas voces traen mucho siseo y otras casi nada
    y += clear * .3 * np.sqrt(np.mean(y ** 2) / np.mean(clear ** 2))
    # Saliva y arroz: chasquidos flojos en cada bocado
    for b in np.arange(.06, len(x) / SR - .12, .2):
        n = int(.07 * SR); k = np.arange(n) / SR; i = int((b + rng.uniform(-.015, .015)) * SR)
        smack = band(500, 2600, rng.standard_normal(n)) * np.exp(-((k - .02) / .012) ** 2)
        y[i:i + n] += smack[:len(y) - i] * np.abs(x).max() * .16
    return y


def save(art):
    rng = np.random.default_rng(sum(map(ord, art)))
    x = full(speak(*CAST[art]), rng)
    x = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), x)
    # Mismo volumen para todos, medido donde más se oye: los graves no cuentan tanto en un altavoz de móvil
    heard = sosfilt(butter(1, 350, 'high', fs=SR, output='sos'), x)
    frames = np.sqrt(np.mean(heard[:len(x) // 882 * 882].reshape(-1, 882) ** 2, 1)); loud = frames[frames > frames.max() * .2]
    x = x * .13 / np.sqrt(np.mean(loud ** 2))
    x = np.tanh(x / .85) * .85
    n = len(x); x *= np.interp(np.arange(n), [0, .01 * SR, n - .06 * SR, n], [0, 1, 1, 0])
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-ac', '1', '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', str(OUT / f'{art}.m4a')], check=True)
    print(f'{art:11}{n / SR:5.2f} s  pico {np.abs(x).max():.2f}  {(OUT / f"{art}.m4a").stat().st_size // 1024} KB')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for art in sys.argv[1:] or CAST: save(art)
