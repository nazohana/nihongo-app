import type { StartQuiz } from '../App'
import { appExam } from '../lib/lesson'
import { PRICES } from '../data/shop'
import { JLPT_LENGTH } from '../lib/jlpt'
import { examCover, useJlptTry } from './jlptTry'
import { EXAM_PASS, useStore } from '../lib/store'
import { Price } from './Pearls'
import { Cover, Icon } from './ui'

type Level = 'N5' | 'N4'

/** Examen de un nivel, al final de sus temas: actividades de la app o Test JLPT. */
export function ExamCard({ start, level }: { start: StartQuiz; level: Level }) {
  const exams = useStore((s) => s.exams)
  const unlocked = useStore((s) => s.unlocked.N4)
  const best = (mode?: 'jlpt') => Math.max(0, ...exams.filter((e) => e.level === level && e.mode === mode).map((e) => e.pct))
  const app = best(), real = best('jlpt')

  const jlpt = useJlptTry(level, start)

  return (
    <section className="exam-card">
      <Cover id={examCover(level)} />
      <div className="exam-body">
        <h3><Icon name="examen" size={30} /> Examen de nivel {level}</h3>
        {level === 'N5' && !unlocked && <p className="exam-unlock"><Icon name="lock" size={26} /> <span><b>Al superar esta prueba se desbloqueará el N4 de japonés.</b> Necesitas más del {EXAM_PASS}%.</span></p>}
        <button className="exam-option" onClick={() => start(appExam(level))}>
          <span className="li-main">
            <span className="li-title">Actividades de la app</span>
            <span className="sub-desc">30 actividades de los temas {level} y el vocabulario.</span>
          </span>
          {app > 0 && <span className="tag">Mejor: {app}%</span>}
          <span className="chev" aria-hidden>›</span>
        </button>
        <div className="exam-option exam-pay">
          <span className="li-main">
            <span className="li-title">{jlpt.title}</span>
            <span className="sub-desc">{JLPT_LENGTH} preguntas con los ejercicios y las proporciones del examen: vocabulario, gramática, lectura y escucha.</span>
          </span>
          {real > 0 && <span className="tag">Mejor: {real}%</span>}
          <button className="btn primary wide" onClick={jlpt.open}>{jlpt.label ?? <>Empezar por <Price n={PRICES.jlpt[level]} /></>}</button>
        </div>
        <p className="exam-note">Las preguntas del Test JLPT están creadas para esta app con el formato del JLPT; no son oficiales. <a className="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noreferrer">Ver las oficiales de muestra</a></p>
      </div>
    </section>
  )
}
