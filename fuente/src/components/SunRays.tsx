import { useLayoutEffect, useRef } from 'react'
import './sun-rays.css'

/** Fondo del resultado de un test: rayos de sol que salen del centro del círculo del espíritu (animo.css), que aquí va en el mismo rojo. Va justo antes de `.result` y sigue a ese círculo si se mueve */
export function SunRays() {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current!, body = el.nextElementSibling as HTMLElement
    const put = () => {
      const animo = body.querySelector('.animo')
      if (!animo) return
      const a = animo.getBoundingClientRect(), r = el.getBoundingClientRect()
      el.style.setProperty('--x', `${a.x + a.width / 2 - r.x}px`)
      el.style.setProperty('--y', `${a.y + a.height * (animo.classList.contains('disc') ? .5 : .54) - r.y}px`)
    }
    put()
    const watch = new ResizeObserver(put)
    for (const x of [el, body, ...body.children]) watch.observe(x)
    body.addEventListener('scroll', put, { passive: true })
    return () => { watch.disconnect(); body.removeEventListener('scroll', put) }
  }, [])
  return <div ref={box} className="sun-rays" aria-hidden />
}
