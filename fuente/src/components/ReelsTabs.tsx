import type { ReelsMode } from '../lib/routeReels'

const NAMES: [ReelsMode, string][] = [['ruta', 'En ruta'], ['libre', 'Libre']]

/** Las dos pestañas de los Reels. La de la Ruta lleva lo que se ha hecho de la carta que toca, con el mismo círculo verde que su marco en el mapa */
export function ReelsTabs({ mode, onChoose, done, total }: { mode: ReelsMode; onChoose: (mode: ReelsMode) => void; done: number; total: number }) {
  return (
    <div className="feed-tabs" role="group" aria-label="Qué reels ver">
      {NAMES.map(([id, name]) => {
        const on = id === mode, ring = on && id === 'ruta' && total > 0
        return (
          <button key={id} className={on ? 'on' : ''} aria-pressed={on} onClick={() => onChoose(id)}>
            {ring && <svg viewBox="0 0 20 20" aria-hidden><circle cx="10" cy="10" r="7.5" />{done > 0 && <circle className="ring-done" cx="10" cy="10" r="7.5" style={{ strokeDashoffset: 47.2 * (1 - done / total) }} />}</svg>}
            {name}
            {ring && <small aria-label={`${done} de ${total} hechas`}>{done}/{total}</small>}
          </button>
        )
      })}
    </div>
  )
}
