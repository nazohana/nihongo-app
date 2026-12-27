import type { StartQuiz } from '../App'
import { ZONES } from '../data/route'
import { topicsOf } from '../data/topics'
import { visibleTopics } from '../lib/modules'
import { currentTopic, isDone, nextIn, opensAt, practice, stepsOf, testOf, type Step } from '../lib/route'
import { useStore } from '../lib/store'
import { continueLabel, useUnfinished } from '../lib/unfinished'
import { ImgTag } from './ui'
import { useCut } from './Weekly'
import './nextstop.css'

const imgOf = (s: Step) => (s.kind === 'test' ? './covers/exam.webp' : s.kind === 'vocab' ? `./covers/${s.topic.id}.webp` : `./subs/${s.id}.webp`)

/** Primer módulo de Home, con más presencia que el resto: el mapa de Japón y la tarjeta de la lección de la Ruta que toca, que abre directamente su práctica. */
export function NextStop({ start }: { start: StartQuiz }) {
  const ref = useCut()
  const state = useStore((s) => s), { completed } = state
  const topics = topicsOf('N5'), topic = currentTopic(state), zone = topic && ZONES.find((z) => z.topic === topic.id)!
  const steps = topic ? stepsOf(topic, zone!) : [], next = topic && nextIn(steps, completed)
  const left = useUnfinished((scope) => scope === (next?.id ?? 'exam-N5'))
  /** Hecho todo lo abierto: qué zona viene después y con qué nivel, si queda alguna */
  const open = visibleTopics(state, 'N5'), closed = topic ? undefined : topics.find((t) => !open.includes(t))
  const level = closed && opensAt(state, closed.id)
  const done = steps.filter((s) => isDone(completed, s.id)).length

  const card = next
    ? { img: imgOf(next), tag: `Módulo ${topics.indexOf(topic!) + 1}`, title: topic!.title, text: next.name, go: () => start(testOf(next)) }
    : { img: './covers/exam.webp', tag: 'Repaso', title: 'Repasa el N5', text: 'Preguntas de todos los temas', go: () => start(practice()) }
  const cta = left ? continueLabel(left.saved) : 'Practicar'
  return (
    <section ref={ref} className="weekly next-stop" id="siguiente">
      <div className="next-sky" aria-hidden>
        <img className="next-map" src="./ruta/tierra.webp" alt="" draggable={false} />
        <img className="next-cloud" src="./ruta/nube-1.webp" alt="" draggable={false} />
        <img className="next-cloud right" src="./ruta/nube-2.webp" alt="" draggable={false} />
        <img className="next-cloud high" src="./ruta/nube-2.webp" alt="" draggable={false} />
      </div>
      <div className="weekly-text">
        <h2>{next ? 'Tu próxima parada' : closed ? '¡Vas al día!' : '¡Ruta completada!'}</h2>
        <p>{next ? <>Estás en <b>{zone!.name}</b></> : closed ? <>La siguiente zona se abre {level ? <>en el <b>nivel {level}</b></> : 'al subir de nivel'}</> : 'Has recorrido todo Japón'}</p>
      </div>
      <div className="weekly-cards">
        <button className="weekly-card next-card" onClick={card.go} aria-label={`${card.title}, ${card.text}: ${cta}`}>
          {zone && <img className="next-animal" src={`./ruta/a-${zone.animal}.webp`} alt="" draggable={false} />}
          <span className="sub-img"><img src={card.img} alt="" /><ImgTag text={card.tag} /></span>
          <span className="next-body">
            <span className="li-title">{card.title}</span>
            <span className="sub-desc">{card.text}</span>
            {next && <span className="next-bar"><span className="tc-bar"><span style={{ width: `${(done / steps.length) * 100}%` }} /></span><small>{done}/{steps.length}</small></span>}
          </span>
          <span className="btn primary wide">{cta}</span>
        </button>
      </div>
    </section>
  )
}
