/**
 * Camino de niveles: el premio de cada nivel del año está fijado de antemano, para poder enseñar los próximos (components/LevelPath.tsx).
 * Se reparten en grupos de 10 niveles barajados con el año como semilla, así que cada grupo cumple exactamente las proporciones de SHARE
 * y todos los dispositivos ven el mismo camino. Lo recibido sale de State.pearls (claves nivel/…, en lib/pearls.ts).
 */
import { LEVEL_AVATARS } from '../data/shop'
import { PIECES, weekOf } from './badges'
import { addOmamori, between, levelAvatars, LEVEL_PEARLS, PIECE_CHANCE, piecesOf, specialPrize } from './pearls'
import { seeded } from './random'
import { getState, level, notifyTestRecorded, studyDay, yearXp, type State } from './store'

/** Las perlas y las piezas van siempre dentro de un omamori: los demás, menos el avatar, son lo que ya salió de uno */
export type PrizeKind = 'pieza' | 'omamori' | 'perlas' | 'avatar' | 'x2' | 'examen'
/** Cuántos niveles de cada 10 dan cada premio; «perlas» y «pieza» son omamoris con más perlas (RICH_PEARLS) o con una pieza segura */
export const SHARE = { pieza: 2, omamori: 4, perlas: 3, avatar: 1 }
/** Lo que traen los omamoris con más perlas */
export const RICH_PEARLS = [30, 50] as const
/** Las que trae el de un nivel cuyo premio ya no se puede dar: puzzle completo o todos los avatares conseguidos */
export const INSTEAD_PEARLS = RICH_PEARLS[1]
const GROUP = Object.entries(SHARE).flatMap(([k, n]) => Array<keyof typeof SHARE>(n).fill(k as keyof typeof SHARE))

/** Premio fijado para un nivel (del 2 en adelante). No cambiar el reparto a mitad de año: movería los premios que ya se han visto. */
function planned(year: string, lv: number): { kind: keyof typeof SHARE; pearls: number } {
  const i = lv - 2, group = Math.floor(i / GROUP.length)
  const rnd = seeded(`${year}/${group}`)
  const bag = [...GROUP]
  for (let a = bag.length - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [bag[a], bag[b]] = [bag[b], bag[a]] }
  const [min, max] = RICH_PEARLS
  const kind = bag[i % GROUP.length]
  return { kind, pearls: kind === 'perlas' ? min + Math.floor(seeded(`${year}/perlas/${lv}`)() * (max - min + 1)) : 0 }
}

export interface LevelPrize { lv: number; kind: PrizeKind; /** Las que dio o, si ya están fijadas, las que dará */ pearls: number; /** Sin abrir: trae seguro una pieza del puzzle */ piece?: boolean; /** id de LEVEL_AVATARS */ avatar?: string; got: boolean }

/** nivel/2026/5, nivel/perlas/2026/5 (también x2 y examen), nivel/pieza/<lunes>/2026/5, nivel/avatar/<id>/2026/5 y, de cuando los niveles eran por mes, nivel/2026-12/5 */
const KEY = /^nivel\/(?:(perlas|x2|examen)\/|(pieza)\/[^/]+\/|(avatar)\/([^/]+)\/)?(\d{4})(?:-\d\d)?\/(\d+)$/

/** Niveles subidos en total, sumando los de todos los años: el nivel vuelve a 1 cada enero, pero esto no baja (ni al perder puntos en un duelo, si ya se dio su premio). */
export function levelsClimbed(s: Pick<State, 'xp' | 'log' | 'duels' | 'pearls'>) {
  const best: Record<string, number> = {}
  const add = (year: string, lv: number) => { best[year] = Math.max(best[year] ?? 1, lv) }
  for (const key in s.pearls) { const m = KEY.exec(key); if (m) add(m[5], +m[6]) }
  for (const year of new Set([studyDay(), ...Object.keys(s.log)].map((d) => d.slice(0, 4)))) add(year, level(yearXp(s, year)).lv)
  return Object.values(best).reduce((sum, lv) => sum + lv - 1, 0)
}

/**
 * Premios del nivel 2 a `to`: de los recibidos, lo que había dentro; los demás, como están fijados y sin abrir.
 */
export function levelPrizes(pearls: State['pearls'], year: string, to: number): LevelPrize[] {
  const got = new Map<number, LevelPrize>()
  for (const [key, n] of Object.entries(pearls)) {
    const m = KEY.exec(key)
    if (m?.[5] === year) got.set(+m[6], { lv: +m[6], kind: (m[1] ?? m[2] ?? m[3] ?? 'perlas') as PrizeKind, pearls: n, avatar: m[4], got: true })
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
  const piece = () => addOmamori(`nivel/pieza/${week}/${year}/${lv}`, { pearls: 0, level: lv, piece: have + 1 })
  const rich = (pearls: number) => addOmamori(`nivel/perlas/${year}/${lv}`, { pearls, level: lv })
  const special = p.kind === 'avatar' ? null : specialPrize()
  if (p.kind === 'avatar') addOmamori(`nivel/avatar/${p.avatar}/${year}/${lv}`, { pearls: 0, level: lv, avatar: `nivel/${p.avatar}`, direct: true })
  else if (special) addOmamori(`nivel/${special}/${year}/${lv}`, { pearls: 0, level: lv, ...(special === 'x2' ? { x2: true } : { exam: true }) })
  // Un omamori normal también puede traer pieza, por suerte. Con el puzzle completo, la pieza se cambia por perlas.
  else if (p.piece || (!p.pearls && Math.random() < PIECE_CHANCE)) {
    if (have < PIECES) piece()
    else rich(INSTEAD_PEARLS)
  } else if (p.pearls) rich(p.pearls)
  else addOmamori(`nivel/${year}/${lv}`, { pearls: between(...LEVEL_PEARLS), level: lv })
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
