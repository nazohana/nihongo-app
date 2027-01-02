/** Uno al azar. done: los que ya han salido en este test. No repite esos (mientras queden) ni el último que salió; lo recuerda en el dispositivo. */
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
