import type { ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { toPlain } from '../lib/furigana'
import { pendingOf, resume, useUnfinished } from '../lib/unfinished'
import './unfinished.css'

/** Tarjeta para continuar el último test dejado a medias en un apartado. `has`: qué tests son suyos. `named`: en el apartado hay varios, así que dice cuál es. `children`: lo que ocupa su sitio si no hay ninguno a medias. */
export function UnfinishedCard({ start, has, named, children }: { start: StartQuiz; has: (scope: string) => boolean; named?: boolean; children?: ReactNode }) {
  const spec = useUnfinished(has)
  if (!spec) return children
  return <LeftBox n={pendingOf(spec)} name={named ? toPlain(spec.title) : undefined} onContinue={() => start(resume(spec))} />
}

/** La tarjeta en sí: quedan `n` preguntas del último test. También la usa el Test JLPT, que guarda el suyo aparte. */
export function LeftBox({ n, name, onContinue }: { n: number; name?: string; onContinue: () => void }) {
  return (
    <section className="unfinished" aria-label="Test a medias">
      <img src="./covers/gato-libreta.webp" alt="" draggable={false} />
      <div className="unfinished-body">
        <p>{n > 1 ? `Te quedaron ${n} preguntas del último test` : n ? 'Te quedó 1 pregunta del último test' : 'Te quedó por ver el resultado del último test'}</p>
        {name && <span>{name}</span>}
        <button className="btn primary small" onClick={onContinue}>Continuar</button>
      </div>
    </section>
  )
}
