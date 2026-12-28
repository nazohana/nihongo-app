import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'
import { Grade, Icon } from '../components/ui'
import { FROM, OVER, stepOf, toOf, TORII_GAP, TORII_ROAD, TORII_TALL, toriiOf, WIDE, ZONES, type Point, type Zone } from '../data/route'
import { topicsOf } from '../data/topics'
import { useBack } from '../lib/back'
import { weekOf } from '../lib/badges'
import { isMoreDone, moreSpec } from '../lib/extras'
import { DONE_PCT } from '../lib/lesson'
import { omamoriPair, visibleTopics } from '../lib/modules'
import { claimTopicOmamori } from '../lib/pearls'
import { colorOf } from '../lib/pattern'
import { currentTopic, curve, isDone, nextIn, opensAt, partOf, practice, reached, spread, stepNow, stepsOf, testOf, toPath, toriiAfter, type Step } from '../lib/route'
import { getState, useStore } from '../lib/store'
import { artOf, loadRest, TILES, tileBox, tileOf } from '../lib/routeArt'
import { BLUR } from '../data/routeBlur'
import { toriiNo } from '../lib/torii'
import { useToday } from '../lib/today'
import type { Subtopic, Topic } from '../lib/types'
import { SubtopicView, TopicView } from './Topics'
import './route.css'

const zoneOf = (t: Topic) => ZONES.find((z) => z.topic === t.id)!
/** Sitio de un punto del dibujo, en % */
const spot = ([x, y]: Point, { tall }: Zone): CSSProperties => ({ left: `${(x / WIDE) * 100}%`, top: `${(y / tall) * 100}%` })
const animal = (z: Zone) => `./ruta/a-${z.animal}.webp`

/** Dónde se entra al camino: una zona y, al volver de una lección, su punto */
interface Place { topic: Topic; step?: string }

/** Pestaña «Ruta»: los temas del N5 como un viaje por Japón. Se abre en la zona en la que se está: el camino va de arriba abajo, con un punto por subtema y el test al final de cada zona. `paused`: hay un test abierto encima. */
export function RouteTab({ start, home, open, paused }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; paused: boolean }) {
  const topics = topicsOf('N5')
  /** La zona en la que se está o, sin nada pendiente, la última abierta */
  const now = () => { const s = getState(); return currentTopic(s) ?? visibleTopics(s, 'N5').slice(-1)[0] }
  /** Por dónde se entra al camino. `n` cambia al volver a entrar */
  const [at, setAt] = useState<Place & { n: number }>(() => ({ topic: now(), n: 0 }))
  const [info, setInfo] = useState(false)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const show = (topic = now()) => { setAt(({ n }) => ({ topic, n: n + 1 })); setInfo(false); setSub(null) }
  // Al tocar otra vez su pestaña se vuelve a donde toca
  useEffect(() => { if (home) show() }, [home])
  useEffect(() => { if (open) show(topics.find((t) => t.id === open.id)) }, [open])
  useBack(info, () => setInfo(false))
  useBack(!!sub, () => setSub(null))
  /** Al salir del test se vuelve al camino, para ver cómo avanza */
  const begin: StartQuiz = (spec) => { setSub(null); setInfo(false); start(spec) }

  if (sub) return <SubtopicView topic={at.topic} sub={sub} start={begin} onBack={() => setSub(null)} />
  if (info) return <TopicView topic={at.topic} start={begin} onBack={() => setInfo(false)} onSub={setSub} />
  return <Trip key={at.n} at={at} start={start} paused={paused} onInfo={(topic) => { setAt({ topic, n: at.n }); setInfo(true) }} onSub={(topic, s) => { setAt({ topic, step: s.id, n: at.n }); setSub(s) }} />
}

