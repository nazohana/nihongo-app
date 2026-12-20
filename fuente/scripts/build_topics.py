"""Convierte content/tNN.txt (formato compacto) en src/data/topics/tNN.ts.

Formato:
  @topic id|título|jp[|optional]
  @intro            (texto en mini-markdown hasta la siguiente @)
  @sub título
  @theory           (mini-markdown)
  = frase jp | traducción     (nuevo ítem; el hueco va entre [ ])
  b opción incorrecta | por qué
  t frase jp trampa | por qué
  e traducción trampa | por qué
"""
import json, sys, re, pathlib
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
topic = None; mode = None; buf = []; cur_sub = None; cur_item = None
def flush():
    global buf, mode
    txt = '\n'.join(buf).strip()
    if mode == 'intro': topic['intro'] = txt
    elif mode == 'theory': cur_sub['theory'] = txt
    buf = []; mode = None
for raw in src.read_text().split('\n'):
    line = raw.rstrip()
    if line.startswith('@topic'):
        flush(); p = line[7:].split('|')
        topic = {'id': p[0], 'title': p[1], 'jp': p[2], 'intro': '', 'subtopics': []}
        if len(p) > 3: topic['optional'] = True
    elif line.startswith('@intro'): flush(); mode = 'intro'
    elif line.startswith('@sub'):
        flush(); n = len(topic['subtopics']) + 1
        cur_sub = {'id': f"{topic['id']}s{n}", 'title': line[5:].strip(), 'theory': '', 'items': []}
        topic['subtopics'].append(cur_sub)
    elif line.startswith('@theory'): flush(); mode = 'theory'
    elif mode and not line.startswith('= '): buf.append(line)
    elif line.startswith('= '):
        flush()
        jp, es = [x.strip() for x in line[2:].split(' | ', 1)]
        n = len(cur_sub['items']) + 1
        cur_item = {'id': f"g{topic['id'][1:]}{len(topic['subtopics'])}{n:02d}", 'jp': jp, 'es': es}
        cur_sub['items'].append(cur_item)
    elif line[:2] in ('b ', 't ', 'e '):
        a, why = [x.strip() for x in line[2:].split(' | ', 1)]
        k = {'b': 'blank', 't': 'traps', 'e': 'esTraps'}[line[0]]
        f = {'b': 't', 't': 'jp', 'e': 'es'}[line[0]]
        cur_item.setdefault(k, []).append({f: a, 'why': why})
    elif line.strip(): raise SystemExit(f'Línea no reconocida: {line}')
flush()
for s in topic['subtopics']:
    for it in s['items']:
        if it.get('blank') and not re.search(r'\[.*\]', it['jp']): raise SystemExit(f"Falta [ ] en {it['jp']}")
var = topic['id']
out.write_text(f"import type {{ Topic }} from '../../lib/types'\n\n// Generado desde content/{src.name} con scripts/build_topics.py\nexport const {var}: Topic = " + json.dumps(topic, ensure_ascii=False, indent=1) + "\n")
print(var, len(topic['subtopics']), sum(len(s['items']) for s in topic['subtopics']))
