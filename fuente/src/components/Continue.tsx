import { useReducer } from 'react'
import type { StartQuiz } from '../App'
import { loadTest, saveTest } from '../lib/jlpt'
import { syncReminder } from '../lib/account'
import { dropUnfinished, goOn, keepUnfinished, pendingOf, resume, resumeAt, useAllUnfinished, type UnfinishedSpec } from '../lib/unfinished'
import type { ExamLevel } from '../lib/pearls'
import { examCover, useJlptTry } from './jlptTry'
import { showSnack } from './Snackbar'
import './continue.css'

/** Tarjeta de un test empezado, con el aspecto de las de las misiones (WeeklyCard): se sigue tocándola entera o su botón, y «Cancelar» olvida lo respondido */
function ContinueCard({ title, saved, placement, what, img, onOpen, onCancel }: { title: string; saved: UnfinishedSpec['saved']; /** De la prueba de nivel no se dice cuántas preguntas tiene */ placement?: boolean; what: string; img: string; onOpen: () => void; onCancel: () => void }) {
  const n = pendingOf({ saved })
  return (
    <div className="sub-card continue-card" onClick={onOpen}>
      <span className="sub-img"><img src={img} alt="" draggable={false} /></span>
      <div className="sub-body">
        <span className="li-title">{title}</span>
        <span className="sub-desc">{placement ? `Vas por la pregunta ${resumeAt(saved) + 1}` : n > 1 ? `Te quedan ${n} de ${saved.activities.length} preguntas` : n ? 'Te queda 1 pregunta' : 'Lo has respondido todo'}</span>
        <div className="continue-go" onClick={(e) => e.stopPropagation()}>
          <button className="btn primary card-cta" aria-label={`${goOn(saved, what)}: ${title}`} onClick={onOpen}>{n || placement ? 'Continuar' : 'Ver nota'}</button>
          <button className="link" aria-label={`Cancelar: ${title}`} onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}

/** Se cancela sin preguntar, con unos segundos para deshacerlo */
const undoable = (text: string, onAction: () => void) => showSnack({ text, action: 'Deshacer', onAction })

/** Los tests largos dejados a medias, en Home, encima de la Ruta: primero los Test JLPT guardados y después las prácticas y la prueba de nivel, de lo más reciente a lo más antiguo. Los cortos no se guardan. */
export function ContinueList({ start }: { start: StartQuiz }) {
  const jlpt = [useJlptTry('N5', start), useJlptTry('N4', start)]
  const others = useAllUnfinished()
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  /** El Test JLPT guarda lo suyo aparte: se olvida lo respondido, pero el intento pagado sigue abierto */
  const cancel = (level: ExamLevel, title: string) => {
    const saved = loadTest(level) ?? null, put = (s: typeof saved) => { saveTest(level, s); syncReminder(); redraw() }
    put(null)
    undoable(`Has cancelado el ${title}. Tu intento sigue abierto y puedes empezarlo de nuevo.`, () => put(saved))
  }
  const cards = [
    ...(['N5', 'N4'] as const).flatMap((level, i) => {
      const { saved, title, go } = jlpt[i]
      return saved?.results.some(Boolean) ? [<ContinueCard key={level} title={title} saved={saved} what="test" img={`./covers/${examCover(level)}.webp`} onOpen={go} onCancel={() => cancel(level, title)} />] : []
    }),
    ...others.map((spec) => (
      <ContinueCard key={spec.scope} title={spec.title} saved={spec.saved} placement={!!spec.placement} what="prueba" img={`./covers/${examCover(spec.exam ?? 'N5').replace('exam', 'practica')}.webp`} onOpen={() => start(resume(spec))}
        onCancel={() => { dropUnfinished(spec.scope); undoable(`Has cancelado «${spec.title}».`, () => keepUnfinished(spec)) }} />
    )),
  ]
  return cards.length ? <section className="continue-list" aria-label="Lo que has dejado a medias">{cards}</section> : null
}
