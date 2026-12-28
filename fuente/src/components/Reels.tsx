import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { StartQuiz } from '../App'
import { useBack } from '../lib/back'
import { Es, Ja } from '../lib/furigana'
import { closedLessons, lessonKey } from '../lib/modules'
import { patternOf } from '../lib/pattern'
import { rateOf, reelQuiz, reelsOf, type Reel } from '../lib/reels'
import { finderOf, IDEAS, search, type Hit } from '../lib/reelSearch'
import { getState, useStore } from '../lib/store'
import { askBuy } from '../lib/pearls'
import { PRICES } from '../data/shop'
import { Price } from './Pearls'
import { Icon, ImgTag } from './ui'
import { WeeklyModule } from './Weekly'
import './reels.css'

const Text = ({ text }: { text: string }) => (text.includes('{') ? <Ja text={text} /> : <Es text={text} />)
const Art = ({ reel }: { reel: Reel }) => <span className={`reel-art ${reel.cut ? 'cut' : ''}`}><img src={reel.img} alt="" loading="lazy" draggable={false} /><ImgTag text={reel.tag} /></span>

/** Un reel como tarjeta: en la fila de Home y en los resultados del buscador. `why`: por qué sale. */
const ReelCard = ({ reel, why, locked, onClick }: { reel: Reel; why?: string; /** De una ruta sin abrir */ locked?: boolean; onClick: () => void }) => (
  <button className={`weekly-card reel-card ${locked ? 'shut' : ''}`} style={patternOf(reel.back)} onClick={onClick}>
    <Art reel={reel} />
    <span className="reel-name"><Text text={reel.title.replace(/ \(.*\)$/, '')} /></span>
    {why && <span className="reel-why"><Text text={why} /></span>}
    {locked && <span className="reel-price"><Icon name="lock" size={22} /><span className="sr-only">Bloqueada: </span><Price n={PRICES.lesson} /></span>}
  </button>
)

/** Cuántos se ven en la fila; a pantalla completa se sigue con los demás */
const IN_ROW = 5

/** Módulo de Home: una fila de reels. Al tocar uno se abren a pantalla completa, por ese. */
export function ReelsSection({ start }: { start: StartQuiz }) {
  const [reels] = useState(() => reelsOf(getState()))
  const [at, setAt] = useState<number | null>(null)
  return (
    <>
      <WeeklyModule place="reels" row title="¿Qué te apetece estudiar?" text="Navega a través de los reels y para donde te interese más." onOpen={() => setAt(0)}>
        {reels.slice(0, IN_ROW).map((r, i) => <ReelCard key={r.id} reel={r} onClick={() => setAt(i)} />)}
      </WeeklyModule>
      {at !== null && <ReelsView reels={reels} from={at} start={start} onClose={() => setAt(null)} />}
    </>
  )
}

/** Compra esa lección suelta y la empieza */
const unlock = (r: Reel, start: StartQuiz) => askBuy({
  key: lessonKey(r.id), price: PRICES.lesson, img: r.img, title: r.title, thanks: '',
  text: 'Será tuya para siempre y podrás repetirla cuando quieras. El resto de su ruta se abre a su ritmo.', go: { label: 'Desbloquear', run: () => start(reelQuiz(r, getState())) },
})

