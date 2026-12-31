"""Graba las conversaciones de content/conversaciones.txt: un audio por conversación en public/talks/ y, en src/data/talkAudio.ts,
dónde empieza y acaba cada nota de voz, su onda y la huella de su texto (para saber si hay que volver a grabarla).
Antes hay que tener VOICEVOX ENGINE en marcha en el puerto 50021 (github.com/VOICEVOX/voicevox_engine).
Uso: pip install soundfile numpy; python3 scripts/conversaciones.py [id…]   (sin ids, solo las nuevas o cambiadas)
Las voces se pueden usar gratis citando su crédito, «VOICEVOX:nombre», que la app enseña en los términos (components/Terms.tsx)."""
import hashlib, io, json, re, subprocess, sys, tempfile, unicodedata
from pathlib import Path
from urllib.parse import quote
from urllib.request import ProxyHandler, Request, build_opener
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
ENGINE, SR = 'http://127.0.0.1:50021', 24000
VOICES = dict(f1=2, f2=9, m1=11, m2=13)  # 四国めたん, 波音リツ, 玄野武宏, 青山龍星
SPEED, GAP, BARS = .92, .4, 22
FURI = re.compile(r'([\u3400-\u9fff々]+)\{([^}]+)\}')
plain = lambda s: FURI.sub(r'\1', s).replace(' ', '')
kana = lambda s: FURI.sub(r'\2', s).replace(' ', '')

def call(path, body=None):
    req = Request(ENGINE + path, b'' if body is None else json.dumps(body).encode(), {'Content-Type': 'application/json'})
    return build_opener(ProxyHandler({})).open(req).read()

ROWS = {'ア': 'アカガサザタダナハバパマヤラワャァ', 'イ': 'イキギシジチニヒビピミリィ', 'ウ': 'ウクグスズツヌフブプムユルュゥ', 'エ': 'エケゲセゼテデネヘベペメレェ', 'オ': 'オコゴソゾトドノホボポモヨロョォ'}
VOWEL = {c: v for v, cs in ROWS.items() for c in cs}
def sound(s):
    """Cómo suena, para comparar: vocales largas iguales y は, へ y を de partícula como ワ, エ y オ."""
    s = ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in unicodedata.normalize('NFKC', s))
    out = ''
    for c in s.translate(str.maketrans('ヲヅヂハヘ', 'オズジワエ')):
        if not ('ァ' <= c <= 'ヶ' or c == 'ー'): continue
        v = VOWEL.get(out[-1]) if out else None
        out += v if v and (c == 'ー' or (c == 'イ' and v == 'エ') or (c == 'ウ' and v == 'オ')) else c
    return out

def say(jp, voice):
    # Con kanji entona mejor; si no los lee como dice el furigana, se le da en kana
    for text in (plain(jp), kana(jp)):
        q = json.loads(call(f'/audio_query?speaker={voice}&text={quote(text)}'))
        read = ''.join(m['text'] for p in q['accent_phrases'] for m in p['moras'])
        if sound(read) == sound(kana(jp)): break
    else: print('  ✗ se lee distinto:', kana(jp), '→', read)
    if text != plain(jp): print('  en kana:', jp)
    q.update(speedScale=SPEED, intonationScale=1.1, prePhonemeLength=.05, postPhonemeLength=.08, outputSamplingRate=SR, outputStereo=False)
    x, sr = sf.read(io.BytesIO(call(f'/synthesis?speaker={voice}', q)))
    assert sr == SR
    loud = np.abs(x) > np.abs(x).max() * .05
    return np.clip(x * .1 / np.sqrt(np.mean(x[loud] ** 2)), -.95, .95)

def talks():
    out = []
    for l in (ROOT / 'content/conversaciones.txt').read_text().splitlines():
        if l.startswith('@'): out.append(dict(id=l[1:].split('|')[0], who={}, lines=[]))
        elif m := re.match(r'([AB])\|[^|]+\|(\w\d)$', l): out[-1]['who'][m[1]] = m[2]
        elif m := re.match(r'([AB]): (.+?) \| ', l): out[-1]['lines'].append((out[-1]['who'][m[1]], m[2]))
    return out

if __name__ == '__main__':
    ts, only = ROOT / 'src/data/talkAudio.ts', set(sys.argv[1:])
    old = json.loads(ts.read_text().split(' = ', 1)[1]) if ts.exists() else {}
    (ROOT / 'public/talks').mkdir(exist_ok=True)
    out = {}
    for t in talks():
        key = hashlib.sha256('\n'.join(f'{v}:{jp}' for v, jp in t['lines']).encode()).hexdigest()[:12]
        if t['id'] in old and old[t['id']]['key'] == key and t['id'] not in only: out[t['id']] = old[t['id']]; continue
        print(t['id'])
        wav, at, waves = [np.zeros(int(.1 * SR))], [], []
        for v, jp in t['lines']:
            x, start = say(jp, VOICES[v]), sum(map(len, wav)) / SR
            at.append([round(start, 2), round(start + len(x) / SR, 2)])
            peaks = np.array([np.sqrt(np.mean(p ** 2)) for p in np.array_split(x, BARS)])
            waves.append(''.join(str(int(n)) for n in np.clip(np.round(peaks / peaks.max() * 9), 1, 9)))
            wav += [x, np.zeros(int(GAP * SR))]
        with tempfile.NamedTemporaryFile(suffix='.wav') as f:
            sf.write(f.name, np.concatenate(wav), SR)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'aac', '-b:a', '40k', '-movflags', '+faststart', str(ROOT / f"public/talks/{t['id']}.m4a")], check=True)
        out[t['id']] = dict(key=key, t=at, wave=waves)
    body = ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in out.items())
    ts.write_text('// Generado por scripts/conversaciones.py: no editar a mano.\nexport const TALK_AUDIO: Record<string, { key: string; t: number[][]; wave: string[] }> = {\n' + body + '\n}\n')
