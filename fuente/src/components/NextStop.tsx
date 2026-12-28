import type { CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { SUB_DESC } from '../data/subinfo'
import { topicsOf } from '../data/topics'
import { visibleTopics } from '../lib/modules'
import { cutOf, patternOf } from '../lib/pattern'
import { currentTopic, lessonName, opensAt, practice, stepNow, testOf, type Step } from '../lib/route'
import { useStore } from '../lib/store'
import { continueLabel, useUnfinished } from '../lib/unfinished'
import { shortEs } from '../lib/visual'
import { WeeklyModule } from './Weekly'

/** «42 palabras: yo, casa, comer y más» */
export const wordsLine = (words: { es: string }[]) => `${words.length} palabras: ${words.slice(0, 3).map((w) => shortEs(w.es)).join(', ')} y más.`

/** Cómo se presenta cada paso de la Ruta en su tarjeta: lo que se va a aprender */
export const cardOf = ({ kind, id, name, topic, sub }: Step): { tag: string; img: string; art?: CSSProperties; title: string; text: string } => (
  kind === 'test' ? { tag: 'Test final', img: './covers/exam.webp', title: topic.title, text: 'Comprueba todo lo que has aprendido en esta ruta.' }
    : kind === 'vocab' ? { tag: 'Vocabulario', img: cutOf(topic.id), art: patternOf(id), title: topic.title, text: `Aprende ${wordsLine(sub!.words!)}` }
      : { tag: 'Gramática', img: cutOf(id), art: patternOf(id), title: name, text: SUB_DESC[id] })

/** Primer módulo de Home: la lección de la Ruta que toca; «Ver todos» abre la Ruta. */
export function NextStop({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const state = useStore((s) => s), { completed } = state
  const next = currentTopic(state), step = stepNow(state)
  const left = useUnfinished((scope) => scope === 'exam-N5')
  /** Hecho todo lo abierto: qué zona viene después y con qué nivel, si queda alguna */
  const open = visibleTopics(state, 'N5'), closed = next ? undefined : topicsOf('N5').find((t) => !open.includes(t))
  const level = closed && opensAt(state, closed.id)
  /** Algún paso de la Ruta ya tiene nota */
  const begun = Object.keys(completed).some((id) => /^t(?!00)\d\d/.test(id))
  return (
    <WeeklyModule place="parada" img="japon" onOpen={onOpen} title={next ? (begun && step ? `Sigue con «${lessonName(step)}»` : 'Comienza aquí tu aprendizaje') : closed ? '¡Vas al día!' : '¡Ruta completada!'}
      text={next ? begun && step ? `${step.kind === 'test' ? `Has llegado al final de la ruta «${next.title}».` : `Es tu próxima lección en la ruta «${next.title}».`} ${cardOf(step).text}` : 'La ruta está pensada para que vayas aprendiendo poco a poco, inspirada en Minna no Nihongo y Marugoto. ¡Empieza ya!' : closed ? `La siguiente zona se abre ${level ? `en el nivel ${level}` : 'al subir de nivel'}. Mientras, repasa lo que has visto.` : 'Has recorrido todo Japón. Repasa todas las rutas cuando quieras.'}
      button={step ? { label: !begun ? 'Comenzar japonés' : step.kind === 'test' ? 'Hacer el test final' : 'Hacer la lección', onClick: () => start(testOf(step)) } : { label: left ? continueLabel(left.saved) : 'Repasar el N5', onClick: () => start(practice()) }} />
  )
}
