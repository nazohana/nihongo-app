import { useLayoutEffect, useRef } from 'react'
import './bubbles.css'

export interface Bubble { id: string; label: string; /** Si no es la suya, public/burbujas/<id>.webp */ img?: string; onOpen: () => void }

/** Lo menos que se separan, en px */
const MIN_GAP = 2

/** Bajo el título de Home, los módulos en pequeño, como las historias de Instagram: una fila que se desliza de lado; cada una abre su sección */
export function Bubbles({ items }: { items: Bubble[] }) {
  const ref = useRef<HTMLElement>(null)
  // La separación se ajusta al ancho de la pantalla para que en el borde quede siempre una a medias: así se ve que hay más
  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      const cell = el.querySelector<HTMLElement>('.bubble')!.offsetWidth
      // Sin ancho, la pestaña está oculta: se mide al volver
      if (!cell) return
      const room = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) - cell / 2
      const whole = Math.max(1, Math.min(items.length - 1, Math.floor(room / (cell + MIN_GAP))))
      el.style.setProperty('--gap', `${room / whole - cell}px`)
    }
    fit()
    const watch = new ResizeObserver(fit)
    // En pantallas anchas solo cambian los márgenes: el contenido mide siempre lo mismo
    watch.observe(el, { box: 'border-box' })
    return () => watch.disconnect()
  }, [items.length])
  return (
    <nav className="bubbles" aria-label="Secciones" ref={ref}>
      {items.map(({ id, label, img = `./burbujas/${id}.webp`, onOpen }) => (
        <button key={id} className="bubble" onClick={onOpen}><img src={img} alt="" draggable={false} /><span>{label}</span></button>
      ))}
    </nav>
  )
}
