import { useEffect, useRef } from 'react'
import './boost.css'

/** Lo que sobresalen los rayos de la barra (px) */
const OUT = 14
/** Tiempo en el que salen rayos (ms) */
const BOLTS_MS = 3000
/** Lo que vive cada rayo y lo que tarda en salir el siguiente (ms). Nunca hay más de MAX a la vez. */
const LIFE = [420, 620] as const, NEXT = [220, 480] as const, MAX = 2
/** Ancho de cada franja (px) y cada cuánto avanzan todas un puesto (ms): a saltos, como una animación impresa */
const STRIPE = 8, STEP_MS = 220
/** El lienzo se repinta como mucho a este ritmo (ms) */
const FRAME_MS = 32
/** Cada cuánto se mira si algo tapa la barra (una ventana, un test o la pantalla de inicio) */
const LOOK_MS = 300
/** Cerca del verde de siempre (--xp-bar, #58a618): el X2 tira un poco a azulado y el X3, a lima. `dots`: los dos tonos de sus franjas sueltas, azules o lilas, como su bebida */
const COLORS = {
  2: { glow: '52, 178, 110', core: '232, 255, 236', from: [122, 196, 88], to: [48, 144, 70], dots: ['#5fb0d2', '#8accdf'] },
  3: { glow: '178, 214, 48', core: '252, 255, 224', from: [166, 208, 66], to: [76, 152, 24], dots: ['#a98bd3', '#c6b0e2'] },
}
/** Dónde van las franjas sueltas en cada onda, de 0 a 1: cambia de una a la siguiente, para que no parezcan un patrón */
const DOTS = [[.2, .65], [.35, .85], [.1, .5, .75]]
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
interface Stroke { line: Point[]; born: number; life: number }

/** Un rayo de un punto a otro de lo lleno; a veces una de sus puntas asoma por el borde de la barra */
function makeBolt({ x, y, w, h, fill }: Bar, now: number): Stroke {
  // Con la barra casi vacía ocupa al menos un trozo, para que se vea
  const room = Math.max(fill, Math.min(w, 26)), len = Math.min(room, rnd(45, 70), Math.max(18, room * rnd(.6, .95)))
  const a = x + rnd(0, room - len), edge = () => (Math.random() < .5 ? y - rnd(3, 6) : y + h + rnd(3, 6)), inside = () => y + rnd(.25, .75) * h
  const out = Math.random()
  const line = bolt([a, out < .3 ? edge() : inside()], [a + len, out > .7 ? edge() : inside()], h * .4)
  return { line: Math.random() < .3 ? line.reverse() : line, born: now, life: rnd(...LIFE) }
}

/** El trozo de una línea entre dos puntos de su recorrido (0 a 1) */
function slice(line: Point[], from: number, to: number): Point[] {
  const n = line.length - 1, at = (u: number): Point => { const i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f] }
  return [at(from), ...line.filter((_, i) => i / n > from && i / n < to), at(to)]
}

/** Tinta plana de cada franja de tres ondas seguidas: cada una se oscurece poco a poco hacia la derecha y vuelve al claro en unas pocas, con alguna franja suelta de otro color */
function makeInks({ from, to, dots }: { from: number[]; to: number[]; dots: string[] }, n: number): string[] {
  const back = Math.round(n / 5), top = n - 1 - back
  const wave = Array.from({ length: n }, (_, i) => {
    const t = i <= top ? i / top : 1 - (i - top) / (back + 1)
    return `rgb(${from.map((v, k) => Math.round(v + (to[k] - v) * t)).join(', ')})`
  })
  return DOTS.flatMap((at, w) => { const inks = [...wave]; at.forEach((a, i) => { inks[Math.floor(a * n)] = dots[(w + i) % 2] }); return inks })
}

/**
 * La barra de nivel con un X2 o un X3 activo: la primera vez que se ve en cada sección (`place`) la recorren unos pocos rayos finos durante 3 segundos y, después, avanzan hacia la derecha unas franjas verticales de color plano, de claro a oscuro.
 * Va en el mismo contenedor que la barra (.bar) y se dibuja encima. Se para si la barra no está a la vista; con «reducir movimiento» las franjas se quedan quietas y no hay rayos.
 */
