import { useEffect, useId, useMemo, useState, type AnimationEvent, type CSSProperties } from 'react'
import { PIECES, weekTheme } from '../lib/badges'
import { seeded } from '../lib/random'
import { playPrize } from '../lib/sounds'
import './stone.css'

/**
 * Piedra sagrada de la semana, en un cuadro de 100 × 100: cuatro partes rotas, las «piezas místicas». No dice a quién guarda.
 * Cada corte es una línea quebrada del centro a un borde, distinta en cada semana, que comparten las dos partes que separa. La forma de fuera la da el dibujo, que es transparente alrededor.
 */
type Pt = [number, number]
const n = (p: Pt) => p.map((v) => v.toFixed(2)).join(' ')
const line = (pts: Pt[]) => pts.map((p) => `L${n(p)}`).join('')
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Cortes hacia arriba, derecha, abajo e izquierda, y las partes que quedan, como las agujas del reloj desde arriba a la izquierda */
function shapes(week: string) {
  const rnd = seeded(`piedra/${week}`), off = (v: number) => (rnd() - .5) * 2 * v
  const mid: Pt = [50 + off(5), 50 + off(5)]
  const ends: Pt[] = [[50 + off(9), 0], [100, 50 + off(9)], [50 + off(9), 100], [0, 50 + off(9)]]
  // Cada corte empieza torciéndose al lado contrario que el de al lado y a otra distancia: nunca deben girar los cuatro igual, porque la figura recordaría a una esvástica
  const cuts = ends.map((e, c) => {
    const side = [-(e[1] - mid[1]) / 50, (e[0] - mid[0]) / 50]
    const inner = [.13, .32, .5, .68, .85].map((v, i): Pt => { const t = v + off(.05), h = ((i + c) % 2 ? 1 : -1) * (1.5 + rnd() * 4.5); return [mid[0] + (e[0] - mid[0]) * t + side[0] * h, mid[1] + (e[1] - mid[1]) * t + side[1] * h] })
    return [mid, ...inner, e]
  })
  const corners: Pt[] = [[0, 0], [100, 0], [100, 100], [0, 100]]
  return {
    pieces: corners.map((c, i) => `M${n(mid)}${line(cuts[(i + 3) % 4].slice(1))}L${n(c)}${line([...cuts[i]].reverse())}Z`),
    /** El corte i separa la parte i de la siguiente */
    seams: cuts.map((c) => `M${n(mid)}${line(c.slice(1))}`),
  }
}
/** Más o menos el centro de cada parte, en el mismo orden */
const CENTERS: Pt[] = [[30, 28], [70, 28], [70, 72], [30, 72]]
/** Lo que dura la llegada de una pieza nueva; los pasos están en styles.css (piece-pop, piece-shine y piece-place) */
export const PIECE_MS = 3450

/** El dibujo de la piedra de esa semana y lo que la hace distinta de las demás */
function useStone(week: string) {
  return useMemo(() => {
    const { base, flip, w = 1, h = 1, tone } = weekTheme(week).stone
    return { img: `./spirits/piedras/${base}.webp`, base, cut: shapes(week), look: { '--sx': (flip ? -1 : 1) * w, '--sy': h, '--tone': tone ?? 'none' } as CSSProperties }
  }, [week])
}

/** Pieza que acaba de llegar: entra girando en 3D hasta quedar algo más grande que su hueco, la cruza un brillo y se coloca. Se dibuja ya en grande y se reduce, para que no se vea borrosa. */
function NewPiece({ img, i, shape, seams, onDone }: { img: string; i: number; shape: string; /** Los dos cortes que la separan de las demás */ seams: string[]; onDone: () => void }) {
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
        <clipPath id={uid}><path d={shape} /></clipPath>
        <mask id={`${uid}m`} style={{ maskType: 'alpha' }}><image href={img} width="100" height="100" /></mask>
        <linearGradient id={`${uid}s`}><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <image className="stone-tone" href={img} width="100" height="100" />
        <g mask={`url(#${uid}m)`}>
          {seams.map((d) => <path key={d} d={d} className="stone-crack" />)}
          <rect className="piece-shine" x={x - 80} y={y - 40} width="26" height="80" fill={`url(#${uid}s)`} />
        </g>
      </g>
    </svg>
  )
}

