import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { Es, Ja } from '../lib/furigana'
import { askLesson, lessonPrices } from '../lib/locks'
import { patternOf } from '../lib/pattern'
import { toPlain } from '../lib/reading'
import { rateOf, reelQuiz, reelsOf, savedReels, type Reel } from '../lib/reels'
import { finderOf, search, type Hit } from '../lib/reelSearch'
import { FAVS, isOwn, rememberSearch, searchChips } from '../lib/recentSearch'
import { getState, restoreSaved, setSaved, useStore } from '../lib/store'
import { placeOf } from '../lib/tastes'
import { Price } from './Pearls'
import { showSnack } from './Snackbar'
import { HeroHeader, Icon, ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
import './reels.css'

const Text = ({ text }: { text: string }) => (text.includes('{') ? <Ja text={text} /> : <Es text={text} />)
const Art = ({ reel, children }: { reel: Reel; children?: ReactNode }) => <span className={`reel-art ${reel.cut ? 'cut' : ''}`}><img src={reel.img} alt="" loading="lazy" draggable={false} /><ImgTag text={reel.tag} />{children}</span>

const SaveMark = () => <svg viewBox="0 0 24 30" aria-hidden><path d="M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v21.5L12 20.5 3.5 26.5V5A1.5 1.5 0 0 1 5 3.5z" /></svg>

/** Marcapáginas: guarda la lección en Favoritos o la quita */
function SaveBtn({ reel: { id, title }, on = true, onRemove }: { reel: Reel; /** Se ve: si no, el tabulador se la salta */ on?: boolean; onRemove?: () => void }) {
  const saved = useStore((s) => s.saved[id] > 0)
  return (
    <button className="reel-save" aria-pressed={saved} aria-label={`Guardar «${toPlain(title)}» en Favoritos`} tabIndex={on ? 0 : -1} onClick={() => { if (saved && onRemove) onRemove(); else setSaved(id, !saved) }}>
      <SaveMark />
    </button>
  )
}

/** Un reel como tarjeta: en la fila de Home y en los resultados del buscador. `why`: por qué sale. */
const ReelCard = ({ reel, why, price, onClick }: { reel: Reel; why?: string; /** Si está bloqueada, lo que cuesta */ price?: number; onClick: () => void }) => (
  <button className={`weekly-card reel-card ${price ? 'shut' : ''}`} style={patternOf(reel.back)} onClick={onClick}>
    <Art reel={reel} />
    <span className="reel-name"><Text text={reel.title.replace(/ \(.*\)$/, '')} /></span>
    {why && <span className="reel-why"><Text text={why} /></span>}
    {!!price && <span className="reel-price"><Icon name="lock" size={22} /><span className="sr-only">Bloqueada: </span><Price n={price} /></span>}
  </button>
)

/** La tarjeta con su marcapáginas, abajo a la derecha */
const SaveCard = ({ onRemove, ...card }: Parameters<typeof ReelCard>[0] & { onRemove?: () => void }) => (
  <div className="reel-cell"><ReelCard {...card} /><SaveBtn reel={card.reel} onRemove={onRemove} /></div>
)

/** Los de la fila, uno de cada categoría (ocho; siete al empezar, con la gramática aún bloqueada); a pantalla completa se sigue con los demás */
const rowOf = (reels: Reel[]) => reels.slice(0, new Set(reels.map((r) => placeOf(r.id)?.[0])).size)

/** Módulo de Home: una fila de lecciones. Al tocar una se ve a pantalla completa, encima de Home, y deslizando salen las demás. No tiene que ver con la pestaña Reels, que es solo de preguntas */
export function ReelsSection({ start }: { start: StartQuiz }) {
  const [reels, setReels] = useState(() => reelsOf(getState()))
  const [at, setAt] = useState<number | null>(null), close = () => setAt(null)
  useBack(at !== null, close)
  // Tras un test se ordena de nuevo, pero no con las lecciones abiertas: no se mueve la que se está viendo
  const last = useStore((s) => s.tests.at(-1)?.at), sorted = useRef(last)
  useEffect(() => { if (at === null && sorted.current !== last) { sorted.current = last; setReels(reelsOf(getState())) } }, [at, last])
  return (
    <>
      <WeeklyModule place="reels" img="estudiar" row title="¿Qué te apetece estudiar?" text="Alfabetos, gramática, historias, canciones… Elige la categoría que más te guste y empieza por ahí." onOpen={() => setAt(0)}>
        {rowOf(reels).map((r, i) => <ReelCard key={r.id} reel={r} onClick={() => setAt(i)} />)}
      </WeeklyModule>
      {at !== null && <Lessons items={reels} from={at} start={start} onClose={close} />}
    </>
  )
}

/** Unas lecciones a pantalla completa, encima de su página */
const Lessons = ({ items, from, start, onClose }: { items: Reel[]; from: number; start: StartQuiz; onClose: () => void }) => createPortal(
  <div className="reels" role="dialog" aria-modal="true" aria-label="Lecciones">
    <Pager items={items} from={from} start={start} />
    <div className="reels-bar"><button className="icon-btn" onClick={onClose} aria-label="Atrás">‹</button></div>
  </div>, document.querySelector('.app')!)

/** Sección Favoritos: lo guardado con el marcapáginas, primero lo último. Al tocar una se ve a pantalla completa, como en el buscador */
export function FavoritesView({ start, onBack, onFind }: { start: StartQuiz; onBack: () => void; /** Abre el buscador */ onFind: () => void }) {
  const state = useStore((s) => s), reels = useMemo(() => savedReels(state), [state]), prices = useMemo(() => lessonPrices(state), [state])
  /** Las que había al abrir una: quitarla ahí no mueve las demás */
  const [open, setOpen] = useState<{ reels: Reel[]; at: number } | null>(null), close = () => setOpen(null)
  useBack(!!open, close)
  const remove = ({ id }: Reel) => { const at = state.saved[id]; setSaved(id, false); showSnack({ text: 'Quitada de Favoritos.', action: 'Deshacer', onAction: () => restoreSaved(id, at) }) }
  return (
    <div className="page">
      <HeroHeader title="Favoritos" jp="お気{き}に入{い}り" img="./heads/favoritos.webp" lead="Lo que has guardado para estudiar cuando quieras." onBack={onBack} />
      {reels.length ? <div className="reels-grid">{reels.map((r, i) => <SaveCard key={r.id} reel={r} why={r.over === r.tag || r.over === r.title ? '' : r.over} price={prices.get(r.id)} onRemove={() => remove(r)} onClick={() => setOpen({ reels, at: i })} />)}</div>
        : <div className="saved-none"><p>Aún no has guardado nada. Busca un tema y toca su marcapáginas para tenerlo aquí.</p><button className="btn primary" onClick={onFind}>Buscar qué estudiar</button></div>}
      {open && <Lessons items={open.reels} from={open.at} start={start} onClose={close} />}
    </div>
  )
}

/** Compra esa lección suelta y la empieza */
const unlock = (r: Reel, price: number, start: StartQuiz) => askLesson({ ...r, price }, () => start(reelQuiz(r, getState())))

/** Un reel de una lección: dibujo, título, texto y su test */
function LessonReel({ reel: r, on, start }: { reel: Reel; /** Es el que se ve */ on: boolean; start: StartQuiz }) {
  const state = useStore((s) => s), prices = useMemo(() => lessonPrices(state), [state]), price = prices.get(r.id)
  return (
    <div className="reel-in">
      <Art reel={r}><SaveBtn reel={r} on={on} /></Art>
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

/** Una búsqueda de antes */
const Clock = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5.5l3.5 2" /></svg>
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
  /** Tocado el chip de Favoritos: lo que había guardado entonces, para que al quitar una no se muevan las demás */
  const [favs, setFavs] = useState<Reel[] | null>(null)
  const cards: Hit[] = typed ? hits : (favs ?? reels).map((reel) => ({ reel }))
  const hasSaved = useMemo(() => Object.values(state.saved).some((at) => at > 0), [state.saved])
  // El orden no cambia mientras se ven los chips: al volver a ellos
  const chips = useMemo(() => searchChips(hasSaved || !!favs), [typed, !!found, hasSaved, !!favs && !hasSaved])
  /** Se apunta la búsqueda al usarla, no a cada letra */
  const keep = () => { if (typed && hits.length) rememberSearch(query) }
  const tapChip = (x: string) => {
    rememberSearch(x)
    if (x === FAVS) setFavs(favs ? null : savedReels(getState()))
    else { setFavs(null); setQuery(x) }
    field.current?.blur()
  }
  const leave = () => { keep(); onClose() }
  useBack(true, leave)
  useBack(!!found, () => setFound(null))
  const back = found ? () => setFound(null) : leave
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => { grid.current?.scrollTo(0, 0) }, [typed, favs])
  const ideas = <div className="reels-ideas">{chips.map((x) => <button key={x} aria-pressed={x === FAVS ? !!favs : undefined} onClick={() => tapChip(x)}>{x === FAVS ? <SaveMark /> : isOwn(x) && <Clock />}<span>{x === FAVS ? 'Favoritos' : x}</span></button>)}</div>
  return createPortal(
    <div className="reels" role="dialog" aria-modal="true" aria-label="Buscar qué estudiar">
      <div className="reels-find" ref={grid} inert={!!found} onScroll={() => { if (document.activeElement === field.current && grid.current!.scrollTop > 8) field.current?.blur() }}>
          {(!typed || !hits.length) && <>
            {!!typed && <p className="reels-none">No hay nada para «{typed}». Prueba con otra palabra o con una de estas.</p>}
            {ideas}
          </>}
          <p className="sr-only" role="status">{typed ? `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}` : ''}</p>
          <div className="reels-grid">{cards.map(({ reel, why }, i) => <SaveCard key={reel.id} reel={reel} why={why ?? (reel.over === reel.tag || reel.over === reel.title ? '' : reel.over)} price={prices.get(reel.id)} onClick={() => { keep(); field.current?.blur(); setFound({ reels: cards.map((x) => x.reel), at: i }) }} />)}</div>
        </div>
      {found && <Pager items={found.reels} from={found.at} start={start} />}
      <div className="reels-bar">
        <button className="icon-btn" onClick={back} aria-label="Atrás">‹</button>
        <form className="reels-search" role="search" onSubmit={(e) => { e.preventDefault(); keep(); field.current?.blur() }}>
          <Loupe />
          <input ref={field} autoFocus value={query} placeholder="Busca tema o palabra" aria-label="Busca un tema, una lección o una palabra" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
            onFocus={() => setFound(null)} onChange={(e) => { setFavs(null); setQuery(e.target.value) }} />
          {query && <button type="button" onClick={() => { keep(); setQuery(''); field.current?.focus() }} aria-label="Borrar">✕</button>}
        </form>
      </div>
    </div>, document.querySelector('.app')!)
}
