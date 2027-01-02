import { isSlow } from '../lib/net'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { OmamoriArt } from '../components/LevelPath'
import { ToriiArt } from '../components/ToriiArt'
import { showSnack } from '../components/Snackbar'
import { Badge, Grade, Icon } from '../components/ui'
import { crestOf, FLOOR, giftOf, OVER, stepOf, WIDE, ZONES, type Point, type Season, type Zone } from '../data/route'
import { ROUTE_TOPICS, routeNo } from '../data/kanaRoute'
import { useBack } from '../lib/back'
import { weekOf } from '../lib/badges'
import { isMoreDone, moreSpec } from '../lib/extras'
import { DONE_PCT, testName } from '../lib/lesson'
import { lessonKey } from '../lib/modules'
import { claimTopicOmamori } from '../lib/pearls'
import { canOpen, currentTopic, giftAfter, isDone, isOpen, nextIn, openRoutes, opensAt, pointAt, pointNow, practice, spread, stepsOf, testOf, toPath, toriiIn, wayOf, type Step } from '../lib/route'
import { playPrize } from '../lib/sounds'
import { getState, useStore, type State } from '../lib/store'
import { shareOf } from '../lib/cardProgress'
import { artOf, fitOf, isPhone, loadRest, TILES, sideOf, tileBox, tileOf } from '../lib/routeArt'
import { hasTorii, toriiId, toriiNo } from '../lib/torii'
import { MapGrey } from '../components/MapGrey'
import { SkipAhead } from '../components/SkipAhead'
import { useToday } from '../lib/today'
import type { Subtopic, Topic } from '../lib/types'
import { useLefts } from '../lib/unfinished'
import { SubtopicView, TopicView } from './Topics'
import { lessonPrices } from '../lib/locks'
import { firstHop, hopped } from '../lib/windows'
import { useView } from '../lib/usage'
import './route.css'

const zoneOf = (t: Topic) => ZONES.find((z) => z.topic === t.id)!
/** Sitio de un punto del dibujo, en % */
/** El sitio de una carta. Lo que está más arriba va por encima: así su pergamino pisa la carta de debajo, y nunca al revés */
const spot = ([x, y]: Point, { tall }: Zone): CSSProperties => ({ left: `${(x / WIDE) * 100}%`, top: `${(y / tall) * 100}%`, zIndex: Math.round(tall - y) })
const animal = (z: Zone) => `./ruta/a-${z.animal}.webp`

/** Dónde se entra al camino: una zona y, al volver de una lección, su punto */
interface Place { topic: Topic; step?: string }

/** Pestaña «Ruta»: los temas del N5 como un viaje por Japón. Se abre en la zona en la que se está: el camino va de abajo arriba, con un punto por subtema y el test al final de cada zona. `paused`: hay un test abierto encima. */
export function RouteTab({ start, home, open, paused }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; paused: boolean }) {
  const topics = ROUTE_TOPICS
  /** La zona en la que se está o, sin nada pendiente, la última abierta */
  const now = () => { const s = getState(); return currentTopic(s) ?? openRoutes(s).slice(-1)[0] }
  /** Por dónde se entra al camino. `n` cambia al volver a entrar */
  const [at, setAt] = useState<Place & { n: number }>(() => ({ topic: now(), n: 0 }))
  const [info, setInfo] = useState(false)
  const [sub, setSub] = useState<Subtopic | null>(null)
  /** Lo que enseñaba el mapa la última vez que se vio: aunque se vuelva a montar, desde ahí se anima el avance */
  const held = useRef(getState())
  const show = (topic = now()) => { setAt(({ n }) => ({ topic, n: n + 1 })); setInfo(false); setSub(null) }
  // Al tocar otra vez su pestaña se vuelve a donde toca
  useEffect(() => { if (home) show() }, [home])
  useEffect(() => { if (open) show(topics.find((t) => t.id === open.id)) }, [open])
  useView(info, 'Ruta', 'Tema')
  useView(!!sub, 'Ruta', 'Lección')
  useBack(info, () => setInfo(false))
  useBack(!!sub, () => setSub(null))
  /** Al salir del test se vuelve al camino, para ver cómo avanza */
  const begin: StartQuiz = (spec) => { setSub(null); setInfo(false); start(spec) }

  if (sub) return <SubtopicView topic={at.topic} sub={sub} start={begin} onBack={() => setSub(null)} />
  if (info) return <TopicView topic={at.topic} start={begin} onBack={() => setInfo(false)} onSub={setSub} />
  return <Trip key={at.n} held={held} at={at} start={start} paused={paused} onInfo={(topic) => { setAt({ topic, n: at.n }); setInfo(true) }} onSub={(topic, s) => { setAt({ topic, step: s.id, n: at.n }); setSub(s) }} />
}

/** Lo que se va a estudiar, con el nombre que lleva su carta en el mapa */
const goLabel = ({ kind, name }: Step) => ({ vocab: 'Practicar vocabulario', grammar: `Practicar «${name}»`, kana: `Aprender «${name}»`, test: `Hacer ${name.replace('T', 't')}`, torii: name, gift: 'Abrir el omamori' })[kind]

