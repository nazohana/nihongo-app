import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { Es, Ja } from '../lib/furigana'
import { askLesson, lessonPrices } from '../lib/locks'
import { patternOf } from '../lib/pattern'
import { rateOf, reelQuiz, reelsOf, type Reel } from '../lib/reels'
import { finderOf, IDEAS, search, type Hit } from '../lib/reelSearch'
import { getState, useStore } from '../lib/store'
import { Price } from './Pearls'
import { Icon, ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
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

/** Cuántos se ven en la fila; a pantalla completa se sigue con los demás */
const IN_ROW = 5

/** Módulo de Home: una fila de lecciones. Al tocar una se ve a pantalla completa, encima de Home, y deslizando salen las demás. No tiene que ver con la pestaña Reels, que es solo de preguntas */
export function ReelsSection({ start }: { start: StartQuiz }) {
  const [reels] = useState(() => reelsOf(getState()))
  const [at, setAt] = useState<number | null>(null), close = () => setAt(null)
  useBack(at !== null, close)
  return (
    <>
      <WeeklyModule place="reels" img="estudiar" row title="¿Qué te apetece estudiar?" text="Gramática, vocabulario, cultura, canciones… Elige la categoría que más te guste y empieza por ahí." onOpen={() => setAt(0)}>
        {reels.slice(0, IN_ROW).map((r, i) => <ReelCard key={r.id} reel={r} onClick={() => setAt(i)} />)}
      </WeeklyModule>
      {at !== null && createPortal(
        <div className="reels" role="dialog" aria-modal="true" aria-label="Lecciones">
          <Pager items={reels} from={at} start={start} />
          <div className="reels-bar"><button className="icon-btn" onClick={close} aria-label="Atrás">‹</button></div>
        </div>, document.querySelector('.app')!)}
    </>
  )
}

/** Compra esa lección suelta y la empieza */
const unlock = (r: Reel, price: number, start: StartQuiz) => askLesson({ ...r, price }, () => start(reelQuiz(r, getState())))

/** Un reel de una lección: dibujo, título, texto y su test */
function LessonReel({ reel: r, on, start }: { reel: Reel; /** Es el que se ve */ on: boolean; start: StartQuiz }) {
  const state = useStore((s) => s), prices = useMemo(() => lessonPrices(state), [state]), price = prices.get(r.id)
  return (
    <div className="reel-in">
      <Art reel={r} />
      <span className="reel-over">{r.over}{r.done(state) && <b>✓ Hecha</b>}</span>
      <h2><Text text={r.title} /></h2>
      <p className="reel-text"><Text text={r.text} /></p>
      <button className="btn primary wide" tabIndex={on ? 0 : -1} onClick={() => (price ? unlock(r, price, start) : start(reelQuiz(r, getState())))}>{price ? <span className="buy-label">Desbloquear por <Price n={price} /></span> : <>Estudiar {r.what}</>}</button>
      <p className="reel-rate">{price ? 'Aún no has llegado a esta lección. Puedes desbloquear solo esta.' : <>Acierto medio estimado: <b>{rateOf(r)}%</b></>}</p>
    </div>
  )
}

/** Las lecciones de la fila o los resultados del buscador, una por pantalla: cada gesto hacia arriba pasa al siguiente. */
function Pager({ items, from, start }: { items: Reel[]; from: number; start: StartQuiz }) {
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(from)
  useLayoutEffect(() => { const el = box.current!; el.scrollTop = from * el.clientHeight }, [from])
  // Al girar la pantalla o salir el teclado cambia el alto: se queda en el mismo
  const seen = useRef(from)
  useEffect(() => {
    const el = box.current!, watch = new ResizeObserver(() => { el.scrollTop = seen.current * el.clientHeight })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const onScroll = () => { const el = box.current!, i = Math.round(el.scrollTop / el.clientHeight); if (i !== seen.current) { seen.current = i; setNow(i) } }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowDown' || e.key === 'PageDown' ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' ? -1 : 0
      if (!dir || document.querySelector('.quiz')) return
      e.preventDefault()
      box.current!.scrollTo({ top: (seen.current + dir) * box.current!.clientHeight, behavior: 'smooth' })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="reels-page">
      <div className="reels-box" ref={box} onScroll={onScroll} tabIndex={-1}>
        {items.map((r, i) => (
          <section key={r.id} className={`reel ${i === now ? 'on' : ''}`} style={patternOf(r.back)} aria-hidden={i !== now}>
            {/* Los de al lado ya están listos; los demás se montan al acercarse */}
            {Math.abs(i - now) < 3 && <LessonReel reel={r} on={i === now} start={start} />}
          </section>
        ))}
      </div>
      {now === from && now < items.length - 1 && <span className="reels-hint" aria-hidden>Desliza hacia arriba</span>}
    </div>
  )
}

const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>

/** El buscador, a pantalla completa: se abre con la primera burbuja de Home y enseña las lecciones como reels. Se queda debajo del test, para seguir por ahí al acabarlo. */
export function ReelsFinder({ start, onClose }: { start: StartQuiz; onClose: () => void }) {
  const [reels] = useState(() => reelsOf(getState()))
  const field = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  /** Los resultados, abiertos por el que se ha tocado */
  const [found, setFound] = useState<{ reels: Reel[]; at: number } | null>(null)
  const finder = useMemo(() => finderOf(getState()), [])
  const typed = useDeferredValue(query.trim().replace(/^[a-z]$/i, ''))
  const hits = useMemo(() => (typed ? search(finder, typed) : []), [finder, typed])
  const state = useStore((s) => s), prices = useMemo(() => lessonPrices(state), [state])
  const cards: Hit[] = typed ? hits : reels.map((reel) => ({ reel }))
  useBack(true, onClose)
  useBack(!!found, () => setFound(null))
  const back = found ? () => setFound(null) : onClose
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => { grid.current?.scrollTo(0, 0) }, [typed])
  const ideas = <div className="reels-ideas">{IDEAS.map((x) => <button key={x} onClick={() => { setQuery(x); field.current?.blur() }}>{x}</button>)}</div>
  return createPortal(
    <div className="reels" role="dialog" aria-modal="true" aria-label="Buscar qué estudiar">
      <div className="reels-find" ref={grid} inert={!!found} onScroll={() => { if (document.activeElement === field.current && grid.current!.scrollTop > 8) field.current?.blur() }}>
          {(!typed || !hits.length) && <>
            {!!typed && <p className="reels-none">No hay nada para «{typed}». Prueba con otra palabra o con una de estas.</p>}
            {ideas}
          </>}
          <p className="sr-only" role="status">{typed ? `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}` : ''}</p>
          <div className="reels-grid">{cards.map(({ reel, why }, i) => <ReelCard key={reel.id} reel={reel} why={why ?? (reel.over === reel.tag || reel.over === reel.title ? '' : reel.over)} price={prices.get(reel.id)} onClick={() => { field.current?.blur(); setFound({ reels: cards.map((x) => x.reel), at: i }) }} />)}</div>
        </div>
      {found && <Pager items={found.reels} from={found.at} start={start} />}
      <div className="reels-bar">
        <button className="icon-btn" onClick={back} aria-label="Atrás">‹</button>
        <form className="reels-search" role="search" onSubmit={(e) => { e.preventDefault(); field.current?.blur() }}>
          <Loupe />
          <input ref={field} autoFocus value={query} placeholder="Busca tema o palabra" aria-label="Busca un tema, una lección o una palabra" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
            onFocus={() => setFound(null)} onChange={(e) => setQuery(e.target.value)} />
          {query && <button type="button" onClick={() => { setQuery(''); field.current?.focus() }} aria-label="Borrar">✕</button>}
        </form>
      </div>
    </div>, document.querySelector('.app')!)
}
