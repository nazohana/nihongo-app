import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useBack } from '../lib/back'
import { mangaSrc, PAGE, type Manga } from '../lib/mangas'

/** La página, con las viñetas que aún no se han leído en blanco. `step`: la última leída */
export function MangaPage({ m, step, style }: { m: Manga; step: number; style?: CSSProperties }) {
  const [w, h] = PAGE, pct = (n: number, of: number) => `${(n / of) * 100}%`
  return (
    <div className="manga-page" style={style}>
      <img src={mangaSrc(m.id)} alt="" draggable={false} />
      {m.cells.map(({ box: [x0, y0, x1, y1] }, i) => (
        <i key={i} className={i > step ? 'hid' : ''} style={{ left: pct(x0 - 2, w), top: pct(y0 - 2, h), width: pct(x1 - x0 + 4, w), height: pct(y1 - y0 + 4, h) }} />
      ))}
    </div>
  )
}

/** La viñeta ya leída que hay en un punto de la pantalla, o -1. `page`: el rectángulo que ocupa la página */
export function cellAt(m: Manga, step: number, page: DOMRect, px: number, py: number) {
  const x = ((px - page.left) / page.width) * PAGE[0], y = ((py - page.top) / page.height) * PAGE[1]
  return m.cells.findIndex(({ box: [x0, y0, x1, y1] }, i) => i <= step && x >= x0 && x <= x1 && y >= y0 && y <= y1)
}

/** Aumento, y dónde queda la esquina de la página en la pantalla */
interface View { s: number; x: number; y: number }
const MAX = 6
/** Alto de la ✕: la viñeta se encaja por debajo, para que no le tape un bocadillo */
const TOP = 64

/** El manga a pantalla completa: se pellizca o se usa la rueda para ampliar, se arrastra para moverlo y, al tocar, va de la viñeta a la página y al revés. `cell`: la que se abre de cerca; -1, la página */
export function MangaZoom({ m, step, cell, onClose }: { m: Manga; step: number; cell: number; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), [view, setView] = useState<View | null>(null), [free, setFree] = useState(false)
  const close = useRef<HTMLButtonElement>(null)
  const now = useRef<View>({ s: 1, x: 0, y: 0 })
  const fingers = useRef(new Map<number, { x: number; y: number }>()), start = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null)
  useBack(true, onClose)

  const size = () => { const { clientWidth: vw, clientHeight: vh } = box.current!, top = close.current!.offsetTop - 12 + TOP, w = Math.min(vw, (vh * PAGE[0]) / PAGE[1]); return { vw, vh, top, w, h: (w * PAGE[1]) / PAGE[0] } }
  /** Sin dejar hueco a un lado si por el otro aún hay dibujo. `drag`: con el dedo, sin animar */
  const put = (v: View, drag = false) => {
    const { vw, vh, top, w, h } = size(), s = Math.min(MAX, Math.max(1, v.s))
    const hold = (at: number, len: number, room: number, from = 0) => (len <= room ? (room - len) / 2 : Math.min(from, Math.max(room - len, at)))
    setFree(drag)
    setView(now.current = { s, x: hold(v.x, w * s, vw), y: hold(v.y, h * s, vh, top) })
  }
  const show = (i: number) => {
    if (i < 0) return put({ s: 1, x: 0, y: 0 })
    const { vw, vh, top, w } = size(), k = w / PAGE[0], [x0, y0, x1, y1] = m.cells[i].box
    const s = Math.min(MAX, (vw - 12) / ((x1 - x0) * k), (vh - top - 8) / ((y1 - y0) * k))
    put({ s, x: vw / 2 - (s * k * (x0 + x1)) / 2, y: (vh + top - 8) / 2 - (s * k * (y0 + y1)) / 2 })
  }
  /** Amplía sin que se mueva lo que hay en ese punto */
  const scale = (by: number, px: number, py: number, drag = true) => {
    const v = now.current, s = Math.min(MAX, Math.max(1, v.s * by)), f = s / v.s
    put({ s, x: px - (px - v.x) * f, y: py - (py - v.y) * f }, drag)
  }
  useLayoutEffect(() => {
    show(cell)
    const el = box.current!
    const fit = () => show(-1), key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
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
    if (cancelled || !t || t.moved || e.timeStamp - t.t > 500) return
    if (now.current.s > 1.05) return show(-1)
    const hit = cellAt(m, step, box.current!.querySelector('.manga-page')!.getBoundingClientRect(), e.clientX, e.clientY)
    if (hit >= 0) show(hit)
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
        <MangaPage m={m} step={step} style={view ? { transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transition: free ? 'none' : undefined } : { visibility: 'hidden' }} />
      </div>
      <button ref={close} className="icon-btn manga-zoom-close" onClick={onClose} aria-label="Cerrar">✕</button>
      <p className="manga-zoom-tip">Pellizca para ampliar</p>
    </div>, document.body)
}