/** Cuántos mapas caben a cada lado del mapa, contando el que se corta: ninguno en el móvil. 620: su ancho máximo (route.css) */
const sidesNow = () => (isPhone() ? 0 : Math.max(0, Math.ceil((innerWidth - 620) / 1240)))
function useSides() {
  const [n, setN] = useState(sidesNow)
  useEffect(() => { const on = () => setN(sidesNow()); addEventListener('resize', on); return () => removeEventListener('resize', on) }, [])
  return n
}
/** El paisaje a los lados de un dibujo, hasta el borde de la pantalla: a partir del segundo, el mismo en espejo, uno sí y otro no. `same`: el dibujo no tiene lados propios y se repite él */
const Sides = ({ n, of, same, className = '' }: { n: number; of: string; same?: boolean; className?: string }) => (
  <>{(['izq', 'der'] as const).flatMap((side) => Array.from({ length: n }, (_, k) => (
    <img key={side + k} className={`side ${className}`} loading="lazy" src={same ? `./ruta/${of}.webp` : sideOf(of, side)} alt="" draggable={false}
      style={{ left: `calc(${side === 'izq' ? '-' : ''}${(k + 1) * 100}% ${side === 'izq' ? '+' : '-'} ${k + 1}px)`, transform: (k % 2 === 1) !== !!same ? 'scaleX(-1)' : undefined }} />
  )))}</>
)

/** El botón que sigue la ruta, flotando sobre el mapa. `where`: de qué ruta es, para quien no ve. `lost`: la carta que toca no se ve, y sale encima un botón pequeño que lleva a ella */
const Go = ({ label, where, onClick, lost, onBack }: { label: string; where?: string; onClick: () => void; lost?: boolean; onBack?: () => void }) => (
  <div className="route-go">
    {onBack && <button className={`route-back ${lost ? 'on' : ''}`} onClick={onBack} aria-label="Volver a donde vas en la Ruta"><i /></button>}
    <button className="btn primary wide" onClick={onClick} aria-label={where && `${label}, ${where}`}>{label}</button>
  </div>
)

/** El camino en el dibujo de abajo del todo (ruta/pie.webp): de las nubes, que tapan su principio, al puente */
const FROM_CLOUDS = `M${WIDE / 2} ${WIDE * .72}V0`

/** Dónde está el río en el mapa de una zona, contando desde abajo: al pasarlo, o al pasar el omamori si lo hay, su barra sustituye a la de la anterior */
const RIVER = 115
const edge = (z: Zone, gift: boolean) => (gift ? z.tall - giftOf(z) + 110 : RIVER)

/** Un punto del mapa de encima que va antes de su primera carta, con las alturas del de debajo */
const beyond = (above: Zone, at: (z: Zone) => number): Point => { const [x, y] = pointAt(wayOf(above, above, false), at(above)); return [x, y - stepOf(above)] }

/** Lo que enseña el mapa: con qué progreso, en qué carta se está y, mientras se avanza, por qué paso va y de qué carta se sale. `first`, `lands` y `ms`: desde qué mapa, cuántos cruza el camino y en cuánto */
interface View { s: State; at?: Step; phase?: 'turn' | 'walk' | 'grow'; from?: Step; first?: number; lands?: number; ms?: number }
/** Lo que dura cada paso, en ms, a la par que route.css: BOUNCE es cuándo rebota la carta dentro de TURN */
/** Lo que se espera a los dibujos antes de enseñar el gris, en ms: si llegan antes, no se ve */
const SLOW = 250
export const TURN = 2050, BOUNCE = 1200
const WALK = 1100, GROW = 1150

/** El círculo del progreso, desde arriba, y su largo: conocido y sin pathLength, que en el iPad fallaba. IN: dentro del marco. OUT: por fuera del canto */
const loop = (r: number) => ({ d: `M50 ${50 - r}A${r} ${r} 0 0 1 50 ${50 + r}A${r} ${r} 0 0 1 50 ${50 - r}`, long: 2 * Math.PI * r })
const IN = loop(44.75), OUT = loop(45.95)
/** Lo que dura el llenado de la entrada, en ms, a la par que route.css */
const FILL = 2000, FILLED = 'ruta/progreso'
/** Si ya se ha visto llenarse desde que se abrió la app */
let filled = false
const wasFilled = () => filled && hopped(FILLED)
/**
 * El progreso de una carta, en verde, que la rodea desde arriba según las actividades hechas de su test: `to`, de 0 a 1. Con `hold` se queda como estaba, para que se vea avanzar al volver al mapa; `from`, por dónde va al montarse.
 * `shine`: medio segundo antes de acabar de llenarse, y luego cada 8 segundos, lo recorre, siguiendo la curva, un brillo de dos franjas recortado con el propio trazo. `fill`: al cambiar, se vacía y se vuelve a llenar; con -1, espera vacío. `out`: el de la que toca, por fuera y encima del carril, que late con él
 */
