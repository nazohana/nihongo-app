import { useEffect, useRef } from 'react'
import './boost.css'

/** Lo que sobresalen los rayos de la barra (px) */
const OUT = 14
/** Duración de los rayos y de su final, en el que se apagan (ms) */
const BOLTS_MS = 3000, FADE_MS = 500
/** Un rayo cambia de forma cada tanto, y el lienzo se repinta como mucho a este ritmo (ms) */
const SHAPE_MS = 80, FRAME_MS = 32
/** Cada cuánto se mira si algo tapa la barra (una ventana, un test o la pantalla de inicio) */
const LOOK_MS = 300
const COLORS = {
  2: { glow: '38, 132, 255', core: '214, 246, 255', light: '150, 236, 255' },
  3: { glow: '150, 62, 255', core: '246, 228, 255', light: '240, 190, 255' },
}
/** Secciones en las que ya han salido los rayos desde que se abrió la app */
const shown = new Set<string>()

type Point = [x: number, y: number]
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** Línea quebrada de un punto a otro: parte cada tramo por la mitad y desvía ese punto, cada vez menos */
function bolt(from: Point, to: Point, sway: number): Point[] {
  let line = [from, to]
  for (let s = sway; line.length < 18 && s > .5; s *= .55) {
    line = line.flatMap((p, i): Point[] => {
      if (!i) return [p]
      const q = line[i - 1]
      return [[(p[0] + q[0]) / 2 + rnd(-s, s) * .6, (p[1] + q[1]) / 2 + rnd(-s, s)], p]
    })
  }
  return line
}

interface Bar { x: number; y: number; w: number; h: number; /** Ancho lleno */ fill: number }
interface Stroke { line: Point[]; size: number }

/** Dos rayos a lo largo de lo lleno, con ramas que saltan por los bordes de la barra */
function makeBolts({ x, y, w, h, fill }: Bar): Stroke[] {
  // Con la barra casi vacía recorren al menos un trozo, para que se vean
  const len = Math.max(fill, Math.min(w, 26)), mid = y + h / 2, out: Stroke[] = []
  for (const size of [1, .7]) {
    const main = bolt([x, mid + rnd(-h, h) * .3], [x + len, mid + rnd(-h, h) * .4], h * .75)
    out.push({ line: main, size })
    const branches = Math.min(5, 1 + Math.round(len / 45))
    for (let i = 0; i < branches; i++) {
      const from = main[Math.floor(rnd(1, main.length - 1))], up = Math.random() < .5 ? -1 : 1
      const to: Point = [from[0] + rnd(5, 18) * (Math.random() < .35 ? -1 : 1), up < 0 ? y - rnd(3, OUT - 4) : y + h + rnd(3, OUT - 4)]
      out.push({ line: bolt(from, to, 5), size: size * .6 })
    }
  }
  return out
}

interface Mote { x: number; y: number; r: number; speed: number; phase: number }
const makeMotes = (n: number): Mote[] => Array.from({ length: n }, () => ({ x: Math.random(), y: rnd(.12, .88), r: rnd(.5, 1.25), speed: rnd(5, 13), phase: rnd(0, 7) }))

/**
 * La barra de nivel con un X2 o un X3 activo: la primera vez que se ve en cada sección (`place`) la recorren rayos durante 3 segundos y, después, se mueve su degradado con partículas de luz.
 * Va en el mismo contenedor que la barra (.bar) y se dibuja encima. Se para si la barra no está a la vista; con «reducir movimiento» queda solo el degradado fijo (boost.css).
 */
