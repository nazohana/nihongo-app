import { useEffect, useId, useState, type AnimationEvent, type CSSProperties } from 'react'
import { badgeInfo, PIECES, weekBadge } from '../lib/badges'
import { playPrize } from '../lib/sounds'

/**
 * Puzzle de la semana: un cuadrado con los cantos redondeados, en un cuadro de 100 × 100. Cuatro piezas, una por esquina.
 * Cada corte es una lista de puntos (inicio y curvas de tres en tres), para poder recorrerlo en los dos sentidos desde las dos piezas que separa.
 */
type Pt = [number, number]
/** Perfil del corte: de 0 a 1 a lo largo, y cuánto sobresale la pestaña */
const TAB: Pt[] = [[0, 0], [0.3, 0.03], [0.44, 0.06], [0.4, -0.05], [0.33, -0.17], [0.38, -0.27], [0.5, -0.27], [0.62, -0.27], [0.67, -0.17], [0.6, -0.05], [0.56, 0.06], [0.7, 0.03], [1, 0]]
const cut = ([ax, ay]: Pt, [bx, by]: Pt): Pt[] => TAB.map(([t, h]) => [ax + (bx - ax) * t - (by - ay) * h, ay + (by - ay) * t + (bx - ax) * h])

/** Medio lado y radio de los cantos */
const HALF = 49, R = 10
/** Gira un punto i cuartos de vuelta alrededor del centro */
const turn = ([x, y]: Pt, i: number): Pt => (i ? turn([100 - y, x], i - 1) : [x, y])
/** Cortes del centro a la mitad de cada lado: arriba, derecha, abajo e izquierda */
const cuts = [0, 1, 2, 3].map((i) => cut([50, 50], turn([50, 50 - HALF], i)))

const n = (p: Pt) => p.map((v) => v.toFixed(2)).join(' ')
const go = (pts: Pt[]) => `C${pts.slice(1).map(n).join(' ')}`
const back = (pts: Pt[]) => go([...pts].reverse())
/** Borde de fuera de la pieza i: medio lado, el canto y medio lado */
const edge = (i: number) => {
  const p = (x: number, y: number) => n(turn([x, y], i))
  return `L${p(50 - HALF, 50 - HALF + R)}A${R} ${R} 0 0 1 ${p(50 - HALF + R, 50 - HALF)}L${p(50, 50 - HALF)}`
}
/** En el orden en que se consiguen, como las agujas del reloj desde arriba a la izquierda */
const SHAPES = cuts.map((c, i) => `M50 50${go(cuts[(i + 3) % 4])}${edge(i)}${back(c)}Z`)
const OUTLINE = `M${n([50 - HALF, 50])}${cuts.map((_, i) => edge(i)).join('')}Z`
const SEAMS = cuts.map((c) => `M50 50${go(c)}`).join('')

/** Centro de cada pieza, en el mismo orden */
const CENTERS = cuts.map((_, i) => turn([26, 26], i))
/** Lo que dura la llegada de una pieza nueva; los pasos están en styles.css (piece-pop, piece-shine y piece-place) */
export const PIECE_MS = 3750

/** Pieza que acaba de llegar: entra girando en 3D hasta quedar algo más grande que su hueco, la cruza un brillo y se coloca. Se dibuja ya en grande y se reduce, para que no se vea borrosa. */
function NewPiece({ img, i, onDone }: { img: string; i: number; onDone: () => void }) {
  const uid = useId()
  const [x, y] = CENTERS[i]
  const start = (e: AnimationEvent) => {
    if (e.animationName === 'piece-pop') playPrize('pieza')
    if (e.animationName === 'piece-shine') playPrize('brillo')
  }
  const end = (e: AnimationEvent) => { if (e.animationName === 'piece-place') { playPrize('encaja'); onDone() } }
  // En grande va centrada
  return (
    <svg viewBox="0 0 100 100" className="piece-new" aria-hidden onAnimationStart={start} onAnimationEnd={end}
      style={{ '--x': `${50 - x}%`, '--y': `${50 - y}%`, '--home-x': `${(50 - x) / 2}%`, '--home-y': `${(50 - y) / 2}%`, transformOrigin: `${x}% ${y}%` } as CSSProperties}>
      <defs>
        <clipPath id={uid}><path d={SHAPES[i]} /></clipPath>
        <linearGradient id={`${uid}s`}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d={SHAPES[i]} className="piece-shadow" transform="translate(1.6 1.6)" />
      <g clipPath={`url(#${uid})`}>
        <image href={img} width="100" height="100" />
        <rect className="piece-shine" x={x - 80} y={y - 40} width="26" height="80" fill={`url(#${uid}s)`} />
      </g>
      <path d={SHAPES[i]} className="puzzle-cut" />
    </svg>
  )
}

/** count: piezas que se tienen. fresh: la última acaba de llegar y baja a su sitio. Las que faltan se ven en sepia. */
export function Puzzle({ week, count, fresh, className = '' }: { week: string; count: number; fresh?: boolean; className?: string }) {
  const uid = useId()
  const { img: badge, es } = badgeInfo(weekBadge(week))!
  const img = badge.replace('8.webp', 'puzzle.webp') // el mismo dibujo al doble de detalle y sin el borde
  const [flying, setFlying] = useState(() => !!fresh && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { if (fresh && !flying) playPrize('encaja') }, []) // sin animación, solo el sonido
  /** Las que ya están en su sitio */
  const placed = flying ? count - 1 : count
  const pieces = (from: number, to: number) => SHAPES.slice(from, to).map((_, i) => (
    <g key={from + i}>
      <image href={img} width="100" height="100" clipPath={`url(#${uid}${from + i})`} />
    </g>
  ))
  return (
    <span className={`puzzle ${flying ? 'is-flying' : ''} ${className}`} role="img" aria-label={`Puzzle ${es}: ${count} de ${PIECES} piezas`}>
      <svg viewBox="0 0 100 100" className="puzzle-missing" aria-hidden>
        <defs>{SHAPES.map((d, i) => <clipPath key={i} id={uid + i}><path d={d} /></clipPath>)}</defs>
        {pieces(placed, PIECES)}
      </svg>
      <svg viewBox="0 0 100 100" aria-hidden>
        {pieces(0, placed)}
        <clipPath id={`${uid}o`}><path d={OUTLINE} /></clipPath>
        <g clipPath={`url(#${uid}o)`}>
          <path d={SEAMS} className="puzzle-cut-shadow" transform="translate(.9 .9)" />
          <path d={SEAMS} className="puzzle-cut" />
        </g>
        <path d={OUTLINE} className="puzzle-line" />
      </svg>
      {flying && <NewPiece img={img} i={count - 1} onDone={() => setFlying(false)} />}
    </span>
  )
}
