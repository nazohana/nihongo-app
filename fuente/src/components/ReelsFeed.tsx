import { useIdle } from '../lib/idle'
import { useView } from '../lib/usage'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { StartQuiz } from '../App'
import { answerCard, cardNow, cardTest } from '../lib/cardProgress'
import { DRILLS } from '../lib/drills'
import { subTest } from '../lib/lesson'
import { patternOf, pillPattern } from '../lib/pattern'
import { closesRun, feedPill, REEL_XP, type Pill } from '../lib/pill'
import { pointNow, type Step } from '../lib/route'
import type { ReelFilter } from '../lib/reelFilters'
import { cardFor, cardPills, trialStep, type CardPills, reelsMode, saveReelsMode, zoneName, type ReelsMode } from '../lib/routeReels'
import { claimTopicOmamori, giveDayPiece, piecesOf } from '../lib/pearls'
import { shouldAsk, type Area } from '../lib/skills'
import { letterNotes, theoryOf, THEORY_EVERY, THEORY_FIRST, type Theory as TheoryNote } from '../lib/theory'
import { reelGoal } from '../lib/pace'
import { countReel, getState } from '../lib/store'
import { surveyDue } from '../lib/difficulty'
import { HowHard } from './HowHard'
import { DayGoal } from './DayGoal'
import { MiniPill } from './MiniPill'
import { MoreLike } from './MoreLike'
import type { Result } from './Quiz'
import { ReelsTabs } from './ReelsTabs'
import { RouteStop, type StopKind } from './RouteStop'
import { Theory } from './Theory'
import './reels.css'
import './reels-feed.css'

/** Una pregunta; si se quieren más de esa área (`ask`); si son fáciles o difíciles (`hard`); un párrafo que solo se lee (`note`); o el final de «En ruta», del que no se pasa (`stop`) */
type FeedItem = { id: string; pill?: Pill; /** Practica la ficha que va delante */ drill?: true; ask?: Area; hard?: true; note?: TheoryNote; stop?: StopKind }

/** Cuántos se añaden cada vez, y con cuántos por delante: pocos, para que se note pronto lo que se va fallando */
const MORE = 6, AHEAD = 3
/** Deslizamientos seguidos hacia atrás con los que sale «Volver al principio» */
const UPS = 5
/** Lo que se ve la celebración del día antes de que salga su pieza */
const PARTY_MS = 4500

/** Una de la carta de la Ruta que se prueba, si le toca (trialStep) */
let trial: { step: Step; hard: number; draw: () => Pill | undefined } | undefined
function trialPill(): Pill | undefined {
  const s = getState(), step = trialStep(s)
  if (!step) return
  if (trial?.step.id !== step.id || trial.hard !== s.tune.step) trial = { step, hard: s.tune.step, draw: cardPills(step) }
  const pill = trial.draw()
  return pill && { ...pill, trial: step }
}
/** Los siguientes, sin fin */
let made = 0
const more = (picked: ReelFilter[]) => Array.from({ length: MORE }, (): FeedItem => ({ id: `${made++}`, pill: (!picked.length && trialPill()) || feedPill(picked) }))
/** Mete la teoría entre las preguntas que se añaden detrás de `all`: una de cada THEORY_EVERY, siempre con una pregunta delante y otra detrás. `draw` da una que no esté ya y, en «En ruta», con las preguntas que la practican, que van justo detrás; `ahead`: las que se han puesto ya antes de ella en esta tanda */
function weave(all: FeedItem[], add: FeedItem[], draw: (used: TheoryNote[], ahead: number) => { note: TheoryNote; pills?: Pill[] } | undefined): FeedItem[] {
  const used = all.flatMap((x) => x.note ?? []), out: FeedItem[] = []
  let gap = all.slice(all.findLastIndex((x) => x.note) + 1).filter((x) => x.pill).length
  for (const x of add) {
    if (gap >= (used.length ? THEORY_EVERY - 1 : THEORY_FIRST)) {
      const found = draw(used, out.filter((y) => y.pill).length)
      if (found) {
        const pills = found.pills ?? []
        used.push(found.note)
        out.push({ id: `${made++}`, note: found.note }, ...pills.map((pill): FeedItem => ({ id: `${made++}`, pill, drill: true })))
        gap = pills.length
      }
    }
    out.push(x)
    if (x.pill) gap++
  }
  return out
}
const stop = (kind: StopKind): FeedItem => ({ id: `${made++}`, stop: kind })

