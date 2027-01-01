// Comprueba el ánimo de los espíritus según los días de estudio, la comida y los exámenes (lib/spirits.ts). Desde fuente/: node scripts/revisar_animos.mjs
import { createServer } from 'vite'
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }
globalThis.document ??= { addEventListener() {}, documentElement: { dataset: {}, style: {} } }
globalThis.window ??= globalThis
globalThis.addEventListener ??= () => {}
const vite = await createServer({ server: { middlewareMode: true }, logLevel: 'error' })
const { careOf } = await vite.ssrLoadModule('/src/lib/spirits.ts')
const TODAY = '2027-03-31', START = '2027-02-01'
const back = (n) => { const d = new Date(`${TODAY}T12:00`); d.setDate(d.getDate() - n); return d }
const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const range = (from, to) => Array.from({ length: from - to + 1 }, (_, i) => from - i)
/** ago: hace cuántos días se estudió; food y bad: hace cuántos días se compró comida o se hizo un mal examen */
const care = (ago, { food = [], bad = [], photo = '' } = {}) => careOf({
  days: ago.map((n) => key(back(n))), photo, exams: bad.map((n) => ({ level: 'N5', pct: 20, at: +back(n) })),
  pearls: { [`espiritu/${+new Date(`${START}T12:00`)}/${photo || 'gato'}`]: 0, ...Object.fromEntries(food.map((n, i) => [`compra/comida/onigiri/${+back(n) + 1000 + i}`, 0])) },
}, TODAY)
const CASES = [
  // Días sin estudiar: cada vez peor. El de hoy no cuenta hasta que acaba.
  ['ayer', care([1]), 'contento', 0], ['1 día sin', care([2]), 'hambre', 1], ['2 sin', care([3]), 'hambre', 2], ['3 sin', care([4]), 'triste', 3],
  ['4 sin', care([5]), 'triste', 4], ['5 sin', care([6]), 'enfermo', 5], ['6 sin', care([7]), 'enfermo', 6], ['7 sin', care([8]), 'desmayado', 7], ['30 sin', care([31]), 'desmayado', 10],
  // Hoy hecho: bien, aunque viniera de muy mal, y mejor con más días
  ['vuelve tras 30 días', care([31, 0]), 'contento', 0], ['2 seguidos', care([1, 0]), 'contento', 0], ['3 seguidos', care(range(2, 0)), 'feliz', 0],
  ['6 seguidos', care(range(5, 0)), 'feliz', 0], ['7 seguidos', care(range(6, 0)), 'flipando', 0],
  // Volver un día y faltar otro empieza de cero, sin arrastrar lo de antes
  ['vuelve y falta 1', care([31, 2]), 'hambre', 1],
  // Comida
  ['1 sin, y come', care([2], { food: [0] }), 'feliz', 0], ['3 sin, y come', care([4], { food: [0] }), 'hambre', 2], ['guardada', care([3, 2], { food: [3] }), 'contento', 0], ['hoy hecho, y come', care([0], { food: [0] }), 'feliz', 0],
  // Mal examen: solo ese día, o hasta que coma
  ['mal examen', care(range(6, 0), { bad: [0] }), 'tocado', 1], ['cuatro malos', care([0], { bad: [0, 0, 0, 0] }), 'tocado', 1], ['mal examen, y come', care([0], { bad: [0], food: [0] }), 'feliz', 0], ['mal examen ayer', care([1], { bad: [1] }), 'contento', 0],
]
const bad = CASES.filter(([, c, mood, hunger]) => c.mood !== mood || c.hunger !== hunger).map(([name, c, mood, hunger]) => `${name}: ${c.mood} (${c.hunger}), y tenía que ser ${mood} (${hunger})`)
console.log(bad.length ? bad.join('\n') : `${CASES.length} casos, todos con su ánimo`)
await vite.close()
process.exit(bad.length ? 1 : 0)
