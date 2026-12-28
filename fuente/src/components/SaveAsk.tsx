import { hasAccount, syncReminder } from '../lib/account'
import { useBack } from '../lib/back'
import { saveTest } from '../lib/jlpt'
import type { ExamLevel } from '../lib/pearls'
import { canAskReminder, halfTest, turnReminders } from '../lib/reminders'
import type { QuizSpec } from './Quiz'
import { showSnack } from './Snackbar'
import './continue.css'

/**
 * Al cerrar un Test JLPT a medias, encima del test: guardar y salir, o salir sin guardar. Atrás o tocar fuera sigue con el test.
 * Mientras no se elige está guardado: cerrar la app no lo pierde. Sin guardar se vuelve a lo que había al abrirlo; el intento no se pierde nunca.
 * La primera vez que se guarda con cuenta, se piden además los recordatorios (lib/reminders.ts).
 */
export function SaveAsk({ spec, level, onCancel, onExit }: { spec: QuizSpec; level: ExamLevel; onCancel: () => void; onExit: () => void }) {
  useBack(true, onCancel)
  const done = halfTest(level)?.results.filter(Boolean).length ?? 0
  const remind = hasAccount() && canAskReminder(level)
  const keep = () => {
    // Antes de salir: el permiso solo se puede pedir al tocar un botón
    if (remind) void turnReminders(true).then((ok) => { if (ok) syncReminder() })
    onExit()
    showSnack({ text: 'Test guardado. Lo tienes en Home para continuar.' })
  }
  const drop = () => { saveTest(level, spec.saved ?? null); onExit() }
  return (
    <div className="modal save-ask" onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="modal-card" role="alertdialog" aria-modal="true" aria-labelledby="save-title" aria-describedby="save-text">
        <h2 id="save-title">¿Guardas el test antes de salir?</h2>
        <p id="save-text">Has respondido {done} de {spec.activities.length} preguntas. {spec.saved?.results.some(Boolean) ? 'Sin guardar, pierdes las que has hecho ahora.' : 'Sin guardar, tendrás que empezar desde la primera.'}{remind && ' Si lo guardas, podemos recordártelo mañana.'}</p>
        <button className="btn primary wide" autoFocus onClick={keep}>Guardar y salir</button>
        <button className="btn wide" onClick={drop}>Salir sin guardar</button>
      </div>
    </div>
  )
}
