import { useEffect, useRef, useState } from 'react'
import { usePearls } from '../lib/pearls'
import './shop.css'

export const PEARL = './shop/perla.webp'
const fmt = (n: number) => n.toLocaleString('es-ES')
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const Price = ({ n }: { n: number }) => <span className="price"><img src={PEARL} alt="" draggable={false} />{fmt(n)}<span className="sr-only"> perlas</span></span>

/** Contador de perlas de la barra superior. Sin onClick (durante un test) solo informa. */
export function PearlChip({ onClick }: { onClick?: () => void }) {
  const n = usePearls()
  const inner = <><img src={PEARL} alt="" draggable={false} /><span key={n}>{fmt(n)}</span></>
  return onClick
    ? <button className="pearl-chip" onClick={onClick} aria-label={`${fmt(n)} perlas. Abrir la tienda`}>{inner}</button>
    : <span className="pearl-chip" role="img" aria-label={`${fmt(n)} perlas`}>{inner}</span>
}

/** Lo que tarda en subir la ventana de un premio (sheet-up, en styles.css): lo de dentro empieza a moverse después */
export const SHEET_MS = 450

/** Número que sube desde cero. */
export function CountUp({ to, ms = 1300 }: { to: number; ms?: number }) {
  const [n, setN] = useState(() => (calm() ? to : 0))
  useEffect(() => {
    if (calm()) return
    let raf = 0
    const t0 = performance.now() + SHEET_MS
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms))
      setN(Math.round(to * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return <>{n}</>
}

/* ---------- lluvia de perlas ---------- */
const W = 200, H = 230, R = 29, FLOOR = H - 14, WALL = 10
const GRAVITY = 2100, BOUNCE = 0.42, DT = 1 / 120, LAST = 4.5
interface Ball { x: number; y: number; vx: number; vy: number; a: number }

/** Un paso: caen, rebotan en la caja y entre ellas, y se amontonan. */
function step(balls: Ball[]) {
  for (const b of balls) { b.vy += GRAVITY * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.a += (b.vx * DT) / R }
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const p = balls[i], q = balls[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01
      if (d >= 2 * R) continue
      const nx = dx / d, ny = dy / d, push = (2 * R - d) / 2
      p.x -= nx * push; p.y -= ny * push; q.x += nx * push; q.y += ny * push
      const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny
      if (v < 0) {
        const f = -v * (1 + (v < -90 ? BOUNCE : 0)) / 2
        p.vx -= f * nx; p.vy -= f * ny; q.vx += f * nx; q.vy += f * ny
      }
    }
    for (const b of balls) {
      if (b.y > FLOOR - R) { b.y = FLOOR - R; if (b.vy > 0) b.vy = b.vy > 90 ? -b.vy * BOUNCE : 0; b.vx *= 0.985 }
      if (b.x < WALL + R) { b.x = WALL + R; b.vx = Math.abs(b.vx) * BOUNCE }
      if (b.x > W - WALL - R) { b.x = W - WALL - R; b.vx = -Math.abs(b.vx) * BOUNCE }
    }
  }
}

/** Perlas que caen de una en una desde lo alto de la pantalla en una caja masu y se amontonan. */
export function PearlRain({ count = 6 }: { count?: number }) {
  const refs = useRef<(HTMLImageElement | null)[]>([])
  const box = useRef<HTMLDivElement>(null)
  const [falling, setFalling] = useState(() => !calm())
  useEffect(() => {
    const balls: Ball[] = Array.from({ length: count }, (_, i) => ({ x: W / 2 + (i % 2 ? 1 : -1) * (12 + Math.random() * 38), y: -R - i * 150 - Math.random() * 40, vx: (Math.random() - 0.5) * 90, vy: 0, a: 0 }))
    const draw = () => balls.forEach((b, i) => { const el = refs.current[i]; if (el) el.style.transform = `translate(${b.x - R}px, ${b.y - R}px) rotate(${b.a}rad)` })
    let done = 0
    if (calm()) { for (; done < LAST; done += DT) step(balls); draw(); return }
    let raf = 0, last = 0, now = 0
    const frame = (t: number) => {
      // Un fotograma que llega tarde no da un salto: solo retrasa la caída
      now += Math.min(1 / 30, (t - (last || t)) / 1000)
      last = t
      for (; done < now; done += DT) step(balls)
      draw()
      if (now < LAST) raf = requestAnimationFrame(frame)
      else setFalling(false)
    }
    // Con la ventana ya quieta se sabe cuánto hay hasta el borde de arriba, y las perlas entran desde fuera
    const wait = setTimeout(() => {
      const top = Math.max(0, box.current?.getBoundingClientRect().top ?? 0)
      balls.forEach((b) => { b.y -= top })
      raf = requestAnimationFrame(frame)
    }, SHEET_MS)
    return () => { clearTimeout(wait); cancelAnimationFrame(raf) }
  }, [count])
  return (
    <div ref={box} className={`pearl-rain ${falling ? 'is-falling' : ''}`} aria-hidden style={{ width: W, height: H }}>
      <span className="masu-back" />
      {Array.from({ length: count }, (_, i) => <img key={i} ref={(el) => { refs.current[i] = el }} src={PEARL} alt="" width={2 * R} height={2 * R} draggable={false} />)}
      <span className="masu" />
    </div>
  )
}
