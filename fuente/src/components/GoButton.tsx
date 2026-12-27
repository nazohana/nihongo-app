import { useEffect, useRef, type CSSProperties } from 'react'
import { goLabel } from '../data/animoVoices'
import type { Scene } from '../lib/animos'
import './go-button.css'

/** El botón de las pantallas que pasan solas: se llena durante `ms` y entonces sigue; pulsarlo es no esperar. Lo que dice depende del espíritu y de su ánimo. */
export function GoButton({ scene, ms, onGo }: { scene: Scene; ms: number; onGo: () => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  const go = useRef(onGo)
  useEffect(() => { go.current = onGo })
  useEffect(() => {
    opened.current = Date.now()
    btn.current?.focus({ preventScroll: true })
    const timer = setTimeout(() => go.current(), ms)
    return () => clearTimeout(timer)
  }, [ms])
  // Un doble toque en la pantalla anterior no debe pasar esta antes de verla
  return <button ref={btn} className="btn primary wide go-btn" style={{ '--ms': `${ms}ms` } as CSSProperties} onClick={() => { if (Date.now() - opened.current > 500) onGo() }}><span>{goLabel(scene.art, scene.animo)}</span></button>
}
