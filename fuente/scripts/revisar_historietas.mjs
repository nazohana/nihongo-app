// Comprueba content/historietas.txt. Desde fuente/: node scripts/revisar_historietas.mjs
import { existsSync } from 'node:fs'
import { createServer } from 'vite'

globalThis.window ??= {}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const M = await vite.ssrLoadModule('/src/lib/stories.ts')
const { toPlain } = await vite.ssrLoadModule('/src/lib/furigana.tsx')
const { tokenize } = await vite.ssrLoadModule('/src/lib/words.ts')
const { ABOUT_MAX, SONG_ABOUT, ZONE_ABOUT } = await vite.ssrLoadModule('/src/data/about.ts')
const { SONGS } = await vite.ssrLoadModule('/src/data/songs.ts')
const { ZONES } = await vite.ssrLoadModule('/src/data/route.ts')
const errors = []
const about = (id, text) => { if (!text || text.length > ABOUT_MAX) errors.push(`${id}: descripción de ${text?.length ?? 0} caracteres`) }
for (const s of SONGS) about(s.id, SONG_ABOUT[s.id])
for (const z of ZONES) about(z.id, ZONE_ABOUT[z.id])
const unknown = new Map()
const seen = new Set()
let longest = 0

for (const st of M.stories()) {
  const bad = (m) => errors.push(`${st.id}: ${m}`)
  if (seen.has(st.id)) bad('id repetido')
  seen.add(st.id)
  about(st.id, st.about)
  if (!(st.level >= 1 && st.level <= 23)) bad('tema no válido')
  if (st.pages.length !== 4) bad(`tiene ${st.pages.length} páginas`)
  if (new Set(st.pages.map((p) => p.pic)).size !== st.pages.length) bad('repite viñeta')
  for (const p of st.pages) if (!existsSync(`public/scenes/${p.pic}.webp`)) bad(`no existe la viñeta ${p.pic}`)
  if (!st.ask || !st.quiz || st.quiz.wrong.length < 2 || !st.pages[st.quiz.page]) { bad('faltan preguntas'); continue }
  if (st.pages.filter((p) => p.jp.includes('＊')).length !== 1) bad('la ranura debe salir en una sola página')
  const lines = [...st.pages, st.ask.q, st.ask.a, st.quiz.q, st.quiz.a, ...st.quiz.wrong]
  for (const l of lines) {
    if (!l.jp || !l.es) bad('falta un texto o su traducción')
    if (l.jp.includes('＊') !== l.es.includes('＊')) bad(`ranura solo en un idioma: ${l.es}`)
    if (/[\u3400-\u9fff々]/.test(l.jp.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(`kanji sin lectura: ${l.jp}`)
  }
  const words = M.slotWords(st, true)
  if (words.length < 2 || M.slotWords(st, false).length < 3) bad('pocas palabras para la ranura')
  for (const w of words) {
    const m = M.buildComic(st, w)
    for (const p of m.pages) {
      const n = toPlain(p.jp).length
      longest = Math.max(longest, n)
      if (n > M.PAGE_MAX) bad(`página de ${n} caracteres con ${w}: ${toPlain(p.jp)}`)
      if (/\b(a|de) el\b|undefined/i.test(p.es)) bad(p.es)
    }
    if (!M.orderable(m.pages).length) { bad('ninguna frase se puede ordenar'); break }
    for (let i = 0; i < 4; i++) {
      const acts = M.comicQuiz(st, w, m)
      if (acts.length !== 5) bad(`${acts.length} preguntas`)
      for (const a of acts) if (a.kind === 'choice' && new Set(a.options.map((o) => o.text)).size !== a.options.length) bad(`respuestas repetidas: ${a.label}`)
    }
  }
  for (const l of lines) for (const t of tokenize(l.jp.replaceAll('＊', '、'))) if (t.word && !t.entry && !t.name) unknown.set(t.text, st.id)
}
console.log(`${seen.size} historias, página más larga: ${longest} caracteres`)
if (unknown.size) console.log('Palabras sin significado (añádelas a src/data/glosario.ts):', [...unknown].map(([w, id]) => `${w} (${id})`).join(', '))
errors.forEach((e) => console.error('✗ ' + e))
await vite.close()
process.exit(errors.length ? 1 : 0)