export function BoostFx({ boost, place }: { boost: 2 | 3; place: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = ref.current!, box = canvas.parentElement!, bar = box.querySelector<HTMLElement>('.bar')!, level = bar.firstElementChild as HTMLElement
    const c = canvas.getContext('2d')!, color = COLORS[boost]
    let frame = 0, look = 0, last = 0, begun = 0, shaped = 0, strokes: Stroke[] = [], size: Bar, inks: string[] = [], painted = ''

    /** Coloca el lienzo sobre la barra, con sitio alrededor para los rayos */
    const fit = () => {
      const a = bar.getBoundingClientRect(), b = box.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1)
      const w = a.width + OUT * 2, h = a.height + OUT * 2
      Object.assign(canvas.style, { left: `${a.left - b.left - OUT}px`, top: `${a.top - b.top - OUT}px`, width: `${w}px`, height: `${h}px` })
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      c.scale(dpr, dpr)
      size = { x: OUT + bar.clientLeft, y: OUT + bar.clientTop, w: bar.clientWidth, h: bar.clientHeight, fill: 0 }
      // Una onda ocupa la barra pequeña entera; en las largas se repite, para que cada franja se distinga de la de al lado
      inks = makeInks(color, Math.round(Math.min(14, Math.max(10, bar.clientWidth / STRIPE))))
      painted = ''
    }
    const covered = () => {
      const r = bar.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return !!document.getElementById('splash') || !top || !box.contains(top)
    }

    /** Las franjas, dentro de lo lleno */
    const drawStripes = (step: number) => {
      const { x, y, h, fill } = size, n = inks.length
      for (let i = 0; i * STRIPE < fill; i++) {
        c.fillStyle = inks[(((i - step) % n) + n) % n]
        c.fillRect(x + i * STRIPE, y, Math.min(STRIPE, fill - i * STRIPE), h)
      }
    }

    /** Cada rayo nace en una punta, avanza hasta la otra y se apaga desde donde empezó; las dos puntas acaban afiladas */
    const drawBolts = (now: number) => {
      strokes = strokes.filter((s) => now - s.born < s.life)
      if (now >= shaped && strokes.length < MAX && now - begun < BOLTS_MS - LIFE[1]) { strokes.push(makeBolt(size, now)); shaped = now + rnd(...NEXT) }
      for (const s of strokes) {
        const t = (now - s.born) / s.life, head = Math.min(1, t / .55), tail = Math.max(0, (t - .4) / .6)
        if (head - tail < .02) continue
        const line = slice(s.line, tail, head), last = line.length - 1
        const alpha = Math.min(1, (1 - t) / .3)
        // De fuera a dentro: resplandor suave, color y el centro claro
        for (const [width, ink] of [[4.5, `rgba(${color.glow}, ${.13 * alpha})`], [2.1, `rgba(${color.glow}, ${.5 * alpha})`], [1.1, `rgba(${color.core}, ${.95 * alpha})`]] as const) {
          const up: Point[] = [], down: Point[] = []
          line.forEach(([px, py], i) => {
            const a = line[Math.max(0, i - 1)], b = line[Math.min(last, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
            const half = (width / 2) * Math.sin((Math.PI * i) / last) ** .6, nx = (-(b[1] - a[1]) / d) * half, ny = ((b[0] - a[0]) / d) * half
            up.push([px + nx, py + ny]); down.unshift([px - nx, py - ny])
          })
          c.fillStyle = ink
          c.beginPath(); [...up, ...down].forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill()
        }
      }
    }

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      if (now - last < FRAME_MS - 4) return
      last = now
      size.fill = Math.min(size.w, level.getBoundingClientRect().width)
      if (!still && !begun && !shown.has(place)) { shown.add(place); begun = now }
      const bolts = begun > 0 && now - begun < BOLTS_MS, step = still ? 0 : Math.floor(now / STEP_MS)
      // Sin rayos, solo se repinta cuando avanzan las franjas o cambia lo lleno
      const next = `${step}/${size.fill}/${bolts}`
      if (!bolts && next === painted) return
      painted = next
      c.clearRect(0, 0, canvas.width, canvas.height)
      drawStripes(step)
      if (bolts) drawBolts(now)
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
