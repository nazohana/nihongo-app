import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useBack } from '../lib/back'
import type { Activity } from '../lib/types'
import { Ja, toPlain, Txt } from '../lib/furigana'
import { speak } from '../lib/speech'
import { Icon } from './ui'
import { Words } from './Words'
import { Stamp, type ActProps } from './Quiz'

/** Viñeta ilustrada (public/scenes/<id>.webp). */
export const Pic = ({ id, alt = '' }: { id: string; alt?: string }) => <img className="pic" src={`./scenes/${id}.webp`} alt={alt} draggable={false} />

/** Tira de 1 a 3 viñetas; al tocar una se amplía. */
export function Panels({ images, focus, small }: { images: string[]; focus?: number; small?: boolean }) {
  const [zoom, setZoom] = useState<string | null>(null)
  useBack(!!zoom, () => setZoom(null))
  return (
    <>
      <div className={`panels panels-${images.length} ${small ? 'panels-small' : ''} ${images[0].startsWith('pos-') ? 'panels-scene' : ''}`}>
        {images.map((id, i) => (
          <button key={id} type="button" className={`panel-pic ${focus === i ? 'focus' : ''}`} onClick={() => setZoom(id)} aria-label={`Ampliar viñeta ${i + 1}`}>
            <Pic id={id} />
            {images.length > 1 && <span className="panel-num">{i + 1}</span>}
          </button>
        ))}
      </div>
      {zoom && createPortal(<div className="modal pic-zoom" onClick={() => setZoom(null)}><Pic id={zoom} /></div>, document.body)}
    </>
  )
}

/** En los tests de kana hay que leer: ni audio ni ayudas antes de responder */
const isKana = (a: Activity) => a.refs[0]?.src === 'kana'

/** A cada viñeta le toca una de las cards de abajo. */
export function MatchAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'match' }>>) {
  const [put, setPut] = useState<(string | null)[]>(() => result?.order ?? a.items.map(() => null))
  const [cur, setCur] = useState<number | null>(0)
  const full = put.every((x) => x !== null)
  const choose = (card: string) => {
    if (result) return
    const next = put.map((x) => (x === card ? null : x))
    // Sin viñeta seleccionada, la card va a la primera libre; si ya estaba puesta, se quita.
    const at = cur ?? (put.includes(card) ? put.indexOf(card) : put.indexOf(null))
    if (at < 0) return
    if (put[at] === card) { setPut(next); return }
    next[at] = card
    setPut(next)
    if (a.cardLang === 'ja' && !isKana(a)) speak(card)
    const empty = next.findIndex((x) => x === null)
    if (empty >= 0) setCur(empty)
  }
  const check = () => {
    const bad = a.items.filter((it, i) => put[i] !== it.answer)
    onAnswer(!bad.length, (bad.length ? bad : a.items).map((x) => x.ref), bad.map((x) => x.note).join(' '), undefined, undefined, { order: put as string[] })
  }
  return (
    <>
      {a.dish && <div className="dish">{a.dish.img && <Pic id={a.dish.img} />}<Ja text={a.dish.text} /></div>}
      <div className={`match-pics ${a.cardLang === 'es' ? 'in-es' : ''}`}>
        {a.items.map((it, i) => {
          const ok = !!result?.fixed || put[i] === it.answer
          return (
            <button key={it.img} className={`match-slot ${result ? (ok ? 'correct' : 'wrong') : cur === i ? 'selected' : ''}`} aria-pressed={!result && cur === i} onClick={() => !result && setCur(cur === i ? null : i)} aria-label={`Viñeta ${i + 1}`}>
              <Pic id={it.img} />
              {a.numbered && <span className="panel-num">{i + 1}</span>}
              <span className="slot-word">{put[i] ? <Txt text={put[i]!} lang={a.cardLang} /> : '?'}</span>
              {result && !ok && <span className="slot-fix"><Txt text={it.answer} lang={a.cardLang} /></span>}
              {result && <Stamp ok={ok} />}
            </button>
          )
        })}
      </div>
      <p className="answers-label">Toca una viñeta y elige su card</p>
      <div className={`options match-cards ${a.cards.some((c) => toPlain(c).length > 4) ? 'wide' : ''}`}>
        {a.cards.map((c) => (
          <button key={c} className={`card ${put.includes(c) ? 'used' : ''} ${result ? 'dim' : ''}`} onClick={() => choose(c)}><Txt text={c} lang={a.cardLang} /></button>
        ))}
      </div>
      {!result && <div className="quiz-action"><button className="btn primary" disabled={!full} onClick={check}>Comprobar</button></div>}
    </>
  )
}

