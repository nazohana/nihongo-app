/**
 * Qué temas (módulos) de cada nivel del JLPT se ven: los primeros
 * y los demás de uno en uno al subir de nivel: cada tema es el premio de su nivel en el camino (lib/levels.ts).
 * Aprobar el Test JLPT de un nivel los enseña todos. Los ya empezados se ven siempre.
 */
import { topicsOf } from '../data/topics'
import { getState, level, totalXp, update, type State } from './store'
import type { Topic } from './types'

type Jlpt = 'N5' | 'N4'
/** Los que se ven desde el principio */
export const FIRST_TOPICS = 8
/** Niveles que hay que subir hasta el siguiente tema, con `n` ya desbloqueados. Fórmula del usuario, hacia arriba: 1 + n/2; pero el primero sale en el nivel 3. */
const wait = (n: number) => (n ? Math.ceil(1 + n / 2) : 2)
/** Niveles subidos con los que sale el desbloqueo número `k` (desde 1): en los niveles 3, 5, 7, 10, 13, 17, 21… */
export const climbsFor = (k: number): number => (k < 1 ? 0 : climbsFor(k - 1) + wait(k - 1))

/** Cada tantos niveles, el premio es un omamori dorado (lib/levels.ts) */
export const GOLD_EVERY = 15
export const isGold = (lv: number) => lv % GOLD_EVERY === 0
/** Niveles subidos desde `from` con los que sale el tema de la posición `i`. Si cae en un nivel con omamori dorado, espera al siguiente. */
const climbsTo = (from: number, i: number) => { const n = climbsFor(i + 1 - FIRST_TOPICS); return isGold(from + n + 1) ? n + 1 : n }

/** Semilla del reparto, y parte de las claves de los premios. Es el año en que se estrenó, de cuando el nivel empezaba de nuevo cada enero: no cambiarla, o se moverían y se volverían a dar. */
export const SEED = '2026'
/** nivel/2026/5, nivel/perlas/2026/5 (también x2 y examen), nivel/pieza/<lunes>/2026/5, nivel/avatar/<id>/2026/5, nivel/tema/<id>/2026/5, nivel/dorado/<qué traía>/2026/15 y, de cuando los niveles eran por mes, nivel/2026-12/5 */
export const LEVEL_KEY = /^nivel\/(?:(perlas|x2|examen)\/|(pieza)\/[^/]+\/|(avatar|tema|dorado)\/([^/]+)\/)?\d{4}(?:-\d\d)?\/(\d+)$/
const climbs = (xp: number) => level(xp).lv - 1
/** Niveles subidos: no baja al perder puntos en un duelo, si ya se dio el premio */
const levelsClimbed = (s: Pick<State, 'xp' | 'log' | 'duels' | 'pearls'>) =>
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
/** Se ve sin que haga falta subir de nivel. `i`: su posición en la lista de su nivel del JLPT */
const already = (s: State, jlpt: Jlpt, t: Topic, i: number) => allOpen(s, jlpt) || openKey(jlpt, t.id) in s.pearls || i < FIRST_TOPICS + oldTopics(s, jlpt) || started(s, t)

/** Temas que ya han sido el premio de un nivel, y de cuál */
const wonTopics = (s: State) => new Map(Object.keys(s.pearls).map((k) => LEVEL_KEY.exec(k)).filter((x) => x?.[3] === 'tema').map((x) => [x![4], +x![5]]))

export function visibleTopics(s: State, jlpt: Jlpt): Topic[] {
  const from = fromOf(s, jlpt), up = levelsClimbed(s) - from, won = wonTopics(s)
  return topicsOf(jlpt).filter((t, i) => already(s, jlpt, t, i) || climbsTo(from, i) <= up || won.has(t.id))
}

/** Cuántos niveles hay que subir para que salga el siguiente módulo; null si ya se ven todos */
export function levelsToNext(s: State, jlpt: Jlpt): number | null {
  const seen = visibleTopics(s, jlpt), from = fromOf(s, jlpt), i = topicsOf(jlpt).findIndex((t) => !seen.includes(t))
  return i < 0 ? null : climbsTo(from, i) - (levelsClimbed(s) - from)
}

export interface LevelTopic { id: string; /** Ya se ve en Temas */ open: boolean; /** Se tenía sin llegar a ese nivel: por el Test JLPT, por haberlo empezado o por la regla de antes */ had: boolean }
/** Los temas que son el premio de un nivel del camino */
export function levelTopics(s: State): Map<number, LevelTopic> {
  const out = new Map<number, LevelTopic>(), won = wonTopics(s)
  for (const jlpt of s.unlocked.N4 ? (['N5', 'N4'] as const) : (['N5'] as const)) {
    const seen = visibleTopics(s, jlpt), from = fromOf(s, jlpt)
    topicsOf(jlpt).forEach((t, i) => { if (i >= FIRST_TOPICS) out.set(won.get(t.id) ?? from + climbsTo(from, i) + 1, { id: t.id, open: seen.includes(t), had: already(s, jlpt, t, i) }) })
  }
  return out
}

/** Cada dos temas hay un omamori, desde el principio: los dos que hay antes del que va tras `t`, o null si ahí no hay */
export function omamoriPair(t: Topic): [Topic, Topic] | null {
  if (t.level === 'viaje') return null
  const list = topicsOf(t.level), n = list.indexOf(t) + 1
  return n % 2 === 0 && n < list.length ? [list[n - 2], t] : null
}
