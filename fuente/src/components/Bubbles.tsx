import { useLayoutEffect, useRef } from 'react'
import './bubbles.css'

export interface Bubble { id: string; label: string; /** Si no es la suya, public/burbujas/<id>.webp */ img?: string; onOpen: () => void }

/** De una burbuja a la siguiente, en px: lo que se busca. Lo menos es el ancho de cada una (bubbles.css) */
const PITCH = 82
/** Cuánto asoma la cortada, en tanto por uno de su dibujo */
const PEEK = [.35, .65]

/** Bajo el título de Home, los módulos en pequeño, como las historias de Instagram: una fila que se desliza de lado; cada una abre su sección */
export function Bubbles({ items }: { items: Bubble[] }) {
  const ref = useRef<HTMLElement>(null)
  // La separación se ajusta al ancho de la pantalla para que en el borde quede siempre una a medias: así se ve que hay más
  useLayoutEffect(() => {
    const el = ref.current!
    const fit = () => {
      const first = el.querySelector<HTMLElement>('.bubble')!, cell = first.offsetWidth, art = first.querySelector('img')!.offsetWidth
      // Sin ancho, la pestaña está oculta: se mide al volver
      if (!cell) return
      const room = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) - (cell - art) / 2
      // Para cada número de burbujas enteras, la separación más parecida a la buscada que deja cortada la siguiente
      const fits = items.slice(1).map((_, i) => {
        const [low, high] = [PEEK[1], PEEK[0]].map((part) => (room - part * art) / (i + 1))
        return high < cell ? Infinity : Math.min(high, Math.max(low, PITCH, cell))
      })
      const pitch = Math.min(...fits)
      if (pitch < Infinity) el.style.setProperty('--gap', `${pitch - cell}px`)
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
