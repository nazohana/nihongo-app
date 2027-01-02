/**
 * Ranking del mes: por la experiencia ganada ese mes; si hay empate, por la mejor racha del mes y después por el nivel.
 * Los rivales salen de lib/bots.ts y las demás personas, si hay cuenta, de lib/rankingCloud.ts.
 * Al acabar el mes se cierra (closeMonth): los tres primeros llevan un marco en su foto el mes siguiente y reciben un omamori y experiencia (pendingResult dice qué falta por enseñar).
 */
import { useMemo } from 'react'
import { addMonths, bestStreak, FRAMES, frameFor, yearFrame, yearFrames, type Frame } from './badges'
import { botsNow } from './bots'
import { liveDuels, rivalDays, rivalXp } from './duels'
import { doneOf, giveRankingOmamori, rankingKey, type OmamoriColor } from './pearls'
import { giveLevelPrizes } from './levels'
import { clipName, DEFAULT_NAME, getState, level, monthXp, notifyTestRecorded, PRIZE_XP, studyDay, thisMonth, update, totalXp, useStore, type State } from './store'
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
export interface Row extends Entry { id: string; bot?: boolean; /** Con cuenta, pero aún no ha abierto la app este mes: sale con 0 */ idle?: boolean }
export interface Placed extends Row { /** Los empatados en todo comparten puesto */ place: number }

const MAX_XP = 99999, MAX_LEVEL = 99, MAX_STREAK = 31
export const ME = 'yo'

const toEntry = (e: Omit<Entry, 'month' | 'score'>, month: string): Entry => {
  const m = +month.replace('-', ''), xp = Math.min(MAX_XP, e.xp), streak = Math.min(MAX_STREAK, e.streak), lv = Math.min(MAX_LEVEL, e.level)
  return { name: e.name, photo: e.photo, month: m, xp, streak, level: lv, score: m * 1e9 + xp * 1e4 + streak * 100 + lv }
}

/** Con lo último que se sabe de alguien, su entrada de un mes en el que aún no ha entrado */
export const idleEntry = ({ name, photo, level }: Entry, month: number): Entry => toEntry({ name, photo, xp: 0, streak: 0, level }, `${month}`.replace(/..$/, '-$&'))

export const entryOf = (s: State, month = thisMonth()) => toEntry({
  name: clipName(s.name?.trim() || DEFAULT_NAME),
  photo: s.photo ?? '',
  xp: monthXp(s, month),
  streak: bestStreak(doneOf(s), month).n,
  level: level(totalXp(s, month)).lv,
}, month)

/** Participantes como mucho, conmigo: primero mis amigos, después otras personas (loadPeople, en rankingCloud.ts) y, si quedan puestos, los rivales */
export const FULL = 10
/** Clasificación del mes de esa fecha con esas personas, yo y los rivales que quepan: cada persona de más quita al rival que va último, menos a los de un duelo en marcha, que se quedan mientras haya sitio. duels: los míos, que también cambian la experiencia y la racha de los rivales. Quien aún no ha entrado este mes (idle) no quita a ningún rival: solo ocupa los puestos que queden, para que el puesto no cambie al cerrar el mes, que es sin esas personas */
export function standings(me: Entry, duels: State['duels'], people: Row[] = [], now = new Date()): Placed[] {
  const month = studyDay(now).slice(0, 7)
  const busy = new Set(liveDuels(duels).map((d) => d.rival.id))
  const all: Row[] = botsNow(now).map((b) => {
    const won = rivalXp(duels, b.id, month)
    const streak = bestStreak({ days: [...new Set([...b.days, ...rivalDays(duels, b.id, now.getTime())])].sort(), saved: new Set() }, month).n
    return { ...toEntry({ ...b, streak, xp: Math.max(0, b.xp + won), level: level(Math.max(0, b.totalXp + won)).lv }, month), id: b.id, bot: true }
  }).sort((a, b) => +busy.has(b.id) - +busy.has(a.id) || b.score - a.score)
  const active = people.filter((r) => !r.idle)
  const bots = all.slice(0, Math.max(0, FULL - 1 - active.length))
  const idle = people.filter((r) => r.idle).slice(0, Math.max(0, FULL - 1 - active.length - bots.length))
  const rows = [{ ...me, id: ME }, ...active, ...bots, ...idle].sort((a, b) => b.score - a.score)
  return rows.map((r) => ({ ...r, place: rows.findIndex((x) => x.score === r.score) + 1 }))
}

