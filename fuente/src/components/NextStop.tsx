import type { StartQuiz } from '../App'
import { ZONES } from '../data/route'
import { SUB_DESC } from '../data/subinfo'
import { topicsOf } from '../data/topics'
import { Es } from '../lib/furigana'
import { visibleTopics } from '../lib/modules'
import { homePrize } from '../lib/pearls'
import { currentTopic, nextIn, opensAt, practice, stepsOf, testOf, type Step } from '../lib/route'
import { useStore } from '../lib/store'
import { continueLabel, useUnfinished } from '../lib/unfinished'
import { shortEs } from '../lib/visual'
import { WeeklyCard, WeeklyModule } from './Weekly'

/** «42 palabras: yo, casa, comer y más» */
export const wordsLine = (words: { es: string }[]) => `${words.length} palabras: ${words.slice(0, 3).map((w) => shortEs(w.es)).join(', ')} y más.`

/** Cómo se presenta cada paso de la Ruta en su tarjeta: lo que se va a aprender */
const cardOf = ({ kind, id, name, topic, sub }: Step) => (
  kind === 'test' ? { tag: 'Test final', img: './covers/exam.webp', title: topic.title, text: 'Comprueba todo lo que has aprendido en este módulo.' }
    : kind === 'vocab' ? { tag: 'Vocabulario', img: `./covers/${topic.id}.webp`, title: topic.title, text: `Aprende ${wordsLine(sub!.words!)}` }
      : { tag: 'Gramática', img: `./subs/${id}.webp`, title: name, text: SUB_DESC[id] })

/** Primer módulo de Home: la lección de la Ruta que toca. La tarjeta abre directamente su práctica y el header, la Ruta. */
export function NextStop({ start, onOpen }: { start: StartQuiz; onOpen: () => void }) {
  const state = useStore((s) => s), { completed } = state
  const topic = currentTopic(state), zone = topic && ZONES.find((z) => z.topic === topic.id)!
  const next = topic && nextIn(stepsOf(topic, zone!), completed)
  const left = useUnfinished((scope) => scope === (next?.id ?? 'exam-N5'))
  /** Hecho todo lo abierto: qué zona viene después y con qué nivel, si queda alguna */
  const open = visibleTopics(state, 'N5'), closed = topic ? undefined : topicsOf('N5').find((t) => !open.includes(t))
  const level = closed && opensAt(state, closed.id)

  const card = next ? cardOf(next) : { tag: 'Repaso', img: './covers/exam.webp', title: 'Repasa el N5', text: 'Preguntas de todos los temas que has visto en la Ruta.' }
  /** Algún paso de la Ruta ya tiene nota */
  const begun = Object.keys(completed).some((id) => /^t(?!00)\d\d/.test(id))
  /** El premio de lo semanal, una vez por lección */
  const prize = !!next && !(homePrize(next.id) in state.pearls)
  return (
    <WeeklyModule place="parada" img="japon" onOpen={onOpen} prize={prize} title={next ? 'Comienza aquí tu aprendizaje' : closed ? '¡Vas al día!' : '¡Ruta completada!'}
      text={next ? 'La ruta está pensada para que vayas aprendiendo poco a poco, inspirada en Minna no Nihongo y Marugoto. ¡Empieza ya!' : closed ? `La siguiente zona se abre ${level ? `en el nivel ${level}` : 'al subir de nivel'}` : 'Has recorrido todo Japón'}>
      <WeeklyCard repeat img={card.img} tag={card.tag} place={next && zone!.name} title={card.title} text={<Es text={card.text} />}
        cta={left ? continueLabel(left.saved) : !next ? 'Practicar' : begun ? 'Continuar ruta' : 'Comenzar japonés'} onOpen={() => start(next ? { ...testOf(next), recommended: homePrize(next.id) } : practice())} />
    </WeeklyModule>
  )
}
