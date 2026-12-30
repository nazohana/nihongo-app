import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { weekOf } from '../lib/badges'
import { subTest } from '../lib/lesson'
import { missionsOf } from '../lib/missions'
import { patternOf, pillPattern } from '../lib/pattern'
import { feedPill, type Pill } from '../lib/pill'
import { reelsOf, type Reel } from '../lib/reels'
import { getState, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { MiniPill } from './MiniPill'
import { LessonReel, Loupe, ReelsFinder } from './Reels'
import { AsReel } from './Weekly'
import './reels.css'
import './home-feed.css'

/** Lo que puede ocupar una pantalla: un módulo de la portada (`next` pasa al siguiente), una mini pill o una lección */
export type FeedItem = { id: string; module: (next: () => void) => ReactNode } | { id: string; pill: Pill } | { id: string; reel: Reel }

/** Cuántos se añaden cada vez, y con cuántos por delante */
const MORE = 12, AHEAD = 5
/** Deslizamientos seguidos hacia atrás con los que sale «Ver misiones» */
const UPS = 5
/** Qué parte de la pantalla ocupa el primer reel cuando pasa a ocuparla entera; al volver, qué parte se ha bajado cuando vuelven las misiones */
const GROW = .5, SHRINK = .3

/** Tras los módulos, sin fin: dos mini pills y una lección entera, de temas al azar */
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

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * La portada: las misiones y, debajo, los reels. Es una sola página que se desliza: mientras se ven las misiones va suelta y, en cuanto el primer
 * reel ocupa media pantalla, sube solo hasta ocuparla entera (`full`) y desde ahí cada gesto pasa a otro. `children`: lo de arriba.
 * `modules` hace los primeros reels; al volver a las misiones se hacen otra vez y lo demás se vuelve a sortear.
 */
export function HomeFeed({ start, modules, home, hidden, children }: { start: StartQuiz; modules: () => FeedItem[]; /** Cambia al tocar su pestaña estando en ella: vuelve arriba */ home?: number; hidden: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null)
  const lessons = useRef<Reel[]>([])
  const fresh = (): FeedItem[] => { lessons.current = []; const list = modules(); return [...list, ...more(list.length, lessons.current)] }
  const [items, setItems] = useState(fresh)
  /** Cambia al empezar de nuevo, para que las mini pills no conserven su respuesta */
  const [round, setRound] = useState(0)
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set())
  const [full, setFull] = useState(false), [now, setNow] = useState(0), [ups, setUps] = useState(0)
  const [finding, setFinding] = useState(false)

  /** Lo mismo que se pinta, al día dentro de los gestos. `at`: el reel que se ve; `spot`: por dónde iban las misiones */
  const live = useRef({ full: false, at: 0, ups: 0, spot: 0, gliding: 0, touching: false, used: false })
  const edge = () => top.current!.getBoundingClientRect().height
  /** Lo que mide una pantalla, con sus decimales: redondeado, tras muchos reels ya no cuadraría */
  const tall = () => box.current!.getBoundingClientRect().height
  const shut = useRef(hidden)
  shut.current = hidden

  const settle = (on: boolean) => {
    const s = live.current
    if (on && !s.full) { s.at = 0; setNow(0) }
    if (!on && s.full) {
      s.at = 0; s.ups = 0
      setNow(0); setUps(0)
      if (s.used) { s.used = false; setItems(fresh()); setAnswered(new Set()); setRound((n) => n + 1) }
    }
    s.full = on
    setFull(on)
  }
  /** Mientras se mueve sola no hace caso al dedo, que si no la frenaría; se suelta al llegar y levantarlo */
  const free = () => { const el = box.current; if (el && !live.current.gliding && !live.current.touching) el.classList.remove('is-held') }
  const glide = (to: () => number, on: boolean, ms = 340) => {
    const el = box.current!, s = live.current
    cancelAnimationFrame(s.gliding)
    el.classList.add('is-held')
    // Los reels se abren desde ya; al volver, siguen a pantalla completa hasta llegar
    if (on) settle(true)
    const from = el.scrollTop, t0 = performance.now(), len = calm() ? 0 : ms
    const step = (t: number) => {
      const k = len ? Math.min(1, Math.max(0, (t - t0) / len)) : 1
      el.scrollTop = from + (to() - from) * (1 - (1 - k) ** 3)
      if (k < 1) { s.gliding = requestAnimationFrame(step); return }
      s.gliding = 0
      if (!on) settle(false)
      free()
    }
    s.gliding = requestAnimationFrame(step)
  }
  /** A las misiones, desde donde sea: de lejos, primero salta al primer reel */
  const toTop = () => {
    const el = box.current!, first = edge()
    if (el.scrollTop > first + el.clientHeight) { el.classList.add('is-held'); el.scrollTop = first + el.clientHeight * .6 }
    glide(() => 0, false, 420)
  }

  const onScroll = () => {
    const el = box.current!, s = live.current, high = tall()
    if (!high || s.gliding || shut.current) return
    const y = el.scrollTop, first = edge()
    if (!s.full) {
      s.spot = y
      if (y > first - high * (1 - GROW)) glide(edge, true)
      return
    }
    if (y < first - high * SHRINK) return glide(() => 0, false)
    const i = Math.max(0, Math.round((y - first) / high))
    if (i === s.at) return
    s.ups = i < s.at ? s.ups + s.at - i : 0
    s.at = i
    if (i) s.used = true
    setNow(i); setUps(s.ups)
  }
  useEffect(() => { if (now + AHEAD >= items.length) setItems((all) => [...all, ...more(all.length, lessons.current)]) }, [now, items.length])

  useEffect(() => {
    const el = box.current!, s = live.current
    const down = () => { s.touching = true }, up = (e: TouchEvent) => { s.touching = e.touches.length > 0; free() }
    el.addEventListener('touchstart', down, { passive: true })
    // El que se toca puede desaparecer (una carta que cambia): se escucha arriba del todo
    addEventListener('touchend', up)
    addEventListener('touchcancel', up)
    return () => { cancelAnimationFrame(s.gliding); el.removeEventListener('touchstart', down); removeEventListener('touchend', up); removeEventListener('touchcancel', up) }
  }, [])
  // Al girar la pantalla, al cambiar el alto de las misiones o al volver de otra página, sigue donde estaba
  useEffect(() => {
    const el = box.current!, s = live.current
    const watch = new ResizeObserver(() => { if (el.clientHeight && !s.gliding) el.scrollTop = s.full ? edge() + s.at * tall() : s.spot })
    watch.observe(el)
    watch.observe(top.current!)
    return () => watch.disconnect()
  }, [])
  const once = useRef(false)
  useLayoutEffect(() => { if (!once.current) { once.current = true; return } if (live.current.full || live.current.spot) toTop() }, [home])
  useBack(full, toTop)

  /** Pasa al siguiente. Si hay una ventana delante, o se está deslizando, espera */
  const wait = useRef(0)
  useEffect(() => () => clearTimeout(wait.current), [])
  const next = (i: number) => {
    clearTimeout(wait.current)
    const el = box.current, s = live.current
    if (!el || !s.full || s.at !== i) return
    const y = edge() + i * tall()
    if (!el.clientHeight || s.touching || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz') || Math.abs(el.scrollTop - y) > 2) { wait.current = window.setTimeout(() => next(i), 700); return }
    el.scrollTo({ top: y + tall(), behavior: calm() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (!full || hidden) return
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0, el = box.current!
      if (!dir || !el.clientHeight || document.querySelector('[aria-modal=true], .modal, .quiz')) return
      e.preventDefault()
      if (dir < 0 && !live.current.at) toTop()
      else el.scrollTo({ top: edge() + (live.current.at + dir) * tall(), behavior: 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [full, hidden])

  const back = full && ups >= UPS
  return (
    <div className={`home-feed ${full ? 'full' : ''}`} hidden={hidden}>
      <div className="feed-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        <div className="feed-top" ref={top} inert={full}>{children}</div>
        {items.map((x, i) => {
          const on = full && i === now, near = Math.abs(i - now) < 3, props = { 'aria-hidden': full && !on, 'data-feed': x.id }
          if ('module' in x) return (
            <section key={x.id} {...props} className={`feed-item ${on ? 'on' : ''}`}>
              {near && <div className="feed-in" inert={!on}><AsReel value>{x.module(() => next(i))}</AsReel></div>}
            </section>
          )
          if ('reel' in x) return (
            <section key={`${round}-${x.id}`} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={patternOf(x.reel.back)}>
              {near && <LessonReel reel={x.reel} on={on} start={start} />}
            </section>
          )
          const { pill } = x, { lesson } = pill
          return (
            <section key={`${round}-${x.id}`} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={pillPattern(pill)}>
              {/* La respondida sigue montada, para que esté igual al volver atrás */}
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><MiniPill place="reels" first={pill} onAnswer={() => { live.current.used = true; setAnswered((all) => new Set(all).add(x.id)) }} onEnd={() => next(i)} onLesson={lesson && (() => start(subTest(lesson)))} /></div>}
            </section>
          )
        })}
      </div>
      <MissionsBar on={back} onClick={toTop} />
      <button className={`feed-find icon-btn ${full ? 'on' : ''}`} inert={!full} onClick={() => setFinding(true)} aria-label="Buscar un tema o una palabra"><Loupe /></button>
      {finding && <ReelsFinder start={start} onClose={() => setFinding(false)} />}
    </div>
  )
}

/** La barra para volver a las misiones, igual que la de la zona en la Ruta */
function MissionsBar({ on, onClick }: { on: boolean; onClick: () => void }) {
  const week = weekOf(useToday()), left = useStore((s) => missionsOf(s, week).filter((m) => !m.done).length)
  return (
    <button className={`zone-bar feed-bar ${on ? 'on' : ''}`} inert={!on} onClick={onClick}>
      <img src="./icons/examen.webp" alt="" />
      <span className="zone-title"><span>{left ? `Te ${left === 1 ? 'queda 1' : `quedan ${left}`} esta semana` : 'Todas hechas esta semana'}</span><b>Ver misiones</b></span>
      <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20V5M5 11.5 12 4.5l7 7" /></svg>
    </button>
  )
}