type Drag = { id: string; from: number | null; pointer: number; x0: number; y0: number; x: number; y: number; dx: number; dy: number; size: number; on: boolean }

/** Arrastre con el dedo, el lápiz o el ratón (el drag and drop de HTML no es fiable en Safari de iPad).
 *  `drop` recibe la viñeta, el hueco del que sale (null = de abajo) y el hueco en el que cae (null = fuera).
 *  `tap` es el toque sin arrastrar: se atiende al levantar el dedo, porque tras un arrastre rápido el navegador puede no enviar el clic. */
function usePicDrag(enabled: boolean, drop: (id: string, from: number | null, to: number | null) => void, tap: (id: string) => void) {
  const [drag, setDrag] = useState<{ id: string; from: number | null; size: number } | null>(null)
  const [over, setOver] = useState<number | null>(null)
  const cur = useRef<Drag | null>(null)
  const slots = useRef<HTMLOListElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const handled = useRef(0)

  // El hueco cuyo centro queda más cerca del dedo, con un pequeño margen alrededor.
  const slotAt = (x: number, y: number) => {
    let best: number | null = null, dist = Infinity
    Array.from(slots.current?.children ?? []).forEach((li, i) => {
      const r = li.getBoundingClientRect(), m = 14
      if (x < r.left - m || x > r.right + m || y < r.top - m || y > r.bottom + m) return
      const d = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2)
      if (d < dist) { dist = d; best = i }
    })
    return best
  }
  const place = () => {
    const d = cur.current
    if (d && ghost.current) ghost.current.style.transform = `translate(${d.x - d.dx}px, ${d.y - d.dy}px) scale(1.06)`
  }
  // Mientras se arrastra: la copia sigue al dedo y se marca el hueco en el que caería.
  const tick = () => {
    const d = cur.current
    if (!d?.on) return
    place()
    setOver(slotAt(d.x, d.y))
    raf.current = requestAnimationFrame(tick)
  }
  const stop = () => { cancelAnimationFrame(raf.current); cur.current = null; setDrag(null); setOver(null) }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const bind = (id: string, from: number | null) => !enabled ? {} : {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (cur.current || e.button !== 0) return
      const r = e.currentTarget.getBoundingClientRect()
      cur.current = { id, from, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, size: r.width, on: false }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      d.x = e.clientX; d.y = e.clientY
      if (d.on || Math.hypot(d.x - d.x0, d.y - d.y0) < 8) return
      d.on = true
      setDrag({ id: d.id, from: d.from, size: d.size })
      raf.current = requestAnimationFrame(tick)
    },
    onPointerUp: (e: React.PointerEvent) => {
      const d = cur.current
      if (d?.pointer !== e.pointerId) return
      const to = d.on ? slotAt(e.clientX, e.clientY) : null
      stop()
      handled.current = Date.now()
      if (d.on) drop(d.id, d.from, to)
      else tap(d.id)
    },
    onPointerCancel: (e: React.PointerEvent) => { if (cur.current?.pointer === e.pointerId) stop() },
    // Solo teclado y lectores de pantalla: el clic que sigue a un toque o a un arrastre ya está atendido.
    onClick: () => { if (Date.now() - handled.current > 500) tap(id) },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  }
  const start = drag && cur.current
  const ghostEl = drag && createPortal(
    <div ref={ghost} className="drag-ghost" style={{ width: drag.size, transform: start ? `translate(${start.x - start.dx}px, ${start.y - start.dy}px) scale(1.06)` : undefined }}><Pic id={drag.id} /></div>,
    document.body,
  )
  return { bind, slots, over, drag, ghostEl }
}

