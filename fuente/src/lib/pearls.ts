/**
 * Perlas: se ganan con el omamori del final de cada test y se gastan en la tienda (Perfil).
 * No se guarda el saldo, sino un registro que solo crece (State.pearls): clave → perlas, en negativo si se gastan.
 * Dos dispositivos se fusionan uniendo sus registros, así que nada se suma ni se cobra dos veces. Claves:
 *   test/<at>                    omamori de ese test
 *   compra/dia/<AAAA-MM-DD>      badge comprado: ese día cuenta como cumplido
 *   compra/racha/<desde>~<hasta> salvador de racha: esos días sin estudiar ya no la cortan, pero no cuentan como cumplidos
 *   compra/avatar/<id de foto>   avatar, también si es el dibujo de un badge que no se ganó
 *   compra/cancion/<id>          canción desbloqueada
 */
import { useMemo, useSyncExternalStore } from 'react'
import { BADGE_WEEKS, LEGACY_MONTH, LEGACY_NAMES } from '../data/badges'
import { PRAYERS, PRICES } from '../data/shop'
import { addDays, legacyBadges, weekCount, weekDays, weekOf } from './badges'
import { getState, notifyTestRecorded, streakDays, studyDay, update, useStore, type State } from './store'

type Ledger = State['pearls']
const BUY = 'compra/'
const bought = (p: Ledger, kind: string) => { const pre = `${BUY}${kind}/`; return Object.keys(p).filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length)) }
/** Nunca negativo: podría serlo si se gastan las mismas perlas en dos dispositivos sin conexión. */
export const balance = (p: Ledger) => Math.max(0, Object.values(p).reduce((a, b) => a + b, 0))

/* ---------- días cumplidos ---------- */
export interface Done { /** Días estudiados y comprados, en orden */ days: string[]; /** Días sin estudiar que ya no cortan la racha */ saved: Set<string> }
export function doneOf({ days, pearls }: Pick<State, 'days' | 'pearls'>): Done {
  const saved = new Set<string>()
  for (const gap of bought(pearls, 'racha')) {
    const [from, to] = gap.split('~')
    for (let d = from; d <= to; d = addDays(d, 1)) saved.add(d)
  }
  return { days: [...new Set([...days, ...bought(pearls, 'dia')])].sort(), saved }
}
/** Lo que cuenta para los badges y la racha. Los días de estudio de verdad son solo State.days. */
export function useDone(): Done {
  const days = useStore((s) => s.days)
  const pearls = useStore((s) => s.pearls)
  return useMemo(() => doneOf({ days, pearls }), [days, pearls])
}

/* ---------- lo que se puede comprar ---------- */
/** Los dos siguientes badges de la semana. Comprar uno cumple el primer día de la semana que siga pendiente. */
export function badgeOffers(done: Done, pearls: Ledger, week = weekOf()) {
  const n = weekDays(done.days, week).length
  const pending = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter((d) => !done.days.includes(d))
  const first = bought(pearls, 'dia').some((d) => weekOf(d) === week) ? PRICES.nextBadge : PRICES.firstBadge
  return pending.slice(0, 2).map((day, i) => ({ id: `${week}/${n + 1 + i}`, day, key: `${BUY}dia/${day}`, price: i ? PRICES.nextBadge : first, last: pending.length === 1 }))
}

/** Días que hay para salvar una racha desde el último sin estudiar */
export const SAVE_DAYS = 7
/** La última racha, si se ha cortado hace poco: cuántos días tenía y con cuántos se queda al salvarla. */
export function brokenStreak({ days, saved }: Done, today = studyDay()) {
  const ok = (d: string) => days.includes(d) || saved.has(d)
  let to = ok(today) ? today : addDays(today, -1)
  while (ok(to)) to = addDays(to, -1)
  const prev = days.filter((d) => d < to).pop()
  if (!prev || to < addDays(today, -SAVE_DAYS)) return null
  const lost = streakDays(days, saved, new Date(prev + 'T12:00'))
  if (lost < 2) return null
  return { key: `${BUY}racha/${addDays(prev, 1)}~${to}`, lost, total: lost + streakDays(days, saved) }
}

