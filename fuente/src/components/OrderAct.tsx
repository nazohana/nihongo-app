import { useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Activity, ItemRef } from '../lib/types'
import { Ja } from '../lib/furigana'
import { shuffle } from '../lib/engine'
import { validOrder } from '../lib/order'
import { speak } from '../lib/speech'
import { playClip } from '../lib/songAudio'
import { ClipPlayer } from './ClipPlayer'
import { Words } from './Words'
import './order.css'

type A = Extract<Activity, { kind: 'order' }>

/** at: posición de la frase en la que caería la pieza; null = fuera de la frase */
interface Drag { i: number; width: number; at: number | null }

/**
 * Ordenar las piezas de una frase: se arrastran a su sitio o se tocan en orden (y se quitan tocándolas otra vez).
 * Al comprobar, sus palabras se pueden tocar para ver la ayuda y guardarlas en Repaso.
 */
export function OrderAct({ a, done, value, mute, onAnswer }: {
  a: A; done: boolean; value?: string; mute?: ReactNode
  onAnswer: (ok: boolean, refs: ItemRef[], explanation?: string, picked?: string, remind?: string[], extra?: { val?: string }) => void
}) {
  const pieces = useMemo(() => shuffle([...a.chunks, ...a.decoys]), [a])
  const [sel, setSel] = useState<number[]>(() => (value ? value.split('|').map((v) => pieces.indexOf(v)) : []))
  const chosen = sel.map((i) => pieces[i])
  // Lo que se ha oído solo tiene un orden
  const ok = a.clip ? chosen.join('|') === a.chunks.join('|') : validOrder(chosen, a.chunks)
  const ctx = { jp: a.chunks.join(' '), es: a.prompt }

  const tap = (i: number) => setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
  const drop = (i: number, at: number | null) => setSel((s) => {
    const rest = s.filter((x) => x !== i)
    return at === null ? rest : [...rest.slice(0, at), i, ...rest.slice(at)]
  })
  const { line, bind, drag, ghost } = useChipDrag(drop, tap, (i) => <Ja text={pieces[i]} />)

  const check = () => {
    if (done || !sel.length) return
    if (ok) { if (a.clip) playClip(a.clip).catch(() => {}); else speak(chosen.join(' ')) }
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : `Has formado «${chosen.join(' ')}».`, undefined, { val: chosen.join('|') })
  }

  if (done) return (
    <>
      {a.clip && <ClipPlayer clip={a.clip} done />}
      <div className="prompt">{a.prompt}</div>
      <p className="answers-label">Tu frase</p>
      <div className={`order-line ${ok ? 'ok' : 'bad'}`}>
        {/* Las piezas que sobraban pueden ser formas inventadas: solo se marcan si están en el diccionario */}
        {chosen.map((p) => <div key={p} className="order-chip still"><Words text={p} revealed knownOnly={!a.chunks.includes(p)} ctx={ctx} /></div>)}
      </div>
      {!ok && (
        <>
          <p className="answers-label">Frase correcta</p>
          <div className="order-line ok">
            {a.chunks.map((p) => <div key={p} className="order-chip still"><Words text={p} revealed ctx={ctx} /></div>)}
          </div>
        </>
      )}
    </>
  )

  const others = sel.filter((i) => i !== drag?.i)
  // Mientras se arrastra, las piezas se recolocan con `order` y no moviendo los elementos: Safari suelta el dedo si el que se toca sale del documento.
  const orderOf = (i: number) => { const k = others.indexOf(i); return drag && drag.at !== null && k >= drag.at ? k + 1 : k }
  return (
    <>
      {a.clip ? <ClipPlayer clip={a.clip} done={false}>{mute}</ClipPlayer> : <div className="prompt">{a.prompt}</div>}
      <p className="answers-label">Tu frase</p>
      <div ref={line} className={`order-line ${drag && drag.at !== null ? 'over' : ''}`} aria-live="polite">
        {others.length === 0 && !(drag && drag.at !== null) && <span className="muted">Arrastra las piezas o tócalas en orden</span>}
        {sel.map((i) => {
          const held = drag?.i === i
          return (
            <button key={i} type="button" {...bind(i)} data-piece={i} style={{ order: held ? drag.at ?? 0 : orderOf(i) }}
              className={`order-chip ${held ? (drag.at === null ? 'away' : 'held') : ''}`}><Ja text={pieces[i]} /></button>
          )
        })}
        {drag && drag.at !== null && !sel.includes(drag.i) && <span key="gap" className="order-chip held" style={{ order: drag.at }} aria-hidden><Ja text={pieces[drag.i]} /></span>}
      </div>
      <div className="order-bank">
        {pieces.map((p, i) => (
          <button key={i} type="button" {...bind(i)} disabled={sel.includes(i)} className={`order-chip ${sel.includes(i) && !(drag?.i === i && drag.at === null) ? 'used' : ''} ${drag?.i === i ? 'held' : ''}`}><Ja text={p} /></button>
        ))}
      </div>
      <div className="quiz-action"><button className="btn primary" disabled={!sel.length} onClick={check}>Comprobar</button></div>
      {ghost}
    </>
  )
}

