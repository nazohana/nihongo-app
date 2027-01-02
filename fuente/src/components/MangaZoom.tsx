import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useBack } from '../lib/back'
import { mangaSrc, PAGE, type Manga } from '../lib/mangas'

/** La página, con las viñetas que aún no se han leído en blanco. `step`: la última leída */
export function MangaPage({ m, step, lit = -1, style }: { m: Manga; step: number; /** La única que se ve: lo demás queda a oscuras */ lit?: number; style?: CSSProperties }) {
  const [w, h] = PAGE, pct = (n: number, of: number) => `${(n / of) * 100}%`
  return (
    <div className="manga-page" style={style}>
      <img src={mangaSrc(m.id)} alt="" draggable={false} />
      {m.cells.map(({ box: [x0, y0, x1, y1] }, i) => (
        <i key={i} className={i === lit ? 'lit' : i > step ? 'hid' : ''} style={{ left: pct(x0 - 2, w), top: pct(y0 - 2, h), width: pct(x1 - x0 + 4, w), height: pct(y1 - y0 + 4, h) }} />
      ))}
    </div>
  )
}

/** La viñeta ya leída que hay en un punto de la pantalla, o -1. `page`: el rectángulo que ocupa la página */
export function cellAt(m: Manga, step: number, page: DOMRect, px: number, py: number) {
  const x = ((px - page.left) / page.width) * PAGE[0], y = ((py - page.top) / page.height) * PAGE[1]
  return m.cells.findIndex(({ box: [x0, y0, x1, y1] }, i) => i <= step && x >= x0 && x <= x1 && y >= y0 && y <= y1)
}

/** Atrás y Siguiente. `last`: lo que dice el botón en el último paso */
export function MangaNav({ at, end, last, onStep }: { at: number; end: number; last: string; onStep: (to: number) => void }) {
  return (
    <div className="quiz-action story-nav">
      {at > 0 && <button className="btn line" onClick={() => onStep(at - 1)}>Atrás</button>}
      <button className="btn primary" onClick={() => onStep(at + 1)}>{at === end ? last : 'Siguiente'}</button>
    </div>
  )
}

/** Aumento, y dónde queda la esquina de la página en la pantalla */
interface View { s: number; x: number; y: number }
const MAX = 6
/** Lo que tapan la ✕ y los botones, que van encima del dibujo: ampliado, se puede arrastrar hasta sacarlo de debajo */
const TOP = 64, FOOT = 110

