import { useEffect, useState } from 'react'
import { saveTip, tipSeen, type ReelsMode } from '../lib/routeReels'

const NAMES: [ReelsMode, string][] = [['ruta', 'En ruta'], ['libre', 'Libre']]

/** Lo que se ve el globo y lo que tarda en salir, para que dé tiempo a mirar la página */
const TIP_MS = 3000, WAIT_MS = 600
/** La primera vez que se ve «En ruta», un globo bajo las pestañas explica la otra y se va solo. Si hay una ventana encima o la barra de hoy se está despidiendo (DayGoal), espera. */
function ReelsTip() {
  const [on, setOn] = useState(false), [over, setOver] = useState(tipSeen)
  useEffect(() => {
    if (over) return
    const t = on ? setTimeout(() => setOver(true), TIP_MS) : setInterval(() => { if (!document.querySelector('[aria-modal="true"], .day-goal.goal-done')) { saveTip(); setOn(true) } }, WAIT_MS)
    return () => { clearTimeout(t); clearInterval(t) }
  }, [on, over])
  return <div role="status">{on && !over && <p className="feed-tip">Estás en ruta. Cambia a <b>Libre</b> si quieres ver de todo</p>}</div>
}

/** Las dos pestañas de los Reels. La de la Ruta lleva lo que se ha hecho de la carta que toca, con el mismo círculo verde que su marco en el mapa */
export function ReelsTabs({ mode, seen, onChoose, done, total }: { mode: ReelsMode; /** Se están viendo */ seen: boolean; onChoose: (mode: ReelsMode) => void; done: number; total: number }) {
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
      {seen && mode === 'ruta' && <ReelsTip />}
    </div>
  )
}
