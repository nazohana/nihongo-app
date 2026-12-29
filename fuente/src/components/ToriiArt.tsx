import { useEffect, useRef, type CSSProperties } from 'react'
import type { Season } from '../data/route'
import './torii.css'


/** Lo que cae encima: [celda de estaciones.webp, sitio en el dintel en % del ancho, giro, retraso en segundos] */
type Bit = [cell: number, x: number, turn: number, delay: number]
const LEAVES: Bit[] = [[0, 12, -20, .1], [1, 27, 35, .45], [2, 40, 10, .2], [0, 55, 60, .6], [1, 68, -30, 0], [2, 82, 25, .35], [0, 90, -8, .7], [2, 20, 80, .55], [1, 48, -70, .8], [0, 75, 100, .9]]
const BALLS: Bit[] = [0, 1, 2, 3, 4, 5, 6].map((k) => [3, [50, 22, 76, 38, 86, 14, 62][k], 0, k * .195])
const FLOWERS: Bit[] = [[4, 9, 0, 0], [4, 26, 40, .14], [4, 42, -20, .28], [4, 59, 25, .42], [4, 76, -35, .56], [4, 91, 10, .7]]
const PETALS: Bit[] = [[5, 14, 20, 0], [5, 30, 90, .35], [5, 45, -30, .15], [5, 58, 60, .5], [5, 72, 140, .25], [5, 88, 10, .45], [5, 93, 200, .7]]
const STARS: Bit[] = [[0, 4, 0, .25], [0, 52, 0, .95], [0, 95, 0, 1.55]]

const bits = (kind: string, list: Bit[]) => list.map(([cell, x, turn, delay], k) => (
  // El dintel se curva: el centro queda más bajo que las puntas
  <i key={kind + k} className={kind} style={{ '--cell': cell, '--x': `${x}%`, '--y': `${(3.8 * (1 - (x / 50 - 1) ** 2)).toFixed(1)}cqw`, '--turn': `${turn}deg`, '--wait': `${delay}s`, '--side': k % 2 ? -1 : 1 } as CSSProperties} />
))

// En línea, para que la ruta salga de la página
const FX = { '--fx': 'url(./ruta/estaciones.webp)', '--snow': 'url(./ruta/nieve.webp)' } as CSSProperties

/** El torii de una zona, de pie en su carta, con su animación. Solo se mueve mientras se ve (`is-live`); quieto, queda con lo suyo encima */
export function ToriiArt({ src, season }: { src: string; season: Season }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!, eye = new IntersectionObserver(([e]) => el.classList.toggle('is-live', e.isIntersecting))
    eye.observe(el)
    return () => eye.disconnect()
  }, [])
  return (
    <span ref={ref} className={`torii-art en-${season}`} style={FX} aria-hidden>
      <img loading="lazy" src={src} alt="" draggable={false} />
      {season === 'verano' && <><i className="torii-shine" style={{ '--shape': `url(${src})` } as CSSProperties} />{bits('torii-star', STARS)}</>}
      {season === 'otono' && bits('torii-leaf', LEAVES)}
      {season === 'invierno' && <><i className="torii-snow" />{bits('torii-ball', BALLS)}</>}
      {season === 'primavera' && <>{bits('torii-flower', FLOWERS)}{bits('torii-petal', PETALS)}</>}
    </span>
  )
}
