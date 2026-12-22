export const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]

/** Lo último que ha salido de cada tipo de contenido, para que dos tests seguidos no traigan lo mismo. */
const recent = new Map<string, string[]>()
/** Elige del primer grupo que tenga algo que no haya salido hace poco (`keep` = cuántos recuerda). */
export function pickFresh<T>(kind: string, tiers: T[][], id: (x: T) => string, keep: number): T | undefined {
  const seen = recent.get(kind) ?? []
  const from = tiers.map((t) => t.filter((x) => !seen.includes(id(x)))).find((t) => t.length) ?? tiers.find((t) => t.length)
  if (!from) return undefined
  const x = pick(from)
  recent.set(kind, [id(x), ...seen.filter((s) => s !== id(x))].slice(0, keep))
  return x
}
