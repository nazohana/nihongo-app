/**
 * Camino de niveles: el premio de cada nivel del año está fijado de antemano, para poder enseñar los próximos (components/LevelPath.tsx).
 * Se reparten en grupos de 10 niveles barajados con el año como semilla, así que cada grupo cumple exactamente las proporciones de SHARE
 * y todos los dispositivos ven el mismo camino. Lo recibido sale de State.pearls (claves nivel/…, en lib/pearls.ts).
 */
import { LEVEL_AVATARS } from '../data/shop'
import { PIECES, weekOf } from './badges'
import { markX2, addOmamori, between, giftOfX2, LEVEL_PEARLS, PIECE_CHANCE, piecesOf } from './pearls'
import { getState, level, notifyTestRecorded, studyDay, yearXp, type State } from './store'

/** Las perlas y las piezas van siempre dentro de un omamori: «perlas» y «pieza» son lo que ya salió de uno */
export type PrizeKind = 'pieza' | 'omamori' | 'perlas' | 'avatar'
/** Cuántos niveles de cada 10 dan cada premio; «perlas» y «pieza» son omamoris con más perlas (RICH_PEARLS) o con una pieza segura */
export const SHARE: Record<PrizeKind, number> = { pieza: 2, omamori: 4, perlas: 3, avatar: 1 }
/** Lo que traen los omamoris con más perlas */
export const RICH_PEARLS = [30, 50] as const
/** Las que trae el de un nivel cuyo premio ya no se puede dar: puzzle completo o todos los avatares conseguidos */
export const INSTEAD_PEARLS = RICH_PEARLS[1]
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
  const [min, max] = RICH_PEARLS
  const kind = bag[i % GROUP.length]
  return { kind, pearls: kind === 'perlas' ? min + Math.floor(seeded(`${year}/perlas/${lv}`)() * (max - min + 1)) : 0 }
}

export interface LevelPrize { lv: number; kind: PrizeKind; /** Las que dio o, si ya están fijadas, las que dará */ pearls: number; /** Traía además experiencia doble */ x2?: boolean; /** Sin abrir: trae seguro una pieza del puzzle */ piece?: boolean; /** id de LEVEL_AVATARS */ avatar?: string; got: boolean }

/** nivel/2026/5, nivel/perlas/2026/5, nivel/pieza/<lunes>/2026/5, nivel/avatar/<id>/2026/5 y, de cuando los niveles eran por mes, nivel/2026-12/5 */
const KEY = /^nivel\/(?:(perlas)\/|(pieza)\/[^/]+\/|(avatar)\/([^/]+)\/)?(\d{4})(?:-\d\d)?\/(\d+)$/
/** Marca de que el omamori de ese nivel traía un X2 */
const x2Mark = (year: string, lv: number) => `nivel/x2/${year}/${lv}`
export const levelAvatars = (p: State['pearls']) => Object.keys(p).flatMap((k) => KEY.exec(k)?.[4] ?? [])

/**
 * Premios del nivel 2 a `to`: de los recibidos, lo que había dentro; los demás, como están fijados y sin abrir.
 */
export function levelPrizes(pearls: State['pearls'], year: string, to: number): LevelPrize[] {
  const got = new Map<number, LevelPrize>()
  for (const [key, n] of Object.entries(pearls)) {
    const m = KEY.exec(key)
    if (m?.[5] === year) got.set(+m[6], { lv: +m[6], kind: (m[2] ?? m[3] ?? 'perlas') as PrizeKind, pearls: n, avatar: m[4], x2: x2Mark(year, +m[6]) in pearls, got: true })
  }
  const owned = levelAvatars(pearls)
  const left = LEVEL_AVATARS.map((a) => a.id).filter((id) => !owned.includes(id))
  return Array.from({ length: Math.max(0, to - 1) }, (_, i) => {
    const lv = i + 2
    const mine = got.get(lv)
    if (mine) return mine
    const p = planned(year, lv)
    if (p.kind !== 'avatar') return { lv, kind: 'omamori', pearls: p.pearls, piece: p.kind === 'pieza', got: false }
    const avatar = left.shift()
    return avatar ? { lv, kind: 'avatar', pearls: 0, avatar, got: false } : { lv, kind: 'omamori', pearls: INSTEAD_PEARLS, got: false }
  })
}

/** Da el premio de un nivel, una sola vez, aunque ya se hubiera alcanzado en otro dispositivo. */
function givePrize(lv: number) {
  const s = getState(), year = studyDay().slice(0, 4)
  const p = levelPrizes(s.pearls, year, lv)[lv - 2]
  if (!p || p.got) return
  const week = weekOf(), have = piecesOf(s, week)
  const extra = () => { const x = giftOfX2(); if (x.x2) markX2(x2Mark(year, lv)); return x }
  const piece = () => addOmamori(`nivel/pieza/${week}/${year}/${lv}`, { pearls: 0, level: lv, piece: have + 1, ...extra() })
  const rich = (pearls: number) => addOmamori(`nivel/perlas/${year}/${lv}`, { pearls, level: lv, ...extra() })
  if (p.kind === 'avatar') addOmamori(`nivel/avatar/${p.avatar}/${year}/${lv}`, { pearls: 0, level: lv, avatar: p.avatar, direct: true })
  // Un omamori normal también puede traer pieza, por suerte. Con el puzzle completo, la pieza se cambia por perlas.
  else if (p.piece || (!p.pearls && Math.random() < PIECE_CHANCE)) {
    if (have < PIECES) piece()
    else rich(INSTEAD_PEARLS)
  } else if (p.pearls) rich(p.pearls)
  else addOmamori(`nivel/${year}/${lv}`, { pearls: between(...LEVEL_PEARLS), level: lv, ...extra() })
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