/** Reconstruir con viñetas la secuencia de acciones de un texto: arrastrándolas a su hueco o tocándolas. */
export function SequenceAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'sequence' }>>) {
  const [seq, setSeq] = useState<(string | null)[]>(() => result?.order ?? a.steps.map(() => null))
  const drop = (id: string, from: number | null, to: number | null) => {
    if (to === null && from === null) return
    const next = seq.map((x) => (x === id ? null : x))
    if (to !== null) {
      if (from !== null) next[from] = seq[to] === id ? null : seq[to] // entre huecos se intercambian
      next[to] = id
    }
    setSeq(next)
  }
  // Al tocar, la viñeta va al primer hueco libre; si ya estaba puesta, se quita.
  const toggle = (id: string) => {
    if (result) return
    const at = seq.includes(id) ? seq.indexOf(id) : seq.indexOf(null)
    if (at >= 0) setSeq(seq.map((x, i) => (i !== at ? x : x === id ? null : id)))
  }
  const { bind, slots, over, drag, ghostEl } = usePicDrag(!result, drop, toggle)
  const check = () => {
    const ok = a.steps.every((x, i) => seq[i] === x)
    const first = a.steps.findIndex((x, i) => seq[i] !== x)
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : `El orden se tuerce en la viñeta ${first + 1}.`, undefined, { order: seq as string[] })
  }
  return (
    <>
      {a.list ? (
        <ol className={`word-list ${a.refs[0].src === 'grammar' || a.list.some((x) => x.length > 6) ? 'long' : ''}`}>
          {a.list.map((x, i) => <li key={x}><b>{i + 1}</b><Txt text={x} lang={a.refs[0].src === 'kanji' ? 'romaji' : 'ja'} /></li>)}
        </ol>
      ) : (
        <div className="prompt prompt-ja order-text">
          <Words text={a.prompt} revealed={!!result} ctx={{ jp: a.prompt, es: a.es }} />
          <button className="mini-play" onClick={() => speak(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>
        </div>
      )}
      <p className="answers-label">Tu secuencia</p>
      <ol ref={slots} className={`order-slots ${result ? '' : 'live'}`}>
        {a.steps.map((step, i) => {
          const id = seq[i]
          return (
            <li key={i} className={result ? (result.fixed || id === step ? 'correct' : 'wrong') : over === i ? 'over' : ''}>
              {id ? <button {...bind(id, i)} className={drag?.from === i ? 'lifted' : ''} aria-label={`Quitar la viñeta ${i + 1}`}><Pic id={id} /></button> : null}
              <span className="panel-num">{i + 1}</span>
              {result && <Stamp ok={!!result.fixed || id === step} />}
            </li>
          )
        })}
      </ol>
      {result && !result.ok && (
        <>
          <p className="answers-label">Secuencia correcta</p>
          <ol className="order-slots">
            {a.steps.map((id, i) => <li key={id} className="correct"><Pic id={id} /><span className="panel-num">{i + 1}</span></li>)}
          </ol>
        </>
      )}
      {!result && (
        <>
          <p className="answers-label">Arrastra cada viñeta a su hueco o tócalas en orden</p>
          <div className="order-pool">
            {a.images.map((id) => (
              <button key={id} {...bind(id, seq.includes(id) ? seq.indexOf(id) : null)} className={seq.includes(id) || drag?.id === id ? 'used' : ''} aria-label="Viñeta">
                <Pic id={id} />{seq.includes(id) && <span className="panel-num">{seq.indexOf(id) + 1}</span>}
              </button>
            ))}
          </div>
          <div className="quiz-action"><button className="btn primary" disabled={seq.includes(null)} onClick={check}>Comprobar</button></div>
        </>
      )}
      {ghostEl}
    </>
  )
}
