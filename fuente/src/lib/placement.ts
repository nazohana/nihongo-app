/**
 * Prueba de nivel de la bienvenida (components/Welcome.tsx): los 10 primeros temas de N5, en su orden, con tres preguntas de cada uno y una cuarta si acierta dos y falla una.
 * Empieza la Ruta por el primer tema que no se sepa (placementKnown). No se le cuenta a quien la hace: ni que va por temas ni que hay preguntas de más.
 * Se puede repetir desde la Ruta (components/SkipAhead.tsx): entonces pregunta por los 10 siguientes a los ya superados, o por los que queden, para que sirva también al final.
 */
import type { QuizSpec } from '../components/Quiz'
import { topicsOf } from '../data/topics'
import { TOPIC_WORDS } from '../data/vocab'
import { Asked, draw, drawOne, grammarUnits, vocabUnits, type Unit } from './engine'
import { hasContent } from './lesson'
import { minSigns, SIGN_KINDS } from './signs'
import type { State } from './store'
import { neutral } from './traps'
import type { Activity } from './types'
import { minPics } from './visual'

/** Los temas por los que se pregunta, desde el primero, y cuántas preguntas de cada uno; una más si hay dudas (needsSpare) */
const MODULES = 10, EACH = 3
/** Solo leer, escuchar y elegir: se responde rápido y no depende de saber escribir en japonés */
export const PLACEMENT_KINDS = ['blank', 'gap', 'jpToEs', 'esToJp', 'listen']
/** Las mismas con ilustración */
export const PLACEMENT_PICS = ['picToWord', 'wordToPic', 'picHear', 'picGap', 'picBlank', 'picTranslate', 'picAbout']

/** Estrena la app: aún no ha hecho nada */
export const isNewcomer = (s: Pick<State, 'days' | 'answered' | 'xp'>) => !s.days.length && !s.answered && !s.xp

/** `passed`: temas del principio por los que ya no se pregunta */
export const placementTest = (passed = 0): QuizSpec => neutral(() => makeTest(passed))
function makeTest(passed: number): QuizSpec {
  const topics = topicsOf('N5').slice(passed, passed + MODULES), length = topics.length * EACH, asked = new Asked()
  const spares: Record<string, Activity> = {}
  let pics = 0, signs = 0
  const sign = (words: Unit[]) => { const a = drawOne(words, asked, () => SIGN_KINDS.filter((k) => k !== 'signMatch')); if (a) signs++; return a }
  // Y un minijuego
  let game = false
  const drag = (words: Unit[]) => { const a = game ? null : drawOne(words, asked, () => ['picDrag']); if (a) game = true; return a }
  const list = topics.flatMap((t, i) => {
    const words = vocabUnits(TOPIC_WORDS[t.id] ?? [], +t.id.slice(1)), units = grammarUnits(t.subtopics.filter(hasContent))
    // La mitad, ilustradas y repartidas por los temas: la palabra se pregunta con su ilustración o, algunas veces, en un letrero
    const due = () => pics < Math.ceil(((i + 1) * minPics(length)) / topics.length)
    const pic = due() ? (signs < Math.ceil(((i + 1) * minSigns(length)) / topics.length) && sign(words)) || drawOne(words, asked, () => PLACEMENT_PICS) : null
    if (pic) pics++
    // Y, si aún faltan, una de las de gramática
    const drawn = due() ? drawOne(units, asked, () => PLACEMENT_PICS, [], true) : null
    if (drawn) pics++
    // El minijuego, en el primer tema con sitio, por una de gramática: no cuenta como ilustrada
    const play = drawn || !pic ? null : drag(words), shown = [pic, play].filter((a): a is Activity => !!a)
    const grammar = [...(drawn ? [drawn] : []), ...draw(units, EACH - (words.length ? 1 : 0) - (drawn || play ? 1 : 0), asked, PLACEMENT_KINDS)]
    const own = [...grammar, ...shown, ...draw(words, EACH - grammar.length - shown.length, asked, PLACEMENT_KINDS)]
    const [spare] = draw(units, 1, asked, PLACEMENT_KINDS)
    if (spare) spares[t.id] = spare
    return own.map((a) => ({ a, topic: t.id }))
  })
  return { title: 'Prueba de nivel N5', scope: 'nivel-N5', activities: list.map((x) => x.a), completes: [], placement: list.map((x) => x.topic), spares }
}

/** Respuestas dadas en un tema: `hits`, sin valor en las que quedan */
const answersIn = (topic: string, topics: string[], hits: (boolean | undefined)[]) => hits.filter((h, i): h is boolean => h !== undefined && topics[i] === topic)
/** Con dos bien y una mal no está claro si se sabe el tema: hace falta otra pregunta suya */
export function needsSpare(topic: string, topics: string[], hits: (boolean | undefined)[]): boolean {
  const mine = answersIn(topic, topics, hits)
  return mine.length === EACH && mine.filter(Boolean).length === EACH - 1
}
/** Cuántos temas, desde el primero, se dan por sabidos: los de antes de la prueba y los seguidos con tres aciertos, de tres o de cuatro */
export function placementKnown(topics: string[], hits: boolean[]): number {
  const all = topicsOf('N5').map((t) => t.id), from = all.findIndex((id) => topics.includes(id))
  const at = all.findIndex((id, i) => i >= from && answersIn(id, topics, hits).filter(Boolean).length < EACH)
  return at < 0 ? all.length : at
}
/** Lo que se ha llenado la barra, de 0 a 1. Cada tema ocupa lo mismo tenga tres preguntas o cuatro: así ni retrocede ni se nota la que se añade */
export function placementBar(topics: string[], idx: number): number {
  const n = new Set(topics).size, now = topics[idx], done = topics.slice(0, idx)
  return now ? ([...new Set(done)].filter((id) => id !== now).length + [0, .3, .6, .8][Math.min(3, done.filter((id) => id === now).length)]) / n : 1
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
