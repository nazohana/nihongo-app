import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { FLOOR, giftOf, stepOf, WIDE, ZONES, type Point } from '../data/route'
import { ROUTE_TOPICS } from '../data/kanaRoute'
import { useBack } from '../lib/back'
import { giftAfter, pointAt, spread, stepsOf, toPath, wayOf, type Step } from '../lib/route'
import { TILES, tileBox, tileOf } from '../lib/routeArt'
import { playPrize, stopPrizes } from '../lib/sounds'
import { BOUNCE, StepCard, TURN } from '../views/Route'
import { OmamoriArt } from './LevelPath'
import './way-sheet.css'

/** Lo que dura cada paso, en ms, a la par que way-sheet.css: se acerca el mapa, se cierra la carta hecha (TURN, el de la Ruta), sale cada patita, avanza el verde y crece la carta */
const ZOOM = 1200, PAW = 150, GREEN = 900
/** Lo más que se espera a los dibujos */
const LOAD_MAX = 3000
/** Lo que mide una carta en pantalla, y qué parte del alto queda entre las dos */
const CARD = 88, GAP = .36
/** Entre patita y patita, y lo que se aparta cada una del camino, en el mapa */
const STRIDE = 27, ASIDE = 11

/** El último paso de la hoja */
const OPEN = 5

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Los mapas, uno encima de otro, con las alturas contadas desde el de la primera zona: lo que hay que sumar a las de cada uno */
const SHIFT = ZONES.reduce<number[]>((all, z, i) => [...all, i ? all[i - 1] - stepOf(z) : 0], [])
const shift = (i: number) => ([x, y]: Point): Point => [x, y + SHIFT[i]]
const zoneAt = (s: Step) => ZONES.findIndex((z) => z.topic === s.topic.id)
/** El camino de una zona, de abajo arriba */
const lineOf = (i: number) => wayOf(ZONES[i], ZONES[i + 1] ?? ZONES[i], !i).map(shift(i))
/** Dónde está una carta, contando desde el mapa de la primera zona. Los mismos sitios que en la Ruta (views/Route.tsx) */
function placeOf(s: Step): Point {
  const i = zoneAt(s)
  const topics = ROUTE_TOPICS, steps = stepsOf(s.topic, ZONES[i]), gate = i > 0 && !!giftAfter(topics.find((t) => t.id === ZONES[i - 1].topic)!)
  if (s.kind !== 'gift') return shift(i)(spread(wayOf(ZONES[i], ZONES[i + 1] ?? ZONES[i], !i), ZONES[i], steps.length, gate)[steps.findIndex((x) => x.id === s.id)])
  // El omamori va al otro lado del río, en el camino de la zona de encima
  const up = ZONES[i + 1], y = giftOf(up)
  return shift(i + 1)(pointAt(wayOf(up, up, false), y))
}

/** El tramo entre dos cartas y sus patitas, a un lado y a otro del camino. Vacío si la siguiente no va justo después */
function walkOf(from: Step, to: Step) {
  const a = placeOf(from), b = placeOf(to), i = zoneAt(from)
  if (b[1] >= a[1] || a[1] - b[1] > 900) return { a, b, line: [] as Point[], paws: [] as { at: Point; turn: number }[] }
  const all = [i, i + 1].filter((k) => k < ZONES.length).flatMap(lineOf).sort((p, q) => q[1] - p[1])
  const line = [a, ...all.filter(([, y]) => y < a[1] && y > b[1]), b]
  const paws: { at: Point; turn: number }[] = []
  let walked = 0, next = CARD * .72
  const long = line.slice(1).reduce((n, p, k) => n + Math.hypot(p[0] - line[k][0], p[1] - line[k][1]), 0)
  line.slice(1).forEach((p, k) => {
    const q = line[k], d = Math.hypot(p[0] - q[0], p[1] - q[1])
    for (; next <= walked + d && next < long - CARD * .78; next += STRIDE) {
      const t = (next - walked) / d, [dx, dy] = [(p[0] - q[0]) / d, (p[1] - q[1]) / d], side = paws.length % 2 ? ASIDE : -ASIDE
      paws.push({ at: [q[0] + (p[0] - q[0]) * t - dy * side, q[1] + (p[1] - q[1]) * t + dx * side], turn: (Math.atan2(dx, -dy) * 180) / Math.PI })
    }
    walked += d
  })
  return { a, b, line, paws }
}

