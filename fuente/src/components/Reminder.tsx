import { syncReminder } from '../lib/account'
import { useBack } from '../lib/back'
import { turnReminders } from '../lib/reminders'
import { showSnack } from './Snackbar'
import './welcome.css'

/** Al dejar a medias un Test JLPT por primera vez en este dispositivo: ofrece avisar al día siguiente (lib/reminders.ts) */
export function ReminderAsk({ title, onClose }: { title: string; onClose: () => void }) {
  const done = async (on: boolean) => {
    const ok = await turnReminders(on)
    onClose()
    if (ok) { syncReminder(); showSnack({ text: 'Te avisaremos dentro de 24 horas si no lo has terminado.' }) }
    else if (on) showSnack({ text: 'Tu dispositivo no ha dado permiso. Puedes cambiarlo en sus ajustes de notificaciones.', ms: 8000 })
  }
  useBack(true, () => void done(false))
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola" role="dialog" aria-modal="true" aria-labelledby="reminder-title">
        <div className="party-body">
          <div className="cat-up cat-still" aria-hidden><img src="./covers/gato-libreta.webp" alt="" draggable={false} /></div>
          <h2 id="reminder-title">¿Te lo recordamos mañana?</h2>
          <p className="party-text">Tu {title} está guardado por donde lo dejaste. Si en 24 horas no lo has terminado, te enviamos una notificación para continuarlo.</p>
        </div>
        <button className="btn primary wide" autoFocus onClick={() => void done(true)}>Sí, avísame</button>
        <button className="link promo-later" onClick={() => void done(false)}>Ahora no</button>
      </div>
    </div>
  )
}
