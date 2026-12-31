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
/** Lo que sale por la boca con la presión: hacia dónde y tamaño, en % del dibujo. Las que llevan un 1 son gotas; las demás, destellos */
const FIZZ = [[-44, -14, 9], [-30, -34, 6, 1], [-22, -44, 10], [-9, -56, 6, 1], [6, -50, 11], [21, -46, 6, 1], [31, -30, 9], [46, -16, 6, 1], [-52, 4, 6, 1], [52, 2, 7]]
/** Las rayas del estallido, alrededor de la boca: ángulo y largo */
const RAYS = [[-100, 15], [-72, 21], [-44, 17], [-18, 23], [18, 22], [44, 17], [72, 22], [100, 15]]
/** Las poses del destape, en su tira (scripts/calabazas.py): lo que mide cada casilla y, en ella, la calabaza cerrada */
const POSES = 6, CELL = [468, 540], REST = 387

/**
 * La bebida de experiencia: una calabaza-cantimplora que flota, sin fondo, con su luz (azul el X2, lila el X3). Sube y baja, pero no gira.
 * `big`: en una ventana, con destellos. `fresh`: se acaba de conseguir; las nubes se abren y la descubren, como a la piedra, y salta el tapón, todo con su música.
 */
export function Gourd({ n, big, fresh }: { n: Boost; big?: boolean; fresh?: boolean }) {
  const strip = gourdImg(n, '-destape'), sound = `x${n}` as const
  /** Ya se abren las nubes: todo lo demás se cuenta desde aquí */
  const [go, setGo] = useState(false)
  useEffect(() => { if (big && !fresh) loadPrize(sound) }, [])
  useEffect(() => {
    if (!go) return
    playPrize(sound)
    return stopPrizes
  }, [go])
  const body = (
    <>
      <span className="gourd-aura" />
      {fresh && <span className="gourd-burst" />}
      <span className="gourd-float">
        <span className="gourd-press">
          {big ? <span className="gourd-pose"><img src={strip} alt="" draggable={false} /></span> : <img className="gourd-whole" src={gourdImg(n)} alt="" draggable={false} />}
        </span>
        {fresh && RAYS.map(([a, l]) => <i key={a} className="gourd-ray" style={{ '--a': `${a}deg`, height: `${l}%` } as CSSProperties} />)}
        {fresh && FIZZ.map(([x, y, s, drop]) => <i key={x} className={drop ? 'gourd-fizz is-drop' : 'gourd-fizz'} style={{ '--x': `${x * 100 / s}%`, '--y': `${y * 100 / s}%`, width: `${s}%` } as CSSProperties} />)}
      </span>
      {big && SPARKS.map(([x, y, s, at]) => <i key={at} className="gourd-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${at + (fresh ? 1.2 : 0)}s` }} />)}
    </>
  )
  const size = { '--peak': `${GOURD_PEAK}ms`, '--poses': POSES, '--cell': `${CELL[0]} / ${CELL[1]}`, '--w': CELL[0] / REST } as CSSProperties
  return (
    <span className={`gourd gourd-${n} ${big ? 'is-big' : ''} ${fresh ? 'is-fresh' : ''} ${go ? 'is-go' : ''}`} style={size} aria-hidden>
      {fresh ? <Mist img={strip} onStart={() => setGo(true)}>{body}</Mist> : body}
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
