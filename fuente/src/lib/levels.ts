/**
 * Camino de niveles: el premio de cada nivel está fijado de antemano, para poder enseñar los próximos (components/LevelPath.tsx).
 * Se reparten en grupos de 10 niveles barajados con una semilla fija, así que cada grupo cumple exactamente las proporciones de SHARE
 * y todos los dispositivos ven el mismo camino. Lo recibido sale de State.pearls (claves nivel/…, en lib/pearls.ts).
 */
import { LEVEL_AVATARS } from '../data/shop'
import { PIECES, weekOf } from './badges'
import { addOmamori, between, giveLevelGold, levelAvatars, LEVEL_PEARLS, PIECE_CHANCE, piecesOf, quietly, specialPrize } from './pearls'
import { isGold, LEVEL_KEY, levelTopics, SEED, topicWon } from './modules'
import { seeded } from './random'
import { getState, level, notifyTestRecorded, totalXp, type State } from './store'

/** Las perlas y las piezas van siempre dentro de un omamori: los demás, menos el avatar, son lo que ya salió de uno */
export type PrizeKind = 'tema' | 'pieza' | 'omamori' | 'perlas' | 'avatar' | 'x2' | 'examen' | 'dorado' | 'x3' | 'protector'
/** Cuántos niveles de cada 10 dan cada premio; «perlas» y «pieza» son omamoris con más perlas (RICH_PEARLS) o con una pieza segura */
export const SHARE = { pieza: 2, omamori: 4, perlas: 3, avatar: 1 }
/** Lo que traen los omamoris con más perlas */
export const RICH_PEARLS = [30, 50] as const
/** Las que trae el de un nivel cuyo premio ya no se puede dar: puzzle completo o todos los avatares conseguidos */
export const INSTEAD_PEARLS = RICH_PEARLS[1]
const GROUP = Object.entries(SHARE).flatMap(([k, n]) => Array<keyof typeof SHARE>(n).fill(k as keyof typeof SHARE))

/** Premio fijado para un nivel (del 2 en adelante). No cambiar el reparto: movería los premios que ya se han visto. */
function planned(lv: number): { kind: keyof typeof SHARE; pearls: number } {
  const i = lv - 2, group = Math.floor(i / GROUP.length)
  const rnd = seeded(`${SEED}/${group}`)
  const bag = [...GROUP]
  for (let a = bag.length - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [bag[a], bag[b]] = [bag[b], bag[a]] }
  const [min, max] = RICH_PEARLS
  const kind = bag[i % GROUP.length]
  return { kind, pearls: kind === 'perlas' ? min + Math.floor(seeded(`${SEED}/perlas/${lv}`)() * (max - min + 1)) : 0 }
}

export interface LevelPrize { lv: number; kind: PrizeKind; /** Las que dio o, si ya están fijadas, las que dará */ pearls: number; /** Sin abrir: trae seguro una pieza del puzzle */ piece?: boolean; /** Su id de foto */ avatar?: string; /** Omamori dorado, también ya abierto */ gold?: true; /** Tema que se desbloquea en ese nivel: es su premio */ topic?: string; got: boolean }

/**
 * Premios del nivel 2 a `to`: de los recibidos, lo que había dentro; los demás, como están fijados y sin abrir.
 * En los niveles que desbloquean un tema (lib/modules.ts) el premio es ese tema, que sale como recibido si ya se tenía; el avatar que tocaba en uno de ellos pasa al siguiente nivel libre.
 * Cada 15 niveles es un omamori dorado, en lugar del que tocara; un avatar o un tema que cayera ahí pasa también al siguiente. Los que ya se recogieron no cambian.
 */
