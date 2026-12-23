/**
 * Ranking del mes: por nivel y, si hay empate, por la mejor racha del mes. Sale todo de lo guardado en el dispositivo,
 * así que funciona sin conexión. Los rivales salen de lib/bots.ts.
 */
import { bestStreak } from './badges'
import { botsNow } from './bots'
import { doneOf } from './pearls'
import { DEFAULT_NAME, level, monthXp, studyDay, thisMonth, type State } from './store'

export interface Entry {
  name: string
  photo: string
  /** AAAAMM */
  month: number
  level: number
  streak: number
  /** month, level y streak en un solo número, para ordenar */
  score: number
}
export interface Row extends Entry { id: string; bot?: boolean }
export interface Placed extends Row { /** Los empatados comparten puesto */ place: number }

const MAX_LEVEL = 99, MAX_STREAK = 31, MAX_NAME = 24
export const ME = 'yo'

const toEntry = (e: Omit<Entry, 'month' | 'score'>, month: string): Entry => {
  const m = +month.replace('-', ''), lv = Math.min(MAX_LEVEL, e.level), streak = Math.min(MAX_STREAK, e.streak)
  return { name: e.name, photo: e.photo, month: m, level: lv, streak, score: m * 10000 + lv * 100 + streak }
}

export const entryOf = (s: State, month = thisMonth()) => toEntry({
  name: [...(s.name?.trim() || DEFAULT_NAME)].slice(0, MAX_NAME).join(''),
  photo: s.photo ?? '',
  level: level(monthXp(s, month)).lv,
  streak: bestStreak(doneOf(s), month).n,
}, month)

/** Clasificación del mes en curso con esas personas, yo y los bots que hagan falta */
export function standings(me: Entry, people: Row[] = [], now = new Date()): Placed[] {
  const month = studyDay(now).slice(0, 7)
  const all = botsNow(now)
  const bots: Row[] = all.slice(0, Math.max(0, all.length - people.length)).map((b) => ({ ...toEntry(b, month), id: b.id, bot: true }))
  const rows = [{ ...me, id: ME }, ...people, ...bots].sort((a, b) => b.score - a.score)
  return rows.map((r) => ({ ...r, place: rows.findIndex((x) => x.score === r.score) + 1 }))
}
