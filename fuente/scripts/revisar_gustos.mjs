// Comprueba el orden de «¿Qué te apetece estudiar?» según lo estudiado. Va en el navegador, con Playwright: reels.ts usa componentes. Desde fuente/: node scripts/revisar_gustos.mjs
import { createRequire } from 'node:module'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const vite = await createServer({ server: { port: 5199 }, logLevel: 'error' })
await vite.listen()
const browser = await chromium.launch(), page = await browser.newPage()
await page.goto('http://localhost:5199/')
const { bad, log } = await page.evaluate(async () => {
const load = (f) => import(f), log = []
const { reelsOf } = await load('/src/lib/reels.ts')
const { placeOf, CATEGORIES } = await load('/src/lib/tastes.ts')
const { blankState } = await load('/src/lib/store.ts')
const { legends, legendKey } = await load('/src/lib/legends.ts')
let bad = 0
const check = (name, ok, got) => { if (!ok) bad++; log.push([ok ? '✓' : '✗', name, ok ? '' : JSON.stringify(got)].join(' ')) }
const DAY = 864e5
/** [scope, hace cuántos días, nota], del más antiguo al más nuevo */
const person = (tests, more = {}) => {
  const s = { ...blankState(), ...more }
  for (const [scope, ago, pct = 100] of tests) { s.tests.push({ scope, scopeTitle: '', at: Date.now() - ago * DAY, correct: pct / 10, total: 10, seconds: 60 }); s.completed[scope] = Math.max(s.completed[scope] ?? 0, pct) }
  return s
}
const row = (s) => reelsOf(s).slice(0, 8).map((r) => r.id), cats = (ids) => [...new Set(ids.map((id) => placeOf(id)?.[0]))]
// Hasta la primera lección de la Ruta, que es de vocabulario, la gramática está bloqueada
const START = String(CATEGORIES.filter((c) => c !== 'gramatica'))

const fresh = row(person([]))
check('sin estudiar: una de cada categoría, en el orden de siempre', String(cats(fresh)) === START, fresh)
check('sin estudiar: el alfabeto empieza por el hiragana básico', fresh[0] === 'hira-basico', fresh[0])
const kata = row(person([['t01s1', 9], ['kata-basico', 2], ['kata-basico', 1]]))
check('katakana: primero el siguiente grupo de katakana, aunque quede hiragana', kata[0] === 'kata-dakuten', kata)
check('katakana: después, la gramática, que también ha tocado', cats(kata)[1] === 'gramatica', kata)
check('con la Ruta empezada: las ocho', new Set(cats(kata)).size === 8, kata)
const myth = legends().filter((l) => l.kind === 'historia').slice(0, 2).map(legendKey), tale = row(person(myth.map((id, i) => [id, 2 - i])))
check('historia: primero otra de historia sin leer', placeOf(tale[0])?.join() === 'leyendas,historia' && !myth.includes(tale[0]), tale)
const all = legends().map(legendKey), again = row(person([...all.map((id) => [id, 5]), [all[3], 1], [all[3], 1]]))
check('historias todas leídas: la que más repite', again[0] === all[3], again)
const changed = cats(row(person([...Array(5).fill(['voc-x', 60]), ['song-x', 1], ['song-x', 0]])))
check('lo reciente pesa más que lo de hace dos meses', changed[0] === 'karaoke', changed)
check('los exámenes no cuentan', String(cats(row(person([['exam-N5', 1], ['repaso', 1]])))) === START)
check('cuenta lo guardado en Favoritos', cats(row(person([], { saved: { 't00s1': Date.now() } })))[0] === 'viajes')
const long = reelsOf(person([])).map((r) => r.id)
check('ninguna repetida al deslizar', new Set(long).size === long.length && long.length === 24, long)
return { bad, log }
})
console.log([...log, bad ? `${bad} errores` : 'Todo bien'].join('\n'))
await browser.close()
await vite.close()
process.exit(bad ? 1 : 0)
