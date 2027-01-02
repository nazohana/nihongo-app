import { useContext, useEffect, useRef, useState } from 'react'
import { Ja, RomajiOn, toPlain } from '../lib/furigana'
import { withRomaji } from '../lib/sayRomaji'
import { playPrize } from '../lib/sounds'
import { clipTime, playClip, recordedRate, stopClip } from '../lib/songAudio'
import { getSettings } from '../lib/store'
import { moodImg } from '../data/spirits'
import { talkById, talkClip, talkSound, type Talk } from '../lib/talks'
import type { Activity, TalkStep } from '../lib/types'
import { usePageActive } from './Pager'
import { SELECT_MS, type ActProps, type Result } from './Quiz'
import { Icon } from './ui'
import { Panels, Pic } from './VisualActs'
import { Words } from './Words'
import './talk.css'

type A = Extract<Activity, { kind: 'talk' }>

/** Chat con las notas de voz de dos personas. Tras cada parte, el gato pregunta y se elige la respuesta; al final cuenta como una sola pregunta. */
export function TalkAct({ a, result, onAnswer }: ActProps<A>) {
  const active = usePageActive()
  const t = talkById(a.talk)!
  const [picks, setPicks] = useState<number[]>(() => (result?.order ?? []).map(Number))
  const [picked, setPicked] = useState<number | null>(null)
  const [slow, setSlow] = useState(false)
  const [failed, setFailed] = useState(false)
  /** Segundo del audio por el que va; nulo si está parado */
  const [now, setNow] = useState<number | null>(null)
  const ticking = useRef(0), waiting = useRef(0), last = useRef<HTMLDivElement>(null)
  const at = picks.length, done = !!result || at === a.steps.length
  const from = (i: number) => (i ? a.steps[i - 1].to : 0)

  const stop = () => { clearTimeout(waiting.current); cancelAnimationFrame(ticking.current); stopClip(); setNow(null) }
  const play = (i: number, to: number, byHand = true) => {
    stop()
    playClip(talkClip(t, i, to), recordedRate(slow)).then(() => {
      setFailed(false)
      cancelAnimationFrame(ticking.current)
      const tick = () => { const s = clipTime(); setNow(s); if (s !== null) ticking.current = requestAnimationFrame(tick) }
      tick()
      // Si el navegador no deja sonar sin un toque, quedan los botones
    }, () => { if (byHand) setFailed(true) })
  }
  // Suena solo al llegar a la conversación y cada vez que entra una parte nueva
  useEffect(() => {
    if (!active || done || a.read || !getSettings().autoSpeak) return
    waiting.current = window.setTimeout(() => play(from(at), a.steps[at].to, false), at ? 900 : 350)
    return () => clearTimeout(waiting.current)
  }, [active, at, a.read])
  useEffect(() => (active ? stop : undefined), [active])
  useEffect(() => { if (a.read) stop() }, [a.read])
  // La parte nueva sube arriba; al acabar, se deja a la vista la última respuesta, por encima del mensaje de la pregunta
  const shown = useRef(at)
  useEffect(() => {
    if (!active || at === shown.current) return
    shown.current = at
    const end = at === a.steps.length, el = end ? last.current?.querySelector('.talk-reply') : last.current
    const id = setTimeout(() => el?.scrollIntoView({ behavior: 'smooth', block: end ? 'center' : 'start' }), end ? 80 : 0)
    return () => clearTimeout(id)
  }, [at])

  const choose = (i: number) => {
    if (done || picked !== null) return
    setPicked(i)
    setTimeout(() => {
      const all = [...picks, i], hits = all.filter((p, k) => a.steps[k].options[p].correct).length
      setPicked(null)
      setPicks(all)
      stop()
      if (all.length < a.steps.length) { if (a.steps[at].options[i].correct) playPrize('acierto'); return }
      onAnswer(hits === all.length, a.refs, `Has acertado ${hits} de ${all.length}. Arriba tienes lo que dice cada uno, con su traducción.`, undefined, undefined, { order: all.map(String) })
    }, SELECT_MS)
  }

  return (
    <>
      {a.pic && <figure className="talk-scene"><Panels images={[a.pic]} /><figcaption>{t.title}</figcaption></figure>}
      <div className="talk">
        {a.steps.slice(0, done ? a.steps.length : at + 1).map((s, i) => {
          const pick = i < at ? s.options[picks[i]] : undefined
          return (
            <div key={i} className="talk-part" ref={i === at || (done && i === a.steps.length - 1) ? last : undefined}>
              {t.lines.slice(from(i), s.to).map((_, k) => <Voice key={k} t={t} i={from(i) + k} read={!!a.read} open={!!pick} now={now} onPlay={() => play(from(i) + k, from(i) + k + 1)} onStop={stop} />)}
              {!pick && !a.read && (
                <div className="talk-tools">
                  <button className="talk-tool" onClick={() => play(from(i), s.to)}><Icon name="audio" size={20} /> Escuchar</button>
                  <button className={`talk-tool ${slow ? 'on' : ''}`} aria-pressed={slow} onClick={() => { stop(); setSlow(!slow) }}>🐢 Lento</button>
                </div>
              )}
              {!pick && failed && <p className="muted" role="status">No se ha podido cargar el audio. Vuelve a pulsarlo o elige «No puedo escuchar».</p>}
              <Ask s={s} pick={i < at ? picks[i] : undefined} fixed={result?.fixed} picked={picked} onPick={choose} />
            </div>
          )
        })}
      </div>
    </>
  )
}

