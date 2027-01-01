/**
 * El torii de cada zona de la Ruta, desde la segunda (la primera ya tiene su test final): un test de todo lo estudiado hasta ella, incluida. Va fuera del camino (views/Route.tsx), y no hace falta para avanzar.
 */
import type { QuizSpec } from '../components/Quiz'
import { topicsOf } from '../data/topics'
import { hasContent } from './lesson'
import { withLetters } from './letters'
import { buildSubsTest } from './mix'
import type { Topic } from './types'

/** Con esta nota o más se cruza */
export const TORII_PCT = 75
export const TORII_LENGTH = 20

const PREFIX = 'torii-'
/** Con lo que se guarda su nota: torii-<tema de la zona> */
export const toriiId = (t: Topic) => PREFIX + t.id
export const isTorii = (id: string) => id.startsWith(PREFIX)
/** Rutas que entran en su test: todas desde la primera */
export const toriiTopics = (id: string) => { const all = topicsOf('N5'); return all.slice(0, all.findIndex((t) => PREFIX + t.id === id) + 1) }
/** La primera ruta no lleva: no habría nada que acumular. La nota de quien ya lo cruzó se conserva */
export const hasTorii = (t: Topic) => toriiTopics(toriiId(t)).length > 1
/** Cuál es su dibujo, del 1, pequeño y rojo, al 6, grande y dorado */
export const toriiNo = (id: string) => Math.min(6, Math.ceil(toriiTopics(id).length / 2))
export const toriiImg = (id: string) => `./ruta/torii-${toriiNo(id)}.webp`
export const toriiTest = (id: string, title: string): QuizSpec =>
  ({ title, scope: id, activities: withLetters(buildSubsTest(toriiTopics(id).flatMap((t) => t.subtopics).filter(hasContent), TORII_LENGTH), toriiTopics(id).map((t) => t.id)), completes: [id] })
