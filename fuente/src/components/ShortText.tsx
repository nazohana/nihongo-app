import { useLayoutEffect, useRef, useState } from 'react'

/** Líneas que se ven antes de «Ver más» */
const LINES = 2

/** Texto cortado a dos líneas, con «Ver más» al final de la segunda; al tocarlo se ve entero. Si cabe, sale tal cual. */
export function ShortText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  /** Cuántas letras caben; null: todas */
  const [fit, setFit] = useState<number | null>(null), [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current!
    const measure = () => {
      // Sin ancho, la pestaña está oculta: se mide al volver
      if (!el.offsetWidth) return
      // Se prueba en una copia que no se ve, con el mismo ancho y estilo
      const copy = el.cloneNode() as HTMLElement
      copy.style.cssText = `position:absolute;visibility:hidden;margin:0;width:${el.getBoundingClientRect().width}px`
      el.after(copy)
      const more = Object.assign(document.createElement('span'), { className: 'link more-text', textContent: 'Ver más' })
      const max = parseFloat(getComputedStyle(copy).lineHeight) * (LINES + .5)
      const fits = (s: string, cut: boolean) => { copy.replaceChildren(s, ...(cut ? [more] : [])); return copy.offsetHeight < max }
      let best: number | null = null
      if (!fits(text, false)) {
        const ends = [...text.matchAll(/\s+/g)].map(m => m.index)
        let lo = 0, hi = ends.length - 1
        while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (fits(short(text, ends[mid]), true)) lo = mid; else hi = mid - 1 }
        best = ends[lo] ?? null
      }
      copy.remove()
      setFit(best)
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    document.fonts?.addEventListener('loadingdone', measure)
    return () => { watch.disconnect(); document.fonts?.removeEventListener('loadingdone', measure) }
  }, [text])
  const cut = fit !== null
  return (
    <p ref={ref} className="short-text">
      {cut && !open ? short(text, fit) : cut ? `${text} ` : text}
      {cut && <button className="link more-text" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Ver menos' : 'Ver más'}</button>}
    </p>
  )
}

const short = (text: string, end: number) => `${text.slice(0, end).replace(/[\s.,:;«(¡¿]+$/, '')}… `
