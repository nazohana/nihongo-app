import { useCallback, useState } from 'react'
import { sceneMs, type Scene } from '../lib/animos'
import { useBack } from '../lib/back'
import { Animo } from './Animo'
import { GoButton } from './GoButton'
import './gambare.css'

/** Lo que tarda en irse (gambare.css) */
const OUT_MS = 300

/** Pausa entre preguntas: el espíritu con su titular. Entra y sale de lado, como una pregunta más, debajo de la barra del test, y pasa sola. */
export function Gambare({ scene, onClose }: { scene: Scene; onClose: () => void }) {
  const [out, setOut] = useState(false)
  const close = useCallback(() => {
    if (out) return
    setOut(true)
    setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : OUT_MS)
  }, [out, onClose])
  useBack(true, close)
  return (
    <section className={`gambare ${out ? 'out' : ''}`} aria-labelledby="gambare-title">
      <div className="gambare-body">
        <Animo scene={scene} score />
        <h2 id="gambare-title" role="status">{scene.line}</h2>
      </div>
      <GoButton scene={scene} ms={sceneMs(scene)} onGo={close} />
    </section>
  )
}
