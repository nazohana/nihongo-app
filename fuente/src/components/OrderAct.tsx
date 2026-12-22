import { useMemo, useState } from 'react'
import type { Activity, ItemRef } from '../lib/types'
import { Ja } from '../lib/furigana'
import { shuffle } from '../lib/engine'
import { validOrder } from '../lib/order'
import { speak } from '../lib/speech'
import './order.css'

type A = Extract<Activity, { kind: 'order' }>

/** Ordenar las piezas de una frase: se tocan en orden y se quitan tocándolas otra vez. */
export function OrderAct({ a, done, value, onAnswer }: {
  a: A; done: boolean; value?: string
  onAnswer: (ok: boolean, refs: ItemRef[], explanation?: string, picked?: string, remind?: string[], extra?: { val?: string }) => void
}) {
  const pieces = useMemo(() => shuffle([...a.chunks, ...a.decoys]), [a])
  const [sel, setSel] = useState<number[]>(() => (value ? value.split('|').map((v) => pieces.indexOf(v)) : []))
  const chosen = sel.map((i) => pieces[i])
  const ok = validOrder(chosen, a.chunks)
  const check = () => {
    if (done || !sel.length) return
    if (ok) speak(chosen.join(' '))
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : `Has formado «${chosen.join(' ')}».`, undefined, { val: chosen.join('|') })
  }
  return (
    <>
      <div className="prompt">{a.prompt}</div>
      <p className="answers-label">Tu frase</p>
      <div className={`order-line ${done ? (ok ? 'ok' : 'bad') : ''}`} aria-live="polite">
        {sel.length === 0 && <span className="muted">Toca las piezas en orden</span>}
        {sel.map((i, k) => (
          <button key={i} type="button" className="order-chip" disabled={done} onClick={() => setSel(sel.filter((_, x) => x !== k))}><Ja text={pieces[i]} /></button>
        ))}
      </div>
      <div className="order-bank">
        {pieces.map((p, i) => (
          <button key={i} type="button" className={`order-chip ${sel.includes(i) ? 'used' : ''}`} disabled={done || sel.includes(i)} onClick={() => setSel([...sel, i])}><Ja text={p} /></button>
        ))}
      </div>
      {!done && <div className="quiz-action"><button className="btn primary" disabled={!sel.length} onClick={check}>Comprobar</button></div>}
    </>
  )
}
