import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'
import { Grade, Icon } from '../components/ui'
import { FROM, JAPAN, PLAIN_ROAD, PLAIN_SPOT, TO, ZONE, ZONES, type Point, type Zone } from '../data/route'
import { topicsOf } from '../data/topics'
import { useBack } from '../lib/back'
import { weekOf } from '../lib/badges'
import { isMoreDone, isMoreWeekly, moreSpec } from '../lib/extras'
import { DONE_PCT } from '../lib/lesson'
import { omamoriPair, visibleTopics } from '../lib/modules'
import { claimTopicOmamori } from '../lib/pearls'
import { currentTopic, curve, PER, isDone, nextIn, opensAt, partOf, practice, reached, spread, stepsOf, testOf, toPath, type Step } from '../lib/route'
import { useStore } from '../lib/store'
import { useToday } from '../lib/today'
import type { Subtopic, Topic } from '../lib/types'
import { SubtopicView, TopicView } from './Topics'
import './route.css'

const zoneOf = (t: Topic) => ZONES.find((z) => z.topic === t.id)!
/** Sitio de un punto del dibujo, en % */
const spot = ([x, y]: Point, [w, h]: Point): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` })
const animal = (z: Zone) => `./ruta/a-${z.animal}.webp`

/** Dónde se entra al camino: una zona y, al volver de una lección, su punto */
interface Place { topic: Topic; step?: string }

/** Pestaña «Ruta»: los temas del N5 como un viaje por Japón. Primero el mapa del país y después el camino, de arriba abajo, con un punto por subtema y el test al final de cada zona. `paused`: hay un test abierto encima. */
export function RouteTab({ start, home, open, paused }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; paused: boolean }) {
  const topics = topicsOf('N5')
  /** Por dónde se entra al camino; sin él, el mapa de Japón */
  const [at, setAt] = useState<Place | null>(null)
  const [info, setInfo] = useState(false)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const show = (topic?: Topic | null) => { setAt(topic ? { topic } : null); setInfo(false); setSub(null) }
  useEffect(() => show(), [home])
  useEffect(() => { if (open) show(topics.find((t) => t.id === open.id)) }, [open])
  useBack(!!at, () => show())
  useBack(info, () => setInfo(false))
  useBack(!!sub, () => setSub(null))
  /** Al salir del test se vuelve al camino, para ver cómo avanza */
  const begin: StartQuiz = (spec) => { setSub(null); setInfo(false); start(spec) }

  if (at && sub) return <SubtopicView topic={at.topic} sub={sub} start={begin} onBack={() => setSub(null)} />
  if (at && info) return <TopicView topic={at.topic} start={begin} onBack={() => setInfo(false)} onSub={setSub} />
  if (at) return <Trip key={at.topic.id} at={at} start={start} paused={paused} onBack={() => show()} onInfo={(topic) => { setAt({ topic }); setInfo(true) }} onSub={(topic, s) => { setAt({ topic, step: s.id }); setSub(s) }} />
  return <JapanMap topics={topics} start={start} onZone={show} />
}

/** Barra fija de abajo: el botón que sigue la ruta */
const Go = ({ text, onClick }: { text: string; onClick: () => void }) => (
  <div className="route-go">
    <p>{text}</p>
    <button className="btn primary wide" onClick={onClick}>Practicar</button>
  </div>
)

function JapanMap({ topics, start, onZone }: { topics: Topic[]; start: StartQuiz; onZone: (t: Topic) => void }) {
  const state = useStore((s) => s)
  const seen = visibleTopics(state, 'N5'), now = currentTopic(state), next = now && nextIn(stepsOf(now, zoneOf(now)), state.completed)
  const done = topics.filter((t) => isDone(state.completed, t.id)).length
  const stops = ZONES.flatMap((z) => [...(z.via ?? []), z.at])
  const line = useMemo(() => curve(stops), [])
  const here = useRef<HTMLButtonElement>(null)
  useEffect(() => { here.current?.scrollIntoView({ block: 'center' }) }, [])
  /** El tramo hecho llega hasta la zona en la que se está */
  const upTo = stops.indexOf(ZONES[now ? topics.indexOf(now) : topics.length - 1].at)
  const tap = (t: Topic) => {
    if (seen.includes(t)) return onZone(t)
    const lv = opensAt(state, t.id)
    showSnack({ text: <><b>{zoneOf(t).place}</b> se abre {lv ? <>en el <b>nivel {lv}</b></> : 'al subir de nivel'}, o al aprobar el Test JLPT N5.</> })
  }
  return (
    <div className="page route">
      <div className="route-map japan">
        <img src="./ruta/japon.webp" width={JAPAN[0]} height={JAPAN[1]} alt="" draggable={false} />
        <header className="japan-title">
          <h1>Tu ruta por Japón</h1>
          <p><b>{done}</b> de {topics.length} módulos del N5</p>
        </header>
        <svg className="route-line" viewBox={`0 0 ${JAPAN.join(' ')}`} aria-hidden>
          <path className="line-todo" d={toPath(line)} />
          {upTo > 0 && <path className="line-done" d={toPath(line.slice(0, upTo * PER + 1))} />}
        </svg>
        <ol>
          {topics.map((t, i) => {
            const z = zoneOf(t), open = seen.includes(t), ok = isDone(state.completed, t.id)
            return (
              <li key={t.id} style={spot(z.at, JAPAN)}>
                <button ref={t === now ? here : undefined} className={`stop ${ok ? 'done' : !open ? 'locked' : t === now ? 'now' : ''}`} onClick={() => tap(t)}
                  aria-label={`Módulo ${i + 1}: ${t.title}, ${z.place}${ok ? ', superado' : open ? '' : ', cerrado'}`}>
                  <img src={animal(z)} alt="" draggable={false} />
                  <span className="stop-num" aria-hidden>{ok ? '✓' : open ? i + 1 : <Icon name="lock" size={14} />}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      {next ? <Go text={`Módulo ${topics.indexOf(now!) + 1}. ${now!.title} · ${next.name}`} onClick={() => { onZone(now!); start(testOf(next)) }} />
        : <Go text="Repasa todo el temario del N5" onClick={() => start(practice())} />}
    </div>
  )
}

/** Lo que se pisan dos zonas seguidas, en las medidas del dibujo */
const OVER = 90
const topOf = (i: number) => i * (ZONE[1] - OVER)
/** Reparto de los puntos de una zona y el tramo de camino que lleva hasta cada uno */
function layout(zone: Zone, steps: number) {
  const line = curve(zone.road ?? PLAIN_ROAD)
  return { line, at: spread(line.filter(([, y]) => y >= FROM && y <= TO), steps) }
}

/** Todas las zonas abiertas, una debajo de otra y unidas por el camino: al llegar al test de una ya se ve la siguiente. */
function Trip({ at, start, paused, onBack, onInfo, onSub }: { at: Place; start: StartQuiz; paused: boolean; onBack: () => void; onInfo: (t: Topic) => void; onSub: (t: Topic, s: Subtopic) => void }) {
  const state = useStore((s) => s), { completed } = state
  const week = weekOf(useToday())
  const all = topicsOf('N5'), open = visibleTopics(state, 'N5'), closed = all.find((t) => !open.includes(t))
  const zones = useMemo(() => open.map((topic) => { const zone = zoneOf(topic), steps = stepsOf(topic, zone); return { topic, zone, steps, ...layout(zone, steps.length) } }), [open.length])
  const height = topOf(zones.length - 1) + ZONE[1]

  /** Zona que se está viendo: la que pasa por el centro */
  const [seen, setSeen] = useState(() => Math.max(0, open.indexOf(at.topic)))
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const eye = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) setSeen(+(e.target as HTMLElement).dataset.zone!) }), { rootMargin: '-50% 0px -50% 0px' })
    box.current!.querySelectorAll('[data-zone]').forEach((x) => eye.observe(x))
    return () => eye.disconnect()
  }, [zones])
  const view = zones[Math.min(seen, zones.length - 1)]

  // «Practicar» sigue en la zona que se ve y, si ya está superada, en la primera pendiente
  const follow = currentTopic(state)
  const here = nextIn(view.steps, completed), next = here ?? (follow && nextIn(stepsOf(follow, zoneOf(follow)), completed))
  const goTo = (id: string, behavior?: ScrollBehavior) => { document.getElementById(`paso-${id}`)?.scrollIntoView({ block: 'center', behavior }) }
  const first = useRef(true)
  useEffect(() => {
    if (paused) return
    if (!first.current) { if (next) goTo(next.id, 'smooth'); return }
    first.current = false
    const mine = zones.find((z) => z.topic === at.topic)
    goTo(at.step ?? (mine && (nextIn(mine.steps, completed) ?? mine.steps[0]).id) ?? '')
  }, [paused])

  // El camino avanza al volver del test, no detrás de él
  const [marks, setMarks] = useState(completed)
  useEffect(() => { if (paused) return; const id = setTimeout(() => setMarks(completed), 350); return () => clearTimeout(id) }, [paused, completed])
  const tap = (s: Step) => (s.sub ? onSub(s.topic, s.sub) : start(testOf(s)))

  return (
    <div className="page route">
      <header className="zone-head">
        <button className="icon-btn" onClick={onBack} aria-label="Volver al mapa de Japón">‹</button>
        <div className="zone-title">
          <span>Módulo {all.indexOf(view.topic) + 1} · {view.zone.place}</span>
          <h1>{view.topic.title}</h1>
        </div>
        <button className="zone-info" onClick={() => onInfo(view.topic)} aria-label="Ver la introducción y todos los subtemas del módulo"><Icon name="teoria" size={34} /></button>
      </header>
      <div className="route-map trip" ref={box} style={{ aspectRatio: `${ZONE[0]} / ${height}` }}>
        {zones.map(({ zone }, i) => (
          <div key={zone.id} className={`land ${zone.road ? '' : 'plain'} ${i ? 'joined' : ''}`} style={bandOf(i, height)}>
            {zone.road && <img src={`./ruta/${zone.id}.webp`} loading="lazy" alt="" draggable={false} />}
          </div>
        ))}
        {zones.map(({ topic, zone, steps, line, at }, i) => {
          const hit = reached(steps, marks), before = i > 0 && !isDone(marks, zones[i - 1].topic.id)
          return (
            <section key={zone.id} data-zone={i} aria-label={`Módulo ${i + 1}: ${zone.place}`} style={bandOf(i, height)}>
              <svg className="route-line" viewBox={`0 0 ${ZONE.join(' ')}`} aria-hidden>
                {!zone.road && <path className="line-road" d={toPath(line)} />}
                <path className="line-todo" d={toPath(line)} />
                <path className="line-done" d={toPath(line)} pathLength={1} style={{ strokeDashoffset: 1 - (hit === steps.length ? 1 : hit || !before ? partOf(line, at[hit]) : 0) }} />
              </svg>
              <Sign zone={zone} num={all.indexOf(topic) + 1} joined={i > 0} />
              <ol>
                {steps.map((s, k) => {
                  const ok = isDone(completed, s.id), mine = s.id === next?.id
                  return (
                    <li key={s.id} id={`paso-${s.id}`} style={spot(at[k], ZONE)}>
                      <button className={`step is-${s.kind} ${ok ? 'done' : ''} ${mine ? 'now' : ''}`} onClick={() => tap(s)} aria-label={`${s.name}${ok ? ', superado' : mine ? ', te toca' : ''}`}>
                        <span className="step-tile"><img src={s.kind === 'test' ? './ruta/a-castillo.webp' : s.kind === 'vocab' ? `./covers/${topic.id}.webp` : `./subs/${s.id}.webp`} alt="" draggable={false} /></span>
                        <Grade pct={completed[s.id]} />
                        <span className="step-name">{s.name}</span>
                      </button>
                    </li>
                  )
                })}
                <li style={spot(zone.spot ?? PLAIN_SPOT, ZONE)}><More zone={zone} done={isMoreDone(zone, state)} gold={isMoreWeekly(zone, state, week)} onClick={() => start(moreSpec(zone, state, week))} /></li>
                <li style={spot([at[steps.length - 1][0] > ZONE[0] / 2 ? 205 : 820, TO - 20], ZONE)}><ZoneOmamori topic={topic} /></li>
              </ol>
            </section>
          )
        })}
        {closed && <div className="trip-end" aria-hidden><Clouds /></div>}
      </div>
      {closed && <Closed zone={zoneOf(closed)} level={opensAt(state, closed.id)} />}
      {next ? <Go text={next.topic !== view.topic ? `Sigue el viaje: ${zoneOf(next.topic).place}` : next.kind === 'test' ? 'Test final del módulo' : next.name} onClick={() => start(testOf(next))} />
        : <Go text="Repasa todo el temario del N5" onClick={() => start(practice())} />}
    </div>
  )
}
const bandOf = (i: number, height: number): CSSProperties => ({ top: `${(topOf(i) / height) * 100}%`, height: `${(ZONE[1] / height) * 100}%` })

const Clouds = () => <><img className="cloud" src="./ruta/nube-1.webp" alt="" draggable={false} /><img className="cloud right" src="./ruta/nube-2.webp" alt="" draggable={false} /></>

/** Rótulo a la entrada de cada zona; entre dos, las nubes tapan la unión */
const Sign = ({ zone, num, joined }: { zone: Zone; num: number; joined: boolean }) => (
  <div className="zone-sign">
    {joined && <Clouds />}
    <p><small>Módulo {num}</small>{zone.name}</p>
  </div>
)

/** «Conoce más de…», fuera del camino: el animal de la zona. No hace falta para avanzar. */
const More = ({ zone, done, gold, onClick }: { zone: Zone; done: boolean; gold: boolean; onClick: () => void }) => (
  <button className={`step more ${done ? 'done' : ''}`} onClick={onClick} aria-label={`Conoce más de ${zone.name}${done ? ', hecha' : gold ? ', con omamori dorado' : ''}`}>
    <span className="step-tile"><img className="more-animal" src={animal(zone)} alt="" draggable={false} /></span>
    {done ? <span className="more-mark" aria-hidden>✓</span> : gold && <OmamoriArt className="weekly-omamori more-prize" color="oro" />}
    <span className="step-name">Conoce más de <span className="nowrap">{zone.name}</span></span>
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