/** Huella de gato, con los dedos hacia arriba */
const PAW_ART = 'M0 -1C4.2 -1 8 3.4 8 6.8C8 9.8 5 10 0 10S-8 9.8 -8 6.8C-8 3.4 -4.2 -1 0 -1ZM-9.2 -1.6a2.5 3.3 -25 1 0 .1 0ZM-3.6 -5.4a2.7 3.6 -8 1 0 .1 0ZM3.6 -5.4a2.7 3.6 8 1 0 .1 0ZM9.2 -1.6a2.5 3.3 25 1 0 .1 0Z'

/** Lo que se ve lleno del marco de la carta hecha antes de cerrarse: todo menos la última actividad */
const LAST = { done: 7, total: 8 }

/** Una carta, la misma que en la Ruta, sin su nota. Aquí no se toca */
function Card({ step, at, look }: { step: Step; at: Point; look: 'last' | 'turn' | 'done' | 'shut' | 'open' }) {
  const open = look === 'open', past = look === 'done' || look === 'turn'
  return (
    <div className={`way-card ${look === 'shut' ? 'is-wait' : ''}`} style={{ left: at[0], top: at[1] }} inert aria-hidden>
      {step.kind === 'gift' ? (
        <div className={`step is-gift ${open ? 'ready now is-grow' : ''}`}>
          <span className="step-tile"><OmamoriArt className="gift-art" color="azul" /></span>
          <span className="step-name">{step.name}</span>
        </div>
      ) : <StepCard step={step} ok={past} past={past} now={open || look === 'last'} part={look === 'last' || look === 'turn' ? LAST : undefined} move={open ? 'is-grow' : look === 'turn' ? 'is-turn' : ''} />}
    </div>
  )
}

/**
 * «En ruta», en los Reels: al superar una carta, el mapa se acerca al tramo entre ella y la siguiente. Su marco se cierra igual que en la Ruta, pero sin nota. Unas patitas de gato lo recorren, detrás avanza el verde y la carta nueva pasa de sepia a color.
 * El mapa de la Ruta hace luego su propia animación, sin patitas. Un toque antes de acabar lleva al final.
 */
