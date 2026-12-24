import { useEffect, useId, useState, type AnimationEvent, type CSSProperties } from 'react'
import { badgeInfo, PIECES, weekBadge } from '../lib/badges'
import { playPrize } from '../lib/sounds'

/**
 * Puzzle de la semana: un cuadrado con los cantos redondeados, en un cuadro de 100 × 100. Una pieza cuadrada en el centro y cuatro alrededor.
 * Cada corte es una lista de puntos (inicio y curvas de tres en tres), para poder recorrerlo en los dos sentidos desde las dos piezas que separa.
 */
type Pt = [number, number]
/** Perfil del corte: de 0 a 1 a lo largo, y cuánto sobresale la pestaña */
const TAB: Pt[] = [[0, 0], [0.3, 0.03], [0.44, 0.06], [0.4, -0.05], [0.33, -0.17], [0.38, -0.27], [0.5, -0.27], [0.62, -0.27], [0.67, -0.17], [0.6, -0.05], [0.56, 0.06], [0.7, 0.03], [1, 0]]
const cut = ([ax, ay]: Pt, [bx, by]: Pt): Pt[] => TAB.map(([t, h]) => [ax + (bx - ax) * t - (by - ay) * h, ay + (by - ay) * t + (bx - ax) * h])

/** Medio lado, radio de los cantos, medio lado de la pieza central y dónde cruza la diagonal cada canto */
const HALF = 49, R = 10, IN = 17, OUT = HALF - R * (1 - Math.SQRT1_2)
const corner = (d: number): Pt[] => [[50 - d, 50 - d], [50 + d, 50 - d], [50 + d, 50 + d], [50 - d, 50 + d]]
const near = corner(IN), far = corner(OUT)
/** Lados de la pieza central y cortes de sus esquinas a los cantos */
const sides = near.map((p, i) => cut(p, near[(i + 1) % 4]))
const rays = near.map((p, i) => cut(p, far[i]))

const n = (p: Pt) => p.map((v) => v.toFixed(2)).join(' ')
const go = (pts: Pt[]) => `C${pts.slice(1).map(n).join(' ')}`
const back = (pts: Pt[]) => go([...pts].reverse())
/** Borde de fuera de la pieza i, de canto a canto: medio canto, el lado recto y medio canto */
const turn = ([x, y]: Pt, i: number): Pt => (i ? turn([100 - y, x], i - 1) : [x, y])
const edge = (i: number) => {
  const arc = (p: Pt) => `A${R} ${R} 0 0 1 ${n(turn(p, i))}`
  return `${arc([50 - HALF + R, 50 - HALF])}L${n(turn([50 + HALF - R, 50 - HALF], i))}${arc(far[1])}`
}
/** En el orden en que se consiguen: arriba, derecha, abajo, izquierda y, la última, el centro, con el personaje. */
const SHAPES = [
  ...near.map((p, i) => `M${n(p)}${go(rays[i])}${edge(i)}${back(rays[(i + 1) % 4])}${back(sides[i])}Z`),
  `M${n(near[0])}${sides.map(go).join('')}Z`,
]
const OUTLINE = `M${n(far[0])}${near.map((_, i) => edge(i)).join('')}Z`
const SEAMS = [...sides, ...rays].map((c) => `M${n(c[0])}${go(c)}`).join('')

/** Centro de cada pieza, en el mismo orden */
const CENTERS: Pt[] = [[50, 20], [80, 50], [50, 80], [20, 50], [50, 50]]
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
  // En grande va centrada y sobresale un 9 % del puzzle por dos lados: el margen de .puzzle-result y .shop-art.big le deja sitio
  return (
    <svg viewBox="0 0 100 100" className="piece-new" aria-hidden onAnimationStart={start} onAnimationEnd={end}
      style={{ '--x': `${50 - x}%`, '--y': `${50 - y}%`, '--home-x': `${(50 - x) / 2}%`, '--home-y': `${(50 - y) / 2}%`, transformOrigin: `${x}% ${y}%` } as CSSProperties}>
      <defs>
        <clipPath id={uid}><path d={SHAPES[i]} /></clipPath>
        <linearGradient id={`${uid}s`}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d={SHAPES[i]} className="piece-shadow" transform="translate(0 1.8)" />
      <g clipPath={`url(#${uid})`}>
        <image href={img} width="100" height="100" />
        <rect className="piece-shine" x={x - 95} y={y - 50} width="26" height="100" fill={`url(#${uid}s)`} />
      </g>
      <path d={SHAPES[i]} className="puzzle-line" />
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
      <svg viewBox="0 0 100 100" aria-hidden><path d={OUTLINE} className="puzzle-line" /><path d={SEAMS} className="puzzle-line" /></svg>
      <svg viewBox="0 0 100 100" className="puzzle-got" aria-hidden>
        {pieces(0, placed)}
        {SHAPES.slice(0, placed).map((d, i) => <path key={i} d={d} className="puzzle-line" />)}
      </svg>
      {flying && <NewPiece img={img} i={count - 1} onDone={() => setFlying(false)} />}
    </span>
  )
}
