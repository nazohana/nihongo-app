"""Graba la escucha del Test JLPT (kadai, pointo, hatsuwa y sokuji de src/data/jlpt/n5.ts y n4.ts), con una persona distinta para cada personaje
y otra para quien narra: un audio por pregunta en public/jlpt/ y, en src/data/jlpt/audio.ts, dónde empieza y acaba cada parte.
Diálogos: situación, cada frase y la pregunta. Los demás: enunciado, opciones en el orden del banco y los números para decirlas barajadas.
Las voces y VOICEVOX ENGINE, como en scripts/conversaciones.py. Uso: python3 scripts/voces_jlpt.py [id…]   (sin ids, solo las nuevas o cambiadas)"""
import hashlib, json, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from conversaciones import ROOT, SR, VOICES, say

GAP = .45
#        quien narra, mujer, hombre: se turnan de una pregunta a la siguiente. Su crédito está en components/Terms.tsx
CASTS = [dict(n='m2', f='f2', m='m1'), dict(n='f2', f='f1', m='m2')]
NUMBERS = ['一{いち}。', '二{に}。', '三{さん}。']

def questions():
    js = "Promise.all(['n5','n4'].map((l)=>import(`./src/data/jlpt/${l}.ts`))).then(([a,b])=>console.log(JSON.stringify({N5:a.N5,N4:b.N4})))"
    banks = json.loads(subprocess.run(['node', '--no-warnings', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    for lv, bank in banks.items():
        for kind in ('kadai', 'pointo', 'hatsuwa', 'sokuji'):
            for i, e in enumerate(bank[kind]):
                if kind in ('kadai', 'pointo'): said = [('n', e['scene']), *((l[0], l[2:]) for l in e['lines']), ('n', e['q'])]
                else: said = [('f' if kind == 'sokuji' else 'n', e[0]), *(('m', o) for o in e[1]), *(('n', n) for n in NUMBERS)]
                yield f'{lv}-{kind}-{i}', [(CASTS[i % 2][who], jp) for who, jp in said]

def record(item):
    id, said = item
    wav, at = [np.zeros(int(.1 * SR))], []
    for voice, jp in said:
        x, start = say(jp, VOICES[voice]), sum(map(len, wav)) / SR
        at.append([round(start, 2), round(start + len(x) / SR, 2)])
        wav += [x, np.zeros(int(GAP * SR))]
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, np.concatenate(wav), SR)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f.name, '-c:a', 'aac', '-b:a', '32k', '-movflags', '+faststart', str(ROOT / f'public/jlpt/{id}.m4a')], check=True)
    print(id, flush=True)
    return at

if __name__ == '__main__':
    ts, only = ROOT / 'src/data/jlpt/audio.ts', set(sys.argv[1:])
    old = json.loads(ts.read_text().split(' = ', 1)[1]) if ts.exists() else {}
    (ROOT / 'public/jlpt').mkdir(exist_ok=True)
    key = lambda said: hashlib.sha256('\n'.join(f'{v}:{jp}' for v, jp in said).encode()).hexdigest()[:12]
    every = dict(questions())
    todo = {id: said for id, said in every.items() if id in only or old.get(id, {}).get('key') != key(said)}
    with ThreadPoolExecutor(3) as pool: new = dict(zip(todo, pool.map(record, todo.items())))
    out = {id: dict(key=key(said), t=new[id]) if id in new else old[id] for id, said in every.items()}
    body = ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in out.items())
    ts.write_text('// Generado por scripts/voces_jlpt.py: no editar a mano.\nexport const JLPT_AUDIO: Record<string, { key: string; t: number[][] }> = {\n' + body + '\n}\n')