/** Lo que se va a estudiar, con el nombre que lleva su carta en el mapa */
const goLabel = ({ kind, name }: Step) => ({ vocab: 'Practicar vocabulario', grammar: `Practicar «${name}»`, test: 'Hacer el test final', torii: name.replace('Practica ', 'Practicar ') })[kind]

/** El botón que sigue la ruta, flotando sobre el mapa. `where`: de qué ruta es, para quien no ve */
const Go = ({ label, where, onClick }: { label: string; where?: string; onClick: () => void }) => (
  <div className="route-go">
    <button className="btn primary wide" onClick={onClick} aria-label={where && `${label}, ${where}`}>{label}</button>
  </div>
)

/** La mitad del río de arriba, en el mapa de una zona: al pasarla, su barra sustituye a la de la anterior */
const RIVER = 85

/** El camino de una zona y su tramo con puntos */
function layout(zone: Zone) {
  const line = curve(zone.road)
  return { line, stops: line.filter(([, y]) => y >= FROM && y <= toOf(zone)) }
}

/** El camino hasta el torii y de él al mapa siguiente, con las alturas de la zona de arriba */
const toriiRoad = (zone: Zone): Point[] => curve(TORII_ROAD.map(([x, y]): Point => [x, stepOf(zone) + y]))

/** Todas las zonas abiertas, una debajo de otra y unidas por el camino: al llegar al test de una ya se ve la siguiente. */
function Trip({ at, start, paused, onInfo, onSub }: { at: Place; start: StartQuiz; paused: boolean; onInfo: (t: Topic) => void; onSub: (t: Topic, s: Subtopic) => void }) {
  const state = useStore((s) => s), { completed } = state
  const week = weekOf(useToday())
  const all = topicsOf('N5'), open = visibleTopics(state, 'N5'), closed = all.find((t) => !open.includes(t))
  const zones = useMemo(() => open.map((topic) => { const zone = zoneOf(topic), steps = stepsOf(topic, zone), torii = toriiAfter(topic); return { topic, zone, steps, torii, ...layout(zone) } }), [open.length])
  /** Los mapas. Tras el último río asoma la zona cerrada que viene o, si no queda ninguna, la misma */
  const lands = [...zones.map((z) => z.zone), closed ? zoneOf(closed) : zones[zones.length - 1].zone]
  /** Lo que ocupa cada zona, con la franja de su torii si la lleva */
  const spanOf = (i: number) => stepOf(lands[i]) + (zones[i]?.torii ? TORII_GAP : 0)
  /** Dónde empieza cada mapa y lo que ocupa todo el camino */
  const tops = lands.map((_, i) => lands.slice(0, i).reduce((n, _, k) => n + spanOf(k), 0))
  const height = tops[zones.length - 1] + spanOf(zones.length - 1) + OVER
  const band = (i: number): CSSProperties => ({ top: `${(tops[i] / height) * 100}%`, height: `${(lands[i].tall / height) * 100}%` })

  /** Zona de la barra de arriba, que siempre está: cambia en cada río, y a la vez que una se va entra la otra */
  const [seen, setSeen] = useState(() => Math.max(0, open.indexOf(at.topic)))
  const box = useRef<HTMLDivElement>(null)
  /** Ha llegado ya un trozo del mapa (o ha fallado): hasta entonces no sale la barra */
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const eye = new IntersectionObserver((l) => { const on = l.find((e) => e.isIntersecting); if (on) setSeen(+(on.target as HTMLElement).dataset.zone!) }, { root: box.current!.closest('main'), rootMargin: '-10% 0px -90% 0px' })
    box.current!.querySelectorAll('[data-zone]').forEach((x) => eye.observe(x))
    return () => eye.disconnect()
  }, [zones])

  // La carta en la que se está: una sola en toda la ruta, se mire la zona que se mire. Solo avanza con lo que se aprueba. El botón de abajo lleva siempre a ella
  const next = stepNow(state)
  /** Los puntos de cada zona: la carta que toca es mayor y se hace sitio */
  const points = useMemo(() => zones.map(({ steps, stops }) => spread(stops, steps.length, steps.findIndex((x) => x.id === next?.id))), [zones, next?.id])
  const goTo = (id: string, behavior?: ScrollBehavior) => { document.getElementById(`paso-${id}`)?.scrollIntoView({ block: 'center', behavior }) }
  const first = useRef(true), was = useRef(next?.id)
  // Antes de pintar, para que no se pidan los mapas de arriba del todo
  useLayoutEffect(() => {
    if (paused) return
    // Al volver de un test se va a la carta siguiente solo si se ha avanzado: quien practica en otra zona se queda en ella
    if (!first.current) { if (next && next.id !== was.current) goTo(next.id, 'smooth'); was.current = next?.id; return }
    first.current = false
    const mine = zones.find((z) => z.topic === at.topic)
    goTo(at.step ?? (mine && (next?.topic === mine.topic ? next : nextIn(mine.steps, completed) ?? mine.steps[0]).id) ?? '')
  }, [paused])

  useEffect(loadRest, [])

  // El camino avanza al volver del test, no detrás de él
  const [marks, setMarks] = useState(completed)
  useEffect(() => { if (paused) return; const id = setTimeout(() => setMarks(completed), 350); return () => clearTimeout(id) }, [paused, completed])
  /** De esa zona ya se ha salido: con su test aprobado y, si lo lleva, el torii cruzado o alguna zona de más allá superada */
  const passed = (i: number) => isDone(marks, zones[i].topic.id) && (!zones[i].torii || isDone(marks, zones[i].torii!.id) || zones.slice(i + 1).some((z) => isDone(marks, z.topic.id)))
  const tap = (s: Step) => (s.sub ? onSub(s.topic, s.sub) : start(testOf(s)))

  return (
    <div className="page route">
      <header className="zone-head">{zones.map(({ topic, zone }, i) => (
        <div key={zone.id} className={`zone-bar ${ready && i === seen ? 'on' : i < seen ? 'is-past' : ''}`}>
          <div className="zone-title">
            <span>Ruta {i + 1} · {zone.place}</span>
            <h1>{topic.title}</h1>
          </div>
          <button className="zone-info" onClick={() => onInfo(topic)} aria-label="Ver la introducción y todos los subtemas de la ruta"><Icon name="temas" size={34} /></button>
        </div>
      ))}</header>
      <div className="route-map trip" ref={box} style={{ aspectRatio: `${WIDE} / ${height}` }}>
        {/* Cada mapa va encima del siguiente, que asoma tras el río */}
        <div className="lands">{lands.map((zone, i) => (
          <div key={i} className="land" style={{ ...band(i), zIndex: -2 * i, backgroundImage: `url(${BLUR[zone.id]})`, backgroundSize: `100% ${(stepOf(zone) / zone.tall) * 100}%` }}>
            {Array.from({ length: i < zones.length ? TILES : 1 }, (_, k) => <img key={k} loading="lazy" style={tileBox(k, zone)} src={tileOf(zone.id, k)} onLoad={() => setReady(true)} onError={() => setReady(true)} alt="" draggable={false} />)}
          </div>
        ))}
        {/* El suelo del torii (scripts/torii.py), que acaba fundido con el mapa siguiente */}
        {zones.map(({ zone, torii }, i) => torii && (
          <div key={torii.id} className="land" style={{ top: `${((tops[i] + stepOf(zone)) / height) * 100}%`, height: `${(TORII_TALL / height) * 100}%`, zIndex: -2 * i - 1 }}>
            <img loading="lazy" style={{ top: 0, height: '100%' }} src={tileOf(lands[i + 1].id, -1)} alt="" draggable={false} />
          </div>
        ))}</div>
        {/* El camino, debajo de todas las cartas: el de una zona asoma en la anterior */}
        {zones.map(({ zone, steps, line }, i) => {
          const at = points[i]
          const hit = reached(steps, marks), before = i > 0 && !passed(i - 1)
          return (
            <svg key={zone.id} className="route-line" style={band(i)} viewBox={`0 0 ${WIDE} ${zone.tall}`} aria-hidden>
              <path className="line-todo" d={toPath(line)} />
              <path className="line-done" d={toPath(line)} pathLength={1} style={{ strokeDashoffset: 1 - (hit === steps.length ? 1 : hit || !before ? partOf(line, at[hit]) : 0) }} />
            </svg>
          )
        })}
        {/* El camino que lleva a cada torii y, a los lados, su motivo, que cambia cada vez y no llega a tocarlo */}
        {zones.map(({ topic, zone, torii }, i) => {
          if (!torii) return null
          const line = toriiRoad(zone), part = passed(i) ? 1 : isDone(marks, topic.id) ? partOf(line, [WIDE / 2, toriiOf(zone)]) : 0
          return (
            <div key={torii.id} className="torii-band" style={band(i)} aria-hidden>
              <svg className="route-line" viewBox={`0 0 ${WIDE} ${zone.tall}`}>
                <path className="line-todo" d={toPath(line)} />
                <path className="line-done" d={toPath(line)} pathLength={1} style={{ strokeDashoffset: 1 - part }} />
              </svg>
              <div className="torii-sides" style={{ top: `${(toriiOf(zone) / zone.tall) * 100}%`, '--n': toriiNo(torii.id) } as CSSProperties}>
                {['left', 'right'].map((x) => <img key={x} className={x} loading="lazy" src={`./ruta/lado-${toriiNo(torii.id)}.webp`} alt="" draggable={false} />)}
              </div>
            </div>
          )
        })}
        {zones.map(({ topic, zone, steps, torii }, i) => (
          <section key={zone.id} aria-label={`Ruta ${i + 1}: ${zone.place}`} style={band(i)}>
            {/* De río a río, sin huecos: mientras pasa a la altura de la barra (la décima parte de arriba), se ve la de esa zona */}
            <i data-zone={i} style={{ top: i ? `${(RIVER / zone.tall) * 100}%` : 0, bottom: i < zones.length - 1 ? `${(1 - (spanOf(i) + RIVER) / zone.tall) * 100}%` : 0 }} />
            <ol>
              {steps.map((s, k) => {
                const ok = isDone(completed, s.id), mine = s.id === next?.id
                return (
                  <li key={s.id} id={`paso-${s.id}`} style={spot(points[i][k], zone)}>
                    <button className={`step is-${s.kind} ${ok ? 'done' : ''} ${mine ? 'now' : ''}`} onClick={() => tap(s)} aria-label={`${s.name}${ok ? ', superado' : mine ? ', te toca' : ''}`}>
                      <span className="step-tile" style={{ '--art': colorOf(topic.id) } as CSSProperties}><img loading="lazy" src={artOf(s)} alt="" draggable={false} /></span>
                      {/* Con tejado, solo la que toca y el test; las demás, redondas */}
                      {(mine || s.kind === 'test') && <img className="step-roof" src={`./ruta/t-${s.kind}.webp`} alt="" draggable={false} />}
                      <Grade pct={completed[s.id]} />
                      <span className="step-name">{s.name}</span>
                    </button>
                  </li>
                )
              })}
              {torii && <li id={`paso-${torii.id}`} style={spot([WIDE / 2, toriiOf(zone)], zone)}><ToriiCard step={torii} done={isDone(completed, torii.id)} pct={completed[torii.id]} now={torii.id === next?.id} onClick={() => start(testOf(torii))} /></li>}
              <li style={spot(zone.spot, zone)}><More zone={zone} done={isMoreDone(zone, state)} onClick={() => start(moreSpec(zone, state, week))} /></li>
              <li style={spot([830, toOf(zone) - 10], zone)}><ZoneOmamori topic={topic} /></li>
            </ol>
          </section>
        ))}
        {/* Los dos extremos del camino, entre nubes */}
        {['start', 'end'].map((x) => <div key={x} className={`trip-${x}`} aria-hidden><img className="cloud" src="./ruta/nube-1.webp" alt="" draggable={false} /><img className="cloud right" src="./ruta/nube-2.webp" alt="" draggable={false} /></div>)}
      </div>
      {closed && <Closed zone={zoneOf(closed)} level={opensAt(state, closed.id)} />}
      {next ? <Go label={goLabel(next)} where={next.kind === 'torii' ? undefined : zoneOf(next.topic).name} onClick={() => start(testOf(next))} />
        : <Go label="Repasar todo el N5" onClick={() => start(practice())} />}
    </div>
  )
}
/** El torii de cada dos zonas, entre dos motivos: cuantas más rutas entran en el test, más grande y más dorado (public/ruta/torii-1…6.webp) */
const ToriiCard = ({ step, done, pct, now, onClick }: { step: Step; done: boolean; pct?: number; now: boolean; onClick: () => void }) => (
  <button className={`step is-test is-torii ${done ? 'done' : ''} ${now ? 'now' : ''}`} style={{ '--n': toriiNo(step.id) } as CSSProperties} onClick={onClick} aria-label={`${step.name}, test de todo lo estudiado${done ? ', superado' : now ? ', te toca' : ''}`}>
    <span className="step-tile"><img loading="lazy" src={artOf(step)} alt="" draggable={false} /></span>
    <Grade pct={pct} />
    <span className="step-name">{step.name}</span>
  </button>
)

