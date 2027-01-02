// Comprueba las rutas 1 y 2 (src/data/kanaRoute.ts): que cada lección solo use letras ya vistas, y dónde se está en la Ruta según lo hecho. Desde fuente/: node scripts/revisar_alfabetos_ruta.mjs [tests por lección]
import { createServer } from 'vite'
const mem = new Map()
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) }
globalThis.window ??= Object.assign(globalThis, { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) })
globalThis.document ??= { addEventListener() {}, visibilityState: 'visible', documentElement: { dataset: {}, style: {} } }
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule('/src/' + f)
const { KANA_TOPICS, knownAt, kanaOf, completesOf } = await load('data/kanaRoute.ts')
const { KANA } = await load('data/kana.ts')
const L = await load('lib/lesson.ts'), R = await load('lib/route.ts'), M = await load('lib/modules.ts'), T = await load('lib/theory.ts'), S = await load('lib/store.ts'), E = await load('lib/engine.ts'), K = await load('lib/locks.ts'), W = await load('lib/swap.ts')
let bad = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const ALL = new Set(KANA.map((k) => k.k)), TIMES = +(process.argv[2] ?? 25)
/** Las letras de un texto; «きゃ» es una sola */
const letters = (text) => { const out = []; for (let i = 0; i < text.length; i++) { const two = text.slice(i, i + 2); if (two.length > 1 && ALL.has(two)) { out.push(two); i++ } else if (ALL.has(text[i]) || /[っッ]/.test(text[i])) out.push(text[i]) } return out }
/** Lo que hay que leer para responder: no lo que se explica después */
const shown = (a) => [a.promptLang === 'ja' ? a.prompt : '', ...(a.options ?? []).filter((o) => o.lang === 'ja').map((o) => o.text), ...(a.pairs ?? []).map((p) => p.left), ...(a.cards ?? []), ...(a.list ?? []), ...(a.game?.pieces ?? []).filter((p) => !p.img).map((p) => p.text ?? ''), a.label]
for (const topic of KANA_TOPICS) for (const sub of [...topic.subtopics, null]) {
  const id = sub?.id ?? topic.id, known = knownAt(id), kinds = {}, strange = new Set()
  let games = 0, pics = 0, own = 0, n = 0
  for (let i = 0; i < TIMES; i++) for (const size of [6, 10]) {
    const acts = E.buildKanaLesson(kanaOf(id), known, size)
    if (acts.length !== size) err(id, 'salen', acts.length, 'de', size)
    if (new Set(acts.map((a) => E.questionOf(a))).size < acts.length) err(id, 'pregunta repetida')
    games += acts.some((a) => a.kind === 'game')
    for (const a of acts) {
      n++; kinds[a.kind] = (kinds[a.kind] ?? 0) + 1; pics += !!(a.images || a.game || a.options?.some((o) => o.img))
      own += a.refs.some((r) => kanaOf(id).includes(r.id))
      for (const k of shown(a).flatMap(letters)) if (!known.has(k)) strange.add(`${k} (${a.kind}, ${a.label})`)
      if (a.kind === 'choice' && (a.options.length < 4 || a.options.filter((o) => o.correct).length !== 1)) err(id, 'opciones', JSON.stringify(a).slice(0, 200))
      if (!a.explanation && !a.means) err(id, 'sin explicación', a.label)
    }
    const other = W.swapFor(acts[0], acts, { scope: id })
    if (!other || shown(other).flatMap(letters).some((k) => !known.has(k))) err(id, 'cambio de pregunta', other && JSON.stringify(other).slice(0, 200))
  }
  if (strange.size) err(id, 'letras sin ver:', [...strange].slice(0, 6).join(' | '))
  console.log(id, L.testName(topic), sub?.title ?? '', '·', known.size, 'vistas ·', `minijuego ${Math.round(games / TIMES * 50)}% · con dibujo ${Math.round(pics / n * 100)}% · de sus letras ${Math.round(own / n * 100)}% ·`, JSON.stringify(kinds), '· fichas', T.letterNotes(id).map((x) => x.letters.length).join('+') || '-', '· completa', completesOf(id).join(' '))
}
/* Dónde se está */
const base = S.getState(), at = (o) => ({ ...base, ...o }), test = (scope, at = Date.UTC(2026, 11, 20)) => ({ at, scope, scopeTitle: '', correct: 1, total: 10, seconds: 1 })
const where = (name, o, want) => { const s = at(o), got = R.pointNow(s)?.id; (got === want ? console.log : err)(name, '→', got, got === want ? '' : `(debía ser ${want})`); return s }
const fresh = where('sin nada', {}, 'k01s1')
if (K.lessonPrices(fresh).has('t01v')) err('sin nada: la primera lección de la ruta 3 está cerrada')
if ([...K.lessonPrices(fresh).keys()].some((id) => id.startsWith('k'))) err('lecciones de las rutas 1 y 2 cerradas')
where('una lección de hiragana', { completed: { k01s1: 90 } }, 'k01s2')
where('hiragana básico en Alfabetos', { completed: { 'hira-basico': 85 } }, 'k01s5')
where('todo el hiragana en Alfabetos', { completed: { 'hira-basico': 85, 'hira-dakuten': 85, 'hira-combinado': 90 } }, 'k01')
where('test de hiragana', { completed: { k01: 80 } }, 'k02s1')
where('test de katakana', { completed: { k01: 80, k02: 85 } }, 't01v')
where('solo el test de katakana', { completed: { k02: 85 } }, 't01v')
where('ya iba por la ruta 3', { completed: { t01v: 85 } }, 't01s1')
where('la había empezado, sin aprobar', { completed: { t01v: 50 }, tests: [test('t01v')] }, 't01v')
where('la prueba sin aprobar tras salir las rutas 1 y 2', { completed: { t01v: 50 }, tests: [test('t01v', Date.UTC(2027, 1, 1))] }, 'k01s1')
where('ya iba, y repasa el hiragana con mala nota', { completed: { t01v: 85, k01s1: 20 } }, 't01s1')
where('una lección comprada de más adelante', { completed: { t05s1: 90 }, pearls: { [M.lessonKey('t05s1')]: 40 } }, 'k01s1')
where('ruta 4 superada, con su omamori', { completed: { t01: 90, t02: 90 } }, 'tema/t02')
where('N4 abierto', { unlocked: { N4: true } }, 't01v')
console.log(bad ? `${bad} problemas` : 'Todo bien')
await vite.close()
process.exit(bad ? 1 : 0)