/** Arrastre de piezas con ratón, dedo o lápiz. Un toque sin mover cuenta como `tap`. */
function useChipDrag(drop: (i: number, at: number | null) => void, tap: (i: number) => void, render: (i: number) => React.ReactNode) {
  const line = useRef<HTMLDivElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const cur = useRef<{ i: number; pointer: number; x0: number; y0: number; x: number; y: number; dx: number; dy: number; w: number; h: number; on: boolean } | null>(null)
  const handled = useRef(0)

  const ghostAt = () => { const d = cur.current; return d ? `translate(${d.x - d.dx}px, ${d.y - d.dy}px) scale(1.06)` : undefined }
  /** Sitio de la frase bajo el centro de la pieza, contando cuántas de las demás quedan antes. */
  const spot = (): number | null => {
    const d = cur.current, box = line.current?.getBoundingClientRect()
    if (!d || !box) return null
    const x = d.x - d.dx + d.w / 2, y = d.y - d.dy + d.h / 2, m = 24
    if (x < box.left - m || x > box.right + m || y < box.top - m || y > box.bottom + m) return null
    return Array.from(line.current!.querySelectorAll<HTMLElement>('[data-piece]')).filter((el) => {
      if (Number(el.dataset.piece) === d.i) return false
      const r = el.getBoundingClientRect()
      if (y > r.bottom + 5) return true
      return y >= r.top - 5 && (r.left + r.right) / 2 < x
    }).length
  }
  const stop = () => { cur.current = null; setDrag(null) }

  const bind = (i: number) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      e.stopPropagation() // arrastrar una pieza no mueve el test
      if (cur.current || e.button !== 0) return
      const r = e.currentTarget.getBoundingClientRect()
      cur.current = { i, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, on: false }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onTouchStart: (e: React.TouchEvent) => e.stopPropagation(),
    onPointerMove: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      d.x = e.clientX; d.y = e.clientY
      if (!d.on && Math.hypot(d.x - d.x0, d.y - d.y0) < 8) return
      d.on = true
      if (ghostRef.current) ghostRef.current.style.transform = ghostAt()!
      const at = spot()
      setDrag((p) => (p && p.at === at ? p : { i: d.i, width: d.w, at }))
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      d.x = e.clientX; d.y = e.clientY
      const at = d.on ? spot() : null
      stop()
      handled.current = Date.now()
      if (d.on) drop(d.i, at)
      else tap(d.i)
    },
    onPointerCancel: (e: React.PointerEvent) => { if (cur.current?.pointer === e.pointerId) stop() },
    // Solo teclado y lectores de pantalla: el clic que sigue a un toque o a un arrastre ya está atendido.
    onClick: () => { if (Date.now() - handled.current > 500) tap(i) },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  })
  const ghost = drag && createPortal(
    <div ref={ghostRef} className="order-chip order-ghost" style={{ width: drag.width, transform: ghostAt() }} aria-hidden>{render(drag.i)}</div>,
    document.body,
  )
  return { line, bind, drag, ghost }
}
