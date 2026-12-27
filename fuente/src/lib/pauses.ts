/** En cuántas partes se divide un test: hay una pausa entre cada dos, y la última acaba en el resultado. Los de menos de 8 no tienen. */
const partsOf = (total: number) => (total < 8 ? 1 : total < 30 ? 3 : total < 75 ? 4 : 7)
/** Preguntas ya hechas al llegar a cada pausa */
export function pausesOf(total: number): number[] {
  const parts = partsOf(total)
  return Array.from({ length: parts - 1 }, (_, i) => Math.round((total * (i + 1)) / parts))
}

/** Cuántas partes enteras del test se llevan acertadas seguidas, sin un fallo, al llegar a la pausa. hits: si se acertó cada pregunta hecha. */
export function comboOf(hits: boolean[], total: number): number {
  const run = hits.length - 1 - hits.lastIndexOf(false)
  return [0, ...pausesOf(total)].filter((p) => p < hits.length && hits.length - p <= run).length
}

/** Uno al azar. done: pausas que ya ha tenido el test. No repite los de esas pausas (mientras queden) ni el último que salió; lo recuerda en el dispositivo. */
export function draw<T>(key: string, list: readonly T[], name: (x: T) => string, done: number): T {
  if (list.length < 2) return list[0]
  let shown: string[] = []
  try { shown = JSON.parse(localStorage.getItem(key) ?? '[]') } catch { /* sin memoria: al azar */ }
  if (!Array.isArray(shown)) shown = []
  const recent = shown.slice(-Math.min(list.length - 1, Math.max(1, done)))
  const free = list.filter((x) => !recent.includes(name(x)))
  const one = free[Math.floor(Math.random() * free.length)]
  try { localStorage.setItem(key, JSON.stringify([...shown, name(one)].slice(1 - list.length))) } catch { /* sin espacio */ }
  return one
}
