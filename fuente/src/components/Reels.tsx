import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { Es, Ja } from '../lib/furigana'
import { askLesson, lessonPrices } from '../lib/locks'
import { patternOf, pillPattern } from '../lib/pattern'
import { newPill, type Pill } from '../lib/pill'
import { rateOf, reelQuiz, reelsOf, type Reel } from '../lib/reels'
import { finderOf, IDEAS, search, type Hit } from '../lib/reelSearch'
import { getState, useStore } from '../lib/store'
import { MiniPill, signLength } from './MiniPill'
import { Price } from './Pearls'
import { Icon, ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
import { LevelChip } from './XpBar'
import './reels.css'

const Text = ({ text }: { text: string }) => (text.includes('{') ? <Ja text={text} /> : <Es text={text} />)
const Art = ({ reel }: { reel: Reel }) => <span className={`reel-art ${reel.cut ? 'cut' : ''}`}><img src={reel.img} alt="" loading="lazy" draggable={false} /><ImgTag text={reel.tag} /></span>

/** Un reel como tarjeta: en la fila de Home y en los resultados del buscador. `why`: por qué sale. */
const ReelCard = ({ reel, why, price, onClick }: { reel: Reel; why?: string; /** Si está bloqueada, lo que cuesta */ price?: number; onClick: () => void }) => (
  <button className={`weekly-card reel-card ${price ? 'shut' : ''}`} style={patternOf(reel.back)} onClick={onClick}>
    <Art reel={reel} />
    <span className="reel-name"><Text text={reel.title.replace(/ \(.*\)$/, '')} /></span>
    {why && <span className="reel-why"><Text text={why} /></span>}
    {!!price && <span className="reel-price"><Icon name="lock" size={22} /><span className="sr-only">Bloqueada: </span><Price n={price} /></span>}
  </button>
)

/** Entre lección y lección va una mini pill. Su `id` no cambia aunque se ponga otra pregunta */
type Item = Reel | { id: string; pill: Pill }
const mix = (reels: Reel[]): Item[] => reels.flatMap((r, i): Item[] => (i ? [{ id: `pill-${i}`, pill: newPill('reels') }, r] : [r]))

const PillCard = ({ pill, onClick }: { pill: Pill; onClick: () => void }) => (
  <button className="weekly-card reel-card" style={pillPattern(pill)} onClick={onClick}>
    <span className="reel-art cut reel-sign"><ImgTag text="Mini pill" /><span lang={pill.ja ? 'ja' : undefined} style={{ '--n': Math.max(pill.ja ? 1.4 : 2, signLength(pill)) } as CSSProperties}>{pill.prompt.includes('{') ? <Ja text={pill.prompt} /> : pill.prompt}</span></span>
    <span className="reel-name">{pill.title}</span>
  </button>
)

/** Cuántos se ven en la fila; a pantalla completa se sigue con los demás */
const IN_ROW = 5

/** Módulo de Home: una fila de reels. Al tocar uno se abren a pantalla completa, por ese. */
export function ReelsSection({ start }: { start: StartQuiz }) {
  const [items, setItems] = useState(() => mix(reelsOf(getState())))
  /** Las preguntas ya respondidas: al cerrar se cambian por otras */
  const used = useRef(new Set<string>())
  const close = () => { setAt(null); if (used.current.size) setItems((all) => all.map((x) => (used.current.has(x.id) ? { id: x.id, pill: newPill('reels') } : x))) }
  const [at, setAt] = useState<number | null>(null)
  return (
    <>
      <WeeklyModule place="reels" row title="¿Qué te apetece estudiar?" text="Navega a través de los reels y para donde te interese más." onOpen={() => setAt(0)}>
        {items.slice(0, IN_ROW).map((r, i) => ('pill' in r ? <PillCard key={r.id} pill={r.pill} onClick={() => setAt(i)} /> : <ReelCard key={r.id} reel={r} onClick={() => setAt(i)} />))}
      </WeeklyModule>
      {at !== null && <ReelsView items={items} from={at} start={start} onAnswer={(id) => used.current.add(id)} onClose={close} />}
    </>
  )
}

/** Compra esa lección suelta y la empieza */
const unlock = (r: Reel, price: number, start: StartQuiz) => askLesson({ ...r, price }, () => start(reelQuiz(r, getState())))

/** Los reels, uno por pantalla: cada gesto hacia arriba pasa al siguiente. `under`: tapado por el buscador o por sus resultados. */
function Pager({ items, from, start, under, onAnswer }: { items: Item[]; from: number; start: StartQuiz; under: boolean; /** Se ha respondido esa mini pill */ onAnswer?: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(from)
  const state = useStore((s) => s), prices = useMemo(() => lessonPrices(state), [state])
  useLayoutEffect(() => { const el = box.current!; el.scrollTop = from * el.clientHeight }, [from])
  // Al girar la pantalla o salir el teclado cambia el alto: se queda en el mismo
  const seen = useRef(from)
  useEffect(() => {
    const el = box.current!, watch = new ResizeObserver(() => { el.scrollTop = seen.current * el.clientHeight })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const onScroll = () => { const el = box.current!, i = Math.round(el.scrollTop / el.clientHeight); if (i !== seen.current) { seen.current = i; setNow(i) } }
  /** Respondida una mini pill, baja sola al siguiente; si hay una ventana delante o se está deslizando, espera */
  const wait = useRef(0), hidden = useRef(under)
  hidden.current = under
  useEffect(() => () => clearTimeout(wait.current), [])
  const next = (i: number) => {
    clearTimeout(wait.current)
    const el = box.current
    if (!el || seen.current !== i || i + 1 >= items.length) return
    if (hidden.current || document.querySelector('.modal, .level-path, .quiz') || Math.abs(el.scrollTop - i * el.clientHeight) > 2) { wait.current = window.setTimeout(() => next(i), 700); return }
    el.scrollTo({ top: (i + 1) * el.clientHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  useEffect(() => {
    if (under) return
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0
      if (!dir || document.querySelector('.quiz')) return
      e.preventDefault()
      box.current!.scrollTo({ top: (seen.current + dir) * box.current!.clientHeight, behavior: 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [under])
  return (
    <div className="reels-page" inert={under}>
      <div className="reels-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {items.map((r, i) => ('pill' in r ? (
          // Siempre montada, para que lo respondido siga ahí al volver atrás
          <section key={r.id} className={`reel ${i === now ? 'on' : ''}`} style={pillPattern(r.pill)} aria-hidden={i !== now}>
            <div className="reel-in" inert={i !== now}><MiniPill place="reels" first={r.pill} onAnswer={() => onAnswer?.(r.id)} onEnd={() => next(i)} /></div>
          </section>
        ) : (
          <section key={r.id} className={`reel ${i === now ? 'on' : ''}`} style={patternOf(r.back)} aria-hidden={i !== now}>
            {/* Los de al lado ya están listos; los demás se montan al acercarse */}
            {Math.abs(i - now) < 3 && <div className="reel-in">
              <Art reel={r} />
              <span className="reel-over">{r.over}{r.done(state) && <b>✓ Hecha</b>}</span>
              <h2><Text text={r.title} /></h2>
              <p className="reel-text"><Text text={r.text} /></p>
              <button className="btn primary wide" tabIndex={i === now ? 0 : -1} onClick={() => (prices.has(r.id) ? unlock(r, prices.get(r.id)!, start) : start(reelQuiz(r, getState())))}>{prices.has(r.id) ? <span className="buy-label">Desbloquear por <Price n={prices.get(r.id)!} /></span> : <>Estudiar {r.what}</>}</button>
              <p className="reel-rate">{prices.has(r.id) ? 'Aún no has llegado a esta lección. Puedes desbloquear solo esta.' : <>Acierto medio estimado: <b>{rateOf(r)}%</b></>}</p>
            </div>}
          </section>
        )))}
      </div>
      {now === from && now < items.length - 1 && <span className="reels-hint" aria-hidden>Desliza hacia arriba</span>}
    </div>
  )
}

const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>

/** El pasador: los reels a pantalla completa, con su buscador arriba. Se queda debajo del test, para seguir por ahí al acabarlo. */
function ReelsView({ items, from, start, onAnswer, onClose }: { items: Item[]; from: number; start: StartQuiz; onAnswer: (id: string) => void; onClose: () => void }) {
  // Buscando salen solo lecciones
  const reels = useMemo(() => items.filter((x) => 'spec' in x), [items])
  const field = useRef<HTMLInputElement>(null)
  const [finding, setFinding] = useState(false), [query, setQuery] = useState('')
  /** Los resultados, abiertos por el que se ha tocado */
  const [found, setFound] = useState<{ reels: Reel[]; at: number } | null>(null)
  // Preparar los textos cuesta un poco: solo al ir a buscar
  const finder = useMemo(() => (finding ? finderOf(getState()) : null), [finding])
  const typed = useDeferredValue(query.trim().replace(/^[a-z]$/i, ''))
  const hits = useMemo(() => (finder && typed ? search(finder, typed) : []), [finder, typed])
  const state = useStore((s) => s), prices = useMemo(() => lessonPrices(state), [state])
  const cards: Hit[] = typed ? hits : reels.map((reel) => ({ reel }))
  const stop = () => { setFinding(false); setQuery(''); field.current?.blur() }
  useBack(true, onClose)
  useBack(finding, stop)
  useBack(!!found, () => setFound(null))
  const back = found ? () => setFound(null) : finding ? stop : onClose
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => { grid.current?.scrollTo(0, 0) }, [typed])
  const ideas = <div className="reels-ideas">{IDEAS.map((x) => <button key={x} onClick={() => { setQuery(x); field.current?.blur() }}>{x}</button>)}</div>
  return createPortal(
    <div className="reels" role="dialog" aria-modal="true" aria-label="Reels para elegir qué estudiar">
      <Pager items={items} from={from} start={start} under={finding} onAnswer={onAnswer} />
      {finding && (
        <div className="reels-find" ref={grid} inert={!!found} onScroll={() => { if (document.activeElement === field.current && grid.current!.scrollTop > 8) field.current?.blur() }}>
          {(!typed || !hits.length) && <>
            {!!typed && <p className="reels-none">No hay nada para «{typed}». Prueba con otra palabra o con una de estas.</p>}
            {ideas}
          </>}
          <p className="sr-only" role="status">{typed ? `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}` : ''}</p>
          <div className="reels-grid">{cards.map(({ reel, why }, i) => <ReelCard key={reel.id} reel={reel} why={why ?? (reel.over === reel.tag || reel.over === reel.title ? '' : reel.over)} price={prices.get(reel.id)} onClick={() => { field.current?.blur(); setFound({ reels: cards.map((x) => x.reel), at: i }) }} />)}</div>
        </div>
      )}
      {found && <Pager items={found.reels} from={found.at} start={start} under={false} />}
      <div className="reels-bar">
        <button className="icon-btn" autoFocus onClick={back} aria-label={finding ? 'Atrás' : 'Cerrar'}>{finding ? '‹' : '✕'}</button>
        <form className="reels-search" role="search" onSubmit={(e) => { e.preventDefault(); field.current?.blur() }}>
          <Loupe />
          <input ref={field} value={query} placeholder="Busca tema o palabra" aria-label="Busca un tema, una lección o una palabra" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
            onFocus={() => { setFinding(true); setFound(null) }} onChange={(e) => setQuery(e.target.value)} />
          {query && <button type="button" onClick={() => { setQuery(''); field.current?.focus() }} aria-label="Borrar">✕</button>}
        </form>
        {/* La de arriba queda tapada: aquí llega el +10 de las mini pills */}
        <LevelChip place="reels" />
      </div>
    </div>, document.querySelector('.app')!)
}