const Ring = ({ to, hold, from = to, shine, fill, out }: { to: number; hold?: boolean; from?: number; shine?: boolean; fill?: number; out?: boolean }) => {
  const line = out ? OUT : IN
  const [now, setNow] = useState(from), [mode, setMode] = useState(''), id = useId().replace(/\W/g, ''), filling = useRef(false)
  useEffect(() => {
    if (hold) return
    const id = setTimeout(() => { if (!filling.current) setNow(to) }, to === now ? 0 : 60)
    return () => clearTimeout(id)
  }, [to, hold])
  useLayoutEffect(() => {
    if (!fill || fill < 0 || !to) return
    filling.current = true
    setNow(0); setMode('is-empty')
    const go = setTimeout(() => { setNow(to); setMode('is-fill') }, 250), end = setTimeout(() => { filling.current = false; setMode('') }, 250 + FILL)
    return () => { clearTimeout(go); clearTimeout(end); filling.current = false; setNow(to); setMode('') }
  }, [fill])
  const path = <path d={line.d} style={{ strokeDasharray: `${line.long} 400`, strokeDashoffset: line.long * (1 - (fill === -1 ? 0 : now)), '--to': `${line.long * (1 - to)}px` } as CSSProperties} />
  return (
    <svg className={`step-ring ${out ? 'is-out' : ''} ${mode}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{out && <path className="ring-track" d={line.d} />}{(now > 0 || to > 0) && <>
      {path}
      {shine && fill !== -1 && <><mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">{path}</mask><g mask={`url(#${id})`}><g key={fill} className="ring-shine"><g transform="rotate(20 50 3.6)"><path d="M44 -6V13" /><path className="wide" d="M53 -6V13" /></g></g></g></>}
    </>}</svg>
  )
}

/** En cuántas tiras se corta el pergamino que ondula: los dos rollos, enteros, y el papel entre ellos */
const STRIPS = 14
/**
 * El nombre de la carta que toca, en su pergamino, que flota y ondula como si le diera el aire. Es el mismo pergamino repetido, y cada copia enseña una tira que sube y baja un poco después que la de su izquierda.
 * Así solo se mueven transformaciones, que no cuestan nada en el móvil. `--u`: dónde cae la tira, de 0 a 1. `--len`: el ancho, para que se incline lo justo y case con sus vecinas
 */
const AirName = ({ name }: { name: string }) => {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => { const e = ref.current; if (e?.offsetWidth) e.style.setProperty('--len', `${e.offsetWidth}`) }, [name])
  return (
    <span className="step-name is-airy" ref={ref}>{name}
      <span className="step-air" aria-hidden>{Array.from({ length: STRIPS }, (_, i) => <span key={i} className={i === 0 ? 'is-left' : i === STRIPS - 1 ? 'is-right' : ''} style={{ '--i': i - 1, '--u': i === 0 ? .06 : i === STRIPS - 1 ? .94 : .1 + .8 * (i - .5) / (STRIPS - 2) } as CSSProperties}>{name}</span>)}</span>
    </span>
  )
}

/** El candado de lo que aún no se puede abrir, arriba a la derecha de la carta */
const Shut = () => <span className="step-lock" aria-hidden><Icon name="lock" size={16} /></span>

/**
 * Una carta del camino: su dibujo, su marco y su nombre. Va dentro de algo con la clase `page route`, que le da su tamaño (--big).
 * `ok`: aprobada. `past`: queda atrás, en sepia y con el marco verde. `now`: la que toca, a color. `own`: desbloqueada con perlas. `move`: 'is-turn' al superarla o 'is-grow' al llegar a ella. `part`: lo que lleva hecho; con `hold`, el marco espera para moverse, y `fill` lo vuelve a llenar (Ring). Sin `pct` no sale la nota. `shut`: bloqueada, con su candado
 */
export const StepCard = ({ step: s, ok, past, now, own, move = '', part, hold, fill, pct, shut, onClick, children }: { step: Step; ok?: boolean; past?: boolean; now?: boolean; own?: boolean; move?: string; part?: { done: number; total: number }; hold?: boolean; fill?: number; pct?: number; shut?: boolean; onClick?: () => void; children?: ReactNode }) => (
  <button className={`step is-${s.kind === 'test' && past ? 'exam' : s.kind} ${past ? 'done' : ''} ${ok && s.kind === 'test' ? 'is-passed' : ''} ${own ? 'is-own' : ''} ${shut ? 'is-shut' : ''} ${now ? 'now' : ''} ${move}`} onClick={onClick} aria-label={`${s.name}${ok ? ', superado' : now ? ', te toca' : past ? ', sin hacer' : own ? ', desbloqueada' : shut ? ', bloqueada' : ''}${part ? `, llevas ${part.done} de ${part.total} actividades` : ''}`}>
    <span className="step-tile" style={fitOf(s) as CSSProperties}>{(!past || move === 'is-turn') && <Ring from={part && part.done / part.total} to={move === 'is-turn' ? 1 : part ? part.done / part.total : 0} hold={hold} shine={now && !move} fill={now ? fill : undefined} out={now || move === 'is-turn'} />}{move === 'is-turn' && <i className="step-spin" />}<img loading="lazy" src={artOf(s)} alt="" draggable={false} />{children}</span>
    {/* Con tejado, solo los tests por hacer; al llegar a uno, se le va (is-grow) */}
    {s.kind === 'test' && !past && (!now || move === 'is-grow') && <img className="step-roof" src={`./ruta/t-${s.kind}.webp`} alt="" draggable={false} />}
    <Grade pct={pct} />
    {shut && <Shut />}
    {now && move !== 'is-turn' ? <AirName name={s.name} /> : <span className="step-name">{s.name}</span>}
  </button>
)

