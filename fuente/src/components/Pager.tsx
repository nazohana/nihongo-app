import { createContext, useContext, useLayoutEffect, useRef, type ReactNode } from 'react'
import { hideWordTip } from './Words'

/** false en las páginas vecinas, que están montadas fuera de pantalla: no deben sonar ni coger el foco. */
const PageActive = createContext(true)
export const usePageActive = () => useContext(PageActive)

const MS = 300
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Páginas en horizontal: la actual sigue al dedo, la vecina asoma por el lado y, al soltar, encaja en una de las dos.
 * - pages: índices montados. Solo se ven `view` y sus vecinas; las demás se conservan ocultas.
 * - paused: hay una ventana encima; la actual tampoco debe sonar ni coger el foco hasta que se cierre.
 * - canPrev / canNext: hacia dónde se puede ir; hacia el otro lado, el arrastre solo cede un poco.
 * - onMove: cambia de página. Debe cambiar `view`; el deslizamiento sale de ese cambio, también si viene de un botón.
 */
export function Pager({ view, pages, paused, canPrev, canNext, onMove, render }: {
  view: number; pages: number[]; paused?: boolean; canPrev: boolean; canNext: boolean
  onMove: (dir: 1 | -1) => void; render: (i: number) => ReactNode
}) {
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x0: number; y0: number; base: number; on: boolean; last: { x: number; t: number }[] } | null>(null)
  /** Posición de la pista, en px: 0 = página actual centrada */
  const pos = useRef(0)
  const shown = useRef(view)
  const endedAt = useRef(0)

  const place = (x: number) => {
    const el = track.current!
    pos.current = x
    el.style.transition = 'none'
    el.style.transform = `translateX(${x}px)`
  }
  // En reposo no queda ningún transform: así las barras y ventanas `fixed` de la actividad se colocan respecto a la pantalla.
  const rest = () => { const el = track.current; pos.current = 0; if (el) { el.style.transition = ''; el.style.transform = '' } }
  const settle = () => {
    const el = track.current!
    if (!pos.current || reduced()) { rest(); return }
    el.getBoundingClientRect() // fija el punto de partida antes de animar
    pos.current = 0
    el.style.transition = `transform ${MS}ms cubic-bezier(.22, .8, .3, 1)`
    el.style.transform = 'translateX(0px)'
  }

  // Al cambiar de página, la pista parte de donde estaba el dedo y se desliza hasta la nueva.
  useLayoutEffect(() => {
    const step = view - shown.current
    shown.current = view
    if (!step) return
    place(pos.current + Math.sign(step) * stage.current!.clientWidth)
    settle()
  }, [view])

  // Con el arrastre en marcha, Safari no debe empezar a desplazar la página en vertical.
  useLayoutEffect(() => {
    const el = stage.current!
    const hold = (e: TouchEvent) => { if (drag.current?.on && e.cancelable) e.preventDefault() }
    el.addEventListener('touchmove', hold, { passive: false })
    return () => el.removeEventListener('touchmove', hold)
  }, [])

  const down = (e: React.PointerEvent) => {
    if (drag.current || e.button !== 0 || !e.isPrimary) return
    // Los minijuegos y las viñetas de una secuencia tienen su propio arrastre, y en un campo de texto se mueve el cursor.
    if ((e.target as HTMLElement).closest('.order-slots.live, .game-live, .manga-stage.live, .modal, input:not(:disabled)')) return
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, base: 0, on: false, last: [] }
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
      // Si aún se estaba deslizando, se agarra donde esté.
      d.base = new DOMMatrix(getComputedStyle(track.current!).transform).m41
      stage.current!.setPointerCapture(e.pointerId)
      stage.current!.classList.add('dragging')
      hideWordTip()
    }
    d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { x: e.clientX, t: e.timeStamp }]
    const w = stage.current!.clientWidth
    const x = Math.max(-w, Math.min(w, d.base + e.clientX - d.x0))
    place((x > 0 ? canPrev : canNext) ? x : x * .18)
  }
  const end = (e: React.PointerEvent, cancelled = false) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    drag.current = null
    if (!d.on) return
    stage.current!.classList.remove('dragging')
    endedAt.current = Date.now()
    const x = pos.current, dir = x < 0 ? 1 : -1
    // Velocidad en los últimos 100 ms de movimiento; si el dedo se ha parado antes de soltar, no cuenta.
    const p0 = d.last[0], p1 = d.last[d.last.length - 1]
    const speed = p1.t > p0.t && e.timeStamp - p1.t < 80 ? (p1.x - p0.x) / (p1.t - p0.t) : 0
    const far = Math.abs(x) > Math.min(stage.current!.clientWidth * .2, 110)
    const flick = Math.abs(x) > 24 && Math.abs(speed) > .3
    // Un gesto rápido manda sobre la distancia: hacia el lado abierto cambia, y de vuelta lo anula.
    const go = !cancelled && (flick ? Math.sign(speed) === -dir : far)
    if (go && (dir > 0 ? canNext : canPrev)) onMove(dir)
    else settle()
  }

  return (
    <div ref={stage} className="quiz-stage" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={(e) => end(e, true)}
      onDragStart={(e) => e.preventDefault()}
      // El clic que sigue a un arrastre no debe pulsar la opción que había debajo del dedo.
      onClickCapture={(e) => { if (Date.now() - endedAt.current < 80) { e.preventDefault(); e.stopPropagation() } }}>
      <div ref={track} className="quiz-track" onTransitionEnd={(e) => { if (e.target === track.current && !drag.current?.on) rest() }}>
        {pages.map((i) => (
          <div key={i} className="quiz-pane" inert={i !== view} hidden={Math.abs(i - view) > 1}
            style={i === view ? undefined : { transform: `translateX(${(i - view) * 100}%)` }}>
            <PageActive value={i === view && !paused}>{render(i)}</PageActive>
          </div>
        ))}
      </div>
    </div>
  )
}
