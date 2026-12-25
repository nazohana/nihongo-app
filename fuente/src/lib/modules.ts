/**
 * Qué temas (módulos) de cada nivel del JLPT se ven en Temas: los primeros, repartidos de dos en dos entre los headers, y uno más por cada EVERY niveles de experiencia.
 * Hacer el Test JLPT de un nivel, con cualquier nota, los enseña todos. Los ya empezados se ven siempre.
 */
import { topicsOf } from '../data/topics'
import { levelsClimbed } from './levels'
import { getState, update, type State } from './store'
import type { Topic } from './types'

type Jlpt = 'N5' | 'N4'
/** Módulos entre header y header, y los que se ven desde el principio: hay cuatro huecos */
export const PER_GAP = 2
export const FIRST_TOPICS = 4 * PER_GAP
/** Cada cuántos niveles de experiencia sale otro */
export const EVERY = 2
/** Con esta nota o más, un tema está completado */
const DONE = 80

/** temas/N4/<n>: niveles que se habían subido al abrir el N4, desde donde cuentan los suyos (State.pearls; siempre 0 perlas) */
const N4_FROM = 'temas/N4/'
const n4From = (s: State) => Object.keys(s.pearls).filter((k) => k.startsWith(N4_FROM)).map((k) => +k.slice(N4_FROM.length))
export function markN4() {
  const s = getState()
  if (s.unlocked.N4 && !n4From(s).length) update((d) => { d.pearls[N4_FROM + levelsClimbed(s)] = 0 })
}

const allOpen = (s: State, jlpt: Jlpt) => (jlpt === 'N5' && s.unlocked.N4) || s.exams.some((e) => e.level === jlpt && e.mode === 'jlpt')
/** Niveles subidos que cuentan para los módulos de ese nivel del JLPT */
const climbed = (s: State, jlpt: Jlpt) => { const all = levelsClimbed(s); return jlpt === 'N5' ? all : all - Math.min(all, ...n4From(s)) }
const started = (s: State, t: Topic) =>
  (s.completed[t.id] ?? 0) >= DONE || t.subtopics.some((x) => x.id in s.completed) || s.tests.some((x) => x.scope === t.id || t.subtopics.some((y) => y.id === x.scope))

export function visibleTopics(s: State, jlpt: Jlpt): Topic[] {
  const list = topicsOf(jlpt)
  if (allOpen(s, jlpt)) return list
  const open = FIRST_TOPICS + Math.floor(climbed(s, jlpt) / EVERY)
  return list.filter((t, i) => i < open || started(s, t))
}

/** Cuántos niveles hay que subir para que salga el siguiente módulo; null si ya se ven todos. Salta los que ya se ven por estar empezados. */
export function levelsToNext(s: State, jlpt: Jlpt): number | null {
  const seen = visibleTopics(s, jlpt), i = topicsOf(jlpt).findIndex((t) => !seen.includes(t))
  return i < 0 ? null : (i + 1 - FIRST_TOPICS) * EVERY - climbed(s, jlpt)
}

/** Cada dos temas hay un omamori, solo a partir de los que se van desbloqueando: los dos que hay antes del que va tras `t`, o null si ahí no hay */
export function omamoriPair(t: Topic): [Topic, Topic] | null {
  if (t.level === 'viaje') return null
  const list = topicsOf(t.level), n = list.indexOf(t) + 1
  return n >= FIRST_TOPICS && n % 2 === 0 && n < list.length ? [list[n - 2], t] : null
}
