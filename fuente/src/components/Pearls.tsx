import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { usePearls } from '../lib/pearls'
import { useStore } from '../lib/store'
import './shop.css'

export const PEARL = './shop/perla.webp'
const fmt = (n: number) => n.toLocaleString('es-ES')
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export const Price = ({ n }: { n: number }) => <span className="price"><img src={PEARL} alt="" draggable={false} />{fmt(n)}<span className="sr-only"> perlas</span></span>

/** El precio y, si es una ganga, detrás y entre paréntesis, el de antes tachado */
export const DealPrice = ({ n, was }: { n: number; was?: number }) => was === undefined ? <Price n={n} /> : <span className="price-deal"><Price n={n} /><span className="price-was"><span className="sr-only">, antes </span>(<s>{fmt(was)}</s>)</span></span>

/** El botón de las tarjetas de la tienda y de las gangas, con el precio o, si no se paga, un texto corto. Es solo el dibujo: se toca la tarjeta entera. `off`: aún no se puede conseguir */
export const PriceCta = ({ off, children }: { off?: boolean; children: ReactNode }) => <span className={`price-cta ${off ? 'off' : ''}`}>{children}</span>

/** Contador de perlas de la barra superior. Durante un ejercicio no se enseña. */
export function PearlChip({ onClick }: { onClick: () => void }) {
  const n = usePearls()
  return <button className="pearl-chip" onClick={onClick} aria-label={`${fmt(n)} perlas. Abrir la tienda`}><img src={PEARL} alt="" draggable={false} /><span key={n}>{fmt(n)}</span></button>
}

/** Globo que enseña el contador a quien estrena la app: '1' mientras espera y '0' cuando ya se ha visto, aunque después borre su progreso */
const TIP = 'nihongo-globo-perlas', TIP_MS = 3000
export const pearlTipWaits = () => localStorage.getItem(TIP) === '1'
export function askPearlTip() {
  if (localStorage.getItem(TIP) === '0') return false
  try { localStorage.setItem(TIP, '1') } catch { /* solo se pierde si se recarga */ }
  return true
}
/** Sale debajo del contador cuando no queda ninguna ventana (`calm`). Los toques pasan a lo que hay debajo, y tocarlo también lo cierra. */
export function PearlTip({ calm, loading, place, onDone }: { calm: boolean; loading: boolean; place: string; onDone: () => void }) {
  const [at, setAt] = useState<{ top: number; right: number; arrow: number; place: string } | null>(null)
  const box = useRef<HTMLParagraphElement>(null)
  // Quien ha entrado en una cuenta con días de estudio ya conoce la app
  const known = useStore((s) => s.days.length > 1)
  const ready = calm && !loading
  useEffect(() => {
    if (at || !ready) return
    const t = setTimeout(() => {
      // En los Reels no hay barra de arriba: espera a otra pestaña
      if (document.querySelector('.topbar[hidden]')) return
      try { localStorage.setItem(TIP, '0') } catch { /* solo se pierde si se recarga */ }
      const chip = document.querySelector('.topbar .pearl-chip')?.getBoundingClientRect()
      if (known || !chip) return onDone()
      const width = document.documentElement.clientWidth, right = Math.max(12, width - chip.right)
      setAt({ top: chip.bottom + 12, right, arrow: width - right - (chip.left + chip.width / 2), place })
    }, 500)
    return () => clearTimeout(t)
  }, [at, ready, known, place])
  const over = !!at && (!calm || place !== at.place)
  useEffect(() => { if (over) onDone() }, [over])
  useEffect(() => {
    if (!at) return
    const t = setTimeout(onDone, TIP_MS)
    const tap = (e: PointerEvent) => { const r = box.current?.getBoundingClientRect(); if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) onDone() }
    document.addEventListener('pointerdown', tap)
    window.addEventListener('resize', onDone)
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', tap); window.removeEventListener('resize', onDone) }
  }, [at])
  return (
    <div role="status">
      {at && !over && <p className="pearl-tip" ref={box} style={{ top: at.top, right: at.right, '--arrow': `${at.arrow}px` } as CSSProperties}>Aquí están tus perlas</p>}
    </div>
  )
}

/** Respiro entre que aparece un premio y empieza a moverse lo de dentro */
export const START_MS = 150

/** Número que sube desde cero. */
export function CountUp({ to, ms = 1300 }: { to: number; ms?: number }) {
  const [n, setN] = useState(() => (calm() ? to : 0))
  useEffect(() => {
    if (calm()) return
    let raf = 0
    const t0 = performance.now() + START_MS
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
    }, START_MS)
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
