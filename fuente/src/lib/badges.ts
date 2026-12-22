import { BADGE_MONTHS } from '../data/badges'
import { studyDay } from './store'

export type Tier = 'madera' | 'bronce' | 'plata' | 'oro' | 'diamante'

export const monthOf = (day = studyDay()) => day.slice(0, 7)
export const daysInMonth = (month: string) => { const [y, m] = month.split('-').map(Number); return new Date(y, m, 0).getDate() }
export const monthName = (month: string) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
}

/** Reparto de los marcos, en % de los días del mes */
const TIERS: [Tier, number][] = [['madera', 20], ['bronce', 20], ['plata', 20], ['oro', 20], ['diamante', 20]]
/** Marcos dibujados de cada material (public/badges/madera-1.webp…), del relieve más sencillo al más complejo */
const RINGS: Record<Tier, number> = { madera: 7, bronce: 6, plata: 6, oro: 6, diamante: 6 }

/** Badges de cada marco. Los días que sobran al redondear van a los de mayor decimal, para que siempre sumen el mes. */
export function tierCounts(total: number): [Tier, number][] {
  const out = TIERS.map(([t, pct]) => ({ t, n: Math.floor((total * pct) / 100), rest: (total * pct) % 100 }))
  const left = total - out.reduce((a, x) => a + x.n, 0)
  ;[...out].sort((a, b) => b.rest - a.rest).slice(0, left).forEach((x) => x.n++)
  return out.map((x) => [x.t, x.n])
}

/** Material del badge n y su relieve: el primero de cada material es el más sencillo y el último, el más complejo. */
export function ringOf(n: number, total: number): { tier: Tier; level: number } {
  let start = 0
  for (const [tier, c] of tierCounts(total)) {
    if (n <= start + c) return { tier, level: c > 1 ? 1 + Math.round(((n - start - 1) * (RINGS[tier] - 1)) / (c - 1)) : RINGS[tier] }
    start += c
  }
  return { tier: 'diamante', level: RINGS.diamante }
}

/** Días estudiados del mes, en orden: el badge n se gana en el n-ésimo, sean seguidos o no. */
export const earnedDays = (days: string[], month: string) => [...new Set(days)].filter((d) => d.startsWith(month + '-')).sort()

/** Meses que se enseñan: los que tienen días de estudio y el actual, del más reciente al más antiguo. */
export function badgeMonths(days: string[]) {
  const now = monthOf()
  return [...new Set([now, ...days.map((d) => d.slice(0, 7))])].filter((m) => m <= now).sort().reverse()
}

export function badgeInfo(month: string, n: number) {
  const total = daysInMonth(month)
  const set = BADGE_MONTHS.find((m) => m.id === month)
  // El último badge del mes es siempre el dibujo 31, el más espectacular
  const art = n >= total ? 31 : n
  const [jp, es] = set?.names[art - 1]?.split('|') ?? []
  const { tier, level } = ringOf(n, total)
  return { tier, ring: `./badges/${tier}-${level}.webp`, theme: set?.theme, jp, es, img: set && `./badges/${month}/${String(art).padStart(2, '0')}.webp` }
}
