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
  const set = (id: string, add: boolean) => setPicked((p) => { const s = new Set(p); add ? s.add(id) : s.delete(id); return s })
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
      hold.current = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { held.current = true; begin(); set(id, true) }, HOLD_MS) }
    },
    onPointerMove: (e: PointerEvent) => { const h = hold.current; if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > SLOP) stop() },
    onPointerUp: stop, onPointerCancel: stop, onPointerLeave: stop,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(), // el menú del móvil al mantener pulsado
    onClick: () => {
      if (held.current) held.current = false
      else if (on) set(id, !picked.has(id))
      else tap()
    },
  })
  return { picked, on, begin, clear, card }
}
export type Picking = ReturnType<typeof usePicking>

/** Dónde acaban los botones de la barra, y en cuántos px por debajo de ahí se desvanece el título de la cabecera */
const FADE_FROM = 58, FADE_PX = 28

/** Barra de arriba, siempre a la vista: transparente sobre el dibujo de la cabecera y con fondo cuando esta ha salido entera por arriba. Va justo antes de HeroHeader, y su ‹ sustituye al de este */
export function PickingTop({ pick, onBack }: { pick: Picking; onBack: () => void }) {
  const bar = useRef<HTMLDivElement>(null)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const el = bar.current!, box = el.closest('.content')!, hero = el.nextElementSibling!
    const texts = [...hero.querySelectorAll<HTMLElement>('.hero-head-text > *')]
    const check = () => {
      const { top, bottom } = el.firstElementChild!.getBoundingClientRect()
      setSolid(hero.getBoundingClientRect().bottom <= bottom + .5)
      // El título se desvanece al llegar a los botones, para no pasar por detrás de ellos
      const tops = texts.map((t) => t.getBoundingClientRect().top)
      texts.forEach((t, i) => { t.style.opacity = String(Math.min(1, Math.max(0, (tops[i] - top - FADE_FROM) / FADE_PX))) })
    }
    check()
    box.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => { box.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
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

/** Botón de practicar, siempre fijo abajo: lo elegido, los grupos marcados o, sin nada, todo el alfabeto. Con caracteres elegidos, también añadirlos a Repaso. Va el último de la página */
export function PickingBar({ pick, unit, src, groups, onPractice }: { pick: Picking; unit: string; src: 'kana' | 'kanji'; /** Cuántos hay marcados */ groups: number; onPractice: () => void }) {
  const refs = [...pick.picked].map((id): ItemRef => ({ src, id }))
  const saved = useStore((s) => s.review), missing = refs.filter((r) => !saved[refKey(r)])
  const n = refs.length
  return (
    <div className="picking-bar">
      <button className="btn primary wide" onClick={onPractice}>Practicar {n ? `${n} ${unit}` : groups ? `${groups} ${groups === 1 ? 'grupo' : 'grupos'}` : unit}</button>
      {n > 0 && <button className="btn outline wide" disabled={!missing.length} onClick={() => toggleMark(missing, true)}>{missing.length ? `Añadir ${n} a Repaso` : `✓ ${n} en Repaso`}</button>}
    </div>
  )
}