/** «Conoce más de…», fuera del camino: el animal de la zona. No hace falta para avanzar. */
const More = ({ zone, done, onClick }: { zone: Zone; done: boolean; onClick: () => void }) => (
  <button className={`step more ${done ? 'done' : ''}`} onClick={onClick} aria-label={`Conoce más de ${zone.name}${done ? ', hecha' : ''}`}>
    <span className="step-tile"><img className="more-animal" src={animal(zone)} alt="" draggable={false} /></span>
    <span className="step-name">Conoce más<br />de {zone.name}</span>
  </button>
)

const Closed = ({ zone, level }: { zone: Zone; level?: number }) => (
  <div className="list-item zone-closed">
    <img src={animal(zone)} alt="" />
    <p><b>Siguiente parada: {zone.place}</b><br />Se abre {level ? <>en el <b>nivel {level}</b></> : 'al subir de nivel'}, o al aprobar el Test JLPT N5.</p>
    <Icon name="lock" size={26} />
  </div>
)

/** El omamori de cada dos temas, junto al test del segundo. Se abre con los dos completados, una sola vez. */
function ZoneOmamori({ topic }: { topic: Topic }) {
  const pair = omamoriPair(topic)
  const taken = useStore((s) => `tema/${topic.id}` in s.pearls), completed = useStore((s) => s.completed)
  if (!pair) return null
  const ready = !taken && pair.every((t) => isDone(completed, t.id))
  const names = <><b>«{pair[0].title}»</b> y <b>«{pair[1].title}»</b></>
  return (
    <button className={`topic-omamori zone-omamori is-${taken ? 'open' : ready ? 'ready' : 'locked'}`} aria-label={taken ? 'Omamori ya abierto' : ready ? 'Abrir el omamori' : 'Omamori cerrado'}
      onClick={() => (ready ? claimTopicOmamori(topic.id) : showSnack({ text: taken ? 'Ya has abierto este omamori.' : <>Completa {names} con un {DONE_PCT}% o más para abrir este omamori.</> }))}>
      <OmamoriArt className="weekly-omamori" color="azul" />
      {!ready && <span className="topic-omamori-mark" aria-hidden>{taken ? '✓' : <Icon name="lock" size={14} />}</span>}
    </button>
  )
}