/** Los reels, uno por pantalla: cada gesto hacia arriba pasa al siguiente. `under`: tapado por el buscador o por sus resultados. */
function Pager({ reels, from, start, under }: { reels: Reel[]; from: number; start: StartQuiz; under: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState(from)
  const state = useStore((s) => s), closed = useMemo(() => closedLessons(state), [state])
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
        {reels.map((r, i) => (
          <section key={r.id} className={`reel ${i === now ? 'on' : ''}`} style={patternOf(r.back)} aria-hidden={i !== now}>
            {/* Los de al lado ya están listos; los demás se montan al acercarse */}
            {Math.abs(i - now) < 3 && <div className="reel-in">
              <Art reel={r} />
              <span className="reel-over">{r.over}{r.done(state) && <b>✓ Hecha</b>}</span>
              <h2><Text text={r.title} /></h2>
              <p className="reel-text"><Text text={r.text} /></p>
              <button className="btn primary wide" tabIndex={i === now ? 0 : -1} onClick={closed.has(r.id) ? () => unlock(r, start) : () => start(reelQuiz(r, getState()))}>{closed.has(r.id) ? <span className="reel-buy">Desbloquear por <Price n={PRICES.lesson} /></span> : <>Estudiar {r.what}</>}</button>
              <p className="reel-rate">{closed.has(r.id) ? 'Es de una ruta que aún no has abierto. Puedes estudiar solo esta lección.' : <>Acierto medio estimado: <b>{rateOf(r)}%</b></>}</p>
            </div>}
          </section>
        ))}
      </div>
      {now === from && now < reels.length - 1 && <span className="reels-hint" aria-hidden>Desliza hacia arriba</span>}
    </div>
  )
}

const Loupe = () => <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>

/** El pasador: los reels a pantalla completa, con su buscador arriba. Se queda debajo del test, para seguir por ahí al acabarlo. */
function ReelsView({ reels, from, start, onClose }: { reels: Reel[]; from: number; start: StartQuiz; onClose: () => void }) {
  const field = useRef<HTMLInputElement>(null)
  const [finding, setFinding] = useState(false), [query, setQuery] = useState('')
  /** Los resultados, abiertos por el que se ha tocado */
  const [found, setFound] = useState<{ reels: Reel[]; at: number } | null>(null)
  // Preparar los textos cuesta un poco: solo al ir a buscar
  const finder = useMemo(() => (finding ? finderOf(getState()) : null), [finding])
  const typed = useDeferredValue(query.trim().replace(/^[a-z]$/i, ''))
  const hits = useMemo(() => (finder && typed ? search(finder, typed) : []), [finder, typed])
  const state = useStore((s) => s), closed = useMemo(() => closedLessons(state), [state])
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
      <Pager reels={reels} from={from} start={start} under={finding} />
      {finding && (
        <div className="reels-find" ref={grid} inert={!!found} onScroll={() => { if (document.activeElement === field.current && grid.current!.scrollTop > 8) field.current?.blur() }}>
          {(!typed || !hits.length) && <>
            {!!typed && <p className="reels-none">No hay nada para «{typed}». Prueba con otra palabra o con una de estas.</p>}
            {ideas}
          </>}
          <p className="sr-only" role="status">{typed ? `${hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}` : ''}</p>
          <div className="reels-grid">{cards.map(({ reel, why }, i) => <ReelCard key={reel.id} reel={reel} why={why ?? (reel.over === reel.tag || reel.over === reel.title ? '' : reel.over)} locked={closed.has(reel.id)} onClick={() => { field.current?.blur(); setFound({ reels: cards.map((x) => x.reel), at: i }) }} />)}</div>
        </div>
      )}
      {found && <Pager reels={found.reels} from={found.at} start={start} under={false} />}
      <div className="reels-bar">
        <button className="icon-btn" autoFocus onClick={back} aria-label={finding ? 'Atrás' : 'Cerrar'}>{finding ? '‹' : '✕'}</button>
        <form className="reels-search" role="search" onSubmit={(e) => { e.preventDefault(); field.current?.blur() }}>
          <Loupe />
          <input ref={field} value={query} placeholder="Busca tema o palabra" aria-label="Busca un tema, una lección o una palabra" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search"
            onFocus={() => { setFinding(true); setFound(null) }} onChange={(e) => setQuery(e.target.value)} />
          {query && <button type="button" onClick={() => { setQuery(''); field.current?.focus() }} aria-label="Borrar">✕</button>}
        </form>
      </div>
    </div>, document.querySelector('.app')!)
}
