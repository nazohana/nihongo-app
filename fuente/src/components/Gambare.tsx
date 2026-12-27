import { useEffect, useRef } from 'react'
import type { Scene } from '../lib/animos'
import { useBack } from '../lib/back'
import type { Cheer } from '../lib/pauses'
import { Animo } from './Animo'
import './gambare.css'

/** Pausa con ánimos entre preguntas: el espíritu (scene) con un mensaje (cheer). */
export function Gambare({ cheer: { title, text }, scene, onClose }: { cheer: Cheer; scene: Scene; onClose: () => void }) {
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
          <Animo scene={scene} />
          <h2 id="gambare-title">{title}</h2>
          <p className="party-text">{text}</p>
        </div>
        <button ref={btn} className="btn primary wide" onClick={close}>Continuar</button>
      </div>
    </div>
  )
}
