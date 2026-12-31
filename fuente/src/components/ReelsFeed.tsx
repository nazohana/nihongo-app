import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { StartQuiz } from '../App'
import { subTest } from '../lib/lesson'
import { pillPattern } from '../lib/pattern'
import { feedPill, type Pill } from '../lib/pill'
import { giveDayPiece, piecesOf } from '../lib/pearls'
import { countReel, getState } from '../lib/store'
import { DayGoal } from './DayGoal'
import { MiniPill } from './MiniPill'
import './reels.css'
import './reels-feed.css'

type FeedItem = { id: string; pill: Pill }

/** Cuántos se añaden cada vez, y con cuántos por delante */
const MORE = 15, AHEAD = 5
/** Deslizamientos seguidos hacia atrás con los que sale «Volver al principio» */
const UPS = 5
/** Lo que se ve la celebración del día antes de que salga su pieza */
const PARTY_MS = 4500
/** Parado este tiempo en un reel sin responder, sale el aviso de deslizar */
const IDLE_MS = 5000

/** Los siguientes, sin fin */
const more = (from: number) => Array.from({ length: MORE }, (_, i): FeedItem => ({ id: `${from + i}`, pill: feedPill() }))

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * La pestaña Reels: ocupa todo el hueco entre la barra de arriba y la de abajo, y cada gesto pasa a otro. Solo preguntas, sin fin: las lecciones y los módulos están en Home.
 * Al volver al principio con la barra, o al tocar su pestaña, todo se sortea otra vez.
 */
export function ReelsFeed({ start, home, seen, onParty }: { start: StartQuiz; /** Cambia al tocar su pestaña estando en ella: vuelve al principio */ home?: number; /** Es la pestaña que se ve, sin un test encima */ seen: boolean; /** Empieza o acaba la celebración del día */ onParty: (on: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [items, setItems] = useState(() => more(0))
  /** Cambia al empezar de nuevo, para que las mini pills no conserven su respuesta */
  const [round, setRound] = useState(0)
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set())
  const [now, setNow] = useState(0), [ups, setUps] = useState(0)

  /** Lo mismo que se pinta, al día dentro de los gestos. `at`: el reel que se ve */
  const live = useRef({ at: 0, ups: 0, touching: false })
  /** Lo que mide una pantalla, con sus decimales: redondeado, tras muchos reels ya no cuadraría */
  const tall = () => box.current!.getBoundingClientRect().height

  const restart = () => {
    live.current.at = 0; live.current.ups = 0
    box.current!.scrollTop = 0
    setNow(0); setUps(0); setItems(more(0)); setAnswered(new Set()); setRound((n) => n + 1)
  }
  const onScroll = () => {
    const el = box.current!, s = live.current, high = tall()
    if (!high) return
    const i = Math.max(0, Math.round(el.scrollTop / high))
    if (i === s.at) return
    s.ups = i && i < s.at ? s.ups + s.at - i : 0
    s.at = i
    setNow(i); setUps(s.ups)
  }
  useEffect(() => { if (now + AHEAD >= items.length) setItems((all) => [...all, ...more(all.length)]) }, [now, items.length])

  useEffect(() => {
    const el = box.current!, s = live.current
    const down = () => { s.touching = true }, up = (e: TouchEvent) => { s.touching = e.touches.length > 0 }
    el.addEventListener('touchstart', down, { passive: true })
    // El que se toca puede desaparecer (una carta que cambia): se escucha arriba del todo
    addEventListener('touchend', up)
    addEventListener('touchcancel', up)
    return () => { el.removeEventListener('touchstart', down); removeEventListener('touchend', up); removeEventListener('touchcancel', up) }
  }, [])
  // Al girar la pantalla o al volver de otra página o pestaña, sigue en el mismo
  useEffect(() => {
    const el = box.current!, watch = new ResizeObserver(() => { if (el.clientHeight) el.scrollTop = live.current.at * tall() })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const once = useRef(false)
  useLayoutEffect(() => { if (once.current) restart(); once.current = true }, [home])

  /** Pasa al siguiente. Si hay una ventana delante, o se está deslizando, espera */
  const wait = useRef(0)
  useEffect(() => () => clearTimeout(wait.current), [])
  const next = (i: number) => {
    clearTimeout(wait.current)
    const el = box.current, s = live.current
    if (!el || s.at !== i) return
    const y = i * tall()
    if (!el.clientHeight || s.touching || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz') || Math.abs(el.scrollTop - y) > 2) { wait.current = window.setTimeout(() => next(i), 700); return }
    el.scrollTo({ top: y + tall(), behavior: calm() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (!seen) return
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0, el = box.current!
      if (!dir || !el.clientHeight || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz')) return
      e.preventDefault()
      el.scrollTo({ top: (live.current.at + dir) * tall(), behavior: calm() ? 'auto' : 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [seen])

  /** Quien se queda parado ve cómo seguir. Deslizar, tocar o una tecla lo quitan y vuelven a contar */
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if (!seen) return
    const el = box.current!
    let t = 0
    const again = () => { clearTimeout(t); setIdle(false); t = window.setTimeout(() => setIdle(true), IDLE_MS) }
    again()
    el.addEventListener('scroll', again, { passive: true })
    addEventListener('pointerdown', again)
    addEventListener('keydown', again)
    return () => { clearTimeout(t); setIdle(false); el.removeEventListener('scroll', again); removeEventListener('pointerdown', again); removeEventListener('keydown', again) }
  }, [seen])

  /** La respuesta que completa el día lo celebra en la barra de arriba, y la pieza sale después */
  const party = useRef(0)
  useEffect(() => () => clearTimeout(party.current), [])
  const count = () => {
    const before = piecesOf(getState()), days = getState().days.length
    countReel()
    if (getState().days.length === days) return
    onParty(true)
    party.current = window.setTimeout(() => {
      const pieces = piecesOf(getState())
      if (pieces > before) giveDayPiece(pieces)
      onParty(false)
    }, PARTY_MS)
  }

  const back = ups >= UPS
  return (
    <div className="reels-feed">
      <div className="feed-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {items.map((x, i) => {
          const on = i === now, near = Math.abs(i - now) < 3, key = `${round}-${x.id}`, props = { 'aria-hidden': !on, 'data-feed': x.id }
          const { pill } = x, { lesson } = pill
          return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={pillPattern(pill)}>
              {/* La respondida sigue montada, para que esté igual al volver atrás */}
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><MiniPill place="reels" first={pill} on={on && seen} onAnswer={() => { count(); setAnswered((all) => new Set(all).add(x.id)) }} onEnd={() => next(i)} onLesson={lesson && (() => start(subTest(lesson)))} /></div>}
            </section>
          )
        })}
      </div>
      <DayGoal />
      {/* Ya respondida, su «Sigue deslizando» lo dice */}
      {idle && !answered.has(items[now]?.id) && <p className="feed-hint"><svg viewBox="0 0 24 14" aria-hidden><path d="M3 11l9-8 9 8" /></svg>Desliza para pasar al siguiente</p>}
      {/* Igual que la de la zona en la Ruta */}
      <button className={`zone-bar feed-bar ${back ? 'on' : ''}`} inert={!back} onClick={() => restart()}>
        <img src="./icons/reels.webp" alt="" />
        <span className="zone-title"><span>Empieza otra vez</span><b>Volver al principio</b></span>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20V5M5 11.5 12 4.5l7 7" /></svg>
      </button>
    </div>
  )
}