/** El manga a pantalla completa: la viñeta ocupa todo lo que cabe y se pasa de una a otra con los botones o deslizando. Se pellizca o se usa la rueda para ampliar, se arrastra para moverlo y, al tocar, va de la viñeta a la página y al revés. `from`: la que se abre; desde `m.cells.length`, la página. `onStep`: se ha pasado a otra */
export function MangaZoom({ m, step, from, end, last, onStep, onClose }: { m: Manga; /** Hasta dónde se ha leído */ step: number; from: number; end: number; last: string; onStep: (to: number) => void; onClose: () => void }) {
  const n = m.cells.length, [at, setAt] = useState(from), seen = Math.max(step, at)
  /** La viñeta que llena la pantalla; -1, la página. `fitted`: tal cual, sin ampliar más */
  const [lit, setLit] = useState(-1), fitted = useRef(true)
  const box = useRef<HTMLDivElement>(null), [view, setView] = useState<View | null>(null), [free, setFree] = useState(false)
  const close = useRef<HTMLButtonElement>(null)
  const now = useRef<View>({ s: 1, x: 0, y: 0 })
  const fingers = useRef(new Map<number, { x: number; y: number }>()), start = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null)
  useBack(true, onClose)

  const size = () => { const { clientWidth: vw, clientHeight: vh } = box.current!, top = close.current!.offsetTop - 12 + TOP, w = Math.min(vw, (vh * PAGE[0]) / PAGE[1]); return { vw, vh, top, w, h: (w * PAGE[1]) / PAGE[0] } }
  /** Sin dejar hueco a un lado si por el otro aún hay dibujo. `drag`: con el dedo, sin animar */
  const put = (v: View, drag = false) => {
    const { vw, vh, top, w, h } = size(), s = Math.min(MAX, Math.max(1, v.s))
    const hold = (at: number, len: number, room: number, from = 0, to = 0) => (len <= room ? (room - len) / 2 : Math.min(from, Math.max(room - len - to, at)))
    setFree(drag)
    setView(now.current = { s, x: hold(v.x, w * s, vw), y: hold(v.y, h * s, vh, top, FOOT) })
  }
  const show = (i: number) => {
    fitted.current = true; setLit(i)
    if (i < 0) return put({ s: 1, x: 0, y: 0 })
    const { vw, vh, w } = size(), k = w / PAGE[0], [x0, y0, x1, y1] = m.cells[i].box
    const s = Math.min(MAX, vw / ((x1 - x0) * k), vh / ((y1 - y0) * k))
    // Centrada del todo, aunque junto a ella acabe la página
    setFree(false); setView(now.current = { s, x: vw / 2 - (s * k * (x0 + x1)) / 2, y: vh / 2 - (s * k * (y0 + y1)) / 2 })
  }
  /** Amplía sin que se mueva lo que hay en ese punto */
  const scale = (by: number, px: number, py: number, drag = true) => {
    fitted.current = false
    const v = now.current, s = Math.min(MAX, Math.max(1, v.s * by)), f = s / v.s
    put({ s, x: px - (px - v.x) * f, y: py - (py - v.y) * f }, drag)
  }
  const cellOf = (to: number) => (to < n ? to : -1)
  const turn = (to: number) => { if (to < 0) return; if (to > end) { onStep(to); return onClose() } setAt(to); show(cellOf(to)); onStep(to) }
  /** Lo último, para los avisos de la ventana y del teclado */
  const live = useRef({ at, turn, lit }); live.current = { at, turn, lit }
  useLayoutEffect(() => {
    show(cellOf(from))
    const el = box.current!
    const fit = () => show(live.current.lit)
    const key = (e: KeyboardEvent) => { const { at, turn } = live.current; if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight') turn(at + 1); else if (e.key === 'ArrowLeft') turn(at - 1) }
    // React no deja parar la rueda
    const wheel = (e: WheelEvent) => { e.preventDefault(); scale(Math.exp(-e.deltaY / 400), e.clientX, e.clientY) }
    addEventListener('resize', fit); addEventListener('keydown', key); el.addEventListener('wheel', wheel, { passive: false })
    return () => { removeEventListener('resize', fit); removeEventListener('keydown', key); el.removeEventListener('wheel', wheel) }
  }, [])
  useEffect(() => close.current?.focus({ preventScroll: true }), [])

  const move = (e: React.PointerEvent) => {
    const all = fingers.current, was = all.get(e.pointerId), t = start.current
    if (!was || !t) return
    if (!t.moved && all.size === 1 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 8) return
    t.moved = true
    const to = { x: e.clientX, y: e.clientY }, other = [...all].find(([id]) => id !== e.pointerId)?.[1]
    all.set(e.pointerId, to)
    // Sin ampliar no hay nada que mover: deslizar pasa de viñeta (up)
    if (!other && fitted.current) return
    if (!other) { const v = now.current; return put({ ...v, x: v.x + to.x - was.x, y: v.y + to.y - was.y }, true) }
    // Con dos dedos, el punto de en medio manda: lo que hay debajo lo sigue
    const mid = (p: { x: number; y: number }) => ({ x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 }), a = mid(was), b = mid(to)
    const by = Math.hypot(to.x - other.x, to.y - other.y) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y)), v = now.current
    now.current = { ...v, x: v.x + b.x - a.x, y: v.y + b.y - a.y }
    scale(by, b.x, b.y)
  }
  const up = (e: React.PointerEvent, cancelled = false) => {
    const t = start.current
    fingers.current.delete(e.pointerId)
    if (fingers.current.size) return
    start.current = null
    const dx = t ? e.clientX - t.x : 0
    if (!cancelled && t?.moved && fitted.current && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - t.y)) return turn(at + (dx < 0 ? 1 : -1))
    if (cancelled || !t || t.moved || e.timeStamp - t.t > 500) return
    if (now.current.s > 1.05) return show(-1)
    const hit = cellAt(m, seen, box.current!.querySelector('.manga-page')!.getBoundingClientRect(), e.clientX, e.clientY)
    if (hit >= 0) { setAt(hit); show(hit) }
  }

  return createPortal(
    <div className="modal manga-zoom" role="dialog" aria-modal="true" aria-label={`${m.title}, ampliado`}>
      <div ref={box} className="manga-zoom-view"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          if (fingers.current.size === 1) start.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false }
          else if (start.current) start.current.moved = true
        }}
        onPointerMove={move} onPointerUp={up} onPointerCancel={(e) => up(e, true)}>
        <MangaPage m={m} step={seen} lit={lit} style={view ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transition: free ? 'none' : undefined } : { visibility: 'hidden' }} />
      </div>
      <button ref={close} className="icon-btn manga-zoom-close" onClick={onClose} aria-label="Cerrar">✕</button>
      <p className="manga-zoom-tip">Pellizca para ampliar</p>
      <MangaNav at={at} end={end} last={last} onStep={turn} />
    </div>, document.body)
}
