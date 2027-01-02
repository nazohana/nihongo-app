import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { mangaById, PAGE, type Manga } from '../lib/mangas'
import { speak, stopSpeaking } from '../lib/speech'
import type { Activity } from '../lib/types'
import { cellAt, MangaNav, MangaPage, MangaZoom } from './MangaZoom'
import { usePageActive } from './Pager'
import type { ActProps } from './Quiz'
import { Ask, useAsks } from './TalkAct'
import { Icon } from './ui'
import { hideWordTip, Words } from './Words'
import './comic.css'
import './manga.css'

/** Aire alrededor de la viñeta que se está leyendo, en píxeles de la página */
const AIR = 14
/** Qué parte de la página se ve: una viñeta, lo más grande que quepa sin salirse del papel, o la página entera */
function camera(box?: number[]): { s: number; style: CSSProperties } {
  const [w, h] = PAGE
  if (!box) return { s: 1, style: {} }
  const [x0, y0, x1, y1] = box, s = Math.max(1, Math.min(w / (x1 - x0 + AIR * 2), h / (y1 - y0 + AIR * 2)))
  const at = (from: number, to: number, size: number) => Math.min(0, Math.max(size * (1 - s), size / 2 - (s * (from + to)) / 2)) / size
  return { s, style: { transform: `translate(${at(x0, x1, w) * 100}%, ${at(y0, y1, h) * 100}%) scale(${s})` } }
}

/** El último paso: la página entera. Si la última viñeta ya la enseña toda, no hace falta otro */
export const lastStep = ({ cells }: Manga) => (camera(cells[cells.length - 1].box).s > 1.1 ? cells.length : cells.length - 1)

const lastLabel = (one?: boolean) => `Ir a ${one ? 'la pregunta' : 'las preguntas'}`

/** La página: mientras se lee, de cerca en la viñeta que toca; después, entera. Al tocarla se abre a pantalla completa */
export function MangaStage({ m, step, reading, one, onStep }: { m: Manga; step: number; reading: boolean; one?: boolean; /** Mientras se lee: pasa a ese paso; después del último, a la pregunta */ onStep?: (to: number) => void }) {
  /** Viñeta que se ve a pantalla completa; detrás de la última, la página entera; null, cerrada */
  const [zoom, setZoom] = useState<number | null>(null)
  const swiped = useRef(false), from = useRef<{ x: number; y: number } | null>(null)
  const n = m.cells.length, view = reading && step < n ? step : -1
  return (
    <>
      <div className={`manga-stage ${reading ? 'live' : 'small'}`} role="group" aria-label={view >= 0 ? `Viñeta ${view + 1} de ${n}: ${m.cells[view].alt}` : `La página entera: ${m.cells.map((c) => c.alt).join('. ')}`}
        // Deslizar sobre la página pasa de viñeta; fuera de ella, de pregunta. Tocarla la abre a pantalla completa
        onClick={(e) => { if (swiped.current) return; const hit = cellAt(m, step, e.currentTarget.querySelector('.manga-page')!.getBoundingClientRect(), e.clientX, e.clientY); setZoom(hit >= 0 ? hit : view >= 0 ? view : n) }}
        onPointerDown={(e) => { swiped.current = false; from.current = reading ? { x: e.clientX, y: e.clientY } : null }}
        onPointerUp={(e) => {
          const p = from.current, dx = p ? e.clientX - p.x : 0
          from.current = null
          if (p && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - p.y)) { swiped.current = true; onStep?.(step + (dx < 0 ? 1 : -1)) }
        }}>
        <MangaPage m={m} step={step} style={camera(view >= 0 ? m.cells[view].box : undefined).style} />
        <button className="manga-open" onClick={(e) => { e.stopPropagation(); setZoom(view >= 0 ? view : n) }} aria-label="Ampliar el manga">
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21M10.5 7.8v5.4M7.8 10.5h5.4" /></svg>
        </button>
      </div>
      {zoom !== null && <MangaZoom m={m} step={step} from={Math.min(zoom, reading ? lastStep(m) : n)} end={reading ? lastStep(m) : n} last={reading ? lastLabel(one) : 'Volver a la pregunta'} onStep={(to) => onStep?.(to)} onClose={() => setZoom(null)} />}
    </>
  )
}

