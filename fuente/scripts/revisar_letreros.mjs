// Comprueba content/letreros.txt y cuántas ilustraciones y letreros lleva cada test. Desde fuente/: node scripts/revisar_letreros.mjs
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'vite'
const mem = {}
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v }, removeItem: (k) => { delete mem[k] } }
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(`/src/${f}.ts`)
const L = await load('lib/signs'), E = await load('lib/engine'), M = await load('lib/mix'), P = await load('lib/placement'), { isIllustrated, minPics, picturesOf } = await load('lib/visual')
const { TOPICS } = await load('data/topics/index'), { KANA, KANA_GROUPS } = await load('data/kana'), { KANJI } = await load('data/kanji'), { VOCAB } = await load('data/vocab')
const { toPlain } = await vite.ssrLoadModule('/src/lib/furigana.tsx')
let bad = 0
const err = (...x) => { if (bad++ < 40) console.log('✗', ...x) }

const all = L.signs(), seen = new Set(), inVocab = new Set(VOCAB.filter((w) => w.src !== 'N4').flatMap((w) => L.signsOf(w.jp, w.es)))
const listed = new Function(`${readFileSync('public/sw.js', 'utf8').split("self.addEventListener('install'")[0]}; return SIGNS`)()
for (const s of all) {
  if (seen.has(s.word)) err('repetida', s.word)
  seen.add(s.word)
  if (!s.es) err('sin traducción', s.word)
  if (!existsSync(`public/scenes/${s.id}.webp`)) err('sin imagen', s.id, s.word)
  if (!listed.includes(`./scenes/${s.id}.webp`)) err('falta en sw.js', s.id)
  if (s.kanji && !KANJI.some((k) => k.ex.some((e) => toPlain(e.jp) === s.word))) err('no es un ejemplo de ningún kanji', s.word)
}
if (listed.length !== all.length) err('sw.js lista', listed.length, 'y hay', all.length)
console.log(all.length, 'letreros,', inVocab.size, 'de palabras del vocabulario. Fuera del vocabulario:', all.filter((s) => !s.kanji && !inVocab.has(s)).map((s) => s.word).join(' '))
console.log('Kana sin letrero propio:', KANA.filter((k) => !L.signsWithKana(k.k).length).map((k) => k.k).join(' '))
console.log('Kanji sin letrero:', KANJI.filter((k) => !all.some((s) => s.kanji && k.ex.some((e) => toPlain(e.jp) === s.word))).map((k) => k.k).join(' ') || '-')

const kinds = new Map(), rows = []
function see(name, make, times = 12, free = false) {
  let pics = 0, signs = 0, n = 0
  for (let i = 0; i < times; i++) {
    const acts = make(), mine = acts.filter(L.isSign), drawn = acts.filter(isIllustrated)
    n += acts.length; pics += drawn.length; signs += mine.length
    if (!free && drawn.length < minPics(acts.length)) err(name, 'ilustradas', drawn.length, 'de', acts.length)
    if (!free && !name.startsWith('repaso') && mine.length < L.minSigns(acts.length)) err(name, 'letreros', mine.length, 'de', acts.length)
    const used = acts.flatMap(picturesOf)
    if (new Set(used).size < used.length) err(name, 'repite una ilustración')
    for (const a of mine) {
      kinds.set(a.label, (kinds.get(a.label) ?? 0) + 1)
      const said = a.kind === 'match' ? a.cards : a.options.map((o) => o.text)
      if (new Set(said).size !== said.length) err(name, 'opciones iguales', said.join(' / '))
      if (!a.means?.length || (a.kind === 'choice' && a.options.some((o) => !o.correct && !o.why))) err(name, 'sin traducción o sin explicar', a.label)
    }
  }
  rows.push(`${name}: ${Math.round((100 * pics) / n)}% ilustradas, ${Math.round((100 * signs) / n)}% letreros`)
}
for (const n of [6, 12]) {
  for (const g of KANA_GROUPS) see(`${g.id} (${n})`, () => E.buildKanaTest(KANA.filter((k) => k.group === g.id), n))
  for (const g of new Set(KANJI.map((k) => k.group))) see(`kanji ${g} (${n})`, () => E.buildKanjiTest(KANJI.filter((k) => k.group === g), n))
  for (const t of TOPICS) see(`${t.id} (${n})`, () => M.buildSubsTest(t.subtopics.slice(0, 1), n), 3, t.level === 'viaje')
  for (const c of new Set(VOCAB.map((w) => w.cat))) see(`voc ${c} (${n})`, () => M.buildVocabTest(VOCAB.filter((w) => w.cat === c), n), 3)
  see(`repaso (${n})`, () => E.buildReviewTest(['vocab', 'kana', 'kanji'].flatMap((src) => (src === 'vocab' ? VOCAB : src === 'kana' ? KANA : KANJI).slice(5, 15).map((x) => ({ src, id: x.id ?? x.k }))), n))
}
see('examen N5', () => M.buildExam('N5'), 4); see('examen N4', () => M.buildExam('N4'), 4); see('prueba de nivel', () => P.placementTest().activities, 4)
console.log(rows.join('\n'))
for (const [k, n] of kinds) console.log(n, k)
console.log(bad ? `${bad} errores` : 'Todo bien')
await vite.close()
process.exit(bad ? 1 : 0)
