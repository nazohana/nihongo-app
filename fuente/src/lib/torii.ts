/**
 * El torii de cada dos zonas de la Ruta: un test de todo lo estudiado hasta ahí, que hay que aprobar para seguir.
 * Va en su propia franja del mapa, tras la segunda zona (views/Route.tsx). Cuál toca lo decide lib/route.ts.
 */
import type { QuizSpec } from '../components/Quiz'
import { topicsOf } from '../data/topics'
import { hasContent } from './lesson'
import { buildSubsTest } from './mix'
import { omamoriPair } from './modules'
import type { Topic } from './types'

/** Con esta nota o más se cruza */
export const TORII_PCT = 75
export const TORII_LENGTH = 20

const PREFIX = 'torii-'
/** Con lo que se guarda su nota: torii-<tema de la segunda zona>. No hay tras las demás. */
export const toriiId = (t: Topic) => (t.level === 'N5' && omamoriPair(t) ? PREFIX + t.id : undefined)
export const isTorii = (id: string) => id.startsWith(PREFIX)
/** Rutas que entran en su test: todas desde la primera */
export const toriiTopics = (id: string) => { const all = topicsOf('N5'); return all.slice(0, all.findIndex((t) => PREFIX + t.id === id) + 1) }
/** Cuál es, del 1, pequeño y rojo, al 6, grande y dorado */
export const toriiNo = (id: string) => toriiTopics(id).length / 2
export const toriiTest = (id: string, title: string): QuizSpec =>
  ({ title, scope: id, activities: buildSubsTest(toriiTopics(id).flatMap((t) => t.subtopics).filter(hasContent), TORII_LENGTH), completes: [id] })
