// Comprueba las historietas y secuencias de las zonas de la Ruta (src/data/zoneScenes.ts y las de Nagano). Desde fuente/: node scripts/revisar_zonas.mjs
import { createServer } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { STORIES, TEXTS } = await load('/src/data/scenes.ts')
const { ZONES } = await load('/src/data/route.ts')
const { tokenize } = await load('/src/lib/words.ts')
const { sceneById, storyFor, sequenceFor } = await load('/src/lib/visual.ts')
const { TOPICS } = await load('/src/data/topics/index.ts')
const sw = readFileSync('public/sw.js', 'utf8')
let bad = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const plain = (s) => s.replace(/\{[^}]*\}/g, '')
const unknown = new Map()
/** Todos los kanji con su lectura y, si `words`, todas las palabras en el diccionario */
function text(id, jp, words = true) {
  if (/[一-龯々](?![一-龯々]*\{)/.test(jp)) err(id, 'kanji sin lectura:', jp)
  if (words) for (const t of tokenize(jp)) if (!t.entry && /[ぁ-んァ-ヶ一-龯]/.test(t.text ?? '')) unknown.set(t.text, id)
}
const pic = (id, x) => { if (!existsSync(`public/scenes/${x}.webp`)) err(id, 'no existe', x); if (!sw.includes(`"${x}"`)) err(id, 'falta en sw.js', x) }
const zones = ZONES.map((z) => (z.id === 'nagano' ? 'rana' : z.id))
const mine = (list, img) => list.filter((x) => zones.some((z) => img(x).startsWith(`${z}-`)))
const stories = mine(STORIES, (x) => x.panels[0]), texts = mine(TEXTS, (x) => x.steps[0])
const ids = [...STORIES, ...TEXTS].map((x) => x.id)
if (new Set(ids).size !== ids.length) err('ids repetidos', ids.filter((x, i) => ids.indexOf(x) !== i))
for (const s of stories) {
  s.panels.forEach((p) => pic(s.id, p))
  for (const q of s.questions) {
    text(s.id, q.q); text(s.id, q.a); q.wrong.forEach((w) => { text(s.id, w.jp, false); text(s.id, w.why, false) })
    const all = [q.a, ...q.wrong.map((w) => w.jp)].map(plain)
    if (all.length !== 4 || new Set(all).size !== 4) err(s.id, 'opciones', all)
  }
  if (!sceneById(s.id)) err(s.id, 'no se monta')
}
for (const t of texts) {
  t.steps.forEach((p) => pic(t.id, p)); text(t.id, t.jp)
  if (new Set(t.steps).size !== 4) err(t.id, 'viñetas repetidas')
  if (!sceneById(t.id)) err(t.id, 'no se monta')
}
for (const z of ZONES.filter((x) => TOPICS.some((t) => t.id === x.topic))) for (const s of TOPICS.find((t) => t.id === z.topic).subtopics.filter((x) => /s\d$/.test(x.id))) {
  const n = stories.filter((x) => x.subs.includes(s.id)).length, m = texts.filter((x) => x.subs.includes(s.id)).length
  if (!n || !m) err(z.id, s.id, 'sin', n ? 'secuencia' : 'historieta')
}
console.log(stories.length, 'historietas,', stories.flatMap((s) => s.questions).length, 'preguntas y', texts.length, 'secuencias')
if (unknown.size) console.log('Sin significado en el diccionario:', [...unknown].map((x) => x.join(' ← ')).join(' · '))
console.log(bad ? `${bad} fallos` : 'Todo bien')
await vite.close()
process.exit(bad ? 1 : 0)
