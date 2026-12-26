import type { StartQuiz } from '../App'
import { appExam } from '../lib/lesson'
import { PRICES } from '../data/shop'
import { JLPT_LENGTH } from '../lib/jlpt'
import { PRACTICE_LENGTH } from '../lib/mix'
import { useJlptTry } from './jlptTry'
import { EXAM_PASS, useStore } from '../lib/store'
import { Price } from './Pearls'
import { Icon } from './ui'
import { LeftBox, UnfinishedCard } from './Unfinished'
import { WeeklyModule } from './Weekly'

type Level = 'N5' | 'N4'

/** Examen de un nivel, al final de sus temas y con el mismo header que lo semanal: práctica gratis con actividades de la app y Test JLPT. El del N5 desbloquea el N4. */
export function ExamCard({ start, level }: { start: StartQuiz; level: Level }) {
  const exams = useStore((s) => s.exams)
  const unlocked = useStore((s) => s.unlocked.N4)
  const best = (mode?: 'jlpt') => Math.max(0, ...exams.filter((e) => e.level === level && e.mode === mode).map((e) => e.pct))
  const app = best(), real = best('jlpt')

  const jlpt = useJlptTry(level, start)

  const locked = level === 'N5' && !unlocked

  return (
    <WeeklyModule place={`examen-${level.toLowerCase() as Lowercase<Level>}`} title={`¡Supera el examen ${level}!`} text={locked ? 'Practica el temario y aprueba el Test JLPT N5 para desbloquear el N4' : `Practica el temario y ponte a prueba con el Test JLPT ${level}`}>
      {jlpt.left !== undefined && <LeftBox n={jlpt.left} name={jlpt.title} onContinue={jlpt.open} />}
      {/* Hasta que no se acaba la práctica empezada no se puede empezar otra */}
      <UnfinishedCard start={start} named has={(scope) => scope === `exam-${level}`}>
        <div className="weekly-card exam-option">
          <span className="li-main">
            <span className="li-title">Practicar {level}</span>
            <span className="sub-desc">{PRACTICE_LENGTH} actividades de los temas {level} y el vocabulario. Gratis y sin límite.</span>
          </span>
          {app > 0 && <span className="tag">Mejor: {app}%</span>}
          <button className="btn wide" onClick={() => start(appExam(level))}>Practicar temario {level}</button>
        </div>
      </UnfinishedCard>
      <div className="weekly-card exam-option">
        <span className="li-main">
          <span className="li-title">{jlpt.title}</span>
          <span className="sub-desc">{JLPT_LENGTH} preguntas con los ejercicios y las proporciones del examen: vocabulario, gramática, lectura y escucha.{jlpt.first && <> <b>El primer intento es gratis</b>; los siguientes cuestan {PRICES.jlpt[level]} perlas.</>}</span>
        </span>
        {real > 0 && <span className="tag">Mejor: {real}%</span>}
        {locked && <p className="exam-unlock"><Icon name="lock" size={26} /> <span><b>Al superar esta prueba se desbloqueará el N4 de japonés.</b> Necesitas al menos un {EXAM_PASS}% de aciertos.</span></p>}
        <button className="btn primary wide" onClick={jlpt.open}>{jlpt.label ?? <>Empezar por <Price n={PRICES.jlpt[level]} /></>}</button>
      </div>
      <p className="exam-note">Las preguntas del Test JLPT están creadas para esta app con el formato del JLPT; no son oficiales. <a className="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noreferrer">Ver las oficiales de muestra</a></p>
    </WeeklyModule>
  )
}
