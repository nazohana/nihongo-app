import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { Ja, toKana } from '../lib/furigana'
import './sheet.css'

/** Ventana que sube desde abajo. `full`: a pantalla completa, para lo que lleva mucha información; `foot`: lo que se queda fijo abajo; `back`: se abre desde otra ventana, y una flecha vuelve a ella en lugar de la ✕. Se cierra con la ✕, tocando fuera, con Escape o arrastrando su cabecera hacia abajo. */
export function Sheet({ title, full, back: under, foot, className = '', onClose, children }: { title: string; full?: boolean; back?: boolean; foot?: ReactNode; className?: string; onClose: () => void; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null)
  const from = useRef<number | null>(null)
  useBack(true, onClose)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    card.current?.focus({ preventScroll: true })
    // Si lo que viene después ya tiene el foco, no se le quita
    return () => { if (document.activeElement === document.body) back?.focus({ preventScroll: true }) }
  }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button')) return
    from.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => { if (from.current !== null) card.current!.style.translate = `0 ${Math.max(0, e.clientY - from.current)}px` }
  const up = (e: PointerEvent) => {
    if (from.current === null) return
    const far = e.type === 'pointerup' && e.clientY - from.current > 90
    from.current = null
    if (far) onClose()
    else card.current!.style.translate = ''
  }
  return (
    <div className={`modal sheet ${full ? 'sheet-full' : ''} ${className}`} onClick={onClose}>
      <div ref={card} className="sheet-card" role="dialog" aria-modal="true" aria-label={toKana(title)} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {under && <button className="icon-btn" onClick={onClose} aria-label="Atrás">‹</button>}
          <h2><Ja text={title} /></h2>
          {!under && <button className="icon-btn" onClick={onClose} aria-label="Cerrar">✕</button>}
        </div>
        <div className="sheet-body">{children}</div>
        {foot && <div className="sheet-foot">{foot}</div>}
      </div>
    </div>
  )
}
