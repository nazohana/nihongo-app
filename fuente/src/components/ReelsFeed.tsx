import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { subTest } from '../lib/lesson'
import { patternOf, pillPattern } from '../lib/pattern'
import { feedPill, type Pill } from '../lib/pill'
import { reelsOf, type Reel } from '../lib/reels'
import { getState } from '../lib/store'
import { MiniPill } from './MiniPill'
import { LessonReel, Loupe, ReelsFinder } from './Reels'
import { AsReel } from './Weekly'
import './reels.css'
import './reels-feed.css'

/** Lo que puede ocupar una pantalla: un módulo de Home, una mini pill o una lección */
export type FeedItem = { id: string; module: () => ReactNode } | { id: string; pill: Pill } | { id: string; reel: Reel }

/** Cuántos se añaden cada vez, y con cuántos por delante */
const MORE = 12, AHEAD = 5
/** Deslizamientos seguidos hacia atrás con los que sale «Volver al principio» */
const UPS = 5

/** Tras los módulos, sin fin: dos mini pills (una de ellas, de los ejercicios de los tests) y una lección entera, de temas al azar */
function more(from: number, lessons: Reel[]): FeedItem[] {
  return Array.from({ length: MORE }, (_, i): FeedItem => {
    const id = `${from + i}`
    if (i % 3 === 2) {
      if (!lessons.length) lessons.push(...reelsOf(getState()))
      const reel = lessons.shift()
      if (reel) return { id, reel }
    }
    return { id, pill: feedPill() }
  })
}

/** Con lo que se entra desde Home: la lección tocada y las que la siguen, con una mini pill entre cada dos */
const fromHome = (reels: Reel[]) => reels.flatMap((reel, i): FeedItem[] => [...(i ? [{ id: `pill-${i}`, pill: feedPill() }] : []), { id: `home-${reel.id}`, reel }])

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * La pestaña Reels: ocupa toda la pantalla menos la barra de abajo, y cada gesto pasa a otro. `modules` hace los primeros; después siguen sin fin (`more`).
 * Al volver al principio con la barra, o al tocar su pestaña, todo se sortea otra vez. Desde la fila de Home (`open`) se entra por la lección tocada.
 */
export function ReelsFeed({ start, modules, open, home, hidden }: { /** Las lecciones con las que se entra desde Home, desde la tocada. `n` cambia cada vez */ open?: { reels: Reel[]; n: number }; start: StartQuiz; modules: () => FeedItem[]; /** Cambia al tocar su pestaña estando en ella: vuelve al principio */ home?: number; hidden: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const lessons = useRef<Reel[]>([])
  const fresh = (reels?: Reel[]): FeedItem[] => { lessons.current = []; const list = reels ? fromHome(reels) : modules(); return [...list, ...more(list.length, lessons.current)] }
  const [items, setItems] = useState(() => fresh(open?.reels))
  /** Cambia al empezar de nuevo, para que las mini pills no conserven su respuesta */
  const [round, setRound] = useState(0)
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set())
  const [now, setNow] = useState(0), [ups, setUps] = useState(0)
  const [finding, setFinding] = useState(false)

  /** Lo mismo que se pinta, al día dentro de los gestos. `at`: el reel que se ve */
  const live = useRef({ at: 0, ups: 0, touching: false })
  /** Lo que mide una pantalla, con sus decimales: redondeado, tras muchos reels ya no cuadraría */
  const tall = () => box.current!.getBoundingClientRect().height

  const restart = (reels?: Reel[]) => {
    live.current.at = 0; live.current.ups = 0
    box.current!.scrollTop = 0
    setNow(0); setUps(0); setItems(fresh(reels)); setAnswered(new Set()); setRound((n) => n + 1)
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
  useEffect(() => { if (now + AHEAD >= items.length) setItems((all) => [...all, ...more(all.length, lessons.current)]) }, [now, items.length])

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
  useLayoutEffect(() => { if (once.current) restart() }, [home])
  useLayoutEffect(() => { if (once.current) restart(open?.reels); once.current = true }, [open])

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
    if (hidden) return
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0, el = box.current!
      if (!dir || !el.clientHeight || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz')) return
      e.preventDefault()
      el.scrollTo({ top: (live.current.at + dir) * tall(), behavior: calm() ? 'auto' : 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [hidden])

  const back = ups >= UPS
  return (
    <div className="reels-feed" hidden={hidden}>
      <div className="feed-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {items.map((x, i) => {
          const on = i === now, near = Math.abs(i - now) < 3, key = `${round}-${x.id}`, props = { 'aria-hidden': !on, 'data-feed': x.id }
          if ('module' in x) return (
            <section key={key} {...props} className={`feed-item ${on ? 'on' : ''}`}>
              {near && <div className="feed-in" inert={!on}><AsReel value>{x.module()}</AsReel></div>}
            </section>
          )
          if ('reel' in x) return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={patternOf(x.reel.back)}>
              {near && <LessonReel reel={x.reel} on={on} start={start} />}
            </section>
          )
          const { pill } = x, { lesson } = pill
          return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={pillPattern(pill)}>
              {/* La respondida sigue montada, para que esté igual al volver atrás */}
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><MiniPill place="reels" first={pill} on={on && !hidden} onAnswer={() => setAnswered((all) => new Set(all).add(x.id))} onEnd={() => next(i)} onLesson={lesson && (() => start(subTest(lesson)))} /></div>}
            </section>
          )
        })}
      </div>
      {/* Igual que la de la zona en la Ruta */}
      <button className={`zone-bar feed-bar ${back ? 'on' : ''}`} inert={!back} onClick={() => restart()}>
        <img src="./icons/reels.webp" alt="" />
        <span className="zone-title"><span>Empieza otra vez</span><b>Volver al principio</b></span>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20V5M5 11.5 12 4.5l7 7" /></svg>
      </button>
      <button className="feed-find icon-btn" onClick={() => setFinding(true)} aria-label="Buscar un tema o una palabra"><Loupe /></button>
      {finding && <ReelsFinder start={start} onClose={() => setFinding(false)} />}
    </div>
  )
}
