/**
 * Camino de niveles: el premio de cada nivel del año está fijado de antemano, para poder enseñar los próximos (components/LevelPath.tsx).
 * Se reparten en grupos de 10 niveles barajados con el año como semilla, así que cada grupo cumple exactamente las proporciones de SHARE
 * y todos los dispositivos ven el mismo camino. Lo recibido sale de State.pearls (claves nivel/…, en lib/pearls.ts).
 */
import { LEVEL_AVATARS } from '../data/shop'
import { PIECES, weekOf } from './badges'
import { addOmamori, between, giftOfX2, LEVEL_PEARLS, PIECE_CHANCE, piecesOf } from './pearls'
import { getState, level, notifyTestRecorded, studyDay, yearXp, type State } from './store'

export type PrizeKind = 'pieza' | 'omamori' | 'perlas' | 'avatar'
/** Cuántos niveles de cada 10 dan cada premio */
export const SHARE: Record<PrizeKind, number> = { pieza: 2, omamori: 4, perlas: 3, avatar: 1 }
/** Perlas directas de un nivel */
export const DIRECT_PEARLS = [30, 50] as const
/** Las que da un nivel cuyo premio ya no se puede dar: puzzle completo o todos los avatares conseguidos */
export const INSTEAD_PEARLS = DIRECT_PEARLS[1]
const GROUP = Object.entries(SHARE).flatMap(([k, n]) => Array<PrizeKind>(n).fill(k as PrizeKind))

/** Números de 0 a 1 que siempre salen iguales para la misma semilla */
function seeded(seed: string) {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Premio fijado para un nivel (del 2 en adelante). No cambiar el reparto a mitad de año: movería los premios que ya se han visto. */
function planned(year: string, lv: number): { kind: PrizeKind; pearls: number } {
  const i = lv - 2, group = Math.floor(i / GROUP.length)
  const rnd = seeded(`${year}/${group}`)
  const bag = [...GROUP]
  for (let a = bag.length - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [bag[a], bag[b]] = [bag[b], bag[a]] }
  const [min, max] = DIRECT_PEARLS
  const kind = bag[i % GROUP.length]
  return { kind, pearls: kind === 'perlas' ? min + Math.floor(seeded(`${year}/perlas/${lv}`)() * (max - min + 1)) : 0 }
}

export interface LevelPrize { lv: number; kind: PrizeKind; /** Las que da o dio */ pearls: number; /** id de LEVEL_AVATARS */ avatar?: string; got: boolean }

/** nivel/2026/5, nivel/perlas/2026/5, nivel/pieza/<lunes>/2026/5, nivel/avatar/<id>/2026/5 y, de cuando los niveles eran por mes, nivel/2026-12/5 */
const KEY = /^nivel\/(?:(perlas)\/|(pieza)\/[^/]+\/|(avatar)\/([^/]+)\/)?(\d{4})(?:-\d\d)?\/(\d+)$/
export const levelAvatars = (p: State['pearls']) => Object.keys(p).flatMap((k) => KEY.exec(k)?.[4] ?? [])

/** Premios del nivel 2 a `to`: los recibidos, tal como fueron, y los demás, como están fijados. */
export function levelPrizes(pearls: State['pearls'], year: string, to: number): LevelPrize[] {
  const got = new Map<number, LevelPrize>()
  for (const [key, n] of Object.entries(pearls)) {
    const m = KEY.exec(key)
    if (m?.[5] === year) got.set(+m[6], { lv: +m[6], kind: (m[1] ?? m[2] ?? m[3] ?? 'omamori') as PrizeKind, pearls: n, avatar: m[4], got: true })
  }
  const owned = levelAvatars(pearls)
  const left = LEVEL_AVATARS.map((a) => a.id).filter((id) => !owned.includes(id))
  return Array.from({ length: Math.max(0, to - 1) }, (_, i) => {
    const lv = i + 2
    const mine = got.get(lv)
    if (mine) return mine
    const p = planned(year, lv)
    if (p.kind !== 'avatar') return { lv, ...p, got: false }
    const avatar = left.shift()
    return avatar ? { lv, kind: 'avatar', pearls: 0, avatar, got: false } : { lv, kind: 'perlas', pearls: INSTEAD_PEARLS, got: false }
  })
}

/** Da el premio de un nivel, una sola vez, aunque ya se hubiera alcanzado en otro dispositivo. */
function givePrize(lv: number) {
  const s = getState(), year = studyDay().slice(0, 4)
  const p = levelPrizes(s.pearls, year, lv)[lv - 2]
  if (!p || p.got) return
  const week = weekOf(), have = piecesOf(s, week)
  const piece = () => addOmamori(`nivel/pieza/${week}/${year}/${lv}`, { pearls: 0, level: lv, piece: have + 1, ...(p.kind === 'pieza' ? { direct: true } : giftOfX2()) })
  if (p.kind === 'omamori') {
    if (have < PIECES && Math.random() < PIECE_CHANCE) piece()
    else addOmamori(`nivel/${year}/${lv}`, { pearls: between(...LEVEL_PEARLS), level: lv, ...giftOfX2() })
  } else if (p.kind === 'avatar') addOmamori(`nivel/avatar/${p.avatar}/${year}/${lv}`, { pearls: 0, level: lv, avatar: p.avatar, direct: true })
  else if (p.kind === 'pieza' && have < PIECES) piece()
  else addOmamori(`nivel/perlas/${year}/${lv}`, { pearls: p.pearls || INSTEAD_PEARLS, level: lv, direct: true })
}

/** Los premios de los niveles subidos en un test */
export function giveLevelPrizes(from: number, to: number) {
  for (let lv = from + 1; lv <= to; lv++) givePrize(lv)
}

/** Recoge en el camino el de un nivel ya alcanzado que no lo dio (de antes de que hubiera premios, o subido al sincronizar) */
export function claimLevel(lv: number) {
  if (lv > level(yearXp(getState())).lv) return
  givePrize(lv)
  queueMicrotask(notifyTestRecorded)
}
