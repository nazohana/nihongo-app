// Simula semanas de misiones y comprueba que salen tres, que al desbloquear se suman otras tres distintas y sin hacer, y que lo cambiado hasta la v499 se conserva. Desde fuente/: node scripts/revisar_misiones.mjs
import { createServer } from 'vite'
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
globalThis.document ??= { addEventListener() {}, visibilityState: 'visible' }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const load = (f) => vite.ssrLoadModule(f)
const { missionsOf, unlockKeys } = await load('/src/lib/missions.ts')
const { getState } = await load('/src/lib/store.ts')
const { addDays } = await load('/src/lib/badges.ts')
const { topicsOf } = await load('/src/data/topics/index.ts')
let bad = 0, weeks = 0
const err = (...x) => { bad++; console.log('✗', ...x) }
const both = (k) => k.includes('zona') && k.includes('practicas')
const pick = (list) => list[Math.floor(Math.random() * list.length)]
for (let run = 0; run < 40; run++) {
  const s = structuredClone(getState())
  // En la mitad, la Ruta se acaba a mitad de camino: desaparece la misión de superar una ruta
  const end = run % 2 ? 5 : 99
  for (let i = 0, w = '2026-12-28'; i < 16; i++, w = addDays(w, 7)) {
    if (i === end) for (const t of topicsOf('N5')) { s.completed[t.id] = 100; for (const x of t.subtopics) s.completed[x.id] = 100 }
    const at = new Date(`${addDays(w, i % 7)}T12:00`).getTime()
    // Antes de desbloquear ya se había hecho de todo esa semana
    if (run % 4 > 1) for (const scope of missionsOf({ ...s, pearls: { ...s.pearls, [`compra/misiones/${w}`]: -100, [`misiones/${w}/0`]: 0 } }, w).map((m) => m.id)) s.tests.push({ scope, at: at - 1000, correct: 8, total: 10 })
    // Las dos primeras semanas, con cambios de antes
    if (i < 2 && run % 3 === 0) { const now = missionsOf(s, w).map((m) => m.kind), to = pick(['alfabeto', 'karaoke', 'historietas', 'vocabulario', 'duelo'].filter((k) => !now.includes(k))); s.pearls[`compra/mision/${w}/1/${now[0]}/${to}`] = -25 }
    const first = missionsOf(s, w)
    if (first.length !== 3 || first.some((m) => m.since !== undefined)) err(run, w, 'no son tres', first)
    s.pearls[unlockKeys(w).key] = -100; s.pearls[`misiones/${w}/${at}`] = 0
    // Otro dispositivo sin conexión, más tarde
    if (run % 5 === 0) s.pearls[`misiones/${w}/${at + 5000}`] = 0
    const all = missionsOf(s, w), more = all.slice(3), kinds = all.map((m) => m.kind)
    if (JSON.stringify(all.slice(0, 3)) !== JSON.stringify(first)) err(run, w, 'cambian las primeras')
    if (all.length !== 6 || new Set(kinds).size !== 6 || both(kinds)) err(run, w, 'mal', kinds)
    if (more.some((m) => m.since !== at)) err(run, w, 'sin su hora')
    if (more.some((m) => m.done)) err(run, w, 'nace hecha', more)
    const one = more.find((m) => m.goal === 1)
    if (one) { s.tests.push({ scope: one.id, at: at + 9000, correct: 9, total: 10 }); if (!missionsOf(s, w).find((m) => m.kind === one.kind).done) err(run, w, 'no se completa', one) }
    weeks++
  }
}
console.log(bad ? `${bad} errores` : 'Todo bien', { semanas: weeks })
await vite.close()
process.exit(bad ? 1 : 0)
