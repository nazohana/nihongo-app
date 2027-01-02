import { useCallback, useRef, useState } from 'react'
import { sceneMs, type Scene } from '../lib/animos'
import { useBack } from '../lib/back'
import { Animo } from './Animo'
import { GoButton } from './GoButton'
import './gambare.css'

/** Lo que tarda en irse (gambare.css) */
const OUT_MS = 300

/** Pausa entre preguntas: el espíritu con su titular. Entra y sale como una pregunta más, de lado o, en la Ruta (`tall`), hacia arriba, también deslizando, debajo de la barra del test, y pasa sola. */
export function Gambare({ scene, tall, onClose }: { scene: Scene; tall?: boolean; onClose: () => void }) {
  const [out, setOut] = useState(false)
  const close = useCallback(() => {
    if (out) return
    setOut(true)
    setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : OUT_MS)
  }, [out, onClose])
  useBack(true, close)
  const from = useRef(0)
  return (
    <section className={`gambare ${out ? 'out' : ''}`} aria-labelledby="gambare-title"
      onTouchStart={(e) => { from.current = e.touches[0].clientY }} onTouchEnd={(e) => { if (tall && from.current - e.changedTouches[0].clientY > 50) close() }}>
      <div className="gambare-body">
        <Animo scene={scene} score />
        <h2 id="gambare-title" role="status">{scene.line}</h2>
      </div>
      <GoButton scene={scene} ms={sceneMs(scene)} onGo={close} />
    </section>
  )
}
