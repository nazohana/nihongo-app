// Comprueba las fichas de teoría (content/teoria.txt), que ninguna lección se quede sin ellas y dónde salen en los tests. Desde fuente/: node scripts/revisar_teoria.mjs
import { createServer } from 'vite'

globalThis.window ??= {}
globalThis.document ??= { addEventListener() {}, documentElement: { style: {}, classList: { toggle() {} } } }
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { theories, theorySection, withTheory, theoryOf } = await load('/src/lib/theory.ts')
const { TOPICS, topicsOf } = await load('/src/data/topics/index.ts')
const { VOCAB_CATS } = await load('/src/data/vocab.ts')
const { KANA_GROUPS } = await load('/src/data/kana.ts')
const { KANJI_GROUPS } = await load('/src/data/kanji.ts')
const { reelFilters } = await load('/src/lib/reelFilters.ts')
const { subTest, topicTest, appExam } = await load('/src/lib/lesson.ts')
const { DRILLS, drills, makeDrill } = await load('/src/lib/drills.ts')
const { Asked } = await load('/src/lib/engine.ts')
const { cardPills } = await load('/src/lib/routeReels.ts')
const { toPill } = await load('/src/lib/pillTests.ts')
const { ROUTE_TOPICS } = await load('/src/data/kanaRoute.ts')
const { ZONES } = await load('/src/data/route.ts')
const { stepsOf } = await load('/src/lib/route.ts')
const errors = [], bad = (...x) => errors.push(x.join(' '))