export const avatarKey = (photo: string) => `${BUY}avatar/${photo}`
export const boughtAvatars = (p: Ledger) => bought(p, 'avatar')
/** Dibujos de semanas pasadas que no se ganaron, de los más nuevos a los más antiguos. Los diamantes no se venden. */
export function pastAvatars(studied: string[], done: Done, week = weekOf()) {
  const weeks = BADGE_WEEKS.filter((w) => w.id < week).reverse()
    .flatMap((w) => Array.from({ length: 7 }, (_, i) => i + 1).filter((n) => n > weekCount(done.days, w.id)).map((n) => `${w.id}/${n}`))
  const legacy = LEGACY_NAMES.map((_, i) => `${LEGACY_MONTH}/${i + 1}`).slice(legacyBadges(studied).length)
  return [...weeks, ...legacy]
}

export const songKey = (id: string) => `${BUY}cancion/${id}`

/** Compra si no se tiene ya y hay perlas suficientes. */
export function buy(key: string, price: number): boolean {
  const { pearls } = getState()
  if (key in pearls || balance(pearls) < price) return false
  update((s) => { s.pearls[key] = -price })
  queueMicrotask(notifyTestRecorded)
  return true
}

/* ---------- estado de las ventanas ---------- */
function slot<T>() {
  let value: T | null = null
  const ls = new Set<() => void>()
  return {
    set: (v: T | null) => { value = v; ls.forEach((l) => l()) },
    use: () => useSyncExternalStore((l) => { ls.add(l); return () => { ls.delete(l) } }, () => value),
  }
}

/** Compra que se está confirmando (BuyModal, en components/Shop.tsx) */
export interface Product { key: string; price: number; title: string; text: string; /** Dibujo cuadrado, o badge con su marco */ img?: string; badge?: string; /** Al comprarlo */ thanks: string; /** Se puede poner de foto */ photo?: string }
const cart = slot<Product>()
export const askBuy = (p: Product | null) => cart.set(p)
export const useCart = cart.use

/** Omamori sin abrir. Sus perlas ya están guardadas, así que no se pierden si se cierra la app; el contador las suma al abrirlo. */
export interface Omamori { week: string; pearls: number; prayer: string }
const pending = slot<Omamori>()
export const useOmamori = pending.use
export const clearOmamori = () => pending.set(null)
export function usePearls() {
  const total = useStore((s) => balance(s.pearls))
  return Math.max(0, total - (pending.use()?.pearls ?? 0))
}

/* ---------- premio ---------- */
export const PEARL_PCT = 70
const FEW = 5, FEW_CHANCE = 0.4
const REST_MS = 60 * 60 * 1000
const between = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))

/** Ratos de estudio de hoy: cuentan por separado si hubo al menos una hora de descanso entre un test y el siguiente. */
export function sessionsToday(tests: State['tests'], today = studyDay()) {
  let n = 0, end = -Infinity
  for (const t of tests.filter((x) => studyDay(new Date(x.at)) === today).sort((a, b) => a.at - b.at)) {
    if (t.at - t.seconds * 1000 - end >= REST_MS) n++
    end = t.at
  }
  return n
}

/** De 30 a 50 perlas: más cuantos más ratos distintos se haya estudiado hoy. */
export const prize = (sessions: number) => (sessions <= 1 ? between(30, 37) : sessions === 2 ? between(38, 44) : between(45, 50))

/** Prepara el omamori de un test recién guardado. */
export function giveOmamori(pct: number) {
  const { tests } = getState()
  const pearls = pct >= PEARL_PCT ? prize(sessionsToday(tests)) : Math.random() < FEW_CHANCE ? FEW : 0
  if (pearls) update((s) => { s.pearls[`test/${tests[tests.length - 1].at}`] = pearls })
  pending.set({ week: weekOf(), pearls, prayer: PRAYERS[between(0, PRAYERS.length - 1)] })
}