export function BoostFx({ boost, place }: { boost: 2 | 3; place: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current!, box = canvas.parentElement!, bar = box.querySelector<HTMLElement>('.bar')!, level = bar.firstElementChild as HTMLElement
    const c = canvas.getContext('2d')!, color = COLORS[boost]
    let frame = 0, look = 0, last = 0, begun = 0, shaped = 0, strokes: Stroke[] = [], size: Bar, motes: Mote[] = []

    /** Coloca el lienzo sobre la barra, con sitio alrededor para los rayos */
    const fit = () => {
      const a = bar.getBoundingClientRect(), b = box.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1)
      const w = a.width + OUT * 2, h = a.height + OUT * 2
      Object.assign(canvas.style, { left: `${a.left - b.left - OUT}px`, top: `${a.top - b.top - OUT}px`, width: `${w}px`, height: `${h}px` })
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      c.scale(dpr, dpr)
      size = { x: OUT + bar.clientLeft, y: OUT + bar.clientTop, w: bar.clientWidth, h: bar.clientHeight, fill: 0 }
      motes = makeMotes(Math.round(Math.min(26, 5 + bar.clientWidth / 9)))
    }
    const covered = () => {
      const r = bar.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return !!document.getElementById('splash') || !top || !box.contains(top)
    }

    /** El degradado que avanza y las partículas, dentro de lo lleno */
    const drawFlow = (now: number, dt: number, alpha: number) => {
      const { x, y, h, fill } = size
      if (fill < 1) return
      c.save()
      c.beginPath(); c.rect(x, y, fill, h); c.clip()
      // Dos ondas de luz que se cruzan a distinto paso
      for (const [wide, time, light] of [[.9, 3600, .5], [.5, 2300, .28]]) {
        const w = Math.max(30, fill * wide), at = x - w + ((now / time) % 1) * (fill + w)
        const g = c.createLinearGradient(at, 0, at + w, 0)
        g.addColorStop(0, `rgba(${color.light}, 0)`); g.addColorStop(.5, `rgba(${color.light}, ${light * alpha})`); g.addColorStop(1, `rgba(${color.light}, 0)`)
        c.fillStyle = g; c.fillRect(x, y, fill, h)
      }
      for (const m of motes) {
        m.x += (m.speed * dt) / 1000 / size.w
        if (m.x > fill / size.w) { m.x = 0; m.y = rnd(.12, .88) }
        const px = x + m.x * size.w, py = y + (m.y + Math.sin(now / 900 + m.phase) * .1) * h, on = (.55 + .45 * Math.sin(now / 420 + m.phase * 3)) * alpha
        c.fillStyle = `rgba(${color.light}, ${on * .4})`; c.beginPath(); c.arc(px, py, m.r * 2.3, 0, 7); c.fill()
        c.fillStyle = `rgba(255, 255, 255, ${on})`; c.beginPath(); c.arc(px, py, m.r, 0, 7); c.fill()
      }
      c.restore()
    }

    const drawBolts = (now: number, alpha: number) => {
      if (now - shaped > SHAPE_MS) { shaped = now; strokes = makeBolts(size) }
      const flash = alpha * rnd(.75, 1)
      c.lineCap = c.lineJoin = 'round'
      // De fuera a dentro: resplandor ancho, resplandor y el centro casi blanco
      for (const [width, ink] of [[7, `rgba(${color.glow}, ${.2 * flash})`], [3.6, `rgba(${color.glow}, ${.75 * flash})`], [1.3, `rgba(${color.core}, ${flash})`]] as const) {
        c.strokeStyle = ink
        for (const s of strokes) {
          c.lineWidth = width * s.size
          c.beginPath(); s.line.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke()
        }
      }
    }

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      const dt = now - last
      if (dt < FRAME_MS - 4) return
      last = now
      size.fill = Math.min(size.w, level.getBoundingClientRect().width)
      if (!begun && !shown.has(place)) { shown.add(place); begun = now }
      const t = begun ? now - begun : BOLTS_MS
      c.clearRect(0, 0, canvas.width, canvas.height)
      const fading = Math.min(1, Math.max(0, (t - BOLTS_MS + FADE_MS) / FADE_MS))
      drawFlow(now, Math.min(dt, 100), .35 + .65 * fading)
      if (fading < 1) drawBolts(now, 1 - fading)
    }
    const stop = () => { cancelAnimationFrame(frame); frame = 0 }
    const check = () => { if (covered()) stop(); else if (!frame) { fit(); frame = requestAnimationFrame(draw) } }

    const seen = new IntersectionObserver(([e]) => {
      clearInterval(look)
      if (e.isIntersecting) { check(); look = window.setInterval(check, LOOK_MS) } else stop()
    })
    const sized = new ResizeObserver(() => { if (frame) fit() })
    seen.observe(bar); sized.observe(bar)
    return () => { stop(); clearInterval(look); seen.disconnect(); sized.disconnect(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height) }
  }, [boost, place])
  return <canvas ref={ref} className="boost-fx" width={0} height={0} aria-hidden />
}
