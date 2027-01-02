// Comprueba las fichas de teoría (content/teoria.txt), que ninguna lección se quede sin ellas y dónde salen en los tests. Desde fuente/: node scripts/revisar_teoria.mjs
import { createServer } from 'vite'

globalThis.window ??= {}
globalThis.document ??= { addEventListener() {}, documentElement: { style: {}, classList: { toggle() {} } } }
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { theories, theorySection, testTheory, stepTheory, theoryOf } = await load('/src/lib/theory.ts')
const { TOPICS, topicsOf } = await load('/src/data/topics/index.ts')
const { VOCAB_CATS } = await load('/src/data/vocab.ts')
const { KANA_GROUPS } = await load('/src/data/kana.ts')
const { KANJI_GROUPS } = await load('/src/data/kanji.ts')
const { reelFilters } = await load('/src/lib/reelFilters.ts')
const { subTest, topicTest, appExam } = await load('/src/lib/lesson.ts')
const { pausesOf } = await load('/src/lib/pauses.ts')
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

// Dónde salen: con su lección, nunca al principio ni al final ni en una pausa
for (const t of topicsOf('N5')) for (const spec of [...t.subtopics.map(subTest), topicTest(t)]) {
  const notes = testTheory(spec), total = spec.activities.length
  if (!notes.length) bad(spec.scope, 'test sin teoría')
  for (const { at, note } of notes) {
    if (at < 1 || at >= total || pausesOf(total).includes(at)) bad(spec.scope, 'mal sitio', at, 'de', total)
    if (!note.tags.some((x) => x.startsWith(spec.scope.slice(0, 3)))) bad(spec.scope, 'no tiene que ver:', note.id)
  }
  if (spec.scope !== t.id && !stepTheory(spec.scope, [])?.tags.includes(spec.scope)) bad(spec.scope, 'otra lección en los Reels')
}
const exam = appExam('N5'); console.log(`Práctica N5: ${testTheory(exam).length} en ${exam.activities.length}`)
if (testTheory({ ...exam, jlpt: true }).length) bad('sale en el Test JLPT')
console.log(`${list.length} fichas`)
errors.forEach((e) => console.error('✗ ' + e))
await vite.close()
process.exit(errors.length ? 1 : 0)
