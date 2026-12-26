import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import type { Cat, Cheer, Ending } from '../lib/pauses'
import { ThumbsUp } from './ThumbsUp'
import './gambare.css'

/** Pausa con ánimos entre preguntas: una de las animaciones del gato (cat) con un mensaje (cheer). */
export function Gambare({ cheer: [title, text], cat, onClose }: { cheer: Cheer; cat: Cat; onClose: () => void }) {
  const Drawing = DRAWINGS[cat]
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [])
  // Un doble toque en «Siguiente» no debe cerrarla antes de verla
  const close = () => { if (Date.now() - opened.current > 500) onClose() }
  useBack(true, close)
  return (
    <div className="modal party">
      <div className="modal-card party-card gambare" role="dialog" aria-modal="true" aria-labelledby="gambare-title">
        <div className="party-body">
          <Drawing />
          <h2 id="gambare-title">{title}</h2>
          <p className="party-text">{text}</p>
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

/** Toca el taiko sin parar, un golpe con cada pata. El brazo cambia de dibujo entre arriba y abajo; el izquierdo es el derecho en espejo. */
const TaikoCat = () => (
  <div className="aseo taiko" aria-hidden>
    <div className="taiko-cat">
      <div className="taiko-left"><Piece className="taiko-up" name="taiko-arriba" /></div>
      <div className="taiko-right"><Piece className="taiko-up" name="taiko-arriba" /></div>
      <Piece className="taiko-body" name="taiko-gato" />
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

/** Samurái que respira tranquilo, con la mirada perdida, mientras pasan el viento y las hojas */
const SamuraiCat = () => (
  <div className="aseo samurai" aria-hidden>
    <Piece className="samurai-wind w1" name="samurai-viento" />
    <Piece className="samurai-body" name="samurai-cuerpo" />
    <div className="samurai-head">
      <Piece className="samurai-gaze" name="samurai-mira" />
      <Piece className="samurai-breathe" name="samurai-respira" />
    </div>
    <Piece className="samurai-wind w2" name="samurai-viento2" />
    <div className="samurai-fly f1"><Piece name="samurai-hoja" /></div>
    <div className="samurai-fly f2"><Piece name="samurai-petalo" /></div>
    <div className="samurai-fly f3"><Piece name="samurai-petalo" /></div>
  </div>
)

/** Los nigiris avanzan por la cinta a tirones, uno por bocado. Los dos últimos repiten a los primeros, para que el bucle no se note */
const NIGIRI = ['salmon', 'atun', 'tortilla', 'gamba', 'salmon', 'atun']
const SushiCat = () => (
  <div className="aseo sushi" aria-hidden>
    <Piece className="sushi-body" name="sushi-cuerpo" />
    <div className="sushi-head">
      <Piece className="sushi-wait" name="sushi-espera" />
      <Piece className="sushi-open" name="sushi-abre" />
      <Piece className="sushi-chew" name="sushi-mastica" />
    </div>
    <Piece className="sushi-belt" name="sushi-cinta" />
    <div className="sushi-lane"><div className="sushi-track">
      {NIGIRI.map((n, i) => <img key={i} style={{ '--i': i } as CSSProperties} src={`./aseo/sushi-${n}.webp`} alt="" draggable={false} />)}
    </div></div>
  </div>
)

const DRAWINGS: Record<Cat, () => ReactNode> = { frente: FrontCat, espaldas: BackCat, taiko: TaikoCat, caja: BoxCat, samurai: SamuraiCat, sushi: SushiCat }

/** El gato del resultado de un test */
export function EndingCat({ cat }: { cat: Ending }) {
  const Drawing = cat === 'pulgar' ? ThumbsUp : DRAWINGS[cat]
  return <Drawing />
}