export function levelPrizes(s: State, to: number): LevelPrize[] {
  const { pearls } = s, topics = levelTopics(s)
  const got = new Map<number, LevelPrize>()
  for (const [key, n] of Object.entries(pearls)) {
    const m = LEVEL_KEY.exec(key)
    if (m?.[3] === 'dorado') got.set(+m[5], { lv: +m[5], ...(m[4].includes('~') ? { kind: 'avatar', avatar: m[4].replace('~', '/') } : { kind: m[4] as PrizeKind }), pearls: n, gold: true, got: true })
    else if (m) got.set(+m[5], { lv: +m[5], kind: (m[1] ?? m[2] ?? m[3] ?? 'perlas') as PrizeKind, pearls: n, ...(m[3] && (m[3] === 'tema' ? { topic: topicWon(m[4], +m[5]) } : { avatar: `nivel/${m[4]}` })), got: true })
  }
  const owned = levelAvatars(pearls)
  const left = LEVEL_AVATARS.map((a) => a.id).filter((id) => !owned.includes(id))
  let owed = 0
  return Array.from({ length: Math.max(0, to - 1) }, (_, i) => {
    const lv = i + 2
    const mine = got.get(lv), p = planned(lv), news = topics.get(lv), topic = mine ? mine.topic : news?.id, gold = mine ? mine.gold : isGold(lv)
    // Un avatar aplazado sale en el primer nivel sin tema ni omamori dorado que no traiga ya el suyo
    if (topic || gold) { if (p.kind === 'avatar') owed++ }
    else if (p.kind !== 'avatar' && owed && (!mine || mine.kind === 'avatar')) { owed--; p.kind = 'avatar' }
    if (mine) return mine
    if (gold) return { lv, kind: 'dorado', pearls: 0, gold, got: false }
    if (topic) return { lv, kind: 'tema', pearls: 0, topic, got: news!.open }
    if (p.kind !== 'avatar') return { lv, kind: 'omamori', pearls: p.pearls, piece: p.kind === 'pieza', got: false }
    const avatar = left.shift()
    return avatar ? { lv, kind: 'avatar', pearls: 0, avatar: `nivel/${avatar}`, got: false } : { lv, kind: 'omamori', pearls: INSTEAD_PEARLS, got: false }
  })
}

/** Da el premio de un nivel, una sola vez, aunque ya se hubiera alcanzado en otro dispositivo. */
function givePrize(lv: number) {
  const s = getState()
  const p = levelPrizes(s, lv)[lv - 2]
  // El tema ya se ve al llegar a su nivel: se anuncia, salvo que se tuviera de antes
  if (p?.topic && !levelTopics(s).get(lv)?.had && !Object.keys(s.pearls).some((k) => +(LEVEL_KEY.exec(k)?.[5] ?? 0) === lv)) return addOmamori(`nivel/tema/${p.topic}/${SEED}/${lv}`, { pearls: 0, level: lv, topic: p.topic, direct: true })
  if (!p || p.got) return
  if (p.gold) return giveLevelGold(lv, (what) => `nivel/dorado/${what}/${SEED}/${lv}`)
  const week = weekOf(), have = piecesOf(s, week)
  const piece = () => addOmamori(`nivel/pieza/${week}/${SEED}/${lv}`, { pearls: 0, level: lv, piece: have + 1 })
  const rich = (pearls: number) => addOmamori(`nivel/perlas/${SEED}/${lv}`, { pearls, level: lv })
  const special = p.kind === 'avatar' ? null : specialPrize()
  if (p.kind === 'avatar') addOmamori(`${p.avatar!.replace('/', '/avatar/')}/${SEED}/${lv}`, { pearls: 0, level: lv, avatar: p.avatar, direct: true })
  else if (special) addOmamori(`nivel/${special}/${SEED}/${lv}`, { pearls: 0, level: lv, ...(special === 'x2' ? { x2: true } : { exam: true }) })
  // Un omamori normal también puede traer pieza, por suerte. Con el puzzle completo, la pieza se cambia por perlas.
  else if (p.piece || (!p.pearls && Math.random() < PIECE_CHANCE)) {
    if (have < PIECES) piece()
    else rich(INSTEAD_PEARLS)
  } else if (p.pearls) rich(p.pearls)
  else addOmamori(`nivel/${SEED}/${lv}`, { pearls: between(...LEVEL_PEARLS), level: lv })
}

/** Los premios de los niveles subidos en un test */
export function giveLevelPrizes(from: number, to: number) {
  for (let lv = from + 1; lv <= to; lv++) givePrize(lv)
}

/** Recoge en el camino el de un nivel ya alcanzado que no lo dio (de antes de que hubiera premios, o subido al sincronizar) */
export function claimLevel(lv: number) {
  if (lv > level(totalXp(getState())).lv) return
  givePrize(lv)
  queueMicrotask(notifyTestRecorded)
}

/** Recoge de golpe los de varios niveles, sin sus ventanas. Quedan guardados al momento; devuelve lo que traía cada uno. */
export function claimLevels(lvs: number[]): LevelPrize[] {
  quietly(() => lvs.forEach(givePrize))
  return levelPrizes(getState(), Math.max(...lvs)).filter((p) => lvs.includes(p.lv))
}