/** Todas las zonas abiertas, una encima de otra y unidas por el camino: la primera, abajo del todo; al llegar al test de una ya se ve la siguiente. */
function Trip({ held, at, start, paused, onInfo, onSub }: { held: { current: State }; at: Place; start: StartQuiz; paused: boolean; onInfo: (t: Topic) => void; onSub: (t: Topic, s: Subtopic) => void }) {
  const state = useStore((s) => s)
  /** Lo que se ve en el mapa va por detrás de lo guardado: se pone al día, con la animación, al cerrar la última ventana */
  const [view, setView] = useState<View>(() => ({ s: held.current, at: pointNow(held.current) }))
  const { completed } = view.s, next = view.at
  const week = weekOf(useToday())
  const all = ROUTE_TOPICS, open = openRoutes(state), closed = all.find((t) => !open.includes(t))
  const zones = useMemo(() => open.map((topic) => { const zone = zoneOf(topic), steps = stepsOf(topic, zone), gift = giftAfter(topic); return { topic, zone, steps, gift } }), [open.length])
  /** Los mapas, de abajo arriba. Tras el último río asoma la zona cerrada que viene o, si no queda ninguna, la misma */
  const lands = [...zones.map((z) => z.zone), closed ? zoneOf(closed) : zones[zones.length - 1].zone]
  const sides = useSides()
  const last = zones.length, crest = crestOf(!!zones[last - 1].gift)
  /** Dónde empieza cada mapa, con el último arriba del todo, y lo que ocupa todo el camino */
  const tops = lands.map((_, i) => crest - lands[last].tall + lands.slice(i + 1).reduce((n, z) => n + stepOf(z), 0))
  const height = tops[0] + lands[0].tall - FLOOR
  /** El camino de cada zona */
  const ways = useMemo(() => zones.map(({ zone }, i) => wayOf(zone, lands[i + 1], !i)), [zones])
  /** El omamori por el que se entra a cada mapa */
  const gate = (i: number) => zones[i - 1]?.gift
  const band = (i: number): CSSProperties => ({ top: `${(tops[i] / height) * 100}%`, height: `${(lands[i].tall / height) * 100}%` })

  /** Zona de la barra de arriba, que siempre está: cambia cuando el río pasa por el medio de la pantalla, donde queda la carta que toca, y a la vez que una se va entra la otra */
  const [seen, setSeen] = useState(() => Math.max(0, open.indexOf(at.topic)))
  const box = useRef<HTMLDivElement>(null)
  /** Han llegado ya todos los dibujos que se ven al entrar. Hasta entonces no sale la barra ni el mapa y, solo si tardan (SLOW), va todo en gris (route.css) */
  const [ready, setReady] = useState(false)
  /** Hay que esperar: al entrar o al llegar a una parte del mapa que aún no ha bajado */
  const [slow, setSlow] = useState(false)
  /** Con mala conexión, los nombres de las cartas no esperan a sus dibujos */
  const [text] = useState(isSlow)
  useEffect(() => {
    const eye = new IntersectionObserver((l) => { const on = l.find((e) => e.isIntersecting); if (on) setSeen(+(on.target as HTMLElement).dataset.zone!) }, { root: box.current!.closest('main'), rootMargin: '-50% 0px -50% 0px' })
    box.current!.querySelectorAll('[data-zone]').forEach((x) => eye.observe(x))
    return () => eye.disconnect()
  }, [zones])

  /** Se ha tocado el aviso de la zona cerrada */
  const [skip, setSkip] = useState(false)
  /** Los puntos de cada zona */
  const points = useMemo(() => zones.map(({ zone, steps }, i) => spread(ways[i], zone, steps.length, !!zones[i - 1]?.gift)), [zones])
  const goTo = (id: string, behavior?: ScrollBehavior) => { document.getElementById(`paso-${id}`)?.scrollIntoView({ block: 'center', behavior }) }
  /** Lleva el mapa a una carta a la vez que avanza el camino, más despacio que el scroll suave del navegador */
  const glide = (id: string, ms: number) => {
    const card = document.getElementById(`paso-${id}`), main = card?.closest('main')
    if (!card || !main) return
    const from = main.scrollTop, view = main.getBoundingClientRect(), by = card.getBoundingClientRect().top - view.top - view.height / 2, t0 = performance.now()
    let last = from
    const step = (t: number) => {
      if (Math.abs(main.scrollTop - last) > 3) return // lo está moviendo el dedo
      const k = Math.min(1, Math.max(0, (t - t0) / ms))
      main.scrollTop = from + by * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2)
      last = main.scrollTop
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const first = useRef(true)
  // Antes de pintar, para que no se vea ni se pida lo de arriba del todo
  useLayoutEffect(() => {
    if (paused || !first.current) return
    first.current = false
    const mine = zones.find((z) => z.topic === at.topic), behind = pointNow(state)?.id !== next?.id
    goTo(at.step ?? (behind || (mine && at.topic === (currentTopic(state) ?? open[open.length - 1])) ? next?.id : undefined) ?? (mine && (nextIn(mine.steps, completed) ?? mine.steps[0]))?.id ?? '')
  }, [paused])
  // Al abrirse otra zona el mapa crece por arriba: se sigue donde se estaba
  const count = useRef(zones.length)
  useLayoutEffect(() => { if (count.current !== zones.length && next) goTo(next.id); count.current = zones.length }, [zones.length])

  useEffect(loadRest, [])
  // Después de colocar el mapa y antes de pintar: si ya estaba todo, no se ve nada en gris. Cada dibujo que llega (o falla) queda marcado con data-in
  useLayoutEffect(() => {
    const map = box.current!.parentElement!, mark = (img: HTMLElement) => { img.dataset.in = '' }
    const wait = new Set([...map.querySelectorAll('img')].filter((img) => {
      if (img.complete) return mark(img)
      const r = img.getBoundingClientRect()
      return r.right > 0 && r.left < innerWidth && r.top < innerHeight && r.bottom > 0
    }))
    const late = () => [...map.querySelectorAll('.land img[data-slow]')].some((img) => !(img as HTMLElement).hasAttribute('data-in'))
    let open = !wait.size
    const show = () => { open = true; setReady(true); setSlow(late()) }, limit = setTimeout(show, isSlow() ? 1000 : 8000), soon = setTimeout(() => { if (!open) setSlow(true) }, SLOW)
    const on = (e: Event) => { const img = e.target as HTMLImageElement; mark(img); if (wait.delete(img) && !wait.size) show(); else if (open && img.dataset.slow !== undefined) setSlow(late()) }
    if (open) setReady(true)
    // Al moverse por el mapa: lo que sigue sin llegar un momento después de verse, en gris
    const eye = new IntersectionObserver((l) => l.forEach((e) => {
      const img = e.target as HTMLElement
      if (!e.isIntersecting) return
      eye.unobserve(img)
      setTimeout(() => { if (!img.hasAttribute('data-in') && img.isConnected) { img.dataset.slow = ''; if (open) setSlow(late()) } }, SLOW)
    }))
    map.querySelectorAll('img:not([data-in])').forEach((img) => eye.observe(img))
    map.addEventListener('load', on, true)
    map.addEventListener('error', on, true)
    return () => { clearTimeout(limit); clearTimeout(soon); eye.disconnect(); map.removeEventListener('load', on, true); map.removeEventListener('error', on, true) }
  }, [])

  // Al volver al mapa, ya sin ninguna ventana (nota, nivel, racha, omamori…), se avanza por pasos: la carta hecha cierra su aro y rebota, el camino llega a la siguiente, esta crece y, por último, cambia el botón
  const live = useRef(state), timers = useRef<number[]>([])
  live.current = state
  const settle = () => { timers.current.forEach(clearTimeout); timers.current = []; setView({ s: live.current, at: pointNow(live.current) }) }
  const advance = () => {
    const s = live.current, from = view.at, to = pointNow(s)
    if (from?.id === to?.id || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) { settle(); if (to && from?.id !== to.id) goTo(to.id); return }
    const card = document.getElementById(`paso-${from.id}`)?.getBoundingClientRect(), away = !card || card.top < innerHeight * .15 || card.top > innerHeight * .8
    if (away) goTo(from.id, 'smooth')
    const zone = (x?: Step) => (x ? zones.findIndex((z) => z.topic === x.topic) + (x.kind === 'gift' ? 1 : 0) : last - 1)
    const lands = Math.max(1, zone(to) - zone(from) + 1), walk = lands > 1 ? 1500 : WALK
    let t = away ? 600 : 0
    const then = (ms: number, run: () => void) => { timers.current.push(window.setTimeout(run, t)); t += ms }
    then(TURN, () => setView({ s, at: from, phase: 'turn', from }))
    then(walk, () => { setView({ s, at: to, phase: 'walk', from, first: zone(from), lands, ms: walk }); if (to) glide(to.id, walk) })
    if (to) then(GROW, () => setView({ s, at: to, phase: 'grow', from }))
    then(0, settle)
  }
  const behind = !view.phase && state !== view.s
  useEffect(() => {
    if (!behind || paused) return
    let calm = 0
    const id = setInterval(() => {
      // Entre una ventana y la siguiente hay un instante sin ninguna: se espera a que siga así
      if (!box.current?.offsetParent || document.querySelector('[aria-modal="true"]')) calm = 0
      else if (++calm > 3) { clearInterval(id); advance() }
    }, 120)
    return () => clearInterval(id)
  }, [behind, paused])
  useEffect(() => { if (paused && view.phase) settle() }, [paused])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (view.phase === 'turn') { const id = setTimeout(() => playPrize('encoge'), BOUNCE); return () => clearTimeout(id) }
    if (view.phase === 'grow') playPrize('crece')
  }, [view.phase])
  useEffect(() => { held.current = view.s }, [view.s])
  /** Se ha perdido de vista la carta que toca, al deslizar el mapa: ni asoma entre la barra de arriba y el botón */
  const [lost, setLost] = useState(false)
  useEffect(() => {
    const card = next && document.getElementById(`paso-${next.id}`)?.querySelector('.step-tile')
    if (!card || paused) return setLost(false)
    const eye = new IntersectionObserver((l) => { const e = l[l.length - 1]; setLost(!e.isIntersecting && !!e.rootBounds?.height) }, { root: box.current!.closest('main'), rootMargin: '-80px 0px -100px 0px' })
    eye.observe(card)
    return () => eye.disconnect()
  }, [next?.id, paused, zones.length])
  const back = () => next && (matchMedia('(prefers-reduced-motion: reduce)').matches ? goTo(next.id) : glide(next.id, 700))
  /** La primera vez que se entra, al abrir la app o en una visita nueva (lib/windows.ts), el progreso de la carta que toca se llena desde cero. Espera vacío (-1) hasta que se ve: la app puede abrirse aquí, tapada por la portada o por una ventana */
  const [fill, setFill] = useState(() => (wasFilled() ? 0 : -1))
  useLayoutEffect(() => {
    let look = 0, note = 0
    const stop = () => { clearInterval(look); clearTimeout(note) }
    const enter = () => {
      stop()
      if (!ready || paused || behind || document.visibilityState !== 'visible' || wasFilled()) return
      setFill(-1)
      look = window.setInterval(() => {
        if (document.querySelector('#splash, [aria-modal="true"]')) return
        clearInterval(look)
        setFill(1)
        // Se apunta cuando ya ha empezado: al tocar la pestaña, el mapa se monta otra vez
        note = window.setTimeout(() => { filled = true; firstHop(FILLED) }, 250)
      }, 150)
    }
    enter()
    document.addEventListener('visibilitychange', enter)
    return () => { stop(); document.removeEventListener('visibilitychange', enter) }
  }, [ready, paused, behind])
  /** La carta que lleva el marco de «te toca» */
  const mineId = view.phase === 'turn' || view.phase === 'walk' ? undefined : next?.id
  /** El puesto de una carta en toda la Ruta. Las que quedan antes de la actual se ven todas igual, como pasadas, se hayan hecho o las haya saltado un test; mientras avanza el camino, solo hasta la que se deja */
  const rank = (x?: Step) => { const i = zones.findIndex((z) => z.topic === x?.topic); return x ? i * 100 + (x.kind === 'gift' ? 99 : zones[i]?.steps.findIndex((y) => y.id === x.id)) : Infinity }
  const upTo = view.phase === 'walk' ? rank(view.from) + 1 : rank(next) + (view.phase === 'turn' ? 1 : 0)
  const moving = (id: string) => (view.phase === 'turn' && view.from?.id === id ? 'is-turn' : view.phase === 'grow' && next?.id === id ? 'is-grow' : '')
  /** El paso del verde de un mapa al siguiente: uno detrás de otro */
  const pace = (i: number): CSSProperties => {
    if (view.phase !== 'walk') return { transition: 'none' }
    const n = view.lands!, k = i - view.first!
    return n < 2 || k < 0 || k >= n ? {} : { transition: `clip-path ${view.ms! / n}ms ${k === 0 ? 'ease-in' : k === n - 1 ? 'ease-out' : 'linear'} ${(view.ms! / n) * k}ms` }
  }
  /** Hasta qué altura de cada mapa va en verde: seguido desde el principio de la Ruta hasta la carta que toca, y nada después. Las zonas saltadas con un test también quedan recorridas */
  const goal = next, goalZone = zones.findIndex((z) => z.topic.id === goal?.topic.id)
  const greenTo = (i: number, line: Point[]): number | undefined => {
    if (!goal) return line[line.length - 1][1]
    const atGift = goal.kind === 'gift', here = atGift ? goalZone + 1 : goalZone
    if (i !== here) return i < here ? line[line.length - 1][1] : undefined
    return atGift ? giftOf(lands[i]) : points[i]?.[zones[i].steps.findIndex((x) => x.id === goal.id)]?.[1]
  }
  const claim = (g: Step) => (canOpen(state, g) ? claimTopicOmamori(g.topic.id) : showSnack({ text: isOpen(state, g) ? 'Ya has abierto este omamori.' : <>Aprueba el <b>{testName(g.topic)}</b> con un {DONE_PCT}% o más para abrir este omamori.</> }))
  const tap = (s: Step) => (s.sub ? onSub(s.topic, s.sub) : start(testOf(s)))
  /** Lo hecho de cada carta a medias llena su marco. Las ya pasadas, con el marco entero, llevan un punto rojo, como las burbujas de Home */
  const { of } = useLefts(start), dot = (key: string) => of(key) && <Badge label="a medias" />
  /** Las lecciones cerradas (lib/locks.ts), que llevan candado */
  const locks = lessonPrices(view.s)
  const share = (key: string) => { const left = of(key); return left && shareOf(left.saved) }
  /** El botón conserva el texto de la carta anterior hasta que acaba la animación */
  const said = view.phase ? view.from! : next

  return (
    <div className={`page route ${ready ? '' : slow ? 'is-loading' : 'is-soon'} ${text ? 'is-text' : ''}`}>
      {slow && <MapGrey />}
      <header className="zone-head">{zones.map(({ topic, zone }, i) => (
        <div key={zone.id} className={`zone-bar ${ready && i === seen ? 'on' : i < seen ? 'is-past' : ''}`}>
          <div className="zone-title">
            <span>Ruta {routeNo(topic)} · {zone.place}</span>
            <h1>{topic.title}</h1>
          </div>
          <button className="zone-info" onClick={() => onInfo(topic)} aria-label="Ver la introducción y todos los subtemas de la ruta"><Icon name="temas" size={34} /></button>
        </div>
      ))}</header>
      {closed && <Closed zone={zoneOf(closed)} level={opensAt(state, closed.id)} onClick={() => setSkip(true)} />}
      {skip && <SkipAhead start={start} onClose={() => setSkip(false)} />}
      <div className={`route-map ${closed ? '' : 'is-open'}`}>
      <div className={`trip ${paused ? 'is-paused' : ''}`} ref={box} style={{ aspectRatio: `${WIDE} / ${height}` }}>
        {/* Cada mapa va encima del de la zona anterior, que asoma tras su río */}
        <div className="lands">{lands.map((zone, i) => (
          <div key={i} className="land" style={{ ...band(i), zIndex: i }}>
            <Sides n={sides} of={zone.id} />
            {/* Del de arriba del todo, solo los trozos que asoman */}
            {Array.from({ length: TILES }, (_, k) => (i < last || ((k + 1) / TILES) * zone.tall > zone.tall - crest) && <img key={k} loading="lazy" style={tileBox(k, zone)} src={tileOf(zone.id, k)} alt="" draggable={false} />)}
          </div>
        ))}</div>
        {/* El camino, debajo de todas las cartas: el de una zona acaba en el puente de la siguiente */}
        {zones.map(({ zone }, i) => <Road key={zone.id} line={ways[i]} to={greenTo(i, ways[i])} zone={zone} style={band(i)} pace={pace(i)} />)}
        {/* El del omamori de la última zona abierta sigue por el mapa que asoma */}
        {gate(last) && (() => { const zone = lands[last], line = wayOf(zone, zone, false); return <Road line={line} to={greenTo(last, line)} zone={zone} style={band(last)} pace={pace(last)} /> })()}
        {zones.map(({ topic, zone, steps, gift }, i) => (
          <section key={zone.id} aria-label={`Ruta ${routeNo(topic)}: ${zone.place}`} style={band(i)}>
            {/* De río a río, sin huecos: mientras está en el medio de la pantalla, se ve la barra de esa zona. La última llega hasta arriba */}
            <i data-zone={i} style={{ top: `${((i < last - 1 ? OVER - edge(lands[i + 1], !!gift) : -stepOf(lands[last])) / zone.tall) * 100}%`, bottom: i ? `${(edge(zone, !!gate(i)) / zone.tall) * 100}%` : 0 }} />
            <ol>
              {steps.map((s, k) => {
                const ok = isDone(completed, s.id), mine = s.id === mineId, move = moving(s.id), past = !mine && (ok || rank(s) < upTo), own = !past && lessonKey(s.id) in view.s.pearls, part = past ? undefined : share(s.id)
                return (
                  <li key={s.id} id={`paso-${s.id}`} style={spot(points[i][k], zone)}>
                    <StepCard step={s} ok={ok} past={past} now={mine} own={own} move={move} part={part} hold={!move && (paused || behind)} fill={fill} pct={completed[s.id]} shut={!past && !mine && !move && locks.has(s.id)} onClick={() => tap(s)}>{past && dot(s.id)}</StepCard>
                  </li>
                )
              })}
              {/* Al otro lado del río, ya en el mapa de encima */}
              {gift && <li id={`paso-${gift.id}`} style={spot(beyond(lands[i + 1], giftOf), zone)}><GiftCard step={gift} open={isOpen(view.s, gift)} ready={canOpen(view.s, gift)} past={rank(gift) < upTo} now={gift.id === mineId} move={moving(gift.id)} onClick={() => claim(gift)} /></li>}
              {hasTorii(topic) && <li style={spot(zone.torii, zone)}><ToriiCard step={toriiIn(topic)} season={zone.season} done={isDone(completed, toriiId(topic))} pct={completed[toriiId(topic)]} onClick={() => start(testOf(toriiIn(topic)))} /></li>}
              <li style={spot(zone.spot, zone)}><More zone={zone} done={isMoreDone(zone, view.s)} onClick={() => start(moreSpec(zone, state, week))} /></li>
            </ol>
          </section>
        ))}
      </div>
        {/* Los dos extremos del mapa: arriba, el horizonte; abajo, la otra orilla, que sigue por detrás del botón, y las nubes, que asoman alrededor */}
        <Sides n={sides} of="cima" className="trip-top" />
        <img className="trip-top" src="./ruta/cima.webp" alt="" draggable={false} />
        <div className="trip-foot" aria-hidden>
          <Sides n={sides} of="pie" />
          <img src="./ruta/pie.webp" alt="" draggable={false} />
          {/* El camino sale de entre las nubes y cruza el puente */}
          <svg className="route-line" viewBox={`0 0 ${WIDE} ${WIDE}`}><path className="line-todo" d={FROM_CLOUDS} /><path className="line-done" d={FROM_CLOUDS} /></svg>
        </div>
        <Sides n={sides} of="nubes" same className="trip-clouds" />
        <img className="trip-clouds" src="./ruta/nubes.webp" alt="" draggable={false} />
      </div>
      {said ? <Go label={of(said.id) ? (said.kind === 'test' ? 'Continuar test' : 'Continuar lección') : goLabel(said)} where={said.kind === 'gift' ? undefined : zoneOf(said.topic).name} onClick={() => (view.phase ? settle() : said.kind === 'gift' ? claim(said) : start(testOf(said)))} lost={lost && !view.phase} onBack={back} />
        : <Go label="Repasar todo el N5" onClick={() => start(practice())} />}
    </div>
  )
}
/** El camino punteado y, en verde, lo ya recorrido: hasta la altura `to` o, sin ella, nada. Va recortado de verdad y no con guiones de línea (stroke-dasharray y pathLength): el iPad los pintaba cortados y más allá de la carta. El recorte es también lo que se mueve al avanzar */
const Road = ({ line, to, zone, style, pace }: { line: Point[]; to?: number; zone: Zone; style: CSSProperties; pace: CSSProperties }) => {
  const box = `0 0 ${WIDE} ${zone.tall}`, done = to === undefined ? [] : [...line.filter(([, y]) => y > to), pointAt(line, to)]
  return (
    <>
      <svg className="route-line" style={style} viewBox={box} preserveAspectRatio="none" aria-hidden><path className="line-todo" d={toPath(line)} /></svg>
      <svg className="route-line is-done" style={{ ...style, ...pace, clipPath: `inset(${to === undefined ? 100 : (to / zone.tall) * 100}% 0 -10% 0)` }} viewBox={box} preserveAspectRatio="none" aria-hidden>{done.length > 1 && <path className="line-done" d={toPath(done)} />}</svg>
    </>
  )
}

