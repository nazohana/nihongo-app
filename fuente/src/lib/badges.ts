import { BADGE_MONTHS } from '../data/badges'
import { studyDay } from './store'

export type Tier = 'madera' | 'bronce' | 'plata' | 'oro' | 'diamante'

export const monthOf = (day = studyDay()) => day.slice(0, 7)
export const daysInMonth = (month: string) => { const [y, m] = month.split('-').map(Number); return new Date(y, m, 0).getDate() }
export const monthName = (month: string) => {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
}

/** El último del mes es de diamante; los dos anteriores, de oro. Así también cuadra en meses de 28 o 30 días. */
export function tierOf(n: number, total: number): Tier {
  if (n >= total) return 'diamante'
  if (n >= total - 2) return 'oro'
  if (n >= 25) return 'plata'
  if (n >= 15) return 'bronce'
  return 'madera'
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
  return { tier: tierOf(n, total), theme: set?.theme, jp, es, img: set && `./badges/${month}/${String(art).padStart(2, '0')}.webp` }
}
