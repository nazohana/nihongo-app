import { syncReminder } from '../lib/account'
import { useBack } from '../lib/back'
import { saveTest } from '../lib/jlpt'
import type { ExamLevel } from '../lib/pearls'
import { turnReminders } from '../lib/reminders'
import { showSnack } from './Snackbar'
import './welcome.css'

/**
 * Al salir a medias de un Test JLPT: guardarlo, con sus recordatorios (lib/reminders.ts), o no. Tras aceptar no se vuelve a preguntar.
 * Mientras no se elige está guardado: el gesto de atrás o cerrar la app no lo pierden. Sin guardar se pierden las respuestas, no el intento.
 */
export function ReminderAsk({ level, onClose }: { level: ExamLevel; onClose: () => void }) {
  useBack(true, onClose)
  const keep = async () => {
    const ok = await turnReminders(true)
    onClose()
    if (ok) syncReminder()
    showSnack(ok ? { text: 'Test guardado. Te lo recordaremos dentro de 24 horas.' } : { text: 'Test guardado. Para recordártelo, activa las notificaciones de Nekongo en los ajustes de tu dispositivo.', ms: 8000 })
  }
  const drop = () => { saveTest(level, null); onClose() }
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
        <div className="party-body">
          <div className="cat-up cat-still" aria-hidden><img src="./covers/gato-libreta.webp" alt="" draggable={false} /></div>
          <h2 id="reminder-title">¡Puedes volver siempre que quieras!</h2>
          <p className="party-text"><b>Te lo iremos recordando.</b></p>
          <p className="party-text">Si no lo guardas, perderás tus respuestas y empezarás de cero, sin gastar otro intento.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={() => void keep()}>Aceptar y guardar</button>
        <button className="link promo-later" onClick={drop}>No guardar</button>
      </div>
    </div>
  )
}
