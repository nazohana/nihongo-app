import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { StartQuiz } from '../App'
import { OmamoriArt } from '../components/LevelPath'
import { showSnack } from '../components/Snackbar'
import { Grade, Icon } from '../components/ui'
import { JAPAN, PLAIN_ROAD, ZONE, ZONES, type Point, type Zone } from '../data/route'
import { topicsOf } from '../data/topics'
import { useBack } from '../lib/back'
import { DONE_PCT } from '../lib/lesson'
import { omamoriPair, visibleTopics } from '../lib/modules'
import { claimTopicOmamori } from '../lib/pearls'
import { currentTopic, curve, PER, isDone, nextIn, opensAt, practice, reached, spread, stepsOf, testOf, toPath, type Step } from '../lib/route'
import { useStore } from '../lib/store'
import type { Subtopic, Topic } from '../lib/types'
import { SubtopicView, TopicView } from './Topics'
import './route.css'

const zoneOf = (t: Topic) => ZONES.find((z) => z.topic === t.id)!
/** Sitio de un punto del dibujo, en % */
const spot = ([x, y]: Point, [w, h]: Point): CSSProperties => ({ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` })
const animal = (z: Zone) => `./ruta/a-${z.animal}.webp`

/** Pestaña «Ruta»: los temas del N5 como un viaje por Japón. Primero el mapa del país y, dentro de cada zona, el suyo con un punto por subtema y el test al final. `paused`: hay un test abierto encima. */
export function RouteTab({ start, home, open, paused }: { start: StartQuiz; home?: number; /** Tema que se abre desde fuera */ open?: { id: string; n: number }; paused: boolean }) {
  const topics = topicsOf('N5')
  const [zone, setZone] = useState<Topic | null>(null)
  const [info, setInfo] = useState(false)
  const [sub, setSub] = useState<Subtopic | null>(null)
  const show = (t: Topic | null) => { setZone(t); setInfo(false); setSub(null) }
  useEffect(() => show(null), [home])
  useEffect(() => { if (open) show(topics.find((t) => t.id === open.id) ?? null) }, [open])
  useBack(!!zone, () => show(null))
  useBack(info, () => setInfo(false))
  useBack(!!sub, () => setSub(null))
  /** Al salir del test se vuelve al camino, para ver cómo avanza */
  const begin: StartQuiz = (spec) => { setSub(null); setInfo(false); start(spec) }

  if (zone && sub) return <SubtopicView topic={zone} sub={sub} start={begin} onBack={() => setSub(null)} />
  if (zone && info) return <TopicView topic={zone} start={begin} onBack={() => setInfo(false)} onSub={setSub} />
  if (zone) return <ZoneMap key={zone.id} topic={zone} start={start} paused={paused} onBack={() => show(null)} onInfo={() => setInfo(true)} onSub={setSub} onZone={show} />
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

function ZoneMap({ topic, start, paused, onBack, onInfo, onSub, onZone }: { topic: Topic; start: StartQuiz; paused: boolean; onBack: () => void; onInfo: () => void; onSub: (s: Subtopic) => void; onZone: (t: Topic) => void }) {
  const state = useStore((s) => s), { completed } = state
  const zone = zoneOf(topic), all = topicsOf('N5'), num = all.indexOf(topic) + 1
  const steps = useMemo(() => stepsOf(topic, zone), [topic])
  const line = useMemo(() => curve(zone.road ?? PLAIN_ROAD), [zone])
  const at = useMemo(() => spread(line, steps.length), [line, steps])
  const next = nextIn(steps, completed), follow = currentTopic(state)
  // El camino avanza al volver del test, no detrás de él
  const now = reached(steps, completed)
  const [shown, setShown] = useState(now)
  useEffect(() => { if (paused) return; const id = setTimeout(() => setShown(now), 350); return () => clearTimeout(id) }, [paused, now])
  const here = useRef<HTMLLIElement>(null)
  useEffect(() => { if (!paused) here.current?.scrollIntoView({ block: 'center' }) }, [paused])
  const tap = (s: Step) => (s.sub ? onSub(s.sub) : start(testOf(s)))
  return (
    <div className="page route">
      <header className="zone-head">
        <button className="icon-btn" onClick={onBack} aria-label="Volver al mapa de Japón">‹</button>
        <div className="zone-title">
          <span>Módulo {num} · {zone.place}</span>
          <h1>{topic.title}</h1>
        </div>
        <button className="zone-info" onClick={onInfo} aria-label="Ver la introducción y todos los subtemas del módulo"><Icon name="teoria" size={34} /></button>
      </header>
      <div className={`route-map zone ${zone.road ? '' : 'plain'}`}>
        {zone.road && <img src={`./ruta/${zone.id}.webp`} width={ZONE[0]} height={ZONE[1]} alt="" draggable={false} />}
        <svg className="route-line" viewBox={`0 0 ${ZONE.join(' ')}`} aria-hidden>
          {!zone.road && <path className="line-road" d={toPath(line)} />}
          <path className="line-todo" d={toPath(line)} />
          <path className="line-done" d={toPath(line)} pathLength={1} style={{ strokeDashoffset: 1 - Math.min(shown, steps.length - 1) / (steps.length - 1) }} />
        </svg>
        <ol>
          {steps.map((s, i) => {
            const ok = isDone(completed, s.id), mine = s === next
            return (
              <li key={s.id} ref={mine ? here : undefined} style={spot(at[i], ZONE)}>
                <button className={`step is-${s.kind} ${ok ? 'done' : mine ? 'now' : ''}`} onClick={() => tap(s)} aria-label={`${s.name}${ok ? ', superado' : mine ? ', te toca' : ''}`}>
                  <span className="step-coin"><img src={s.kind === 'vocab' ? animal(zone) : s.kind === 'test' ? './ruta/a-castillo.webp' : `./subs/${s.id}.webp`} alt="" draggable={false} /></span>
                  <Grade pct={completed[s.id]} />
                  <span className="step-name">{s.name}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <ZoneOmamori topic={topic} />
      </div>
      <div className="list-item zone-about">
        <img src={animal(zone)} alt="" />
        <p>{zone.about}</p>
      </div>
      {next ? <Go text={next.kind === 'test' ? 'Test final del módulo' : next.name} onClick={() => start(testOf(next))} />
        : follow ? <Go text={`Sigue el viaje: ${zoneOf(follow).place}`} onClick={() => { const s = nextIn(stepsOf(follow, zoneOf(follow)), completed)!; onZone(follow); start(testOf(s)) }} />
        : <Go text="Repasa todo el temario del N5" onClick={() => start(practice())} />}
    </div>
  )
}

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
