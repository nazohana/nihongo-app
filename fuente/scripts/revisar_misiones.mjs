// Simula meses de cambios de misión y comprueba que siempre salen tres, sin repetir ni volver antes de tiempo. Desde fuente/: node scripts/revisar_misiones.mjs
import { createServer } from 'vite'
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { missionsOf, swapFor, REST } = await load('/src/lib/missions.ts')
const { getState } = await load('/src/lib/store.ts')
const { addDays } = await load('/src/lib/badges.ts')
const { topicsOf } = await load('/src/data/topics/index.ts')
let bad = 0, swaps = 0, none = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const kinds = (s, w) => missionsOf(s, w).map((m) => m.kind)
for (let run = 0; run < 60; run++) {
  const s = structuredClone(getState()), out = new Map(), chance = [1, .5, .2][run % 3]
  // En la mitad, la Ruta se acaba a mitad de camino: desaparece la misión de superar una ruta
  const end = run % 2 ? 5 : 99
  for (let i = 0, w = '2026-12-28'; i < 16; i++, w = addDays(w, 7)) {
    if (i === end) for (const t of topicsOf('N5')) { s.completed[t.id] = 100; for (const x of t.subtopics) s.completed[x.id] = 100 }
    for (let n = 0; ; n++) {
      const list = kinds(s, w)
      if (list.length !== 3 || new Set(list).size !== 3 || (list.includes('zona') && list.includes('practicas'))) err(run, w, 'mal', list)
      for (const k of list) if (out.has(k) && w <= addDays(out.get(k), 7 * REST)) err(run, w, 'vuelve', k, out.get(k))
      const can = list.map((k) => [k, swapFor(s, w, k)]).filter((x) => x[1])
      if (!can.length) { none++; break }
      if (Math.random() > chance) break
      const [k, { mission, key }] = can[Math.floor(Math.random() * can.length)]
      s.pearls[key] = -25; out.set(k, w); swaps++
      const now = kinds(s, w)
      if (now[list.indexOf(k)] !== mission.kind) err(run, w, 'no sale la nueva', k, mission.kind, now)
      if (n > 9) { err('no acaba'); break }
    }
  }
}
// La misma misión cambiada en dos dispositivos, y dos por la misma
const s = structuredClone(getState()), w = '2026-12-28', [a, b] = kinds(s, w), spare = swapFor(s, w, a).mission.kind
s.pearls[`compra/mision/${w}/1/${a}/${spare}`] = s.pearls[`compra/mision/${w}/1/${b}/${spare}`] = -25
const both = kinds(s, w)
if (both.length !== 3 || new Set(both).size !== 3 || both.includes(a) || both.includes(b)) err('dos dispositivos', both)
console.log(bad ? `${bad} errores` : 'Todo bien', { swaps, 'semanas sin más cambios': none })
await vite.close()
process.exit(bad ? 1 : 0)
