import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react'
import { clipName } from '../lib/store'
import './name.css'

/** Por debajo de esto la letra ya no se lee bien, y el texto pasa a varias líneas */
const MIN_PX = 13

/** Texto con un nombre: si no cabe en una línea, la letra se reduce hasta que quepa */
export function Fit({ as: Tag = 'bdi', className = '', children }: { as?: ElementType; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      el.style.fontSize = ''
      el.classList.remove('fit-wrap')
      if (!el.clientWidth) return // oculto: se mide al enseñarse
      const base = parseFloat(getComputedStyle(el).fontSize)
      for (let size = base; el.scrollWidth > el.clientWidth + 1;) {
        if (size <= MIN_PX) { el.classList.add('fit-wrap'); break }
        size = Math.max(MIN_PX, Math.min(size - .5, size * el.clientWidth / el.scrollWidth))
        el.style.fontSize = `${size}px`
      }
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    if (el.parentElement) watch.observe(el.parentElement)
    let on = true
    void document.fonts?.ready.then(() => { if (on) fit() })
    return () => { on = false; watch.disconnect() }
  }, [children])
  return <Tag ref={ref} className={`fit ${className}`}>{children}</Tag>
}

export const Name = ({ children }: { children: string }) => <Fit>{clipName(children)}</Fit>
