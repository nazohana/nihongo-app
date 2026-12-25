import { useEffect, useRef } from 'react'
import './gambare.css'

/** Pausa con ánimos entre preguntas: el gato se asea y levanta la cabeza para mirar. last: es la última del test; back: de espaldas. */
export function Gambare({ last, back, onClose }: { last: boolean; back: boolean; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [])
  // Un doble toque en «Siguiente» no debe cerrarla antes de verla
  const close = () => { if (Date.now() - opened.current > 500) onClose() }
  return (
    <div className="modal party">
      <div className="modal-card party-card gambare" role="dialog" aria-modal="true" aria-labelledby="gambare-title">
        <div className="party-body">
          {back ? <BackCat /> : <FrontCat />}
          <h2 id="gambare-title">¡¡Gambareow!!</h2>
          <p className="party-text">{last ? 'Ya queda poco, ¡tú puedes!' : 'Vas muy bien, ¡tú puedes!'}</p>
        </div>
        <button ref={btn} className="btn primary wide" onClick={close}>Continuar</button>
      </div>
    </div>
  )
}

const Piece = ({ name, className }: { name: string; className?: string }) => <img className={className} src={`./aseo/${name}.webp`} alt="" draggable={false} />

const FrontCat = () => (
  <div className="aseo" aria-hidden>
    <Piece className="aseo-body" name="cuerpo" />
    <div className="aseo-head">
      <div className="aseo-lick"><Piece name="lame" /><Piece className="aseo-tongue" name="lame" /></div>
      <Piece className="aseo-look" name="mira" />
      <Piece className="aseo-blink" name="parpadea" />
    </div>
  </div>
)

/** De espaldas: agachado, la cabeza asoma por detrás del cuerpo; al volverse para mirar, queda por delante */
const BackCat = () => (
  <div className="aseo aseo-back" aria-hidden>
    <div className="aseo-head"><Piece className="aseo-nape" name="espalda-nuca" /></div>
    <Piece className="aseo-body" name="espalda" />
    <div className="aseo-head">
      <Piece className="aseo-look" name="espalda-mira" />
      <Piece className="aseo-blink" name="espalda-parpadea" />
    </div>
  </div>
)
