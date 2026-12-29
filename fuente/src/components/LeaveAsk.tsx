import { useBack } from '../lib/back'
import './continue.css'

/** Al cerrar a medias un test que no se guarda (canKeep, en lib/unfinished.ts). Atrás o tocar fuera sigue con él. */
export function LeaveAsk({ duel, onStay, onExit }: { duel: boolean; onStay: () => void; onExit: () => void }) {
  useBack(true, onStay)
  return (
    <div className="modal save-ask" onClick={(e) => { if (e.target === e.currentTarget) onStay() }}>
      <div className="modal-card" role="alertdialog" aria-modal="true" aria-labelledby="leave-title" aria-describedby="leave-text">
        <h2 id="leave-title">¿Seguro que quieres salir?</h2>
        <p id="leave-text">Se borrará el progreso de esta actividad.{duel && ' El duelo sigue abierto: podrás empezar el test de nuevo.'}</p>
        <button className="btn primary wide" autoFocus onClick={onExit}>Salir sin guardar</button>
        <button className="btn outline wide" onClick={onStay}>Continuar lección</button>
      </div>
    </div>
  )
}
