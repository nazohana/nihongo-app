import type { StartQuiz } from '../App'
import { toPlain } from '../lib/furigana'
import { pendingOf, resume, useUnfinished } from '../lib/unfinished'
import { Chev } from './ui'
import './unfinished.css'

/** Tarjeta que, al tocarla, continúa el último test dejado a medias en un apartado. `has`: qué tests son suyos. `named`: en el apartado hay varios, así que dice cuál es. En el módulo de los exámenes no sale: continúan desde su propio botón (ExamCard.tsx). */
export function UnfinishedCard({ start, has, named }: { start: StartQuiz; has: (scope: string) => boolean; named?: boolean }) {
  const spec = useUnfinished(has)
  if (!spec) return null
  const n = pendingOf(spec)
  return (
    <button className="unfinished" onClick={() => start(resume(spec))}>
      <img src="./covers/gato-libreta.webp" alt="" draggable={false} />
      <span className="unfinished-body">
        <b>{n > 1 ? `Te quedaron ${n} preguntas del último test` : n ? 'Te quedó 1 pregunta del último test' : 'Te quedó por ver el resultado del último test'}</b>
        {named && <span>{toPlain(spec.title)}</span>}
      </span>
      <Chev />
    </button>
  )
}