/** count: piezas que se tienen. fresh: la última acaba de llegar y se coloca en su sitio. Las que faltan se intuyen en gris. */
export function Stone({ week, count, fresh, className = '' }: { week: string; count: number; fresh?: boolean; className?: string }) {
  const uid = useId()
  const { img, base, cut, look } = useStone(week)
  const [flying, setFlying] = useState(() => !!fresh && !reduced())
  useEffect(() => { if (fresh && !flying) playPrize('encaja') }, []) // sin animación, solo el sonido
  /** Las que ya están en su sitio */
  const placed = flying ? count - 1 : count
  const pieces = (from: number, to: number) => cut.pieces.slice(from, to).map((_, i) => <image key={from + i} className="stone-tone" href={img} width="100" height="100" clipPath={`url(#${uid}${from + i})`} />)
  const label = count >= PIECES ? 'Piedra sagrada completa' : `Piedra sagrada: ${count} de ${PIECES} piezas místicas`
  return (
    <span className={`puzzle stone stone-${base} ${flying ? 'is-flying' : ''} ${className}`} role="img" aria-label={label}>
      <span className="stone-look" style={look}>
        <svg viewBox="0 0 100 100" className="stone-missing" aria-hidden>
          <defs>{cut.pieces.map((d, i) => <clipPath key={i} id={uid + i}><path d={d} /></clipPath>)}</defs>
          {pieces(placed, PIECES)}
        </svg>
        <svg viewBox="0 0 100 100" aria-hidden>{pieces(0, placed)}</svg>
        <svg viewBox="0 0 100 100" className="stone-mask" style={{ '--stone': `url(${img})` } as CSSProperties} aria-hidden>
          {cut.seams.map((d, i) => <path key={i} d={d} className={i < placed || (i + 1) % PIECES < placed ? 'stone-crack' : 'stone-crack is-faint'} />)}
        </svg>
        {flying && <NewPiece img={img} i={count - 1} shape={cut.pieces[count - 1]} seams={[cut.seams[(count + PIECES - 2) % PIECES], cut.seams[count - 1]]} onDone={() => setFlying(false)} />}
      </span>
    </span>
  )
}

/** La piedra entera, sin las grietas de las piezas: para presentarla */
export function WholeStone({ week, className = '' }: { week: string; className?: string }) {
  const { img, look } = useStone(week)
  return <span className={`puzzle stone ${className}`} role="img" aria-label="Una piedra sagrada"><span className="stone-look" style={look}><img className="stone-tone" src={img} alt="" draggable={false} /></span></span>
}

/** Lo que tarda en romperse desde que aparece; los pasos están en stone.css */
const SHAKE_MS = 1700, BREAK_MS = 2350
/** En cuántos trozos salta, en dos vueltas alrededor del centro */
const TURN = 8
function shards(week: string) {
  const rnd = seeded(`trozos/${week}`)
  const at = (i: number, r: number): Pt => { const a = ((i % TURN) / TURN) * Math.PI * 2 + .25; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] }
  const ring = Array.from({ length: TURN }, (_, i) => at(i, 17 + rnd() * 9)), rim = Array.from({ length: TURN }, (_, i) => at(i + (rnd() - .5) * .5, 80))
  return Array.from({ length: TURN * 2 }, (_, k) => {
    const i = k % TURN, j = (i + 1) % TURN, inner = k >= TURN
    const pts: Pt[] = inner ? [[50, 50], ring[i], ring[j]] : [ring[i], rim[i], rim[j], ring[j]]
    const a = ((i + .5) / TURN) * Math.PI * 2 + .25, far = (inner ? 55 : 95) + rnd() * 45
    return { d: `M${n(pts[0])}${line(pts.slice(1))}Z`, style: { '--dx': `${(Math.cos(a) * far).toFixed(1)}px`, '--dy': `${(Math.sin(a) * far - 18).toFixed(1)}px`, '--turn': `${Math.round((rnd() - .5) * 420)}deg` } as CSSProperties }
  })
}

/** La piedra completa tiembla, se llena de luz, salta en trozos y detrás aparece el espíritu (children). onOpen: cuando ya se ve. */
export function StoneBreak({ week, onOpen, children }: { week: string; onOpen: () => void; children: React.ReactNode }) {
  const uid = useId()
  const { img, look, cut } = useStone(week)
  const bits = useMemo(() => shards(week), [week])
  const [phase, setPhase] = useState<'shake' | 'break' | 'open'>(() => (reduced() ? 'open' : 'shake'))
  useEffect(() => {
    if (phase === 'open') { onOpen(); return }
    playPrize('tiembla')
    const a = setTimeout(() => { setPhase('break'); playPrize('rompe') }, SHAKE_MS), b = setTimeout(() => { setPhase('open'); onOpen() }, BREAK_MS)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])
  return (
    <div className={`stone-break is-${phase}`}>
      {phase !== 'shake' && <div className="stone-spirit">{children}</div>}
      <span className="puzzle stone stone-shards" style={look} aria-hidden>
        {!reduced() && <span className="stone-look">
          <svg viewBox="0 0 100 100">
            <defs>{bits.map((b, i) => <clipPath key={i} id={uid + i}><path d={b.d} /></clipPath>)}</defs>
            {bits.map((b, i) => <g key={i} className="shard" style={b.style}><image className="stone-tone" href={img} width="100" height="100" clipPath={`url(#${uid}${i})`} /></g>)}
          </svg>
          <svg viewBox="0 0 100 100" className="stone-mask stone-light" style={{ '--stone': `url(${img})` } as CSSProperties}>
            {cut.seams.map((d) => <path key={d} d={d} />)}
          </svg>
        </span>}
      </span>
      {phase === 'break' && <i className="stone-flash" />}
    </div>
  )
}
