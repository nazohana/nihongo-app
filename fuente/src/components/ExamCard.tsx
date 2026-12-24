import type { StartQuiz } from '../App'
import { buildExam } from '../lib/mix'
import { PRICES } from '../data/shop'
import { buildJlpt, JLPT_LENGTH } from '../lib/jlpt'
import { askBuy, examKey, freeExams, openTry } from '../lib/pearls'
import { EXAM_PASS, useStore } from '../lib/store'
import { Price } from './Pearls'
import { Cover, Icon } from './ui'

type Level = 'N5' | 'N4'
/** Lo que duran 50 preguntas al ritmo del examen real: 90 minutos para 67 (N5) y 115 para 85 (N4) */
const MINUTES: Record<Level, number> = { N5: 65, N4: 70 }

/** Examen de un nivel, al final de sus temas: actividades de la app o Test Real JLPT. */
export function ExamCard({ start, level }: { start: StartQuiz; level: Level }) {
  const exams = useStore((s) => s.exams)
  const unlocked = useStore((s) => s.unlocked.N4)
  const free = useStore((s) => freeExams(s.pearls))
  const paid = useStore((s) => openTry(s, level))
  const best = (mode?: 'jlpt') => Math.max(0, ...exams.filter((e) => e.level === level && e.mode === mode).map((e) => e.pct))
  const app = best(), real = best('jlpt')

  const cover = level === 'N4' ? 'exam-n4' : 'exam'
  const begin = () => start({ title: `Test Real JLPT ${level}`, scope: `jlpt-${level}`, activities: buildJlpt(level), completes: [], exam: level, jlpt: true })
  /** Cada intento cuesta perlas, o usa uno gratis; el que se dejó a medias se puede volver a empezar */
  const openReal = () => paid ? begin() : askBuy({
    key: examKey(level), price: free ? 0 : PRICES.jlpt, img: `./covers/${cover}.webp`, title: `Test Real JLPT ${level}`,
    text: `Un intento: ${JLPT_LENGTH} preguntas como las del examen, en unos ${MINUTES[level]} minutos. ${free > 1 ? `Usas uno de tus ${free} exámenes gratis.` : free ? 'Usas tu examen gratis.' : ''} Si sales a medias no lo pierdes, pero empiezas otra vez desde el principio.`,
    thanks: '', go: { label: 'Empezar', run: begin },
  })

  return (
    <section className="exam-card">
      <Cover id={cover} />
      <div className="exam-body">
        <h3><Icon name="examen" size={30} /> Examen de nivel {level}</h3>
        <button className="exam-option" onClick={() => start({ title: `Examen ${level}`, scope: `exam-${level}`, activities: buildExam(level), completes: [], exam: level })}>
          <span className="li-main">
            <span className="li-title">Actividades de la app</span>
            <span className="sub-desc">30 actividades de los temas {level} y el vocabulario.{level === 'N5' && !unlocked && ` Con más del ${EXAM_PASS}% desbloqueas los temas N4.`}</span>
          </span>
          {app > 0 && <span className="tag">Mejor: {app}%</span>}
          <span className="chev" aria-hidden>›</span>
        </button>
        <button className="exam-option" onClick={openReal}>
          <span className="li-main">
            <span className="li-title">Test Real JLPT {level}</span>
            <span className="sub-desc">{JLPT_LENGTH} preguntas con los ejercicios y las proporciones del examen: vocabulario, gramática, lectura y escucha.</span>
            <span className="exam-price">{paid ? <span className="tag">Intento sin terminar</span> : free ? <span className="tag">{free} gratis</span> : <><Price n={PRICES.jlpt} /> por intento</>}</span>
          </span>
          {real > 0 && <span className="tag">Mejor: {real}%</span>}
          <span className="chev" aria-hidden>›</span>
        </button>
        <p className="exam-note">Las preguntas del Test Real están creadas para esta app con el formato del JLPT; no son oficiales. <a className="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noreferrer">Ver las oficiales de muestra</a></p>
      </div>
    </section>
  )
}
