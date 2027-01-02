import type { CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { STOPS } from '../data/stops'
import { SUB_DESC } from '../data/subinfo'
import { topicsOf } from '../data/topics'
import { visibleTopics } from '../lib/modules'
import { cutOf, patternOf } from '../lib/pattern'
import { claimTopicOmamori } from '../lib/pearls'
import { currentTopic, opensAt, pointNow, practice, stepNow, testOf, type Step } from '../lib/route'
import { ROUTE_SEEN, useStore } from '../lib/store'
import { useLefts } from '../lib/unfinished'
import { moduleGo } from './GoOn'
import { shortEs } from '../lib/visual'
import { StopArt, stopBack } from './StopArt'
import { WeeklyModule } from './Weekly'
import { testName } from '../lib/lesson'

/** «42 palabras: yo, casa, comer y más» */
export const wordsLine = (words: { es: string }[]) => `${words.length} palabras: ${words.slice(0, 3).map((w) => shortEs(w.es)).join(', ')} y más.`

/** Cómo se presenta cada paso de la Ruta en su tarjeta: lo que se va a aprender */
export const cardOf = ({ kind, id, name, topic, sub }: Step): { tag: string; img: string; art?: CSSProperties; title: string; text: string } => (
  kind === 'test' ? { tag: testName(topic), img: './covers/exam.webp', title: topic.title, text: 'Comprueba todo lo que has aprendido en esta ruta.' }
    : kind === 'vocab' ? { tag: 'Vocabulario', img: cutOf(topic.id), art: patternOf(id), title: topic.title, text: `Aprende ${wordsLine(sub!.words!)}` }
      : kind === 'kana' ? { tag: topic.title, img: cutOf(id), art: patternOf(id), title: name, text: SUB_DESC[id] }
      : { tag: 'Gramática', img: cutOf(id), art: patternOf(id), title: name, text: SUB_DESC[id] })

/** Primer módulo de Home: el punto de la Ruta que toca, con su dibujo y su texto (data/stops.ts), y directo a su test. «Ver toda la Ruta» la abre. */
export function NextStop({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const state = useStore((s) => s), { completed } = state
  const next = currentTopic(state), step = stepNow(state)
  const gift = pointNow(state)
  const { of } = useLefts(start)
  /** Hecho todo lo abierto: qué zona viene después y con qué nivel, si queda alguna */
  const open = visibleTopics(state, 'N5'), closed = next ? undefined : topicsOf('N5').find((t) => !open.includes(t))
  const level = closed && opensAt(state, closed.id)
  /** Ya se ha visitado la Ruta, o algún paso tiene nota */
  const begun = state.seen.includes(ROUTE_SEEN) || Object.keys(completed).some((id) => /^(t(?!00)|k)\d\d/.test(id))
  if (gift?.kind === 'gift') return <WeeklyModule all="Ver toda la Ruta" place="parada" art={{ figure: <StopArt key={gift.id} step={gift} />, back: stopBack(gift) }} onOpen={onOpen} over={`${gift.topic.title} · Omamori`} title="¡Te espera un omamori!" text={`Has aprobado el ${testName(gift.topic)}. Abre tu amuleto para seguir el camino.`}
    button={{ label: 'Abrir el omamori', onClick: () => claimTopicOmamori(gift.topic.id) }} />
  if (step && begun) {
    const card = cardOf(step), [title, text, cta] = STOPS[step.id] ?? [card.title, card.text, 'Hacer la lección']
    return <WeeklyModule all="Ver toda la Ruta" place="parada" art={{ figure: <StopArt key={step.id} step={step} />, back: stopBack(step) }} onOpen={onOpen} over={[...new Set([step.topic.title, step.name])].join(' · ')} title={title} text={text}
      {...moduleGo(of(step.id), { label: cta, onClick: () => start(testOf(step)) })} />
  }
  return (
    <WeeklyModule all="Ver toda la Ruta" place="parada" img="japon" onOpen={onOpen} title={step ? 'Comienza aquí tu aprendizaje' : closed ? '¡Vas al día!' : '¡Ruta completada!'}
      text={step ? 'La ruta está pensada para que vayas aprendiendo poco a poco: primero los alfabetos, hiragana y katakana, y luego palabras y frases. ¡Empieza ya!' : closed ? `La siguiente zona se abre ${level ? `en el nivel ${level}` : 'al subir de nivel'}. Mientras, repasa lo que has visto.` : 'Has recorrido todo Japón. Repasa todas las rutas cuando quieras.'}
      {...moduleGo(of(step?.id ?? 'exam-N5'), step ? { label: 'Comenzar japonés', onClick: () => start(testOf(step)) } : { label: 'Repasar el N5', onClick: () => start(practice()) })} />
  )
}
