/**
 * Ranking del mes: por la experiencia ganada ese mes; si hay empate, por la mejor racha del mes y después por el nivel.
 * Los rivales salen de lib/bots.ts y las demás personas, si hay cuenta, de lib/rankingCloud.ts.
 * Al acabar el mes se cierra (closeMonth): los tres primeros reciben un omamori con perlas y el marco de su foto del mes siguiente.
 */
import { useMemo } from 'react'
import { addMonths, bestStreak, FRAMES, frameFor } from './badges'
import { botsNow } from './bots'
import { liveDuel, rivalXp } from './duels'
import { addOmamori, doneOf } from './pearls'
import { clipName, DEFAULT_NAME, getState, level, monthXp, notifyTestRecorded, studyDay, thisMonth, update, totalXp, useStore, type State } from './store'
import { useToday } from './today'

export interface Entry {
  name: string
  photo: string
  /** AAAAMM */
  month: number
  /** La ganada ese mes */
  xp: number
  streak: number
  level: number
  /** month, xp, streak y level en un solo número, para ordenar */
  score: number
}
export interface Row extends Entry { id: string; bot?: boolean }
export interface Placed extends Row { /** Los empatados en todo comparten puesto */ place: number }

const MAX_XP = 99999, MAX_LEVEL = 99, MAX_STREAK = 31
export const ME = 'yo'

const toEntry = (e: Omit<Entry, 'month' | 'score'>, month: string): Entry => {
  const m = +month.replace('-', ''), xp = Math.min(MAX_XP, e.xp), streak = Math.min(MAX_STREAK, e.streak), lv = Math.min(MAX_LEVEL, e.level)
  return { name: e.name, photo: e.photo, month: m, xp, streak, level: lv, score: m * 1e9 + xp * 1e4 + streak * 100 + lv }
}

export const entryOf = (s: State, month = thisMonth()) => toEntry({
  name: clipName(s.name?.trim() || DEFAULT_NAME),
  photo: s.photo ?? '',
  xp: monthXp(s, month),
  streak: bestStreak(doneOf(s), month).n,
  level: level(totalXp(s, month)).lv,
}, month)

/** Con los rivales, la clasificación llega como mucho a esta cantidad. Las personas salen siempre, aunque sean más. */
const FULL = 10
/** Clasificación del mes de esa fecha con esas personas, yo y los rivales. A partir de FULL, cada persona quita al rival que va último, menos al de un duelo en marcha, que se queda mientras haya sitio. duels: los míos, que también cambian la experiencia de los rivales */
export function standings(me: Entry, duels: State['duels'], people: Row[] = [], now = new Date()): Placed[] {
  const month = studyDay(now).slice(0, 7)
  const busy = liveDuel(duels)?.rival.id
  const all: Row[] = botsNow(now).map((b) => {
    const won = rivalXp(duels, b.id, month)
    return { ...toEntry({ ...b, xp: Math.max(0, b.xp + won), level: level(Math.max(0, b.totalXp + won)).lv }, month), id: b.id, bot: true }
  }).sort((a, b) => +(b.id === busy) - +(a.id === busy) || b.score - a.score)
  const bots = all.slice(0, Math.max(0, FULL - 1 - people.length))
  const rows = [{ ...me, id: ME }, ...people, ...bots].sort((a, b) => b.score - a.score)
  return rows.map((r) => ({ ...r, place: rows.findIndex((x) => x.score === r.score) + 1 }))
}

/* ---------- cierre del mes ---------- */
const RESULT = 'puesto/'
/** Último instante de un mes */
export const endOf = (month: string) => new Date(new Date(`${addMonths(month, 1)}-01T00:00`).getTime() - 1000)
/** Puesto final de ese mes. Si dos dispositivos lo cerraron con datos distintos, vale el mejor. */
function resultOf(pearls: State['pearls'], month: string) {
  const places = Object.keys(pearls).filter((k) => k.startsWith(`${RESULT}${month}/`)).map((k) => +k.split('/')[2])
  return places.length ? Math.min(...places) : undefined
}
/** Meses terminados en los que se ha estudiado y que aún no tienen puesto, del más antiguo al más reciente */
export const monthsToClose = (s: Pick<State, 'log' | 'xp' | 'pearls' | 'duels'>, month = thisMonth()) =>
  [...new Set(Object.keys(s.log).map((d) => d.slice(0, 7)))].sort().filter((m) => m < month && monthXp(s, m) > 0 && !resultOf(s.pearls, m))

/** Da el puesto final de ese mes, con su omamori si está entre los tres primeros. `myPlace`, si ya se sabe por ir detrás de muchas personas. */
export function closeMonth(month: string, people: Row[] = [], myPlace?: number) {
  const s = getState()
  const place = myPlace ?? standings(entryOf(s, month), s.duels, people, endOf(month)).find((r) => r.id === ME)!.place
  const frame = frameFor(place)
  const key = `${RESULT}${month}/${place}`
  if (frame.place) addOmamori(key, { pearls: frame.pearls, frame: frame.tier, month, place })
  else update((x) => { x.pearls[key] = 0 })
  queueMicrotask(notifyTestRecorded)
}

/** Marco que llevo este mes y el puesto del mes pasado que me lo dio */
export function useMyFrame() {
  const last = addMonths(useToday().slice(0, 7), -1)
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => {
    const place = resultOf(pearls, last)
    return { ...frameFor(place), place, month: last }
  }, [pearls, last])
}
/** Premios, del primer puesto al último */
export const PRIZES = FRAMES.filter((f) => f.place).reverse() as (typeof FRAMES[number] & { place: number })[]