/** Lo que se está viendo de la Ruta: la carta que toca, cuántas lleva hechas y de dónde salen sus preguntas */
interface Card { step?: Step; done: number; total: number; draw?: CardPills }
function cardOf(anew = false): Card {
  const step = pointNow(getState())
  if (!step || step.kind === 'gift') return { step, done: 0, total: 0 }
  const { done, total } = cardNow(step)
  return { step, done, total, draw: cardPills(step, anew) }
}
const same = (a: Card, b: Card) => a.step?.id === b.step?.id && a.done === b.done

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * La pestaña Reels: ocupa todo el hueco entre la barra de arriba y la de abajo, y cada gesto pasa a otro. Solo preguntas, sin fin: las lecciones y los módulos están en Home.
 * Arriba se elige entre «En ruta», solo con preguntas de la carta de la Ruta que toca, hasta terminarla (lib/routeReels.ts), y «Libre», con las de cualquier parte (lib/skills.ts) o, con los chips de al lado, solo de lo elegido (lib/reelFilters.ts).
 * Al volver al principio con la barra, o al tocar su pestaña, todo se sortea otra vez.
 */
export function ReelsFeed({ start, home, seen, onParty, onRoute, onLevel }: { /** Abre el camino de niveles */ onLevel: () => void; start: StartQuiz; /** Abre la Ruta en la carta que toca */ onRoute: () => void; /** Cambia al tocar su pestaña estando en ella: vuelve al principio */ home?: number; /** Es la pestaña que se ve, sin un test encima */ seen: boolean; /** Empieza o acaba la celebración del día */ onParty: (on: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState(reelsMode)
  useView(mode === 'libre', 'Reels', 'Libre')
  /** Los chips elegidos, solo en «Libre» y mientras no se cierre la app */
  const [picked, setPicked] = useState<ReelFilter[]>([])
  const card = useRef<Card>(null!)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  /** La teoría: de la carta que toca o, en «Libre», de los chips elegidos y, sin ninguno, de lo que sea */
  /** `before`: las que ya hay delante sin responder. En «En ruta», si tras ellas no quedan en la carta las dos que practican la ficha, no sale */
  const theory = (m: ReelsMode, chips: ReelFilter[], before: number) => (used: TheoryNote[], ahead: number) => {
    const c = card.current
    if (m === 'ruta') return c.total - c.done - before - ahead < DRILLS ? undefined : c.draw?.after(used)
    const note = theoryOf(chips, used)
    return note && { note }
  }
  const pending = (list: FeedItem[]) => list.slice(live.current.at).filter((x) => x.pill && !answered.has(x.id)).length
  /** Los primeros de una pestaña: en «En ruta», los de la carta que toca ahora */
  const fresh = (m: ReelsMode, chips: ReelFilter[]): FeedItem[] => {
    if (m === 'libre') return weave([], more(chips), theory(m, chips, 0))
    const c = card.current = cardOf()
    setProgress({ done: c.done, total: c.total })
    // Una lección de los alfabetos sin empezar enseña antes sus letras
    const letters = c.step && !c.done ? letterNotes(c.step.id).map((note): FeedItem => ({ id: `${made++}`, note })) : []
    return !c.step ? [stop('fin')] : c.step.kind === 'gift' ? [stop('omamori')] : c.done >= c.total ? [stop('hecha')] : [...letters, ...weave(letters, rest(m), theory(m, chips, 0))]
  }
  const rest = (m: ReelsMode): FeedItem[] => (m === 'libre' ? more(picked) : Array.from({ length: MORE }, () => card.current.draw?.()).flatMap((pill) => (pill ? [{ id: `${made++}`, pill }] : [])))
  const [items, setItems] = useState<FeedItem[]>([])
  /** Cambia al empezar de nuevo, para que las mini pills no conserven su respuesta */
  const [round, setRound] = useState(0)
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set())
  const [now, setNow] = useState(0), [ups, setUps] = useState(0)

  /** Lo mismo que se pinta, al día dentro de los gestos. `at`: el reel que se ve */
  const live = useRef({ at: 0, ups: 0, touching: false })
  /** Lo que mide una pantalla, con sus decimales: redondeado, tras muchos reels ya no cuadraría */
  const tall = () => box.current!.getBoundingClientRect().height

  /** Respondida la última de la carta, a punto de abrir su resultado */
  const ended = useRef(false)
  const restart = (m = mode, chips = picked) => {
    live.current.at = 0; live.current.ups = 0; ended.current = false
    box.current!.scrollTop = 0
    setNow(0); setUps(0); setItems(fresh(m, chips)); setAnswered(new Set()); setRound((n) => n + 1)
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
  useEffect(() => { if (items.length && now + AHEAD >= items.length && !items[items.length - 1].stop) { const add = rest(mode); if (add.length) setItems([...items, ...weave(items, add, theory(mode, picked, pending(items)))]) } }, [now, items.length])
  // Los primeros. Y al volver a la pestaña, si la carta ha avanzado en la Ruta, los que tocan ahora
  // En «Libre», al volver del resultado de la carta que se probaba
  useLayoutEffect(() => { if (!items.length || (seen && (mode === 'ruta' ? !same(card.current, cardOf()) : tried && items[items.length - 1].stop))) restart() }, [seen])
  // El círculo de «En ruta» también se ve en «Libre»: por donde va la carta que toca, también al volver de la Ruta
  useLayoutEffect(() => { if (seen && mode === 'libre') { const { done, total } = cardOf(); setProgress({ done, total }) } }, [seen, mode, round])
  /** Los chips son de «Libre»: al elegir uno se pasa a ella, y al tocar una pestaña se quitan todos */
  const choose = (m: ReelsMode, chips: ReelFilter[] = []) => {
    if (m === mode && !chips.length && !picked.length) return
    if (m !== mode) { saveReelsMode(m); setMode(m) }
    setPicked(chips); restart(m, chips)
  }
  const toggle = (id: ReelFilter) => choose('libre', picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])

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
    if (!el.clientHeight || s.touching || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz, .word-tip') || Math.abs(el.scrollTop - y) > 2) { wait.current = window.setTimeout(() => next(i), 700); return }
    if (ended.current) return openCard()
    el.scrollTo({ top: y + tall(), behavior: calm() ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (!seen) return
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0, el = box.current!
      if (!dir || e.defaultPrevented || !el.clientHeight || document.querySelector('[aria-modal=true], .modal, .level-path, .quiz, .word-tip')) return
      e.preventDefault()
      el.scrollTo({ top: (live.current.at + dir) * tall(), behavior: calm() ? 'auto' : 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [seen])

  const [idle] = useIdle(box, seen)

  /** La respuesta que completa el día lo celebra en la barra de arriba, y la pieza sale después */
  const party = useRef(0)
  useEffect(() => () => clearTimeout(party.current), [])
  const count = (ok: boolean) => {
    const before = piecesOf(getState()), days = getState().days.length
    countReel(reelGoal(), closesRun(ok))
    if (getState().days.length === days) return
    onParty(true)
    party.current = window.setTimeout(() => {
      const pieces = piecesOf(getState())
      if (pieces > before) giveDayPiece(pieces)
      onParty(false)
    }, PARTY_MS)
  }

  /** Cuándo empezó la pregunta que se ve: su tiempo cuenta en el de la carta */
  const since = useRef(0)
  useEffect(() => { since.current = Date.now() }, [now, seen, round])
  /** Respondida la última, se pasa directo al resultado: al acabar el espíritu, al deslizar o al volver a la pestaña. `tried`: ya se ha abierto; si se sale sin verlo (al no crear la cuenta), se queda el botón */
  const [tried, setTried] = useState(false)
  const openCard = () => { ended.current = false; setTried(true); start({ ...cardTest(card.current.step!), ended: true }) }
  useEffect(() => { if (seen && !tried && items[now]?.stop === 'hecha') openCard() }, [seen, tried, items, now])

  /** El mismo de la Ruta: al abrirlo ya toca la carta siguiente */
  const openGift = () => { claimTopicOmamori(card.current.step!.topic.id); restart() }

  /** Devuelve por dónde va la carta de la Ruta, si en «Libre» ha contado para ella */
  const answer = (x: FeedItem, result: Result, area?: Area) => {
    count(result.ok)
    const { trial } = x.pill!, hard = getState().tune.step
    // Aunque sea una de cada cien: lo que se responde en «Libre» de la carta que toca también la llena
    const own = mode === 'ruta' ? undefined : trial && trialStep(getState(), true)?.id === trial.id ? trial : cardFor(getState(), x.pill!)
    if (own) card.current = { step: own, ...cardNow(own) }
    if (mode === 'ruta' || own) {
      const c = card.current, last = answerCard(c.step!, { ...result, ...(result.ok && { paid: REEL_XP }) }, Math.min(120, Math.round((Date.now() - since.current) / 1000)), x.pill!.act ?? x.pill!.from)
      c.done++
      if (mode === 'ruta' || c.step!.id === pointNow(getState())?.id) setProgress({ done: c.done, total: c.total })
      // Detrás de la última ya no hay más de esta carta
      if (last) { ended.current = true; setTried(false); setItems((all) => [...all.slice(0, all.indexOf(x) + 1), stop('hecha')]); setAnswered((all) => new Set(all).add(x.id)); return own && { done: c.done, total: c.total } }
    }
    setAnswered((all) => new Set(all).add(x.id))
    // La respuesta se apunta justo después de esto (choose, en MiniPill.tsx)
    setTimeout(() => {
      // Recién apuntada: si ahora parece fácil o difícil, se pregunta; si la dificultad ha cambiado sola, lo que venía detrás se hace de nuevo
      if (surveyDue(getState())) return setItems((all) => { const i = all.indexOf(x); return i < 0 ? all : [...all.slice(0, i + 1), { id: `${made++}`, hard: true }, ...all.slice(i + 1)] })
      if (getState().tune.step !== hard) return redraw(x)
      if (mode === 'ruta' || !area || picked.length || !shouldAsk(getState(), area)) return
      setItems((all) => { const i = all.indexOf(x); return i < 0 || all[i + 1]?.ask || all[i + 1]?.note ? all : [...all.slice(0, i + 1), { id: `${made++}`, ask: area }, ...all.slice(i + 1)] })
    })
    return own && { done: card.current.done, total: card.current.total }
  }
  /** Lo que venía detrás se vuelve a sortear, ya con lo que se ha pedido */
  const redraw = (x: FeedItem) => {
    setAnswered((all) => new Set(all).add(x.id))
    if (mode === 'ruta') card.current = cardOf(true)
    setItems((all) => {
      // Salvo la que aún practica la ficha de antes
      const i = all.indexOf(x), kept = all.slice(0, x.drill && all[i + 1]?.drill ? i + 2 : i + 1)
      return [...kept, ...weave(kept, rest(mode), theory(mode, picked, kept.length - 1 - i))]
    })
  }

  const back = ups >= UPS
  return (
    <div className="reels-feed">
      <div className="feed-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {items.map((x, i) => {
          const on = i === now, near = Math.abs(i - now) < 3, key = `${round}-${x.id}`, props = { 'aria-hidden': !on, 'data-feed': x.id }
          if (x.stop) return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={(mode === 'ruta' && card.current.step && patternOf(card.current.step.id)) || pillPattern({ lesson: true })}>
              {(x.stop !== 'hecha' || tried) && <div className="reel-in" inert={!on}><RouteStop kind={x.stop} on={on && seen} onGo={x.stop === 'hecha' ? openCard : x.stop === 'omamori' ? openGift : onRoute} onFree={() => choose('libre')} /></div>}
            </section>
          )
          if (x.ask) return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={pillPattern({ lesson: true })}>
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><MoreLike area={x.ask} on={on && seen} onTaste={() => redraw(x)} onEnd={() => next(i)} /></div>}
            </section>
          )
          if (x.hard) return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={pillPattern({ lesson: true })}>
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><HowHard on={on && seen} onSay={() => redraw(x)} onEnd={() => next(i)} /></div>}
            </section>
          )
          if (x.note) return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={(mode === 'ruta' && patternOf(card.current.step!.id)) || pillPattern({ lesson: true })}>
              {near && <div className="reel-in" inert={!on}><Theory note={x.note} on={on && seen} zone={mode === 'ruta' ? zoneName(card.current.step!) : undefined} /></div>}
            </section>
          )
          const pill = x.pill!, { lesson } = pill, own = mode === 'ruta' && patternOf(card.current.step!.id)
          return (
            <section key={key} {...props} className={`feed-item reel ${on ? 'on' : ''}`} style={own || pillPattern(pill)}>
              {/* La respondida sigue montada, para que esté igual al volver atrás */}
              {(near || answered.has(x.id)) && <div className="reel-in" inert={!on}><MiniPill place="reels" first={pill} on={on && seen} onAnswer={(result) => answer(x, result, pill.area)} onEnd={() => next(i)} onLesson={lesson && (() => start(subTest(lesson)))} /></div>}
            </section>
          )
        })}
      </div>
      <ReelsTabs mode={mode} seen={seen} onChoose={(m) => choose(m)} picked={picked} onPick={toggle} onLevel={onLevel} {...progress} />
      <DayGoal seen={seen} />
      {/* Ya respondida, su «Sigue deslizando» lo dice */}
      {idle && !items[now]?.stop && !items[now]?.pill?.chat && !answered.has(items[now]?.id) && <p className="feed-hint">Desliza para pasar al siguiente</p>}
      {/* Igual que la de la zona en la Ruta */}
      <button className={`zone-bar feed-bar ${back ? 'on' : ''}`} inert={!back} onClick={() => restart()}>
        <img src="./icons/reels.webp" alt="" />
        <span className="zone-title"><span>Empieza otra vez</span><b>Volver al principio</b></span>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20V5M5 11.5 12 4.5l7 7" /></svg>
      </button>
    </div>
  )
}
