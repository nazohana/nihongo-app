/**
 * Qué le gusta estudiar a cada persona, para ordenar «¿Qué te apetece estudiar?» (lib/reels.ts): cuenta sus tests por categoría (Alfabetos), por subsección (Katakana) y por lección.
 * Lo reciente pesa más: un test vale la mitad cada HALF días, así que al cambiar de costumbres cambia el orden. Suma también lo guardado en Favoritos y lo que ha pedido ver más en los Reels.
 * Los exámenes, las prácticas mezcladas, los duelos y Repaso no dicen nada de lo que gusta, así que no cuentan.
 */
import { TOPICS } from '../data/topics'
import { TRAVEL } from '../data/topics/t00'
import { isLegend, legendOf } from './legends'
import { tasteOf, type Area } from './skills'
import type { State } from './store'

/** Las categorías, en el orden en que salen a quien aún no ha estudiado nada; también deshace los empates */
export const CATEGORIES = ['alfabetos', 'vocabulario', 'gramatica', 'leyendas', 'historietas', 'cultura', 'karaoke', 'viajes'] as const
export type Category = (typeof CATEGORIES)[number]

/** Lecciones de la Ruta que son de palabras */
const ROUTE_WORDS = new Set(TOPICS.flatMap((t) => t.subtopics.filter((x) => x.words).map((x) => x.id)))
/** De qué categoría y subsección es una lección o un test; nada si es de todo un poco */
export function placeOf(id: string): [Category, sub: string] | undefined {
  const script = /^(hira|kata|kanji)-/.exec(id)
  if (script) return ['alfabetos', script[1]]
  if (/^k0[12]/.test(id)) return ['alfabetos', id.startsWith('k01') ? 'hira' : 'kata']
  if (id.startsWith('voc-')) return ['vocabulario', 'temas']
  if (isLegend(id)) return ['leyendas', legendOf(id)?.kind ?? '']
  if (id.startsWith('story-')) return ['historietas', id]
  if (id.startsWith('song-')) return ['karaoke', id]
  if (id === 'mision' || id.startsWith('cultura-')) return ['cultura', id]
  const topic = /^(t\d\d)(s\d+|v)?$/.exec(id)?.[1]
  return !topic ? undefined : topic === TRAVEL ? ['viajes', topic] : ROUTE_WORDS.has(id) ? ['vocabulario', 'ruta'] : ['gramatica', topic]
}
const AREA_PLACE: Partial<Record<Area, [Category, string]>> = { hira: ['alfabetos', 'hira'], kata: ['alfabetos', 'kata'], kanji: ['alfabetos', 'kanji'], palabra: ['vocabulario', 'temas'], gramatica: ['gramatica', ''], historia: ['leyendas', 'historia'] }

const DAY = 864e5, HALF = 14
/** Lo que pesa haber pedido ver más de algo: como tres tests de hoy */
const ASKED = 3
export interface Tastes { category: (c: Category) => number; sub: (id: string) => number; lesson: (id: string) => number }

export function tastesOf({ tests, saved, skills }: Pick<State, 'tests' | 'saved' | 'skills'>, now = Date.now()): Tastes {
  const sums = new Map<string, number>(), get = (k: string) => sums.get(k) ?? 0
  const add = (place: [Category, string] | undefined, at: number, id?: string, times = 1) => {
    if (!place) return
    const n = times * .5 ** (Math.max(0, now - at) / DAY / HALF)
    for (const k of [place[0], place.join('/'), ...(id ? ['=' + id] : [])]) sums.set(k, get(k) + n)
  }
  for (const t of tests) add(placeOf(t.scope), t.at, t.scope)
  for (const [id, at] of Object.entries(saved)) if (at > 0) add(placeOf(id), at, id)
  for (const [area, skill] of Object.entries(skills)) if (tasteOf(skill, now) === 'mas') add(AREA_PLACE[area as Area], skill.asked!, undefined, ASKED)
  return { category: get, sub: (id) => get(placeOf(id)?.join('/') ?? ''), lesson: (id) => get('=' + id) }
}
