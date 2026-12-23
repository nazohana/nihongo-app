/**
 * Resumen del año (components/Wrapped.tsx) y leyenda anual. El año cambia el 1 de enero a las 4:00, como los días de estudio.
 * Todo sale de los días y los tests guardados: solo se apunta en State.seen que ya se vio («wrapped/2026»).
 */
import { awards } from './badges'
import type { Done } from './pearls'
import { logTests, studyDay, type State } from './store'

/** Días de estudio de verdad que pide la leyenda: más de 183 */
export const LEGEND_MIN = 184

const inYear = (days: string[], year: string) => [...new Set(days)].filter((d) => d.startsWith(year + '-')).sort()
export const lastYear = (today = studyDay()) => String(+today.slice(0, 4) - 1)
export const hasWrapped = (days: string[], year: string) => days.some((d) => d.startsWith(year + '-'))

/** Del 1 al 7 de enero, el resumen se puede volver a ver desde Perfil. */
export const wrappedWeek = (today = studyDay()) => /-01-0[1-7]$/.test(today)

export const legendId = (year: string) => `leyenda/${year}`
export const hasLegend = (days: string[], year: string) => inYear(days, year).length >= LEGEND_MIN
/** Leyendas de los años ya terminados, de la más antigua a la más reciente */
export const yearLegends = (days: string[], today = studyDay()) =>
  [...new Set(days.map((d) => d.slice(0, 4)))].sort().filter((y) => y < today.slice(0, 4) && hasLegend(days, y)).map(legendId)

/** Racha más larga dentro del año. Los días del salvador no suman, pero tampoco la cortan. */
function bestStreak({ days, saved }: Done, year: string) {
  const set = new Set(days)
  let best = 0, run = 0
  for (const d = new Date(+year, 0, 1, 12); d.getFullYear() === +year; d.setDate(d.getDate() + 1)) {
    const k = studyDay(d)
    if (set.has(k)) best = Math.max(best, ++run)
    else if (!saved.has(k)) run = 0
  }
  return best
}

export interface YearStats {
  /** Días estudiados de verdad, en orden */
  days: string[]
  streak: number; tests: number; correct: number; total: number; seconds: number
  /** Mes con más días (0 = enero) */
  topMonth: number
  /** Badges semanales ganados ese año, en orden */
  badges: string[]
  legend: string | null
}

export function yearStats(s: State, done: Done, year: string): YearStats {
  const days = inYear(s.days, year)
  const perMonth = Array.from({ length: 12 }, (_, m) => days.filter((d) => +d.slice(5, 7) === m + 1).length)
  const sum = [0, 0, 0, 0]
  for (const [day, v] of Object.entries(logTests(s.log, s.tests))) if (day.startsWith(year + '-')) v.forEach((x, i) => { sum[i] += x })
  const [tests, correct, total, seconds] = sum
  return {
    days, tests, correct, total, seconds,
    streak: bestStreak(done, year),
    topMonth: perMonth.indexOf(Math.max(...perMonth)),
    badges: awards(done.days, done.saved).filter((a) => a.tier === 'diamante' && a.day.startsWith(year + '-')).map((a) => a.id),
    legend: hasLegend(s.days, year) ? legendId(year) : null,
  }
}

export const fmtHours = (s: number) => (s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`)
export const monthLabel = (m: number, style: 'long' | 'short' = 'long') => {
  const t = new Date(2026, m, 1, 12).toLocaleDateString('es-ES', { month: style }).replace('.', '')
  return t[0].toUpperCase() + t.slice(1)
}
/** Las casillas de un mes, de lunes a domingo: huecos (null) y días */
export function monthCells(year: string, m: number): (string | null)[] {
  const pad = (new Date(+year, m, 1, 12).getDay() + 6) % 7
  const n = new Date(+year, m + 1, 0, 12).getDate()
  return [...Array<null>(pad).fill(null), ...Array.from({ length: n }, (_, i) => `${year}-${String(m + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`)]
}
