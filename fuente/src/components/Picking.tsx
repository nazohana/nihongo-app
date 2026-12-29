import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { useBack } from '../lib/back'
import { refKey, toggleMark, useStore } from '../lib/store'
import type { ItemRef } from '../lib/types'
import './picking.css'

/** Lo que hay que mantener pulsado, y cuánto se puede mover el dedo sin que cuente como deslizar */
const HOLD_MS = 450, SLOP = 10

/**
 * Selección de caracteres en Alfabetos: se empieza con «Seleccionar» o manteniendo pulsada una carta, que ya queda elegida.
 * Desde ahí, cada toque elige o quita una. El atrás del dispositivo hace lo mismo que «Cancelar selección».
 */
export function usePicking() {
  const [on, setOn] = useState(false)
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set())
  const begin = () => setOn(true)
  const clear = () => { setOn(false); setPicked(new Set()) }
  const set = (ids: string[], add: boolean) => setPicked((p) => { const s = new Set(p); for (const id of ids) add ? s.add(id) : s.delete(id); return s })
  useBack(on, clear)
  const hold = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number }>(undefined)
  /** Ya se ha elegido al mantenerla pulsada: el clic que llega al soltar no cuenta */
  const held = useRef(false)
  const stop = () => clearTimeout(hold.current?.timer)
  useEffect(() => stop, [])
  /** Propiedades de cada carta. `tap`: lo que hace al tocarla cuando no se está eligiendo */
  const card = (id: string, tap: () => void) => ({
    className: `kana-cell ${on ? 'pickable' : ''} ${picked.has(id) ? 'picked' : ''}`,
    'aria-pressed': on ? picked.has(id) : undefined,
    onPointerDown: (e: PointerEvent) => {
      stop()
      held.current = false
      if (on || !e.isPrimary || e.button) return
      hold.current = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { held.current = true; begin(); set([id], true) }, HOLD_MS) }
    },
    onPointerMove: (e: PointerEvent) => { const h = hold.current; if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLOP) stop() },
    onPointerUp: stop, onPointerCancel: stop, onPointerLeave: stop,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(), // el menú del móvil al mantener pulsado
    onClick: () => {
      if (held.current) held.current = false
      else if (on) set([id], !picked.has(id))
      else tap()
    },
  })
  return { picked, on, begin, clear, set, card }
}
export type Picking = ReturnType<typeof usePicking>

/** Barra de arriba, siempre a la vista: transparente sobre el dibujo de la cabecera y con fondo al bajar. Va justo antes de HeroHeader, y su ‹ sustituye al de este */
export function PickingTop({ pick, onBack }: { pick: Picking; onBack: () => void }) {
  const bar = useRef<HTMLDivElement>(null)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const el = bar.current!, box = el.closest('.content')!, hero = el.nextElementSibling!
    const check = () => setSolid(hero.getBoundingClientRect().bottom < el.firstElementChild!.getBoundingClientRect().bottom + 24)
    box.addEventListener('scroll', check, { passive: true })
    return () => box.removeEventListener('scroll', check)
  }, [])
  /** Si desde aquí no se ve ninguna carta, baja hasta ellas */
  const begin = () => {
    pick.begin()
    const first = bar.current!.closest('.page')!.querySelector('.kana-cell')!
    if (first.getBoundingClientRect().bottom > innerHeight) first.closest('section')!.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <div className={`picking-top ${solid ? 'solid' : ''}`} ref={bar}>
      <div>
        <button className="icon-btn" onClick={onBack} aria-label="Atrás">‹</button>
        <button className="link" onClick={pick.on ? pick.clear : begin}>{pick.on ? 'Cancelar selección' : 'Seleccionar'}</button>
      </div>
    </div>
  )
}

/** Botón de cada grupo: practicarlo o, mientras se elige, elegirlo entero */
export function GroupButton({ pick, ids, onPractice }: { pick: Picking; ids: string[]; onPractice: () => void }) {
  if (!pick.on) return <button className="btn wide" onClick={onPractice}>Practica este grupo</button>
  const all = ids.every((id) => pick.picked.has(id))
  return <button className="btn outline wide" onClick={() => pick.set(ids, !all)}>{all ? 'Quitar este grupo' : 'Seleccionar este grupo'}</button>
}

/** Botones de abajo desde que hay algo elegido. Va la última de la página */
export function PickingBar({ pick, unit, src, onPractice }: { pick: Picking; unit: string; src: 'kana' | 'kanji'; onPractice: () => void }) {
  const refs = [...pick.picked].map((id): ItemRef => ({ src, id }))
  const saved = useStore((s) => s.review), missing = refs.filter((r) => !saved[refKey(r)])
  const n = refs.length
  return n > 0 && (
    <div className="picking-bar">
      <button className="btn primary wide" onClick={onPractice}>Practicar {n} {unit}</button>
      <button className="btn outline wide" disabled={!missing.length} onClick={() => toggleMark(missing, true)}>{missing.length ? `Añadir ${n} a Repaso` : `✓ ${n} en Repaso`}</button>
    </div>
  )
}
