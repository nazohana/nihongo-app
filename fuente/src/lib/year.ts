/**
 * Resumen del año (components/Wrapped.tsx) y marco anual. El año cambia el 1 de enero, como los días de estudio.
 * Todo sale de los días y los tests guardados: solo se apunta en State.seen que ya se vio («wrapped/2026»).
 */
import { daysIn, frameFor, YEAR_DAYS, yearStreak, type Tier } from './badges'
import { weekBadges, type Done } from './pearls'
import { resultOf } from './ranking'
import { level, logTests, studyDay, totalXp, yearXp, type State } from './store'

const inYear = (days: string[], year: string) => [...new Set(days)].filter((d) => d.startsWith(year + '-')).sort()
export const lastYear = (today = studyDay()) => String(+today.slice(0, 4) - 1)
export const hasWrapped = (days: string[], year: string) => days.some((d) => d.startsWith(year + '-'))

/** Del 1 al 7 de enero, el resumen se puede volver a ver desde Perfil y sale la felicitación del año (NewYear.tsx). */
export const wrappedWeek = (today = studyDay()) => /-01-0[1-7]$/.test(today)

export interface YearStats {
  /** Días estudiados de verdad, en orden */
  days: string[]
  /** Racha más larga y sus fechas */
  streak: { n: number; from: string; to: string }
  /** Nivel al terminar el año, y la XP de ese año */
  level: ReturnType<typeof level>; xp: number
  tests: number; correct: number; total: number; seconds: number
  /** Mes con más días (0 = enero) */
  topMonth: number
  /** Badges semanales ganados ese año, en orden */
  badges: string[]
  /** El marco de ese año, si se ha ganado: en qué metal. Hasta que no se ve el del ranking de diciembre, en bronce, para no adelantar el puesto */
  frame: Tier | null
}

export function yearStats(s: State, done: Done, year: string): YearStats {
  const days = inYear(s.days, year)
  const perMonth = Array.from({ length: 12 }, (_, m) => days.filter((d) => +d.slice(5, 7) === m + 1).length)
  const sum = [0, 0, 0, 0, 0]
  for (const [day, v] of Object.entries(logTests(s.log, s.tests))) if (day.startsWith(year + '-')) v.forEach((x, i) => { sum[i] += x })
  const [tests, correct, total, seconds] = sum
  const xp = yearXp(s, year)
  return {
    days, xp, level: level(totalXp(s, year)), tests, correct, total, seconds,
    streak: yearStreak(done, year),
    topMonth: perMonth.indexOf(Math.max(...perMonth)),
    badges: weekBadges(s).filter((b) => b.day.startsWith(year + '-')).map((b) => b.id),
    frame: daysIn(s.days, year) < YEAR_DAYS ? null : s.seen.includes(`marco/${year}-12`) ? frameFor(resultOf(s.pearls, `${year}-12`)).tier : 'bronce',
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
/** Último día de un mes (AAAA-MM) */
export const lastDay = (month: string) => `${month}-${new Date(+month.slice(0, 4), +month.slice(5), 0, 12).getDate()}`
