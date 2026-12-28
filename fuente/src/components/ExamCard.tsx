import type { StartQuiz } from '../App'
import { appExam } from '../lib/lesson'
import { PRICES } from '../data/shop'
import { JLPT_LENGTH } from '../lib/jlpt'
import { PRACTICE_LENGTH } from '../lib/mix'
import { examCover, useJlptTry } from './jlptTry'
import { EXAM_PASS, useStore } from '../lib/store'
import { goOn, pendingOf, resume, resumeAt, useUnfinished, type UnfinishedSpec } from '../lib/unfinished'
import { Price } from './Pearls'
import { Progress } from './ui'
import { WeeklyCard, WeeklyModule } from './Weekly'

type Level = 'N5' | 'N4'
/** Por qué pregunta va lo que está a medias */
const at = (saved?: UnfinishedSpec['saved']) => saved && pendingOf({ saved }) > 0 && <> <b>Vas por la pregunta {resumeAt(saved) + 1}.</b></>

/** Las tarjetas del examen de un nivel: práctica gratis con actividades de la app y Test JLPT. El del N5 desbloquea el N4. */
function ExamCards({ start, level }: { start: StartQuiz; level: Level }) {
  const exams = useStore((s) => s.exams)
  const unlocked = useStore((s) => s.unlocked.N4)
  const best = (mode?: 'jlpt') => Math.max(0, ...exams.filter((e) => e.level === level && e.mode === mode).map((e) => e.pct))
  const app = best(), real = best('jlpt')

  const jlpt = useJlptTry(level, start)
  /** Hasta que no se acaba la práctica empezada no se puede empezar otra */
  const left = useUnfinished((scope) => scope === `exam-${level}`)

  const locked = level === 'N5' && !unlocked

  return (
    <>
      <WeeklyCard repeat img={`./covers/${examCover(level).replace('exam', 'practica')}.webp`} tag="Práctica" title={`Practicar ${level}`} pct={app || undefined}
        text={<>{PRACTICE_LENGTH[level]} actividades de todas las rutas. Gratis y sin límite.{level === 'N5' && ' Tu sitio en la Ruta avanza con lo que sepas.'}{at(left?.saved)}</>}
        cta={left ? goOn(left.saved, 'prueba') : 'Empezar prueba'} onOpen={() => start(left ? resume(left) : appExam(level))} />
      <WeeklyCard repeat img={`./covers/${examCover(level)}.webp`} tag="Test JLPT" title={jlpt.title} pct={real || undefined} disabled={jlpt.short > 0}
        text={<>{JLPT_LENGTH} preguntas en unos {jlpt.minutes} minutos. Puedes salir y seguir más tarde.{locked && <> <b>Con un {EXAM_PASS}% de aciertos desbloqueas el N4.</b></>}{jlpt.first && <> Luego, {PRICES.jlpt[level]} perlas por intento.</>}{jlpt.short > 0 && <> <b>Te faltan {jlpt.short} perlas.</b></>}{at(jlpt.saved)}</>}
        cta={jlpt.saved ? goOn(jlpt.saved, 'test') : jlpt.label ?? <>Empezar por <Price n={PRICES.jlpt[level]} /></>} onOpen={jlpt.go} />
      <p className="exam-note">Las preguntas del Test JLPT están creadas para esta app con el formato del JLPT; no son oficiales. <a className="link" href="https://www.jlpt.jp/e/samples/forlearners.html" target="_blank" rel="noreferrer">Ver las oficiales de muestra</a></p>
    </>
  )
}

/** Módulo de Home: la práctica del nivel y, debajo, su Test JLPT; «Ver todas las lecciones» abre la página con todos sus módulos y, al final, su examen */
export function PracticeCard({ start, level, onOpen }: { start: StartQuiz; level: Level; onOpen: () => void }) {
  const left = useUnfinished((scope) => scope === `exam-${level}`)
  const unlocked = useStore((s) => s.unlocked.N4), low = level.toLowerCase() as Lowercase<Level>
  const jlpt = useJlptTry(level, start), exam = `examen JLPT ${level}`
  // Sin perlas bastantes, su ventana dice cuántas faltan
  const second = { onClick: jlpt.short ? jlpt.open : jlpt.go, label: jlpt.saved ? goOn(jlpt.saved, exam) : jlpt.paid ? `Empezar ${exam}` : <>Examen JLPT {level} {jlpt.label ? 'gratis' : <>por <Price n={PRICES.jlpt[level]} /></>}</> }
  return <WeeklyModule second={second} all="Ver todas las lecciones" place={`practica-${low}`} title={`¡A por el ${level}!`} text={left ? `Dejaste a medias una prueba de ${PRACTICE_LENGTH[level]} preguntas: vas por la ${resumeAt(left.saved) + 1}.` : `Una prueba de ${PRACTICE_LENGTH[level]} preguntas de todas las rutas${level === 'N5' && !unlocked ? ', para llegar preparado al Test JLPT y desbloquear el N4' : ''}.`} onOpen={onOpen}
    button={{ primary: true, label: left ? goOn(left.saved, 'prueba') : `Practicar ${level}`, onClick: () => start(left ? resume(left) : appExam(level)) }} />
}

/** El final de esa página: el header del examen con sus dos tarjetas, y los últimos intentos */
const LAST = 5
export function ExamSection({ start, level }: { start: StartQuiz; level: Level }) {
  const unlocked = useStore((s) => s.unlocked.N4), low = level.toLowerCase() as Lowercase<Level>
  const exams = useStore((s) => s.exams), mine = exams.filter((e) => e.level === level).slice(-LAST).reverse()
  return (
    <>
      <WeeklyModule place={`examen-${low}`} title={`¡Supera el examen ${level}!`} text={level === 'N5' && !unlocked ? 'Practica el temario y aprueba el Test JLPT N5 para desbloquear el N4' : `Practica el temario y ponte a prueba con el Test JLPT ${level}`}><ExamCards start={start} level={level} /></WeeklyModule>
      {mine.length > 0 && <>
        <h2>Tus últimos intentos</h2>
        <div className="list">
          {mine.map((e) => (
            <div key={e.at} className="list-item static">
              <span className="li-main"><span className="li-title">{e.mode === 'jlpt' ? 'Test JLPT' : 'Práctica'} {level}</span><span className="li-sub">{new Date(e.at).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })}</span></span>
              <Progress pct={e.pct} />
            </div>
          ))}
        </div>
      </>}
    </>
  )
}