const subs = TOPICS.flatMap((t) => t.subtopics.map((s) => s.id)), groups = [...KANA_GROUPS.map((g) => g.id), ...KANJI_GROUPS.map((g) => 'kanji-' + g.id)], cats = VOCAB_CATS.map((c) => 'voc-' + c.id)
const valid = new Set([...subs, ...groups, ...cats, 'hira', 'kata', 'kanji', 'verbos', 'adjetivos', 'contadores', 'expresion', 'escucha', 'historia', 'cultura', 'cancion'])
const list = theories(), ids = new Set(), has = (tag) => list.filter((t) => t.tags.includes(tag))
/** Los que hablan de un kanji o de sus piezas los enseñan sueltos */
const bare = (t) => t.tags.some((x) => x.startsWith('kanji')) || /^(Adjetivo|〜者)/.test(t.title)
for (const t of list) {
  if (ids.has(t.id)) bad(t.id, 'repetida'); ids.add(t.id)
  for (const x of t.tags) if (!valid.has(x)) bad(t.id, 'etiqueta desconocida:', x)
  if (/undefined|· $/.test(theorySection(t))) bad(t.id, 'sin sección')
  if (t.examples.length !== 2 || t.examples.some((e) => !e.jp || !e.es)) bad(t.id, 'tiene que llevar dos ejemplos')
  const plain = t.text.replace(/\{[^}]*\}/g, '')
  if (plain.length < 60 || plain.length > 230) bad(t.id, plain.length, 'letras')
  if (!/[.?!…？]$/.test(t.text)) bad(t.id, 'sin punto final')
  for (const s of [t.title, t.text, ...t.examples.map((e) => e.jp)]) if (!bare(t) && /[\u3400-\u9fff々]/.test(s.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(t.id, 'kanji sin lectura:', s)
  for (const e of t.examples) if (/[\u3400-\u9fff々]/.test(e.jp.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(t.id, 'kanji sin lectura:', e.jp)
}
for (const x of cats) if (has(x).length < 2) bad(x, 'con menos de dos')
for (const x of [...subs, ...groups]) if (!has(x).length) bad(x, 'sin ninguna')
for (const { id } of reelFilters()) { const n = new Set(Array.from({ length: 300 }, () => theoryOf([id], [])?.id)); if (n.has(undefined) || n.size < 6) bad('filtro', id, n.size) }

// Con qué se practica cada una en su sitio: dos preguntas distintas, también en los Reels
const TELL = /^(historia|cultura|cancion|escucha|expresion)$/, without = [], noReel = []
for (const t of list) {
  if (TELL.test(t.tags[0])) continue
  for (const scope of t.tags.filter((x) => subs.includes(x) || groups.includes(x) || (cats.includes(x) && !t.tags.some((y) => subs.includes(y))))) for (const reels of /^t(0[1-9]|1[0-3])/.test(scope) ? [false, true] : [false]) {
    const asked = new Asked()
    for (let i = 0; i < DRILLS; i++) {
      const a = makeDrill(t, scope, asked, false, reels ? (x) => !!toPill(x, '') : undefined)
      if (!a) { (reels ? noReel : without).push(`${t.title} (${scope}: ${i})`); break }
      if (!drills(t, a, scope)) bad(t.id, scope, 'no la practica:', a.kind, a.label, a.prompt ?? '')
    }
  }
}

// Dónde salen: con su lección, nunca al principio ni al final, y detrás las dos que la practican
const check = (spec, own = spec.scope.slice(0, 3)) => {
  const { activities, notes } = withTheory(spec), total = spec.activities.length
  if (activities.length !== total) bad(spec.scope, 'cambia de largo')
  if (!notes.some((x) => x.at)) bad(spec.scope, 'test sin teoría')
  for (const { at, note } of notes) {
    if (note.letters) continue
    if (at < 1 || at > total - DRILLS) bad(spec.scope, 'mal sitio', at, 'de', total)
    if (own && !note.tags.some((x) => x.startsWith(own))) bad(spec.scope, 'no tiene que ver:', note.id)
    for (let i = at; i < at + DRILLS; i++) if (!drills(note, activities[i], spec.scope)) bad(spec.scope, note.id, 'detrás va otra cosa:', activities[i].prompt ?? activities[i].kind)
  }
  return notes
}
for (const t of TOPICS) for (const spec of [...t.subtopics.map(subTest), topicTest(t)]) for (let i = 0; i < 3; i++) check(spec)
// Uno a medias: lo ya respondido se queda en su sitio
for (const t of topicsOf('N5')) {
  const spec = subTest(t.subtopics[1]), results = spec.activities.map((_, i) => (i < 3 ? { ok: true } : null)), { activities, notes } = withTheory({ ...spec, saved: { activities: spec.activities, results, idx: 2 } })
  if (activities.some((a, i) => i < 3 && a !== spec.activities[i]) || notes.some((x) => x.at < 3)) bad(spec.scope, 'cambia lo respondido')
}
for (const t of ROUTE_TOPICS.filter((x) => x.level === 'kana')) for (const spec of [...t.subtopics.map(subTest), topicTest(t)]) check(spec, t.id === 'k01' ? 'hira' : 'kata')
// «En ruta»
for (const t of ROUTE_TOPICS) for (const step of stepsOf(t, ZONES.find((z) => z.topic === t.id))) {
  if (step.kind === 'gift') continue
  const used = []
  const draw = cardPills(step)
  for (let i = 0; i < 2; i++) {
    const x = draw.after(used)
    if (!x) { if (!i) bad(step.id, 'sin teoría en los Reels'); break }
    used.push(x.note)
    if (x.pills.length !== DRILLS || x.pills.some((p) => !drills(x.note, p.act, step.id))) bad(step.id, x.note.id, 'en los Reels va otra cosa')
  }
}
const exam = appExam('N5'); console.log(`Práctica N5: ${check(exam, '').length} en ${exam.activities.length}`)
if (withTheory({ ...exam, jlpt: true }).notes.length) bad('sale en el Test JLPT')
console.log(`Sin dos ejercicios en los tests, ${without.length}: ${without.join(', ')}\nEn los Reels, ${noReel.length}: ${noReel.join(', ')}`)
console.log(`${list.length} fichas`)
errors.forEach((e) => console.error('✗ ' + e))
await vite.close()
process.exit(errors.length ? 1 : 0)