/* ---------- cierre del mes ---------- */
const RESULT = 'puesto/'
/** Último instante de un mes */
export const endOf = (month: string) => new Date(new Date(`${addMonths(month, 1)}-01T00:00`).getTime() - 1000)
/** Puesto final de ese mes. Si dos dispositivos lo cerraron con datos distintos, vale el mejor. */
export function resultOf(pearls: State['pearls'], month: string) {
  const places = Object.keys(pearls).filter((k) => k.startsWith(`${RESULT}${month}/`)).map((k) => +k.split('/')[2])
  return places.length ? Math.min(...places) : undefined
}
/** Meses terminados en los que se ha estudiado y que aún no tienen puesto, del más antiguo al más reciente */
export const monthsToClose = (s: Pick<State, 'log' | 'pills' | 'xp' | 'pearls' | 'duels'>, month = thisMonth()) =>
  [...new Set(Object.keys({ ...s.log, ...s.pills }).map((d) => d.slice(0, 7)))].sort().filter((m) => m < month && monthXp(s, m) > 0 && !resultOf(s.pearls, m))

/** Guarda el puesto final de ese mes */
export function closeMonth(month: string, people: Row[] = []) {
  const s = getState()
  const place = standings(entryOf(s, month), s.duels, people, endOf(month)).find((r) => r.id === ME)!.place
  update((x) => { x.pearls[`${RESULT}${month}/${place}`] = 0 })
  queueMicrotask(notifyTestRecorded)
}

export type MonthStep = 'puesto' | 'marco' | 'omamori'
/** Lo que queda por enseñar de los meses cerrados, del más antiguo al más reciente: `<paso>/<AAAA-MM>`. Primero el puesto (State.seen, puesto/…) y, a los tres primeros, el marco si aún lo pueden llevar (marco/…) y su omamori, que se sortea justo antes de abrirse. */
export function pendingResult({ pearls, seen }: Pick<State, 'pearls' | 'seen'>, now = thisMonth()): `${MonthStep}/${string}` | null {
  const months = [...new Set(Object.keys(pearls).filter((k) => k.startsWith(RESULT)).map((k) => k.split('/')[1]))].sort()
  for (const m of months) {
    if (!seen.includes(`puesto/${m}`)) return `puesto/${m}`
    if (!frameFor(resultOf(pearls, m)).place) continue
    if (m === addMonths(now, -1) && !seen.includes(`marco/${m}`)) return `marco/${m}`
    if (!(rankingKey(m) in pearls)) return `omamori/${m}`
  }
  return null
}
export const useResult = (month: string) => useStore((s) => resultOf(s.pearls, month)) ?? 0
/** Da el omamori y la experiencia de ese mes, según el puesto, y los premios de los niveles que se suban con ella */
export function giveMonthOmamori(month: string) {
  const { place, omamori, xp } = frameFor(resultOf(getState().pearls, month))
  if (!place || !omamori || !xp || rankingKey(month) in getState().pearls) return
  const from = level(totalXp(getState())).lv
  update((s) => { s.pearls[`${PRIZE_XP}${month}/${xp}`] = 0 })
  giveRankingOmamori(month, place, omamori, xp)
  giveLevelPrizes(from, level(totalXp(getState())).lv)
}

/** Elegir el básico en lugar del ganado en ese mes: cuando acaba, el siguiente que se gane se vuelve a poner solo */
export const plainFrame = (month: string) => `basico/${month}`

/** Marco que llevo este mes, el que gané (won) y el puesto del mes pasado que me lo dio. El ganado se pone solo y se lleva hasta que acaba el mes, salvo que se elija el básico; el de un año (State.frame) sale en el metal del ganado. */
export function useMyFrame() {
  const today = useToday(), last = addMonths(today.slice(0, 7), -1)
  const pearls = useStore((s) => s.pearls), days = useStore((s) => s.days), chosen = useStore((s) => s.frame) || ''
  return useMemo(() => {
    const place = resultOf(pearls, last), won = frameFor(place)
    const worn: Frame = yearFrames(days, today).includes(chosen) ? yearFrame(chosen, won.tier) : chosen === plainFrame(last) ? frameFor() : won
    return { ...worn, won: won.tier, place, month: last }
  }, [pearls, days, chosen, today, last])
}
/** Premios, del primer puesto al último */
export const PRIZES = FRAMES.filter((f) => f.place).reverse() as (typeof FRAMES[number] & { place: number; omamori: OmamoriColor; xp: number })[]
