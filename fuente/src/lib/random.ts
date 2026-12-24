/** Números de 0 a 1 que siempre salen iguales para la misma semilla */
export function seeded(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let source = Math.random
/** Azar de los tests. Dentro de withSeed sale siempre lo mismo. */
export const random = () => source()
/** Si se está montando un test compartido (un duelo): no puede depender de lo que tenga cada jugador */
export const isShared = () => source !== Math.random

export const shuffle = <T,>(a: T[]): T[] => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
export const pick = <T,>(a: T[]): T => a[Math.floor(random() * a.length)]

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

/** Monta algo con un azar fijo: la misma semilla da el mismo test en cualquier dispositivo, sin mirar lo que ha salido hace poco. */
export function withSeed<T>(seed: string, make: () => T): T {
  const kept = [...recent]
  recent.clear()
  source = seeded(seed)
  try { return make() } finally {
    source = Math.random
    recent.clear()
    for (const [k, v] of kept) recent.set(k, v)
  }
}
