import { useState } from 'react'
import type { StartQuiz } from '../App'
import { buildExam } from '../lib/engine'
import { buildJlpt } from '../lib/jlpt'
import { EXAM_PASS, useStore } from '../lib/store'
import { Cover, Icon } from './ui'

type Level = 'N5' | 'N4'

/** Exámenes de nivel: se elige N5 o N4 y, dentro, actividades de la app o Test Real JLPT. */
export function ExamCard({ start, initial }: { start: StartQuiz; initial: Level }) {
  const [level, setLevel] = useState<Level>(initial)
  const exams = useStore((s) => s.exams)
  const unlocked = useStore((s) => s.unlocked.N4)
  const best = (mode?: 'jlpt') => Math.max(0, ...exams.filter((e) => e.level === level && e.mode === mode).map((e) => e.pct))
  const app = best(), real = best('jlpt')

  return (
    <section className="exam-card">
      <Cover id="exam" />
      <div className="exam-body">
        <h3><Icon name="examen" size={30} /> Examen de nivel</h3>
        <div className="segmented exam-levels" role="group" aria-label="Nivel del examen">
          {(['N5', 'N4'] as const).map((l) => (
            <button key={l} className={l === level ? 'on' : ''} aria-pressed={l === level} onClick={() => setLevel(l)}>Examinarse de {l}</button>
          ))}
        </div>
        <button className="exam-option" onClick={() => start({ title: `Examen ${level}`, scope: `exam-${level}`, activities: buildExam(level), completes: [], exam: level })}>
          <span className="li-main">
            <span className="li-title">Actividades de la app</span>
            <span className="sub-desc">30 actividades de los temas {level} y el vocabulario.{level === 'N5' && !unlocked && ` Con más del ${EXAM_PASS}% desbloqueas los temas N4.`}</span>
          </span>
          {app > 0 && <span className="tag">Mejor: {app}%</span>}
          <span className="chev" aria-hidden>›</span>
        </button>
        <button className="exam-option" onClick={() => start({ title: `Test Real JLPT ${level}`, scope: `jlpt-${level}`, activities: buildJlpt(level), completes: [], exam: level, jlpt: true })}>
          <span className="li-main">
            <span className="li-title">Test Real JLPT {level}</span>
            <span className="sub-desc">30 preguntas con los ejercicios del examen: vocabulario, gramática, lectura y escucha.</span>
          </span>
          {real > 0 && <span className="tag">Mejor: {real}%</span>}
          <span className="chev" aria-hidden>›</span>
        </button>
        <p className="exam-note">Las preguntas del Test Real están creadas para esta app con el formato del JLPT; no son oficiales. <a className="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noreferrer">Ver las oficiales de muestra</a></p>
      </div>
    </section>
  )
}
