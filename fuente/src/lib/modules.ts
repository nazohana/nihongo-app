/**
 * Qué temas (módulos) de cada nivel del JLPT se ven: los primeros
 * y los demás de uno en uno al subir de nivel: cada tema es el premio de su nivel en el camino (lib/levels.ts).
 * Aprobar el Test JLPT de un nivel los enseña todos. Los superados se ven siempre, y los empezados también, salvo una lección suelta de más adelante en el N5.
 */
import { topicsOf } from '../data/topics'
import { getState, level, totalXp, update, type State } from './store'
import type { Topic } from './types'

type Jlpt = 'N5' | 'N4'
/** Los que se ven desde el principio en cada nivel del JLPT. */
export const FIRST_TOPICS = { N5: 3, N4: 8 } as const
/** Niveles que hay que subir hasta el siguiente tema, con `n` ya desbloqueados. Ritmo del usuario: 2 y 3 por turnos, 12 veces, y, desde ahí, 4. */
const wait = (n: number) => (n < 12 ? 2 + n % 2 : 4)
/** Niveles subidos con los que sale el desbloqueo número `k` (desde 1): en los niveles 3, 6, 8, 11, 13, 16, 18… */
export const climbsFor = (k: number): number => (k < 1 ? 0 : climbsFor(k - 1) + wait(k - 1))

/** Cada tantos niveles, el premio es un omamori dorado (lib/levels.ts) */
export const GOLD_EVERY = 15
export const isGold = (lv: number) => lv % GOLD_EVERY === 0
/** Cada tantos niveles, un espíritu exclusivo, salvo donde va el omamori dorado */
export const SPIRIT_EVERY = 5
export const isSpirit = (lv: number) => lv % SPIRIT_EVERY === 0 && !isGold(lv)
/** Niveles subidos desde `from` con los que sale el tema de la posición `i`, con `first` al principio. Si cae en un nivel con omamori dorado, espera al siguiente; si cae en el de un espíritu, sale en el anterior. */
const climbsTo = (from: number, i: number, first: number, count = climbsFor) => { const n = count(i + 1 - first), lv = from + n + 1; return isGold(lv) ? n + 1 : count === climbsFor && isSpirit(lv) ? n - 1 : n }
/** Hasta este día los primeros salían antes, tras subir estos niveles: a quien ya los tenía no se le cierran, y siguen siendo el premio de su nivel de entonces */
const BEFORE = '2026-12-29'
const climbsBefore = (k: number) => [0, 2, 4, 6, 8, 11][k] ?? Infinity
/** Nivel en el que sale el tema de la posición `i` del N5 */
export const n5Level = (i: number) => climbsTo(0, i, FIRST_TOPICS.N5) + 1
export const n5Levels = () => topicsOf('N5').slice(FIRST_TOPICS.N5).map((_, i) => n5Level(i + FIRST_TOPICS.N5))

/** Semilla del reparto, y parte de las claves de los premios. Es el año en que se estrenó, de cuando el nivel empezaba de nuevo cada enero: no cambiarla, o se moverían y se volverían a dar. */
export const SEED = '2026'
/** nivel/2026/5, nivel/perlas/2026/5 (también x2 y examen), nivel/pieza/<lunes>/2026/5, nivel/avatar/<id>/2026/5, nivel/tema/<id>/2026/5, nivel/dorado/<qué traía>/2026/15 y, de cuando los niveles eran por mes, nivel/2026-12/5 */
export const LEVEL_KEY = /^nivel\/(?:(perlas|x2|examen)\/|(pieza)\/[^/]+\/|(avatar|tema|dorado)\/([^/]+)\/)?\d{4}(?:-\d\d)?\/(\d+)$/
const climbs = (xp: number) => level(xp).lv - 1
/** Niveles subidos: no baja al perder puntos en un duelo, si ya se dio el premio */
const levelsClimbed = (s: Pick<State, 'xp' | 'log' | 'pills' | 'duels' | 'pearls'>) =>
  Math.max(climbs(totalXp(s)), ...Object.keys(s.pearls).map((k) => +(LEVEL_KEY.exec(k)?.[5] ?? 1) - 1))

/** Con esta nota o más, un tema está completado */
const DONE = 80

/** temas/N4/<n>: niveles que se habían subido al abrir el N4, desde donde cuentan los suyos (State.pearls; siempre 0 perlas) */
const N4_FROM = 'temas/N4/'
const n4From = (s: State) => Object.keys(s.pearls).filter((k) => k.startsWith(N4_FROM)).map((k) => +k.slice(N4_FROM.length))
export function markN4() {
  const s = getState()
  if (s.unlocked.N4 && !n4From(s).length) update((d) => { d.pearls[N4_FROM + levelsClimbed(s)] = 0 })
}

/** temas/N5/<tema>: la zona de la Ruta en la que ha dejado un test de todo el N5 (lib/place.ts), abierta aunque su nivel quede lejos (State.pearls; siempre 0 perlas) */
const openKey = (jlpt: Jlpt, topic: string) => `temas/${jlpt}/${topic}`
export function openTopic(topic: Topic) {
  if (topic.level !== 'N5' || visibleTopics(getState(), topic.level).includes(topic)) return
  update((d) => { d.pearls[openKey('N5', topic.id)] = 0 })
}

