import { useState } from 'react'
import { Es, Ja } from '../lib/furigana'
import { mangaById } from '../lib/mangas'
import { playPrize } from '../lib/sounds'
import { stopSpeaking } from '../lib/speech'
import type { Activity } from '../lib/types'
import { lastStep, MangaStage, MangaSteps } from './MangaAct'
import { SELECT_MS, type Result } from './Quiz'
import { Ask, hitsOf } from './TalkAct'
import { Panels } from './VisualActs'
import { hideWordTip } from './Words'
import './talk.css'
import './reel-chat.css'

export type ChatAct = Extract<Activity, { kind: 'manga' | 'comic' }>

/** Un manga o una historieta en un reel: se lee y se mira en él, y el gato pregunta dos o tres cosas, una detrás de otra. Todo cabe en la pantalla: lo respondido se queda encima en pequeño y el dibujo cede el sitio */
export function ReelChat({ a, onAnswer }: { a: ChatAct; onAnswer: (result: Result) => void }) {
  const m = a.kind === 'manga' ? mangaById(a.manga)! : undefined
  const [step, setStep] = useState(0), [reading, setReading] = useState(!!m)
  const [picks, setPicks] = useState<number[]>([]), [picked, setPicked] = useState<number | null>(null)
  const at = picks.length, now = a.steps[at]
  const go = (to: number) => { stopSpeaking(); hideWordTip(); if (to > lastStep(m!)) setReading(false); else if (to >= 0) setStep(to) }
  const choose = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    hideWordTip()
    setTimeout(() => {
      const all = [...picks, i], hits = hitsOf(a.steps, all)
      setPicked(null); setPicks(all)
      if (all.length < a.steps.length) { if (now.options[i].correct) playPrize('acierto'); return }
      const ok = hits === all.length
      onAnswer({ ok, order: all.map(String), explanation: ok ? `Has acertado las ${hits} preguntas.` : all.flatMap((p, k) => { const s = a.steps[k], o = s.options[p]; return o.correct ? [] : [o.why ?? s.why] }).slice(0, 2).join(' ') })
    }, SELECT_MS)
  }
  if (m && reading) return <>
    <h2>{m.title}</h2>
    <div className="manga-room"><MangaStage m={m} step={step} reading one={a.steps.length === 1} onStep={go} /></div>
    <MangaSteps m={m} step={step} one={a.steps.length === 1} onStep={go} />
  </>
  return (
    <div className="reel-chat">
      <div className="reel-chat-pic">{m ? <MangaStage m={m} step={m.cells.length} reading={false} /> : a.kind === 'comic' && <Panels images={a.images} focus={a.images.length > 1 ? now?.focus : undefined} />}</div>
      {m && !at && <button className="btn line manga-again" onClick={() => { setStep(0); setReading(true) }}>Volver a leer</button>}
      {picks.map((p, k) => {
        const s = a.steps[k], o = s.options[p], right = s.options.find((x) => x.correct)!
        return (
          <div key={k} className={`reel-said ${o.correct ? 'ok' : 'bad'}`}>
            <p>{s.es ?? s.q}</p>
            <p><b role="img" aria-label={o.correct ? 'Correcto' : 'Incorrecto'}>{o.correct ? '✓' : '✗'}</b> {!o.correct && 'Era: '}<strong>{s.es ? <Ja text={right.text} /> : right.text}</strong>{right.es && <small><Es text={right.es} /></small>}</p>
          </div>
        )
      })}
      {now && <div key={at} className="talk-part"><Ask s={now} picked={picked} onPick={choose} /></div>}
    </div>
  )
}
