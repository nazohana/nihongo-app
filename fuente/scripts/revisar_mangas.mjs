// Comprueba content/mangas.txt, sus páginas y que salgan en los tests con su nivel. Desde fuente/: node scripts/revisar_mangas.mjs
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'
const mem = {}
globalThis.window ??= { addEventListener() {} }
globalThis.document ??= { addEventListener() {}, visibilityState: 'visible', documentElement: { style: {} } }
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(`/src/${f}`)
const { mangas, mangaFor, swapManga } = await load('lib/mangas.ts'), { tokenize } = await load('lib/words.ts'), { TOPICS } = await load('data/topics/index.ts')
const { TOPIC_WORDS } = await load('data/vocab.ts'), { toPlain } = await load('lib/furigana.tsx')
const { textActivity, describeText } = await load('lib/comprehension.ts'), { buildSubsTest, focusOf } = await load('lib/mix.ts'), { isIllustrated, minPics } = await load('lib/visual.ts'), { getState } = await load('lib/store.ts')
const errors = [], unknown = new Map(), later = [], sw = readFileSync('public/sw.js', 'utf8').match(/const MANGA = .*/)[0], ids = new Set()
const firstTopic = new Map()
for (const t of Object.keys(TOPIC_WORDS).sort()) for (const w of TOPIC_WORDS[t]) if (!firstTopic.has(toPlain(w.jp))) firstTopic.set(toPlain(w.jp), +t.slice(1))
for (const m of mangas()) {
  const bad = (x) => errors.push(`${m.id}: ${x}`)
  if (ids.has(m.id)) bad('id repetido')
  ids.add(m.id)
  if (!(m.level >= 1 && m.level <= 23) || !m.topics.every((x) => TOPICS.some((t) => t.id === x))) bad('tema no válido')
  if (!existsSync(`public/manga/h-${m.id}.webp`)) bad('falta la página: python3 scripts/mangas.py ' + m.id)
  if (!sw.includes(`'${m.id}'`)) bad('falta en MANGA, de public/sw.js')
  if (m.cells.length !== 4 || m.cells.some((c) => c.box?.length !== 4 || !c.alt || !(c.lines.length + c.sounds.length))) bad('no tiene 4 viñetas completas')
  if (m.asks.length < 2) bad('faltan preguntas')
  for (const q of m.asks) if (q.options.length < 3 || q.options.length > 4 || q.options.filter((o) => o.correct).length !== 1 || new Set(q.options.map((o) => o.text)).size !== q.options.length || !q.why) bad(`opciones o explicación: ${q.q}`)
  for (const l of [...m.cells.flatMap((c) => c.lines), ...m.asks.map((q) => ({ jp: q.why, es: '-' }))]) {
    if (!l.jp || !l.es) bad('falta un texto o su traducción')
    if (/[\u3400-\u9fff々]/.test(l.jp.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(`kanji sin lectura: ${l.jp}`)
    for (const t of tokenize(l.jp)) {
      if (t.word && !t.entry && !t.name) unknown.set(t.text, `${m.id}: ${l.jp}`)
      const at = t.entry && firstTopic.get(toPlain(t.entry.jp))
      if (at > m.level) later.push(`${m.id} (tema ${m.level}): ${toPlain(t.entry.jp)}, del tema ${at}`)
    }
  }
  const again = textActivity(`manga:${m.id}`)
  if (again?.manga !== m.id || !describeText(`manga:${m.id}`).jp) bad('no vuelve en Repaso')
}
if (unknown.size) console.log('Palabras sin significado (añádelas a src/data/glosario.ts):\n' + [...unknown].map(([w, x]) => `  ${w} (${x})`).join('\n'))
if (later.length) console.log('Palabras de un tema posterior (una o dos por historia como mucho):\n' + [...new Set(later)].map((x) => '  ' + x).join('\n'))

// Nunca una de un tema más avanzado, ni dos veces la misma, y los tests siguen completos cuando ya no queda ninguna
const level = new Map(mangas().map((m) => [m.id, m.level])), seen = []
let tests = 0
for (const n of [6, 12]) for (const t of TOPICS.filter((x) => x.id !== 't00')) for (const s of t.subtopics) if (s.items.length || s.words) {
  getState().log = { x: [tests, 0, 0, 0, 0] }
  const acts = buildSubsTest([s], n), mine = acts.filter((a) => a.kind === 'manga')
  tests++
  seen.push(...mine.map((a) => a.manga))
  if (acts.length !== n) errors.push(`${s.id}: ${acts.length} preguntas de ${n}`)
  if (acts.filter(isIllustrated).length < minPics(n)) errors.push(`${s.id}: pocas ilustradas con ${n}`)
  if (mine.some((a) => level.get(a.manga) > +t.id.slice(1))) errors.push(`${s.id}: manga demasiado avanzado`)
}
if (new Set(seen).size !== seen.length) errors.push('una historia se repite')
if (mangaFor(focusOf(TOPICS.at(-1).subtopics)) || swapManga('dragon', [])) errors.push('sale una ya vista')
console.log(`${ids.size} historias; en ${tests} tests han salido ${seen.length}, cada una una vez`)
for (const e of new Set(errors)) console.error('✗ ' + e)
await vite.close()
process.exit(errors.length ? 1 : 0)
