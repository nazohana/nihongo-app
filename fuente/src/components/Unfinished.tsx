import type { StartQuiz } from '../App'
import { toPlain } from '../lib/furigana'
import { pendingOf, resume, useUnfinished } from '../lib/unfinished'
import './unfinished.css'

/** Tarjeta para continuar el último test dejado a medias en un apartado. `has`: qué tests son suyos. `named`: en el apartado hay varios, así que dice cuál es. En el módulo de los exámenes no sale: continúan desde su propio botón (ExamCard.tsx). */
export function UnfinishedCard({ start, has, named }: { start: StartQuiz; has: (scope: string) => boolean; named?: boolean }) {
  const spec = useUnfinished(has)
  if (!spec) return null
  const n = pendingOf(spec)
  return (
    <section className="unfinished" aria-label="Test a medias">
      <img src="./covers/gato-libreta.webp" alt="" draggable={false} />
      <div className="unfinished-body">
        <p>{n > 1 ? `Te quedaron ${n} preguntas del último test` : n ? 'Te quedó 1 pregunta del último test' : 'Te quedó por ver el resultado del último test'}</p>
        {named && <span>{toPlain(spec.title)}</span>}
        <button className="btn primary small" onClick={() => start(resume(spec))}>Continuar</button>
      </div>
    </section>
  )
}
