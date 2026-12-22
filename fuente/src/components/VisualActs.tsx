import { useState } from 'react'
import type { Activity } from '../lib/types'
import { Txt } from '../lib/furigana'
import { speak } from '../lib/speech'
import { Icon } from './ui'
import { MarkHint, Words } from './Words'
import { Stamp, type ActProps } from './Quiz'

/** Viñeta ilustrada (public/scenes/<id>.webp). */
export const Pic = ({ id, alt = '' }: { id: string; alt?: string }) => <img className="pic" src={`./scenes/${id}.webp`} alt={alt} draggable={false} />

/** Tira de 1 a 3 viñetas; al tocar una se amplía. */
export function Panels({ images, focus }: { images: string[]; focus?: number }) {
  const [zoom, setZoom] = useState<string | null>(null)
  return (
    <>
      <div className={`panels panels-${images.length}`}>
        {images.map((id, i) => (
          <button key={id} type="button" className={`panel-pic ${focus === i ? 'focus' : ''}`} onClick={() => setZoom(id)} aria-label={`Ampliar viñeta ${i + 1}`}>
            <Pic id={id} />
            {images.length > 1 && <span className="panel-num">{i + 1}</span>}
          </button>
        ))}
      </div>
      {zoom && <div className="modal pic-zoom" onClick={() => setZoom(null)}><Pic id={zoom} /></div>}
    </>
  )
}

/** A cada viñeta le toca una de las cards de abajo. */
export function MatchAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'match' }>>) {
  const [put, setPut] = useState<(string | null)[]>(() => result?.order ?? a.items.map(() => null))
  const [cur, setCur] = useState(0)
  const full = put.every((x) => x !== null)
  const choose = (card: string) => {
    if (result) return
    const next = put.map((x) => (x === card ? null : x))
    if (put[cur] === card) { setPut(next); return }
    next[cur] = card
    setPut(next)
    if (a.cardLang === 'ja') speak(card)
    const empty = next.findIndex((x) => x === null)
    if (empty >= 0) setCur(empty)
  }
  const check = () => {
    const bad = a.items.filter((it, i) => put[i] !== it.answer)
    onAnswer(!bad.length, (bad.length ? bad : a.items).map((x) => x.ref), bad.map((x) => x.note).join(' '), undefined, undefined, { order: put as string[] })
  }
  return (
    <>
      <div className="match-pics">
        {a.items.map((it, i) => {
          const ok = put[i] === it.answer
          return (
            <button key={it.img} className={`match-slot ${result ? (ok ? 'correct' : 'wrong') : cur === i ? 'selected' : ''}`} onClick={() => !result && setCur(i)} aria-label={`Viñeta ${i + 1}`}>
              <Pic id={it.img} />
              <span className="slot-word">{put[i] ? <Txt text={put[i]!} lang={a.cardLang} /> : '?'}</span>
              {result && !ok && <span className="slot-fix"><Txt text={it.answer} lang={a.cardLang} /></span>}
              {result && <Stamp ok={ok} />}
            </button>
          )
        })}
      </div>
      <p className="answers-label">Toca una viñeta y elige su card</p>
      <div className="options match-cards">
        {a.cards.map((c) => (
          <button key={c} className={`card ${put.includes(c) ? 'used' : ''} ${result ? 'dim' : ''}`} onClick={() => choose(c)}><Txt text={c} lang={a.cardLang} /></button>
        ))}
      </div>
      {!result && <div className="quiz-action"><button className="btn primary" disabled={!full} onClick={check}>Comprobar</button></div>}
    </>
  )
}

/** Reconstruir con viñetas la secuencia de acciones de un texto. */
export function SequenceAct({ a, result, onAnswer }: ActProps<Extract<Activity, { kind: 'sequence' }>>) {
  const [seq, setSeq] = useState<string[]>(result?.order ?? [])
  const toggle = (id: string) => {
    if (result) return
    setSeq(seq.includes(id) ? seq.filter((x) => x !== id) : seq.length < a.steps.length ? [...seq, id] : seq)
  }
  const check = () => {
    const ok = a.steps.every((x, i) => seq[i] === x)
    const first = a.steps.findIndex((x, i) => seq[i] !== x)
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : `El orden se tuerce en la viñeta ${first + 1}.`, undefined, { order: seq })
  }
  return (
    <>
      <div className="prompt prompt-ja order-text">
        <Words text={a.prompt} revealed={!!result} ctx={{ jp: a.prompt, es: a.es }} />
        <button className="mini-play" onClick={() => speak(a.prompt)} aria-label="Escuchar"><Icon name="audio" size={22} /></button>
      </div>
      <MarkHint />
      <p className="answers-label">Tu secuencia</p>
      <ol className={`order-slots n${a.steps.length}`}>
        {a.steps.map((step, i) => {
          const id = seq[i]
          return (
            <li key={i} className={result ? (id === step ? 'correct' : 'wrong') : ''}>
              {id ? <button onClick={() => toggle(id)} aria-label={`Quitar la viñeta ${i + 1}`}><Pic id={id} /></button> : null}
              <span className="panel-num">{i + 1}</span>
              {result && <Stamp ok={id === step} />}
            </li>
          )
        })}
      </ol>
      {result && !result.ok && (
        <>
          <p className="answers-label">Secuencia correcta</p>
          <ol className={`order-slots n${a.steps.length}`}>
            {a.steps.map((id, i) => <li key={id} className="correct"><Pic id={id} /><span className="panel-num">{i + 1}</span></li>)}
          </ol>
        </>
      )}
      {result?.ok && <p className="context">{a.es}</p>}
      {!result && (
        <>
          <p className="answers-label">Toca las viñetas en el orden del texto{a.images.length > a.steps.length ? ' (alguna sobra)' : ''}</p>
          <div className="order-pool">
            {a.images.map((id) => (
              <button key={id} className={seq.includes(id) ? 'used' : ''} onClick={() => toggle(id)} aria-label="Viñeta">
                <Pic id={id} />{seq.includes(id) && <span className="panel-num">{seq.indexOf(id) + 1}</span>}
              </button>
            ))}
          </div>
          <div className="quiz-action"><button className="btn primary" disabled={seq.length < a.steps.length} onClick={check}>Comprobar</button></div>
        </>
      )}
    </>
  )
}
