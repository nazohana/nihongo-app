import { useEffect, useRef, useState } from 'react'
import { playPrize } from '../lib/sounds'
import { clipTime, playClip, stopClip } from '../lib/songAudio'
import { rateLevel, RATES } from '../lib/speech'
import { getSettings } from '../lib/store'
import { creditOf, talkById, talkClip, talkSound, type Talk } from '../lib/talks'
import type { Activity } from '../lib/types'
import { usePageActive } from './Pager'
import { SELECT_MS, type ActProps } from './Quiz'
import { Icon } from './ui'
import { Panels, Pic } from './VisualActs'
import { Words } from './Words'
import './talk.css'

type A = Extract<Activity, { kind: 'talk' }>
/** Los audios están grabados para la velocidad con la que empieza la app (0,9); si se cambia en Perfil, cambian con ella */
const rateOf = (slow: boolean) => (RATES[rateLevel(getSettings().speechRate) - 1] / .9) * (slow ? .75 : 1)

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
    playClip(talkClip(t, i, to), rateOf(slow)).then(() => {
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
          const pick = i < at ? s.options[picks[i]] : undefined, ok = !!pick && (pick.correct || !!result?.fixed)
          return (
            <div key={i} className="talk-part" ref={i === at || (done && i === a.steps.length - 1) ? last : undefined}>
              {t.lines.slice(from(i), s.to).map((_, k) => <Voice key={k} t={t} i={from(i) + k} read={!!a.read} open={!!pick} now={now} onPlay={() => play(from(i) + k, from(i) + k + 1)} onStop={stop} />)}
              {!pick && !a.read && (
                <div className="talk-tools">
                  <button className="talk-tool" onClick={() => play(from(i), s.to)}><Icon name="audio" size={20} /> Escuchar</button>
                  <button className={`talk-tool ${slow ? 'on' : ''}`} aria-pressed={slow} onClick={() => { stop(); setSlow(!slow) }}>🐢 Lento</button>
                </div>
              )}
              {!pick && failed && <p className="muted" role="status">No se ha podido cargar el audio. Vuelve a pulsarlo o elige «No puedo escuchar ahora».</p>}
              <div className="talk-row"><img className="talk-cat" src="./spirits/neko/contento.webp" alt="" draggable={false} /><p className="talk-bubble talk-ask">{s.q}</p></div>
              {pick ? (
                <>
                  <div className={`talk-reply ${ok ? 'ok' : 'bad'}`}>{pick.img && <Pic id={pick.img} />}<span>{pick.text}</span><b role="img" aria-label={ok ? 'Correcto' : 'Incorrecto'}>{ok ? '✓' : '✗'}</b></div>
                  {!ok && <div className="talk-row"><img className="talk-cat" src="./spirits/neko/contento.webp" alt="" draggable={false} /><p className="talk-bubble talk-why"><strong>{s.options.find((o) => o.correct)!.text}.</strong> <Words text={s.why} revealed /></p></div>}
                </>
              ) : (
                <div className={`options talk-options ${s.options[0].img ? 'pics named' : ''}`}>
                  {s.options.map((o, k) => (
                    <button key={k} className={`card ${picked === k ? 'selected' : ''}`} onClick={() => choose(k)}>{o.img && <Pic id={o.img} />}{o.img ? <span className="pic-name">{o.text}</span> : o.text}</button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
      {!a.read && <p className="media-credit">Voces: {creditOf(t)}.</p>}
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
