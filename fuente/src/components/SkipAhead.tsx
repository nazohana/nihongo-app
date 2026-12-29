import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { placementTest } from '../lib/placement'
import { zonesPassed } from '../lib/route'
import { getState } from '../lib/store'
import { Acting } from './Acting'
import './welcome.css'

/** Al tocar en la Ruta el aviso de la zona cerrada: ofrece repetir la prueba de nivel, que la abre si se sabe lo de antes */
export function SkipAhead({ start, onClose }: { start: StartQuiz; onClose: () => void }) {
  useBack(true, onClose)
  return createPortal(
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola" role="dialog" aria-modal="true" aria-labelledby="skip-title">
        <div className="party-body">
          <Acting animo="triste" />
          <h2 id="skip-title">¡Lo sentimos! ¿Quieres avanzar antes de tiempo?</h2>
          <p className="party-text">Sigue subiendo de nivel con actividades o realiza el examen de nivel de nuevo.</p>
        </div>
        <div className="welcome-options">
          <button className="btn primary wide" autoFocus onClick={() => { onClose(); start(placementTest(zonesPassed(getState()))) }}>Realizar examen de nivel</button>
          <button className="link promo-later" onClick={onClose}>Ahora no</button>
        </div>
      </div>
    </div>, document.body)
}
