import { useRef, type PointerEvent, type MouseEvent } from 'react'

/** Lo que hay que mover el dedo en horizontal, en px, para que cuente como deslizar */
const SLOP = 12

/**
 * Slider que no cambia al hacer scroll por encima. El input nativo salta al valor en cuanto lo tocas, así que no
 * recibe toques (sí teclado y lector de pantalla): solo cambia con un toque limpio o al deslizar en horizontal.
 * Si el gesto es vertical, el navegador hace scroll (touch-action: pan-y) y el valor se queda como estaba.
 */
export function Slider({ min, max, step, value, onChange, label, thumb = 16 }: { min: number; max: number; step: number; value: number; onChange: (v: number) => void; label: string; thumb?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; mode: 'wait' | 'slide' | 'ignore' } | null>(null)

  const setAt = (x: number) => {
    const r = box.current!.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, (x - r.left - thumb / 2) / (r.width - thumb)))
    const v = +(min + Math.round((p * (max - min)) / step) * step).toFixed(4)
    if (v !== value) onChange(v)
  }

  const down = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, mode: 'wait' }
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId || !e.buttons) return
    if (d.mode === 'wait') {
      const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y)
      if (Math.max(dx, dy) < SLOP) return
      d.mode = dx > dy ? 'slide' : 'ignore'
      if (d.mode === 'slide') box.current!.setPointerCapture(e.pointerId)
    }
    if (d.mode === 'slide') setAt(e.clientX)
  }
  // El toque se decide en click y no al soltar: el navegador no lo manda si el toque solo ha frenado el scroll
  const click = (e: MouseEvent) => {
    if (drag.current?.mode === 'wait') setAt(e.clientX)
    drag.current = null
  }

  return (
    <div ref={box} className="slider" onPointerDown={down} onPointerMove={move} onPointerCancel={() => { drag.current = null }} onClick={click}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} aria-label={label} />
    </div>
  )
}
