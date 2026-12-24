import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'

type Side = 'left' | 'right'
const GAP = 10
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Fila que se desliza a izquierda o derecha y deja ver un botón. Deslizar solo lo enseña: la acción se hace al pulsarlo.
 * `open` lo lleva la lista, para que solo haya una fila abierta.
 */
export function SwipeRow({ open, onOpen, action, onAction, demo, children }: {
  open: Side | null; onOpen: (s: Side | null) => void; action: ReactNode; onAction: () => void; /** Se desliza sola una vez para enseñar que se puede; avisa al terminar o si la tocan antes */ demo?: () => void; children: ReactNode
}) {
  const row = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x0: number; y0: number; base: number; on: boolean; last: { x: number; t: number }[] } | null>(null)
  const endedAt = useRef(0)
  const width = () => btn.current!.offsetWidth + GAP
  /** El botón de la derecha se descubre al llevar la tarjeta a la izquierda, y al revés. */
  const rest = (s: Side | null) => (s === 'right' ? -width() : s === 'left' ? width() : 0)
  const place = (x: number, animate: boolean, ms = 220) => {
    card.current!.style.transition = animate && !reduced() ? `transform ${ms}ms cubic-bezier(.22, .8, .3, 1)` : 'none'
    card.current!.style.transform = x ? `translateX(${x}px)` : ''
    row.current!.dataset.side = x < 0 ? 'right' : x > 0 ? 'left' : ''
  }
  useLayoutEffect(() => { place(rest(open), true) }, [open])

  useEffect(() => {
    if (!demo) return
    const timers = [
      setTimeout(() => place(rest('right'), true, 600), 700),
      setTimeout(() => place(0, true, 500), 2100),
      setTimeout(() => demo(), 2600),
    ]
    const stop = () => { timers.forEach(clearTimeout); demo() }
    document.addEventListener('pointerdown', stop, true)
    return () => { timers.forEach(clearTimeout); document.removeEventListener('pointerdown', stop, true); if (card.current && !drag.current) place(rest(open), true) }
  }, [demo])

  // Tocar fuera de una fila abierta la cierra.
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!row.current?.contains(e.target as Node)) onOpen(null) }
    document.addEventListener('pointerdown', out, true)
    return () => document.removeEventListener('pointerdown', out, true)
  }, [open, onOpen])

  // Con el arrastre en marcha, Safari no debe empezar a desplazar la página en vertical.
  useEffect(() => {
    const el = row.current!
    const hold = (e: TouchEvent) => { if (drag.current?.on && e.cancelable) e.preventDefault() }
    el.addEventListener('touchmove', hold, { passive: false })
    return () => el.removeEventListener('touchmove', hold)
  }, [])

  const down = (e: React.PointerEvent) => {
    if (drag.current || e.button !== 0 || !e.isPrimary) return
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, base: rest(open), on: false, last: [] }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x0), dy = Math.abs(e.clientY - d.y0)
      if (Math.max(dx, dy) < 8) return
      if (dx < dy * 1.2) { drag.current = null; return }
      d.on = true
      d.x0 += Math.sign(e.clientX - d.x0) * 8 // sin salto al arrancar
      card.current!.setPointerCapture(e.pointerId)
    }
    d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { x: e.clientX, t: e.timeStamp }]
    const x = d.base + e.clientX - d.x0, w = width()
    place(Math.abs(x) <= w ? x : Math.sign(x) * (w + (Math.abs(x) - w) * .2), false)
  }
  const end = (e: React.PointerEvent, cancelled = false) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    if (!d.on) return
    endedAt.current = Date.now()
    const x = d.base + e.clientX - d.x0
    const p0 = d.last[0], p1 = d.last[d.last.length - 1]
    const speed = p1.t > p0.t && e.timeStamp - p1.t < 80 ? (p1.x - p0.x) / (p1.t - p0.t) : 0
    const flick = Math.abs(speed) > .3
    const side: Side = x < 0 ? 'right' : 'left'
    const show = flick ? Math.sign(speed) === Math.sign(x) : Math.abs(x) > width() * .4
    const next = cancelled ? open : show ? side : null
    if (next === open) place(rest(open), true)
    else onOpen(next)
  }

  return (
    <div ref={row} className="swipe-row">
      <button ref={btn} className="swipe-act right" onClick={onAction} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onOpen('right') }}>{action}</button>
      <button className="swipe-act left" tabIndex={-1} aria-hidden onClick={onAction}>{action}</button>
      <div ref={card} className="swipe-card" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={(e) => end(e, true)}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          const dragged = Date.now() - endedAt.current < 80
          if (!dragged && !open) return
          e.preventDefault(); e.stopPropagation()
          if (!dragged) onOpen(null)
        }}>
        {children}
      </div>
    </div>
  )
}