export function PathSheet({ from, to, onClose }: { from: Step; to: Step; onClose: () => void }) {
  const { a, b, line, paws } = useMemo(() => walkOf(from, to), [])
  /** 0: el mapa de lejos; 1: se acerca; 2: se cierra la carta hecha; 3: salen las patitas; 4: avanza el verde; 5: desbloqueada */
  const [phase, setPhase] = useState(calm() ? OPEN : 0)
  const box = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null)
  // Los dibujos de las cartas: sin la marca, route.css los da por no llegados
  useEffect(() => world.current!.querySelectorAll<HTMLElement>('img').forEach((x) => { x.dataset.in = '' }), [])
  const timers = useRef<number[]>([]), opened = useRef(Date.now()), done = phase === OPEN
  const [size, setSize] = useState(() => ({ w: innerWidth, h: innerHeight }))
  useEffect(() => { const on = () => setSize({ w: innerWidth, h: innerHeight }); addEventListener('resize', on); return () => removeEventListener('resize', on) }, [])

  const { w, h } = size, near = Math.max(w / WIDE, line.length ? Math.min(1.5, (h * GAP) / (a[1] - b[1])) : 1), far = Math.max(w / WIDE, near * .5)
  const mid: Point = line.length ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : b
  const low = ZONES[0].tall - FLOOR
  /** Lo que se ve, con el tramo algo por encima del medio: debajo va el texto */
  const view = (s: number) => ({ x: Math.min(WIDE - w / s, Math.max(0, mid[0] - w / s / 2)), y: Math.min(low - h / s, mid[1] - (h * .38) / s), s })
  const { x, y, s } = view(phase ? near : far), start = view(far)
  /** Solo los trozos de mapa que se ven */
  const tiles = useMemo(() => ZONES.flatMap((zone, i) => Array.from({ length: TILES }, (_, k) => ({ zone, i, k, top: SHIFT[i] + (k / TILES) * zone.tall, tall: zone.tall / TILES }))).filter((t) => t.top < start.y + h / far + 40 && t.top + t.tall > start.y - 40), [w, h])

  useEffect(() => {
    if (done) return
    let on = true
    const wait = (ms: number, run: () => void) => { timers.current.push(window.setTimeout(run, ms)) }
    const go = () => {
      if (!on) return
      on = false
      const turn = 250 + ZOOM * .85, walk = turn + TURN, green = walk + paws.length * PAW + 350
      wait(250, () => setPhase(1))
      wait(turn, () => setPhase(2))
      // Suena al rebotar, como en la Ruta
      wait(turn + BOUNCE, () => playPrize('encoge'))
      if (line.length) { wait(walk, () => setPhase(3)); wait(green, () => setPhase(4)) }
      wait(line.length ? green + GREEN : walk, () => setPhase(OPEN))
    }
    void Promise.all([...world.current!.querySelectorAll('img')].map((img) => img.decode().catch(() => undefined))).then(go)
    wait(LOAD_MAX, go)
    return () => { on = false; timers.current.forEach(clearTimeout) }
  }, [])
  useEffect(() => { if (done) { opened.current = Date.now(); if (!calm()) playPrize('crece'); btn.current?.focus({ preventScroll: true }) } }, [done])
  useEffect(() => stopPrizes, [])
  const next = useCallback(() => {
    if (Date.now() - opened.current < 500) return
    if (done) onClose()
    else { timers.current.forEach(clearTimeout); setPhase(OPEN) }
  }, [done, onClose])
  useBack(true, next)

  const zone = ZONES[zoneAt(to)], gift = to.kind === 'gift', top = line.length ? b[1] : 0, tall = line.length ? a[1] - b[1] : 0
  const svg = (inside: ReactNode, className: string) => <svg className={`way-line ${className}`} style={{ top, height: tall }} viewBox={`0 ${top} ${WIDE} ${tall}`} aria-hidden>{inside}</svg>
  return (
    <div className={`way-sheet phase-${phase}`} role="dialog" aria-modal="true" aria-label={done ? 'Módulo desbloqueado' : 'Avanzas en la Ruta'} ref={box} onClick={done ? undefined : next}>
      <div className="way-world" ref={world} style={{ width: WIDE, transform: `scale(${s}) translate(${-x}px, ${-y}px)`, '--big': `${CARD / near}px`, '--zoom': 1.12 / near } as CSSProperties}>
        {ZONES.map((z, i) => {
          const mine = tiles.filter((t) => t.i === i)
          return mine.length > 0 && <div key={z.id} className="way-land" style={{ top: SHIFT[i], height: z.tall }}>{mine.map(({ k }) => <img key={k} style={tileBox(k, z)} src={tileOf(z.id, k)} alt="" />)}</div>
        })}
        {[...new Set(tiles.map((t) => t.i))].map((i) => { const l = lineOf(i), ys = l.map((p) => p[1]), t0 = Math.min(...ys), t1 = Math.max(...ys); return <svg key={i} className="way-line" style={{ top: t0, height: t1 - t0 }} viewBox={`0 ${t0} ${WIDE} ${t1 - t0}`} aria-hidden><path className="todo" d={toPath(l)} />{t1 > a[1] && <path className="green" d={toPath([...l.filter((p) => p[1] > a[1]), ...(t0 < a[1] ? [a] : [])])} />}</svg> })}
        {line.length > 0 && svg(paws.map(({ at, turn }, k) => <g key={k} transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${turn.toFixed(1)})`}><path className="paw" d={PAW_ART} style={{ animationDelay: `${k * PAW}ms` }} /></g>), 'paws')}
        {line.length > 0 && svg(<path className="green" d={toPath(line)} />, 'advance')}
        <Card step={from} at={a} look={phase < 2 ? 'last' : phase === 2 ? 'turn' : 'done'} />
        <Card step={to} at={b} look={done ? 'open' : 'shut'} />
      </div>
      <div className="way-end">
        <div role="status">{done && <><h2>{gift ? '¡Omamori desbloqueado!' : '¡Módulo desbloqueado!'}</h2><p>{gift ? zone.name : `${zone.name} · ${to.name}`}</p></>}</div>
        <button ref={btn} className="btn primary wide" inert={!done} onClick={next}>Continúa tu camino</button>
      </div>
    </div>
  )
}