/** El torii de cada zona, fuera del camino: cuantas más rutas entran en el test, más grande y más dorado (public/ruta/torii-1…6.webp). De pie y sin carta, con el pergamino tapándole la base; superado, en sepia y quieto */
const ToriiCard = ({ step, season, done, pct, onClick }: { step: Step; season: Season; done: boolean; pct?: number; onClick: () => void }) => (
  <button className={`step is-test is-torii ${done ? 'done' : ''}`} style={{ '--n': toriiNo(step.id) } as CSSProperties} onClick={onClick} aria-label={`${step.name}, test de todo lo estudiado${done ? ', superado' : ''}`}>
    <span className="step-tile">{done ? <span className="torii-art"><img loading="lazy" src={artOf(step)} alt="" draggable={false} /></span> : <ToriiArt src={artOf(step)} season={season} />}</span>
    <Grade pct={pct} />
    <span className="step-name">{step.name}</span>
  </button>
)

/** El omamori que hay cada dos zonas: cerrado hasta aprobar el test de su zona, se abre una sola vez */
const GiftCard = ({ step, open, ready, past, now, move, onClick }: { step: Step; open: boolean; ready: boolean; past: boolean; now: boolean; move: string; onClick: () => void }) => (
  <button className={`step is-gift ${open || (past && !ready) ? 'done' : ready ? 'ready' : past ? '' : 'is-shut'} ${now ? 'now' : ''} ${move}`} onClick={onClick} aria-label={open ? 'Omamori ya abierto' : ready ? `Abrir el omamori${now ? ', te toca' : ''}` : 'Omamori cerrado'}>
    <span className="step-tile">{(now || move === 'is-turn') && <Ring to={move === 'is-turn' ? 1 : 0} out />}{move === 'is-turn' && <i className="step-spin" />}<OmamoriArt className="gift-art" color="azul" /></span>
    {!open && !ready && !past && <Shut />}
    {now && move !== 'is-turn' ? <AirName name={step.name} /> : <span className="step-name">{step.name}</span>}
  </button>
)

/** «Conoce más de…», fuera del camino: el animal de la zona. No hace falta para avanzar. */
const More = ({ zone, done, onClick }: { zone: Zone; done: boolean; onClick: () => void }) => (
  <button className={`step more ${done ? 'done' : ''}`} onClick={onClick} aria-label={`Conoce más de ${zone.name}${done ? ', hecha' : ''}`}>
    <span className="step-tile"><img className="more-animal" src={animal(zone)} alt="" draggable={false} /></span>
    <span className="step-name">Conoce más<br />de {zone.name}</span>
  </button>
)

const Closed = ({ zone, level, onClick }: { zone: Zone; level?: number; onClick: () => void }) => (
  <button className="list-item zone-closed" onClick={onClick}>
    <span className="zone-closed-body">
      <span className="zone-closed-head"><img src={animal(zone)} alt="" /><b>Siguiente parada: {zone.place}</b></span>
      <span>Se abre {level ? <>en el <b>nivel {level}</b></> : 'al subir de nivel'}, al aprobar el Test JLPT N5 o superando una prueba de nivel.</span>
    </span>
    <Icon name="lock" size={26} />
  </button>
)
