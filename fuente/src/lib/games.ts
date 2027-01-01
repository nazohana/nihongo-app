/** Minijuegos de los tests (data/games.ts): todo test lleva uno. Los escritos a mano, según el subtema; los de meter dibujos en la cesta (sortGame), con cualquier palabra, kana o kanji ilustrado. */
import { BOXES, GAMES, itemOf, THINGS, type Game } from '../data/games'
import { pickFresh, shuffle } from './random'
import type { Activity, Focus, GameItem, ItemRef, Meaning } from './types'

type GameAct = Extract<Activity, { kind: 'game' }>
const LIST = Object.entries(GAMES).flatMap(([sub, l]) => l.map((game, i) => ({ id: `g-${sub}-${i + 1}`, sub, top: +sub.slice(1, 3), game })))
type Item = (typeof LIST)[number]
const BY_ID = new Map(LIST.map((x) => [x.id, x]))

function make({ id, game }: { id: string; game: Game }): GameAct {
  const { play } = game
  return {
    kind: 'game', label: game.label ?? 'Haz lo que dice', prompt: game.jp, play: play.type === 'board' ? { ...play, items: shuffle(play.items) } : play,
    explanation: `Dice «${game.es}»${game.why ? ` ${game.why}` : ''}`, means: [{ es: game.es }], refs: [{ src: 'scene', id }],
  }
}
export const gameById = (id: string): Activity | null => { const x = BY_ID.get(id); return x ? make(x) : null }
export const describeGame = (id: string) => { const x = BY_ID.get(id); return x ? { jp: x.game.jp, es: x.game.es } : null }
export const gameSub = (id: string) => BY_ID.get(id)?.sub
export const gameTopic = (id: string) => BY_ID.get(id)?.sub.slice(0, 3)

const KEEP = 10
/** `own` apunta la actividad en el test, o da nulo si repite algo de él: entonces, otra */
type Own = (a: Activity) => Activity | null
function first(tiers: Item[][], own: Own): Activity | null {
  for (let left = tiers, i = 0; i < 12; i++) {
    const x = pickFresh('game', left, (y) => y.id, KEEP), a = x && own(make(x))
    if (a || !x) return a ?? null
    left = left.map((t) => t.filter((y) => y !== x))
  }
  return null
}
/** El del subtema, si no ha salido hace poco; si no, otro de su tema o de los anteriores */
export function gameFor(f: Focus, own: Own): Activity | null {
  const known = LIST.filter((x) => x.top && x.top <= f.top)
  // El vocabulario suelto no tiene subtema: ahí van sus palabras (sortGame)
  if (!f.subs.length) return null
  const topics = new Set(f.subs.map((s) => s.slice(0, 3)))
  return first([LIST.filter((x) => f.subs.includes(x.sub)), known.filter((x) => topics.has(x.sub.slice(0, 3))), known.filter((x) => x.top >= f.top - 3), known], own)
}
export const travelGame = (subs: string[], own: Own) => first([LIST.filter((x) => subs.includes(x.sub)), LIST.filter((x) => !x.top)], own)
/** Otro en lugar de uno del que se avisa */
export function swapGame(a: Activity, own: Own): Activity | null {
  const me = BY_ID.get(a.refs[0]?.id)
  if (!me) return null
  const mates = LIST.filter((x) => x !== me && !x.top === !me.top && x.top <= me.top)
  return first([mates.filter((x) => x.sub === me.sub), mates.filter((x) => x.top === me.top), mates], own)
}

/** Dibujos que ya están recortados, sin fondo */
const CUT = new Set(Object.values(THINGS).flatMap(([img]) => (/^games\/[vk]-/.test(img) ? [img.slice(6)] : [])))
interface Word { text: string; img: string; es: string; note: string }
/** «a la caja», «al calendario» */
export const toBox = (box: string) => `a ${BOXES[box].es}`.replace(/^a el /, 'al ')
/** Leer una o dos palabras y llevar sus dibujos a su sitio (homeOf, en data/games.ts), que es el mismo para todas las piezas */
export function sortGame(box: string, mine: Word[], all: Word[], lang: 'ja' | 'romaji', rest: { means: Meaning[]; refs: ItemRef[] }): Activity {
  const cut = all.every((x) => CUT.has(x.img))
  const item = (x: Word): GameItem => ({ key: x.text, img: (cut ? 'games/' : 'scenes/') + x.img, jp: x.text, es: x.es.split(/[,;]/)[0] })
  return {
    kind: 'game', label: `Arrastra ${toBox(box)}`, prompt: mine.map((x) => x.text).join('、'), list: mine.map((x) => x.text), listLang: lang,
    play: { type: 'board', box, spots: [], items: shuffle(all.map(item)), goal: { [box]: mine.map((x) => x.text) } },
    explanation: mine.map((x) => x.note).join(' '), ...rest,
  }
}
/** Viñetas que se ven, para no repetirlas en el test */
export const gamePics = ({ play }: GameAct): string[] => (play.type === 'find' ? [play.scene] : play.type !== 'board' ? [] : [...play.items, ...play.spots].flatMap((x) => (x.img ? [x.img.replace(/^(scenes|games)\//, '')] : [])))
export { itemOf }
