import { useEffect, useRef, type ReactNode } from 'react'
import type { Cat } from '../lib/pauses'
import './gambare.css'

/** Pausa con ánimos entre preguntas: una de las animaciones del gato (cat). last: es la última del test. */
export function Gambare({ last, cat, onClose }: { last: boolean; cat: Cat; onClose: () => void }) {
  const Drawing = DRAWINGS[cat]
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [])
  // Un doble toque en «Siguiente» no debe cerrarla antes de verla
  const close = () => { if (Date.now() - opened.current > 500) onClose() }
  return (
    <div className="modal party">
      <div className="modal-card party-card gambare" role="dialog" aria-modal="true" aria-labelledby="gambare-title">
        <div className="party-body">
          <Drawing />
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

/** Toca el taiko y se lo pasa en grande: un golpe con cada pata, y en cada uno se ríe. El brazo cambia de dibujo entre arriba y abajo; el izquierdo es el derecho en espejo. */
const TaikoCat = () => (
  <div className="aseo taiko" aria-hidden>
    <div className="taiko-cat">
      <Piece className="taiko-body" name="taiko-cuerpo" />
      <div className="taiko-left"><Piece className="taiko-up" name="taiko-arriba" /></div>
      <div className="taiko-right"><Piece className="taiko-up" name="taiko-arriba" /></div>
      <Piece className="taiko-happy" name="taiko-feliz" />
      <Piece className="taiko-laugh" name="taiko-risa" />
    </div>
    <Piece className="taiko-drum" name="taiko-tambor" />
    <div className="taiko-left"><Piece className="taiko-burst" name="taiko-golpe" /><Piece className="taiko-down" name="taiko-abajo" /></div>
    <div className="taiko-right"><Piece className="taiko-burst" name="taiko-golpe" /><Piece className="taiko-down" name="taiko-abajo" /></div>
  </div>
)

/** Se asoma por detrás de la caja, solo hasta los ojos, mira a los lados con mala idea y se vuelve a esconder */
const BoxCat = () => (
  <div className="aseo caja" aria-hidden>
    <div className="caja-head">
      <Piece className="caja-right" name="caja-derecha" />
      <Piece className="caja-left" name="caja-izquierda" />
      <Piece className="caja-stare" name="caja-fijo" />
    </div>
    <Piece className="caja-box" name="caja" />
    <Piece className="caja-paw" name="caja-zarpa" />
    <Piece className="caja-paw two" name="caja-zarpa" />
  </div>
)

const DRAWINGS: Record<Cat, () => ReactNode> = { frente: FrontCat, espaldas: BackCat, taiko: TaikoCat, caja: BoxCat }
