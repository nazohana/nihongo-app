import { hasAccount, syncReminder } from '../lib/account'
import { useBack } from '../lib/back'
import { saveTest } from '../lib/jlpt'
import { canAskReminder, turnReminders } from '../lib/reminders'
import { dropUnfinished, keepUnfinished, keyOf, touchUnfinished } from '../lib/unfinished'
import type { QuizSpec } from './Quiz'
import { showSnack } from './Snackbar'
import './continue.css'

/**
 * Al cerrar cualquier test a medias, encima de él: guardar y salir, o salir sin guardar. Atrás o tocar fuera sigue con el test.
 * Mientras no se elige está guardado: cerrar la app no lo pierde. Sin guardar se vuelve a lo que había al abrirlo; el intento de un Test JLPT y el duelo siguen abiertos.
 * La primera vez que se guarda un Test JLPT con cuenta, se piden además los recordatorios (lib/reminders.ts).
 */
export function SaveAsk({ spec, done, total, onCancel, onExit }: { spec: QuizSpec; /** Preguntas respondidas */ done: number; total: number; onCancel: () => void; onExit: () => void }) {
  useBack(true, onCancel)
  const level = spec.jlpt ? spec.exam : undefined
  const remind = !!level && hasAccount() && canAskReminder(level)
  const keep = () => {
    // Antes de salir: el permiso solo se puede pedir al tocar un botón
    if (remind) void turnReminders(true).then((ok) => { if (ok) syncReminder() })
    onExit()
    // El de un duelo tiene su propio aviso (closeQuiz, en App.tsx)
    if (!spec.duel) showSnack({ text: 'Guardado. Puedes continuar desde su sección.', ms: 4000 })
  }
  const drop = () => {
    if (level) { saveTest(level, spec.saved ?? null); touchUnfinished() }
    else if (spec.saved) keepUnfinished({ ...spec, saved: spec.saved })
    else dropUnfinished(keyOf(spec))
    onExit()
  }
  return (
    <div className="modal save-ask" onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="modal-card" role="alertdialog" aria-modal="true" aria-labelledby="save-title" aria-describedby="save-text">
        <h2 id="save-title">¿Guardas el test antes de salir?</h2>
        <p id="save-text">{spec.placement ? `Has respondido ${done} ${done === 1 ? 'pregunta' : 'preguntas'}.` : `Has respondido ${done} de ${total} preguntas.`} {spec.saved?.results.some(Boolean) ? 'Sin guardar, pierdes las que has hecho ahora.' : 'Sin guardar, tendrás que empezar desde la primera.'}{remind && ' Si lo guardas, podemos recordártelo mañana.'}</p>
        <button className="btn primary wide" autoFocus onClick={keep}>Guardar y salir</button>
        <button className="btn wide" onClick={drop}>Salir sin guardar</button>
      </div>
    </div>
  )
}