/** Hasta este momento bastaba con hacer el Test JLPT, con cualquier nota: a quien ya lo hizo no se le esconde nada */
const ANY_MARK = Date.UTC(2026, 11, 26, 3)
const allOpen = (s: State, jlpt: Jlpt) => (jlpt === 'N5' && s.unlocked.N4) || s.exams.some((e) => e.level === jlpt && e.mode === 'jlpt' && (e.pass || e.at < ANY_MARK))
/** Niveles subidos cuando empiezan a contar los módulos de ese nivel del JLPT */
const fromOf = (s: State, jlpt: Jlpt) => (jlpt === 'N5' ? 0 : Math.min(levelsClimbed(s), ...n4From(s)))
/** Hasta este día salía uno cada 2 niveles: los que salieron así se conservan */
const OLD_RULE = '2026-12-25'
const oldTopics = (s: State, jlpt: Jlpt) => Math.max(0, Math.floor((climbs(totalXp(s, OLD_RULE)) - fromOf(s, jlpt)) / 2))
/** Una lección suelta comprada antes de llegar a ella (lib/locks.ts), en la Ruta o en el buscador de los reels (State.pearls). Estudiarla no abre su ruta. */
export const lessonKey = (sub: string) => `compra/leccion/${sub}`
const started = (s: State, t: Topic) => {
  const own = t.subtopics.filter((x) => !(lessonKey(x.id) in s.pearls))
  return (s.completed[t.id] ?? 0) >= DONE || own.some((x) => x.id in s.completed) || s.tests.some((x) => x.scope === t.id || own.some((y) => y.id === x.scope))
}
/** Los que se veían al principio en el N5 hasta la v408 */
const EIGHT = 8
/** El tema que dio un nivel. En el N5, los de cuando se empezaba con 8 valen por el que ahora ocupa su puesto: el primero en salir (t09) es ahora t04. Así ningún premio recogido se pierde ni se repite. */
export function topicWon(id: string, lv: number): string {
  const all = topicsOf('N5'), i = all.findIndex((t) => t.id === id)
  return i >= EIGHT && lv < n5Level(i) ? all[i - EIGHT + FIRST_TOPICS.N5].id : id
}
/** Temas que ya han sido el premio de un nivel, y de cuál */
const wonTopics = (s: State) => new Map(Object.keys(s.pearls).map((k) => LEVEL_KEY.exec(k)).filter((x) => x?.[3] === 'tema').map((x) => [topicWon(x![4], +x![5]), +x![5]]))

/** Cómo va cada tema de un nivel del JLPT: con cuántos niveles subidos sale, si ya se ve y si se veía sin que hiciera falta subir */
function plan(s: State, jlpt: Jlpt) {
  const won = wonTopics(s), from = fromOf(s, jlpt), up = levelsClimbed(s) - from, first = FIRST_TOPICS[jlpt], all = topicsOf(jlpt)
  const n5 = jlpt === 'N5', free = first + (n5 ? 0 : oldTopics(s, jlpt)), everything = allOpen(s, jlpt)
  const then = climbs(totalXp(s, BEFORE)) - from
  /** Niveles subidos con los que le sale */
  const at = (i: number) => { const old = i < first ? Infinity : climbsTo(from, i, first, climbsBefore); return old <= then ? old : climbsTo(from, i, first) }
  const passed = (t?: Topic) => !!t && (s.completed[t.id] ?? 0) >= DONE
  // En la Ruta, una lección suelta de más adelante no abre su zona: la abre haberla superado, o empezarla con la de antes superada
  const mine = (t: Topic, i: number) => (n5 ? passed(t) || (passed(all[i - 1]) && started(s, t)) : started(s, t))
  const already = all.map((t, i) => everything || i < free || openKey(jlpt, t.id) in s.pearls || mine(t, i))
  // La Ruta no tiene huecos: con una zona abierta, lo están también todas las de antes
  const had = n5 ? all.map((_, i) => already.includes(true, i)) : already
  const seen = all.map((t, i) => had[i] || won.has(t.id) || at(i) <= up)
  const open = n5 ? all.map((_, i) => seen.includes(true, i)) : seen
  return { from, up, first, topics: all.map((topic, i) => ({ topic, prize: i >= first, lv: won.get(topic.id) ?? from + at(i) + 1, had: had[i], open: open[i] })) }
}

export const visibleTopics = (s: State, jlpt: Jlpt): Topic[] => plan(s, jlpt).topics.filter((x) => x.open).map((x) => x.topic)

/** Cuántos niveles hay que subir para que salga el siguiente módulo; null si ya se ven todos */
export function levelsToNext(s: State, jlpt: Jlpt): number | null {
  const { from, up, topics } = plan(s, jlpt), next = topics.find((x) => !x.open)
  return next ? next.lv - 1 - from - up : null
}

export interface LevelTopic { id: string; /** Ya se ve en Temas */ open: boolean; /** Se tenía sin llegar a ese nivel: por el Test JLPT, por haberlo empezado o por la regla de antes */ had: boolean }
/** Los temas que son el premio de un nivel del camino */
export function levelTopics(s: State): Map<number, LevelTopic> {
  const out = new Map<number, LevelTopic>()
  for (const jlpt of s.unlocked.N4 ? (['N5', 'N4'] as const) : (['N5'] as const))
    for (const { topic, prize, lv, had, open } of plan(s, jlpt).topics) if (prize) out.set(lv, { id: topic.id, open, had })
  return out
}

/** Cada dos temas hay un omamori, desde el principio: los dos que hay antes del que va tras `t`, o null si ahí no hay */
export function omamoriPair(t: Topic): [Topic, Topic] | null {
  if (t.level === 'viaje') return null
  const list = topicsOf(t.level), n = list.indexOf(t) + 1
  return n % 2 === 0 && n < list.length ? [list[n - 2], t] : null
}
