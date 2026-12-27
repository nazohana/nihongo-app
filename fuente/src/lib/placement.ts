/**
 * Prueba de nivel de la bienvenida (components/Welcome.tsx): 30 preguntas de los 13 temas de N5, en su orden, dos o tres de cada uno.
 * Con ella se pone una nota aproximada a cada tema y se decide la zona de la Ruta por la que se empieza (lib/place.ts).
 */
import type { QuizSpec } from '../components/Quiz'
import { topicsOf } from '../data/topics'
import { TOPIC_WORDS } from '../data/vocab'
import { Asked, draw, drawOne, grammarUnits, vocabUnits } from './engine'
import { hasContent } from './lesson'
import { PLACE_LENGTH } from './place'
import type { State } from './store'
import { minPics } from './visual'

export const PLACEMENT_LENGTH = PLACE_LENGTH
/** Solo leer, escuchar y elegir: se responde rápido y no depende de saber escribir en japonés */
export const PLACEMENT_KINDS = ['blank', 'gap', 'jpToEs', 'esToJp', 'listen']

/** Estrena la app: aún no ha hecho nada */
export const isNewcomer = (s: Pick<State, 'days' | 'answered' | 'xp'>) => !s.days.length && !s.answered && !s.xp

export function placementTest(): QuizSpec {
  const topics = topicsOf('N5'), asked = new Asked()
  // Las que sobran de repartir por igual van a los temas con más subtemas
  const extra = new Set([...topics].sort((a, b) => b.subtopics.length - a.subtopics.length).slice(0, PLACEMENT_LENGTH % topics.length))
  let pics = 0
  const list = topics.flatMap((t, i) => {
    const n = Math.floor(PLACEMENT_LENGTH / topics.length) + (extra.has(t) ? 1 : 0)
    const words = vocabUnits(TOPIC_WORDS[t.id] ?? [], +t.id.slice(1))
    const grammar = draw(grammarUnits(t.subtopics.filter(hasContent)), n - (words.length ? 1 : 0), asked, PLACEMENT_KINDS)
    // En la mayoría de los temas, repartidos, la palabra se pregunta con su ilustración: una de cada tres preguntas
    const pic = pics < Math.ceil(((i + 1) * minPics(PLACEMENT_LENGTH)) / topics.length) ? drawOne(words, asked, () => ['picToWord', 'wordToPic']) : null
    if (pic) pics++
    return [...grammar, ...(pic ? [pic] : []), ...draw(words, n - grammar.length - (pic ? 1 : 0), asked, PLACEMENT_KINDS)].map((a) => ({ a, topic: t.id }))
  })
  return { title: 'Prueba de nivel N5', scope: 'nivel-N5', activities: list.map((x) => x.a), completes: [], placement: list.map((x) => x.topic) }
}

/** Peso del resultado general en la nota de un tema, en preguntas: con solo dos o tres por tema, una acertada por suerte no lo da por sabido */
const PRIOR = 2
/** Nota aproximada de cada tema, de 0 a 100. Sin ningún acierto no se pone nota: el tema queda sin empezar. */
export function placementScores(topics: string[], hits: boolean[]): Record<string, number> {
  const share = hits.filter(Boolean).length / topics.length
  const out: Record<string, number> = {}
  for (const id of new Set(topics)) {
    const mine = hits.filter((_, i) => topics[i] === id), ok = mine.filter(Boolean).length
    if (ok) out[id] = Math.round(((ok + PRIOR * share) / (mine.length + PRIOR)) * 100)
  }
  return out
}
