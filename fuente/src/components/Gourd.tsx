import { useEffect, type CSSProperties } from 'react'
import type { Boost } from '../lib/pearls'
import { loadPrize, playPrize, stopPrizes } from '../lib/sounds'
import { START_MS } from './Pearls'
import './gourd.css'

export const gourdImg = (n: Boost) => `./shop/x${n}.webp`
/** Cuándo llega el destello, contado desde que aparece. Es PEAK, en scripts/calabaza_musica.py */
const GOURD_PEAK = 4400
/** Destellos alrededor: dónde (en % del dibujo), tamaño y cuándo sale cada uno */
const SPARKS = [[8, 30, 13, 0], [88, 16, 11, .7], [3, 66, 9, 1.4], [96, 48, 14, 2], [22, 6, 10, 2.6], [80, 90, 10, 1.1], [14, 92, 12, 1.9]]

/**
 * La bebida de experiencia: una calabaza-cantimplora que flota, sin fondo, con su luz (azul el X2, lila el X3).
 * `big`: en una ventana, con brillo, nubes y destellos. `fresh`: se acaba de conseguir; aparece con su música y, a la mitad, gira y destella con ella.
 */
export function Gourd({ n, big, fresh }: { n: Boost; big?: boolean; fresh?: boolean }) {
  const img = gourdImg(n), sound = `x${n}` as const
  useEffect(() => {
    if (!big) return
    if (!fresh) { loadPrize(sound); return }
    playPrize(sound, START_MS / 1000)
    return stopPrizes
  }, [])
  const mask = { WebkitMaskImage: `url(${img})`, maskImage: `url(${img})` }
  return (
    <span className={`gourd gourd-${n} ${big ? 'is-big' : ''} ${fresh ? 'is-fresh' : ''}`} style={{ '--start': `${START_MS}ms`, '--peak': `${START_MS + GOURD_PEAK}ms` } as CSSProperties} aria-hidden>
      <span className="gourd-aura" />
      {big && <img className="gourd-cloud" src="./ruta/nube-1.webp" alt="" draggable={false} />}
      <span className="gourd-in">
        <span className="gourd-float">
          <span className="gourd-spin">
            <img src={img} alt="" draggable={false} />
            {big && <span className="gourd-sheen" style={mask} />}
            {fresh && <span className="gourd-flash" style={mask} />}
          </span>
        </span>
      </span>
      {big && <img className="gourd-cloud is-front" src="./ruta/nube-2.webp" alt="" draggable={false} />}
      {big && SPARKS.map(([x, y, s, at]) => <i key={at} className="gourd-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `calc(var(--start) + ${at}s)` }} />)}
    </span>
  )
}
