import { createContext, useContext, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useIdle } from '../lib/idle'
import { hideWordTip } from './Words'

/** false en las páginas vecinas, que están montadas fuera de pantalla: no deben sonar ni coger el foco. */
const PageActive = createContext(true)
export const usePageActive = () => useContext(PageActive)

/** Lo que dura el cambio, como en los Reels */
const MS = 400
/** ¿Queda algo por ver en ese sentido, en lo que hay bajo el dedo? Entonces se desplaza el contenido y no se cambia de página. `spare`: lo que puede faltar sin que importe */
function scrolls(from: Element, stage: Element, dir: 1 | -1, spare: number) {
  for (let el: Element | null = from; el && el !== stage; el = el.parentElement) {
    const left = dir > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop
    if (left > (dir > 0 ? spare : 1) && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true
  }
  return false
}
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Páginas en vertical, como los Reels (la siguiente, debajo): la actual sigue al dedo, la vecina asoma por su lado y, al soltar, encaja en una de las dos.
 * - pages: índices montados. Solo se ven `view` y sus vecinas; las demás se conservan ocultas.
 * - paused: hay una ventana encima; la actual tampoco debe sonar ni coger el foco hasta que se cierre.
 * - canPrev / canNext: hacia dónde se puede ir; hacia el otro lado, el arrastre solo cede un poco.
 * - hint: qué falta para poder seguir. Sale al quedarse parado, como el aviso de los Reels, y al deslizar antes de tiempo.
 * - onMove: cambia de página. Debe cambiar `view`; el deslizamiento sale de ese cambio, también si viene de un botón.
 */
export function Pager({ view, pages, paused, canPrev, canNext, hint, onMove, render }: {
  view: number; pages: number[]; paused?: boolean; canPrev: boolean; canNext: boolean; hint?: string
  onMove: (dir: 1 | -1) => void; render: (i: number) => ReactNode
}) {
  const stage = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; from: Element; x0: number; y0: number; base: number; on: boolean; last: { at: number; t: number }[] } | null>(null)
  const [idle, nudge] = useIdle(stage, !!hint && !paused, view)
  /** Posición de la pista, en px: 0 = página actual centrada */
  const pos = useRef(0)
  const shown = useRef(view)
  const endedAt = useRef(0)

  const size = () => stage.current!.clientHeight
  const place = (x: number) => {
    const el = track.current!
    pos.current = x
    el.style.transition = 'none'
    el.style.transform = `translateY(${x}px)`
  }
  // En reposo no queda ningún transform: así las barras y ventanas `fixed` de la actividad se colocan respecto a la pantalla.
  const rest = () => { const el = track.current; pos.current = 0; if (el) { el.style.transition = ''; el.style.transform = '' } }
  const settle = () => {
    const el = track.current!
    if (!pos.current || reduced()) { rest(); return }
    el.getBoundingClientRect() // fija el punto de partida antes de animar
    pos.current = 0
    el.style.transition = `transform ${MS}ms cubic-bezier(.22, .8, .3, 1)`
    el.style.transform = `translateY(0px)`
  }

  // Las páginas pasan por detrás de lo que hay encima (la barra del test y la del duelo): --quiz-head es lo que mide
  useLayoutEffect(() => {
    const el = stage.current!, root = el.parentElement!
    // Si algo de encima cambia, sale o se va, cambia también el alto de las páginas
    const watch = new ResizeObserver(() => {
      let high = 0
      for (let x = el.previousElementSibling as HTMLElement | null; x; x = x.previousElementSibling as HTMLElement | null) high += x.offsetHeight
      root.style.setProperty('--quiz-head', `${high}px`)
    })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  // Al cambiar de página, la pista parte de donde estaba el dedo y se desliza hasta la nueva.
  useLayoutEffect(() => {
    const step = view - shown.current
    shown.current = view
    if (!step) return
    place(pos.current + Math.sign(step) * size())
    settle()
  }, [view])

  // Con el arrastre en marcha, Safari no debe empezar a desplazar la página: se le impide desde el primer movimiento, salvo que quede contenido por ver.
  useLayoutEffect(() => {
    const el = stage.current!
    const hold = (e: TouchEvent) => {
      const d = drag.current
      if (!d || !e.cancelable || e.touches.length > 1) return
      const dy = e.touches[0].clientY - d.y0
      if (d.on || (dy && !held(d.from, dy))) e.preventDefault()
    }
    el.addEventListener('touchmove', hold, { passive: false })
    return () => el.removeEventListener('touchmove', hold)
  }, [])

  /** Lo último pintado, para los gestos que se escuchan desde fuera de React */
  const now = useRef({ canPrev, canNext, paused, onMove })
  now.current = { canPrev, canNext, paused, onMove }
  // Ya respondida, el hueco de debajo no cuenta como contenido por ver
  const held = (from: Element, delta: number) => scrolls(from, stage.current!, delta < 0 ? 1 : -1, now.current.canNext ? 26 : 1)

  // Como en los Reels, también con la rueda del ratón y con las flechas del teclado
  useEffect(() => {
    const el = stage.current!
    const go = (dir: 1 | -1) => { const n = now.current; if (!n.paused && (dir > 0 ? n.canNext : n.canPrev)) n.onMove(dir) }
    let sum = 0, last = 0, moved = false
    const wheel = (e: WheelEvent) => {
      // Un gesto, una página: la inercia del panel táctil no pasa más
      if (e.timeStamp - last > 160) { sum = 0; moved = false }
      last = e.timeStamp
      if (moved || e.ctrlKey || !e.deltaY || held(e.target as Element, -e.deltaY)) return
      sum += e.deltaMode ? e.deltaY * 40 : e.deltaY
      if (Math.abs(sum) < 60) return
      moved = true
      go(sum > 0 ? 1 : -1)
    }
    const key = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0
      if (!dir || e.defaultPrevented || (e.target as Element).closest?.('input, textarea, select') || document.querySelector('[aria-modal=true], .modal, .word-tip')) return
      const body = el.querySelector('.quiz-pane:not([inert]) .quiz-body')
      if (body && held(body, -dir)) return
      e.preventDefault()
      go(dir)
    }
    el.addEventListener('wheel', wheel, { passive: true })
    addEventListener('keydown', key)
    return () => { el.removeEventListener('wheel', wheel); removeEventListener('keydown', key) }
  }, [])

  const down = (e: React.PointerEvent) => {
    if (drag.current || e.button !== 0 || !e.isPrimary) return
    // Los minijuegos y las viñetas de una secuencia tienen su propio arrastre, y en un campo de texto se mueve el cursor.
    if ((e.target as HTMLElement).closest('.order-slots.live, .game-live, .manga-stage.live, .modal, input:not(:disabled)')) return
    drag.current = { id: e.pointerId, from: e.target as Element, x0: e.clientX, y0: e.clientY, base: 0, on: false, last: [] }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (d?.id !== e.pointerId) return
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x0), dy = Math.abs(e.clientY - d.y0)
      if (Math.max(dx, dy) < 8) return
      if (dy < dx * 1.2 || held(d.from, e.clientY - d.y0)) { drag.current = null; return }
      d.on = true
      // Sin salto al arrancar
      d.y0 += Math.sign(e.clientY - d.y0) * 8
      // Si aún se estaba deslizando, se agarra donde esté.
      d.base = new DOMMatrix(getComputedStyle(track.current!).transform).m42
      stage.current!.setPointerCapture(e.pointerId)
      stage.current!.classList.add('dragging')
      hideWordTip()
    }
    d.last = [...d.last.filter((p) => e.timeStamp - p.t < 100), { at: e.clientY, t: e.timeStamp }]
    const w = size()
    const x = Math.max(-w, Math.min(w, d.base + e.clientY - d.y0))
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
    const speed = p1.t > p0.t && e.timeStamp - p1.t < 80 ? (p1.at - p0.at) / (p1.t - p0.t) : 0
    const far = Math.abs(x) > Math.min(size() * .2, 110)
    const flick = Math.abs(x) > 24 && Math.abs(speed) > .3
    // Un gesto rápido manda sobre la distancia: hacia el lado abierto cambia, y de vuelta lo anula.
    const go = !cancelled && (flick ? Math.sign(speed) === -dir : far)
    if (go && (dir > 0 ? canNext : canPrev)) onMove(dir)
    else { settle(); if (go && dir > 0) nudge() }
  }

  return (
    <div ref={stage} className="quiz-stage" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={(e) => end(e, true)}
      onDragStart={(e) => e.preventDefault()}
      // El clic que sigue a un arrastre no debe pulsar la opción que había debajo del dedo.
      onClickCapture={(e) => { if (Date.now() - endedAt.current < 80) { e.preventDefault(); e.stopPropagation() } }}>
      <div ref={track} className="quiz-track" onTransitionEnd={(e) => { if (e.target === track.current && !drag.current?.on) rest() }}>
        {pages.map((i) => (
          <div key={i} className="quiz-pane" inert={i !== view} hidden={Math.abs(i - view) > 1}
            style={i === view ? undefined : { transform: `translateY(${(i - view) * 100}%)` }}>
            <PageActive value={i === view && !paused}>{render(i)}</PageActive>
          </div>
        ))}
      </div>
      {idle && hint && <p className="quiz-hint" role="status">{hint}</p>}
    </div>
  )
}