/** Debajo de la página: lo que se dice en la viñeta, por dónde se va, Atrás y Siguiente */
export function MangaSteps({ m, step, onStep, one }: { m: Manga; step: number; /** Después solo hay una pregunta, como en los Reels */ one?: boolean; onStep: (to: number) => void }) {
  const end = lastStep(m), view = step < m.cells.length ? step : -1
  return (
    <>
      {/* Las de todas las viñetas, una encima de otra: así el hueco no cambia al pasar */}
      <div className="manga-says">
        {m.cells.map((c, i) => <div key={i} className={i === view ? 'on' : ''} inert={i !== view}><Says cell={c} /></div>)}
        <p className={`manga-whole ${view < 0 ? 'on' : ''}`} aria-hidden={view >= 0}>Esta es la historia entera. Cuando quieras, pasa a {one ? 'la pregunta' : 'las preguntas'}.</p>
      </div>
      <div className="manga-dots" aria-hidden>{Array.from({ length: end + 1 }, (_, i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
      <MangaNav at={step} end={end} last={lastLabel(one)} onStep={onStep} />
    </>
  )
}

/** Un manga de 4 viñetas que se lee paso a paso, con Siguiente y Atrás, hasta ver la página entera. Después, el gato pregunta por la historia; cuenta como una sola pregunta. */
export function MangaAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'manga' }>>) {
  const m = mangaById(a.manga)!, end = lastStep(m)
  const [step, setStep] = useState(result ? end : 0)
  const [asking, setAsking] = useState(!!result)
  const active = usePageActive(), { picks, picked, done, choose, last } = useAsks(a, result, onAnswer, 'Debajo de las preguntas tienes lo que dice cada uno, con su traducción.', active)
  const at = picks.length, reading = !asking && !done
  useEffect(() => (active ? stopSpeaking : undefined), [active])

  const go = (to: number) => {
    stopSpeaking(); hideWordTip()
    if (to > end) setAsking(true)
    else if (to >= 0) setStep(to)
  }
  const reread = () => { if (!done) { setStep(0); setAsking(false) } }

  return (
    <>
      <MangaStage m={m} step={step} reading={reading} onStep={reading ? go : undefined} />
      {reading ? <MangaSteps m={m} step={step} onStep={go} /> : <>
        {!done && <button className="btn line manga-again" onClick={reread}>Volver a leer</button>}
        <div className="talk">
          {a.steps.slice(0, done ? a.steps.length : at + 1).map((s, i) => (
            <div key={i} className="talk-part" ref={i === at || (done && i === a.steps.length - 1) ? last : undefined}>
              <Ask s={s} pick={i < at ? picks[i] : undefined} fixed={result?.fixed} picked={picked} onPick={choose} />
            </div>
          ))}
          {done && <div className="manga-script">{m.cells.map((c, i) => <Says key={i} cell={c} n={i + 1} open />)}</div>}
        </div>
      </>}
    </>
  )
}

/** Lo que se dice en una viñeta, para tocar las palabras y escucharlo; con `open`, también lo que significa y sus sonidos */
function Says({ cell, n, open = false }: { cell: Manga['cells'][number]; n?: number; open?: boolean }) {
  return (
    <>
      {cell.lines.map((l, i) => (
        <div key={i} className="manga-line">
          <span className="manga-who">{n && !i ? `${n}. ` : ''}{l.who}</span>
          <p className="manga-jp"><Words text={l.jp} revealed={open} ctx={{ jp: l.jp, es: l.es }} /></p>
          <button className="mini-play" onClick={() => speak(l.jp)} aria-label="Escuchar"><Icon name="audio" size={18} /></button>
          {open && <p className="manga-es">{l.es}</p>}
        </div>
      ))}
      {(open || !cell.lines.length) && cell.sounds.map((s) => <p key={s.jp} className="manga-sound"><span lang="ja">{s.jp}</span> {s.es}</p>)}
    </>
  )
}
