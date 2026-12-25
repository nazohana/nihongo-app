/** Preguntas ya hechas al llegar a cada pausa con ánimos: a la mitad en los tests cortos y cada 10 en los largos, nunca con menos de 5 por delante. */
export function pausesOf(total: number): number[] {
  if (total < 8) return []
  if (total < 20) return [Math.floor(total / 2)]
  const list: number[] = []
  for (let n = 10; total - n >= 5; n += 10) list.push(n)
  return list
}

const CATS = ['frente', 'espaldas', 'taiko', 'caja'] as const
export type Cat = (typeof CATS)[number]
const KEY = 'nihongo-gambare'
/** Gato de esta pausa, al azar. done: pausas que ya ha tenido el test. No repite los de esas pausas (mientras queden) ni el último que salió. */
export function pickCat(done: number): Cat {
  let shown: Cat[] = []
  try { shown = (localStorage.getItem(KEY) ?? '').split(',').filter((c): c is Cat => CATS.includes(c as Cat)) } catch { /* sin memoria: al azar */ }
  const recent = shown.slice(-Math.min(CATS.length - 1, Math.max(1, done)))
  const free = CATS.filter((c) => !recent.includes(c))
  const cat = free[Math.floor(Math.random() * free.length)]
  try { localStorage.setItem(KEY, [...shown, cat].slice(1 - CATS.length).join(',')) } catch { /* sin espacio */ }
  return cat
}
