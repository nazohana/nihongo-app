import { useId } from 'react'
import { badgeInfo, PIECES, weekBadge } from '../lib/badges'

/**
 * Puzzle redondo de la semana, en un cuadro de 100 × 100: una pieza cuadrada en el centro y cuatro alrededor.
 * Cada corte es una lista de puntos (inicio y curvas de tres en tres), para poder recorrerlo en los dos sentidos desde las dos piezas que separa.
 */
type Pt = [number, number]
/** Perfil del corte: de 0 a 1 a lo largo, y cuánto sobresale la pestaña */
const TAB: Pt[] = [[0, 0], [0.3, 0.03], [0.44, 0.06], [0.4, -0.05], [0.33, -0.17], [0.38, -0.27], [0.5, -0.27], [0.62, -0.27], [0.67, -0.17], [0.6, -0.05], [0.56, 0.06], [0.7, 0.03], [1, 0]]
const cut = ([ax, ay]: Pt, [bx, by]: Pt): Pt[] => TAB.map(([t, h]) => [ax + (bx - ax) * t - (by - ay) * h, ay + (by - ay) * t + (bx - ax) * h])

const R = 49, IN = 17, OUT = R * Math.SQRT1_2
const corner = (d: number): Pt[] => [[50 - d, 50 - d], [50 + d, 50 - d], [50 + d, 50 + d], [50 - d, 50 + d]]
const near = corner(IN), far = corner(OUT)
/** Lados de la pieza central y cortes de sus esquinas al borde */
const sides = near.map((p, i) => cut(p, near[(i + 1) % 4]))
const rays = near.map((p, i) => cut(p, far[i]))

const n = (p: Pt) => p.map((v) => v.toFixed(2)).join(' ')
const go = (pts: Pt[]) => `C${pts.slice(1).map(n).join(' ')}`
const back = (pts: Pt[]) => go([...pts].reverse())
/** En el orden en que se consiguen: arriba, derecha, abajo, izquierda y, la última, el centro, con el personaje. */
const SHAPES = [
  ...near.map((p, i) => `M${n(p)}${go(rays[i])}A${R} ${R} 0 0 1 ${n(far[(i + 1) % 4])}${back(rays[(i + 1) % 4])}${back(sides[i])}Z`),
  `M${n(near[0])}${sides.map(go).join('')}Z`,
]
const SEAMS = [...sides, ...rays].map((c) => `M${n(c[0])}${go(c)}`).join('')

/** count: piezas que se tienen. fresh: la última acaba de llegar y encaja con un golpe. Las que faltan se ven en sepia. */
export function Puzzle({ week, count, fresh, className = '' }: { week: string; count: number; fresh?: boolean; className?: string }) {
  const uid = useId()
  const { img, es } = badgeInfo(weekBadge(week))!
  // El dibujo se acerca un 27%, igual que en .medal-bare: su borde es relleno para los marcos
  const pieces = (from: number, to: number) => SHAPES.slice(from, to).map((_, i) => (
    <g key={from + i} className={fresh && from + i === count - 1 ? 'piece-new' : undefined}>
      <image href={img} x="-13.5" y="-13.5" width="127" height="127" clipPath={`url(#${uid}${from + i})`} />
    </g>
  ))
  return (
    <span className={`puzzle ${className}`} role="img" aria-label={`Puzzle ${es}: ${count} de ${PIECES} piezas`}>
      <svg viewBox="0 0 100 100" className="puzzle-missing" aria-hidden>
        <defs>{SHAPES.map((d, i) => <clipPath key={i} id={uid + i}><path d={d} /></clipPath>)}</defs>
        {pieces(count, PIECES)}
      </svg>
      <svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r={R} className="puzzle-line" /><path d={SEAMS} className="puzzle-line" /></svg>
      <svg viewBox="0 0 100 100" className="puzzle-got" aria-hidden>
        {pieces(0, count)}
        {SHAPES.slice(0, count).map((d, i) => <path key={i} d={d} className={`puzzle-line ${fresh && i === count - 1 ? 'piece-new' : ''}`} />)}
      </svg>
    </span>
  )
}
