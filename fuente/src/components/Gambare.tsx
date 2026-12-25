import { useEffect, useRef } from 'react'
import './gambare.css'

/** Pausa con ánimos entre preguntas: el gato se asea y levanta la cabeza para mirar. last: es la última del test. */
export function Gambare({ last, onClose }: { last: boolean; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [])
  // Un doble toque en «Siguiente» no debe cerrarla antes de verla
  const close = () => { if (Date.now() - opened.current > 500) onClose() }
  return (
    <div className="modal party">
      <div className="modal-card party-card gambare" role="dialog" aria-modal="true" aria-labelledby="gambare-title">
        <div className="party-body">
          <div className="aseo" aria-hidden>
            <img className="aseo-body" src="./aseo/cuerpo.webp" alt="" draggable={false} />
            <div className="aseo-head">
              <div className="aseo-lick">
                <img src="./aseo/lame.webp" alt="" draggable={false} />
                <img className="aseo-tongue" src="./aseo/lame.webp" alt="" draggable={false} />
              </div>
              <img className="aseo-look" src="./aseo/mira.webp" alt="" draggable={false} />
              <img className="aseo-blink" src="./aseo/parpadea.webp" alt="" draggable={false} />
            </div>
          </div>
          <h2 id="gambare-title">¡¡Gambareow!!</h2>
          <p className="party-text">{last ? 'Ya queda poco, ¡tú puedes!' : 'Vas muy bien, ¡tú puedes!'}</p>
        </div>
        <button ref={btn} className="btn primary wide" onClick={close}>Continuar</button>
      </div>
    </div>
  )
}
