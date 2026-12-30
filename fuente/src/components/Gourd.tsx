import { useEffect, useState, type CSSProperties } from 'react'
import type { Boost } from '../lib/pearls'
import { loadPrize, playPrize, stopPrizes } from '../lib/sounds'
import { Mist } from './Stone'
import './gourd.css'

export const gourdImg = (n: Boost, part = '') => `./shop/x${n}${part}.webp`
/** Cuándo salta el tapón, desde que empiezan a abrirse las nubes. Es PEAK, en scripts/calabaza_musica.py */
const GOURD_PEAK = 3000
/** Destellos alrededor: dónde (en % del dibujo), tamaño y cuándo sale cada uno */
const SPARKS = [[8, 30, 13, 0], [88, 16, 11, .7], [3, 66, 9, 1.4], [96, 48, 14, 2], [22, 6, 10, 2.6], [80, 90, 10, 1.1], [14, 92, 12, 1.9]]
/** Lo que sale por la boca con la presión: hacia dónde (en % del dibujo) y tamaño */
const FIZZ = [[-34, -16, 9], [-20, -27, 7], [-7, -34, 11], [8, -31, 8], [-27, -4, 6], [17, -20, 6]]

/**
 * La bebida de experiencia: una calabaza-cantimplora que flota, sin fondo, con su luz (azul el X2, lila el X3). Sube y baja, pero no gira.
 * `big`: en una ventana, con brillo y destellos. `fresh`: se acaba de conseguir; las nubes se abren y la descubren, como a la piedra, y salta el tapón, todo con su música.
 */
export function Gourd({ n, big, fresh }: { n: Boost; big?: boolean; fresh?: boolean }) {
  const img = gourdImg(n), sound = `x${n}` as const
  /** Ya se abren las nubes: todo lo demás se cuenta desde aquí */
  const [go, setGo] = useState(false)
  useEffect(() => {
    if (!big) return
    // Las dos mitades, a punto para cuando salte el tapón
    for (const part of ['-tapon', '-abierta']) new Image().src = gourdImg(n, part)
    if (!fresh) loadPrize(sound)
  }, [])
  useEffect(() => {
    if (!go) return
    playPrize(sound)
    return stopPrizes
  }, [go])
  const mask = (src: string) => ({ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` })
  const body = (
    <>
      <span className="gourd-aura" />
      <span className="gourd-float">
        <span className="gourd-press">
          <img className="gourd-whole" src={img} alt="" draggable={false} />
          {fresh && (
            <span className="gourd-open">
              <img className="gourd-lid" src={gourdImg(n, '-tapon')} alt="" draggable={false} />
              <img src={gourdImg(n, '-abierta')} alt="" draggable={false} />
            </span>
          )}
          {big && <span className="gourd-sheen" style={mask(fresh ? gourdImg(n, '-abierta') : img)} />}
          {fresh && <span className="gourd-burst" />}
          {fresh && FIZZ.map(([x, y, s]) => <i key={x} className="gourd-fizz" style={{ '--x': `${x * 100 / s}%`, '--y': `${y * 100 / s}%`, width: `${s}%` } as CSSProperties} />)}
        </span>
      </span>
      {big && SPARKS.map(([x, y, s, at]) => <i key={at} className="gourd-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${at + (fresh ? 1.2 : 0)}s` }} />)}
    </>
  )
  return (
    <span className={`gourd gourd-${n} ${big ? 'is-big' : ''} ${fresh ? 'is-fresh' : ''} ${go ? 'is-go' : ''}`} style={{ '--peak': `${GOURD_PEAK}ms` } as CSSProperties} aria-hidden>
      {fresh ? <Mist img={img} onStart={() => setGo(true)}>{body}</Mist> : body}
    </span>
  )
}

/** Ventana de premio de una bebida: lo que se ha obtenido y la calabaza que se destapa. La enseñan el omamori y la tienda. */
export const BoostPrize = ({ n }: { n: Boost }) => (
  <>
    <p className="badge-new">Has obtenido</p>
    <h2>¡X{n} en experiencia!</h2>
    <Gourd n={n} big fresh />
  </>
)
