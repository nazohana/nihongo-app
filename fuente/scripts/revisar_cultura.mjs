// Comprueba content/cultura.txt y qué tema toca cada semana. Desde fuente/: node scripts/revisar_cultura.mjs [año]
import { existsSync } from 'node:fs'
import { createServer } from 'vite'

globalThis.window ??= {}
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const M = await vite.ssrLoadModule('/src/lib/mission.ts')
const { addDays, weekOf } = await vite.ssrLoadModule('/src/lib/badges.ts')
const { chunksOf } = await vite.ssrLoadModule('/src/lib/order.ts')
const { tokenize } = await vite.ssrLoadModule('/src/lib/words.ts')
const { ZONES } = await vite.ssrLoadModule('/src/data/route.ts')
const errors = []
const unknown = new Map()
const seen = new Set()

for (const t of M.themes()) {
  const bad = (m) => errors.push(`${t.id}: ${m}`)
  if (seen.has(t.id)) bad('id repetido')
  seen.add(t.id)
  if (!existsSync(`public/mision/${t.pic}.webp`)) bad(`no existe el paisaje ${t.pic}`)
  if (!t.text || t.tales.length !== 3 || t.asks.length !== 3 || t.words.length !== 5 || t.lines.length !== 3) { bad('faltan partes'); continue }
  if (t.pages.length) {
    if (t.pages.length !== 3) bad('faltan páginas de algún nivel')
    for (const p of t.pages.flat()) {
      if (!existsSync(`public/relatos/${p.pic}.webp`)) bad(`no existe el dibujo ${p.pic}`)
      if (!p.es) bad(`página sin traducción: ${p.jp}`)
    }
  } else if (ZONES.some(({ more }) => more.mission === t.id)) bad('es de una zona de la Ruta y no está por páginas')
  for (const q of t.asks) if (q.wrong.length !== 2 || new Set([q.a, ...q.wrong]).size !== 3) bad(`respuestas: ${q.q}`)
  if (new Set(t.words.map((w) => w.es)).size !== 5) bad('dos palabras con el mismo significado')
  const jps = [t.jp, ...t.words.map((w) => w.jp), ...t.lines.map((l) => l.jp)]
  for (const s of [...jps, t.text, ...t.tales, ...t.asks.flatMap((q) => [q.es, q.esA, q.q, q.a, ...q.wrong])]) if (/[\u3400-\u9fff々]/.test(s.replace(/[\u3400-\u9fff々]+\{[^}]+\}/g, ''))) bad(`kanji sin lectura: ${s}`)
  for (const l of t.lines) if (!t.words.some((w) => l.jp.includes(`[${w.jp}]`)) || !l.es) bad(`el hueco no es una de sus palabras: ${l.jp}`)
  if (!t.lines.some((l) => chunksOf(l.jp))) { bad('ninguna frase se puede ordenar'); continue }
  try { for (let i = 0; i < 6; i++) if (M.missionTest(t, i % 3).length !== 8) bad('no salen 8 actividades') } catch (e) { bad(e.message) }
  for (const s of M.textsOf(t)) for (const x of tokenize(s)) if (x.word && !x.entry && !x.name) unknown.set(x.text, t.id)
}

// Ningún tema se repite en el año y todas las semanas tienen uno de sus fechas
const first = +(process.argv[2] ?? new Date().getFullYear())
for (let y = first; y < first + 10; y++) {
  const ids = []
  for (let w = addDays(weekOf(`${y}-01-01`), weekOf(`${y}-01-01`) < `${y}-01-01` ? 7 : 0); w.startsWith(String(y)); w = addDays(w, 7)) {
    const t = M.themeOf(w)
    if (ids.includes(t.id)) errors.push(`${w}: se repite ${t.id}`)
    ids.push(t.id)
    if (y === first) console.log(w, t.title)
  }
}
console.log(`${seen.size} temas`)
if (unknown.size) console.log('Palabras sin significado (añádelas al final de cultura.txt, con «=»):', [...unknown].map(([w, id]) => `${w} (${id})`).join(', '))
errors.forEach((e) => console.error('✗ ' + e))
await vite.close()
process.exit(errors.length ? 1 : 0)
