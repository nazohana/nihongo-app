import { useEffect, useRef, useState, type ReactNode } from 'react'
import './hero-bar.css'

/** Dónde acaban los botones de la barra, y en cuántos px por debajo de ahí se desvanece el título de la cabecera */
const FADE_FROM = 58, FADE_PX = 28

/** Llama a `check` al montar, al deslizar la pantalla de `el` y al cambiar de tamaño */
export function watchScroll(el: Element, check: () => void) {
  const box = el.closest('.content')!
  check()
  box.addEventListener('scroll', check, { passive: true })
  window.addEventListener('resize', check)
  return () => { box.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
}

/**
 * Barra de arriba de las páginas de detalle, siempre a la vista: transparente sobre el dibujo de la cabecera y con fondo cuando esta ha salido entera por arriba.
 * La pone HeroHeader con `bar`, justo antes de la cabecera. `children`: lo que va a la derecha, si hay algo.
 */
export function HeroBar({ onBack, children }: { onBack: () => void; children?: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null)
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const el = bar.current!, hero = el.nextElementSibling!
    return watchScroll(el, () => {
      const { top, bottom } = el.firstElementChild!.getBoundingClientRect()
      setSolid(hero.getBoundingClientRect().bottom <= bottom + .5)
      // El título se desvanece al llegar a los botones, para no pasar por detrás de ellos
      const texts = [...hero.querySelectorAll<HTMLElement>('.hero-head-text > *')], tops = texts.map((t) => t.getBoundingClientRect().top)
      texts.forEach((t, i) => { t.style.opacity = String(Math.min(1, Math.max(0, (tops[i] - top - FADE_FROM) / FADE_PX))) })
    })
  }, [])
  return (
    <div className={`hero-bar ${solid ? 'solid' : ''}`} ref={bar}>
      <div>
        <button className="icon-btn" onClick={onBack} aria-label="Atrás">‹</button>
        {children}
      </div>
    </div>
  )
}