export const hitsOf = (steps: TalkStep[], picks: number[]) => picks.filter((p, k) => steps[k].options[p].correct).length
/** Las preguntas de un manga o de una historieta, de una en una: al responder, la siguiente sube a la vista. `said`: qué más se dice al acabar */
export function useAsks<A extends Extract<Activity, { kind: 'manga' | 'comic' }>>(a: A, result: Result | null, onAnswer: ActProps<A>['onAnswer'], said: string, active: boolean) {
  const [picks, setPicks] = useState<number[]>(() => (result?.order ?? []).map(Number)), [picked, setPicked] = useState<number | null>(null)
  const last = useRef<HTMLDivElement>(null), at = picks.length, done = !!result || at === a.steps.length, shown = useRef(at)
  useEffect(() => {
    if (!active || at === shown.current) return
    shown.current = at
    const over = at === a.steps.length, el = over ? last.current?.querySelector('.talk-reply') : last.current
    const id = setTimeout(() => el?.scrollIntoView({ behavior: 'smooth', block: over ? 'center' : 'start' }), over ? 80 : 0)
    return () => clearTimeout(id)
  }, [at])
  const choose = (i: number) => {
    if (done || picked !== null) return
    setPicked(i)
    setTimeout(() => {
      const all = [...picks, i], hits = hitsOf(a.steps, all)
      setPicked(null)
      setPicks(all)
      if (all.length < a.steps.length) { if (a.steps[at].options[i].correct) playPrize('acierto'); return }
      onAnswer(hits === all.length, a.refs, `Has acertado ${hits} de ${all.length}. ${said}`, undefined, undefined, { order: all.map(String) })
    }, SELECT_MS)
  }
  return { picks, picked, done, choose, last }
}

/** La pregunta del gato, en una tarjeta centrada, con sus opciones debajo; al responder, guarda dentro la respuesta. `pick`: la elegida, ya corregida; `picked`: la que se acaba de tocar */
export function Ask({ s, pick: n, fixed, picked, onPick }: { s: TalkStep; pick?: number; fixed?: boolean; picked: number | null; onPick: (i: number) => void }) {
  const under = useContext(RomajiOn)
  const pick = n === undefined ? undefined : s.options[n], ok = !!pick && (pick.correct || !!fixed), right = s.options.find((o) => o.correct)!
  const say = (text: string) => (s.es ? <Ja text={text} /> : text)
  return (
    <>
      <div className="talk-ask">
        <img className="talk-cat" src={moodImg('neko')} alt="" draggable={false} />
        <p className="talk-q" lang={s.es && 'ja'}>{s.es ? <Words text={s.q} revealed={!!pick} ctx={{ jp: s.q, es: s.es }} /> : s.q}</p>
        {pick && s.es && <p className="talk-es">{s.es}</p>}
        {pick && <div className={`talk-reply ${ok ? 'ok' : 'bad'}`}>{pick.img && <Pic id={pick.img} />}<span>{say(pick.text)}</span><b role="img" aria-label={ok ? 'Correcto' : 'Incorrecto'}>{ok ? '✓' : '✗'}</b></div>}
        {pick && ok && right.es && <p className="talk-es">{right.es}</p>}
        {pick && !ok && <p className="talk-why"><strong>{say(right.text)}{s.es ? ` ${right.es}` : '.'}</strong> <Words text={under ? pick.why ?? s.why : withRomaji(pick.why ?? s.why)} revealed /></p>}
      </div>
      {!pick && (
        <div className={`options talk-options ${s.options[0].img ? 'pics named' : ''}`}>
          {s.options.map((o, k) => (
            <button key={k} className={`card ${picked === k ? 'selected' : ''} ${s.es && toPlain(o.text).length > 9 ? 'long' : ''}`} onClick={() => onPick(k)}>{o.img && <Pic id={o.img} />}{o.img ? <span className="pic-name">{o.text}</span> : say(o.text)}</button>
          ))}
        </div>
      )}
    </>
  )
}

/** Una nota de voz: quién habla, botón, onda y duración. Al responder se abre con lo que dice y su traducción. */
function Voice({ t, i, read, open, now, onPlay, onStop }: { t: Talk; i: number; read: boolean; open: boolean; now: number | null; onPlay: () => void; onStop: () => void }) {
  const line = t.lines[i], { from, to, wave } = talkSound(t, i), who = t.people[line.who].name
  const on = now !== null && now >= from - .15 && now < to + .05
  const part = on ? (now - from) / (to - from) : 0
  return (
    <div className={`talk-voice is-${line.who} ${on ? 'on' : ''}`}>
      <span className="talk-who">{who}</span>
      {!read && (
        <button className="talk-play" onClick={on ? onStop : onPlay} aria-label={`${on ? 'Parar' : 'Escuchar'}: ${who}`}>
          <span className="talk-btn" aria-hidden><svg viewBox="0 0 24 24">{on ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg></span>
          <span className="talk-wave" aria-hidden>{[...wave].map((h, k) => <i key={k} className={part > k / wave.length ? 'past' : ''} style={{ height: `${12 + +h * 9.7}%` }} />)}</span>
          <span className="talk-time">0:{String(Math.max(1, Math.round(to - from))).padStart(2, '0')}</span>
        </button>
      )}
      {(read || open) && <p className="talk-jp"><Words text={line.jp} revealed={open} ctx={{ jp: line.jp, es: line.es }} /></p>}
      {open && <p className="talk-es">{line.es}</p>}
    </div>
  )
}
