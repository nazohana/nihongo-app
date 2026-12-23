import type { PointerEvent } from 'react'

const set = (el: HTMLElement, x: number, y: number) => {
  el.style.setProperty('--tx', x.toFixed(3))
  el.style.setProperty('--ty', y.toFixed(3))
}
const move = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect()
  const lim = (v: number) => Math.max(-1, Math.min(1, v))
  e.currentTarget.classList.add('tilting')
  set(e.currentTarget, lim((e.clientX - r.left) / r.width * 2 - 1), lim((e.clientY - r.top) / r.height * 2 - 1))
}
const end = (e: PointerEvent<HTMLElement>) => { e.currentTarget.classList.remove('tilting'); set(e.currentTarget, 0, 0) }

/** Sigue el dedo o el ratón: pone --tx y --ty (de -1 a 1) y la clase «tilting»; al soltar vuelve a su sitio. La inclinación se hace en CSS. */
export const tiltEvents = {
  onPointerDown: (e: PointerEvent<HTMLElement>) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) },
  onPointerMove: move,
  onPointerUp: (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== 'mouse') end(e) },
  onPointerCancel: end,
  onPointerLeave: end,
}
