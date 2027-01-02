/** Las respuestas falsas de cada ejercicio, según la dificultad de cada persona (lib/difficulty.ts): al subir, parecidas a la buena; al bajar, que no tengan nada que ver */
import { random, shuffle } from './random'
import { getState } from './store'

let fixed: number | undefined
/** De -2 a 2 */
export const hardness = () => fixed ?? getState().tune.step
/** Con la dificultad normal para todos: exámenes, prueba de nivel y duelos */
export function neutral<T>(make: () => T): T {
  const before = fixed
  fixed = 0
  try { return make() } finally { fixed = before }
}

/** De 0 a 1, cuánto se parecen dos textos: las letras que comparten, más si empiezan o acaban igual, y lo que miden */
export function alikeness(a: string, b: string): number {
  if (!a || !b) return 0
  const left = [...b], all = [...a], most = Math.max(all.length, left.length)
  let same = 0
  for (const c of all) { const i = left.indexOf(c); if (i >= 0) { left.splice(i, 1); same++ } }
  return (same / most) * .6 + (a[0] === b[0] ? .15 : 0) + (a.at(-1) === b.at(-1) ? .1 : 0) + (1 - Math.abs(all.length - [...b].length) / most) * .15
}
/** Lo que se mezcla el orden, para que no salgan siempre las mismas */
const NOISE = .2
/** Las candidatas a respuesta falsa, en el orden en que conviene usarlas; con la dificultad normal, al azar */
export function ranked<T>(list: T[], text: (x: T) => string, mine: string): T[] {
  const h = Math.sign(hardness())
  if (!h) return shuffle(list)
  return list.map((x) => ({ x, k: h * alikeness(text(x), mine) + random() * NOISE })).sort((a, b) => b.k - a.k).map((y) => y.x)
}
/** Kanji que se confunden al verlos */
const KANJI_ALIKE = ['日目白百田', '人入八大', '大犬太天', '木本休体', '土上下', '右左石', '千午牛年', '小少水', '間聞問門', '今会分', '話語読', '東車', '母毎海', '九力万方', '三川', '手毛', '行来', '先生', '見貝', '口四西', '名多夕外', '金食', '高間', '火水', '父文', '後前', '電雨']
export const kanjiAlike = (k: string) => new Set(KANJI_ALIKE.filter((g) => g.includes(k)).flatMap((g) => [...g]).filter((x) => x !== k))
