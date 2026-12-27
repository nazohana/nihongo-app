import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Activity, ItemRef } from '../lib/types'
import { Ja, RomajiOn, toPlain } from '../lib/furigana'
import { lineText, wordsOf } from '../lib/media'
import { useAudioOff } from '../lib/store'
import { stopSpeaking } from '../lib/speech'
import { songUrl } from '../lib/songAudio'
import { romajiPhrase } from '../lib/romaji'
import { MarkWord } from './Words'
import { HeroHeader, Icon } from './ui'
import { usePageActive } from './Pager'

type A = Extract<Activity, { kind: 'song' }>
type Answer = (ok: boolean, refs: ItemRef[], explanation?: string, picked?: string, remind?: string[], extra?: { val?: string }) => void

export function SongAct({ a, result, onAnswer }: { a: A; result: { ok: boolean; val?: string; fixed?: true } | null; onAnswer: Answer }) {
  const { song, find } = a
  const audioOff = useAudioOff()
  const active = usePageActive()
  const audio = useRef<HTMLAudioElement>(null)
  const stopAt = useRef<number | null>(null)
  const [src, setSrc] = useState<string>()
  const [failed, setFailed] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [slow, setSlow] = useState(false)
  const [now, setNow] = useState(0)
  const [asking, setAsking] = useState(!a.listenFirst || !!result)
  const [sel, setSel] = useState<Set<string>>(() => new Set(result?.val ? result.val.split(',') : []))
  const question = useRef<HTMLDivElement>(null)
  const words = useMemo(() => wordsOf(song), [song])

  useEffect(() => {
    let live = true
    songUrl(song.id).then((u) => live && setSrc(u), () => live && setFailed(true))
    return () => { live = false }
  }, [song.id])
  useEffect(() => { if (audioOff || !active) audio.current?.pause() }, [audioOff, active])
  useEffect(() => { if (audio.current) audio.current.playbackRate = slow ? .75 : 1 }, [slow, src])
  useEffect(() => {
    if (!playing) return
    let id = 0
    const tick = () => {
      const el = audio.current
      if (el) {
        setNow(el.currentTime)
        if (stopAt.current !== null && el.currentTime >= stopAt.current) { el.pause(); stopAt.current = null }
      }
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(id)
  }, [playing])

  const toggle = () => {
    const el = audio.current
    if (!el) return
    stopAt.current = null
    if (playing) { el.pause(); return }
    stopSpeaking()
    if (el.ended) el.currentTime = 0
    el.play().catch(() => setFailed(true))
  }
  /** Canta solo el fragmento por el que se pregunta. */
  const playClip = () => {
    const el = audio.current, w = words.find((x) => find.hits.includes(x.id))
    if (!el || !w) return
    stopSpeaking()
    el.currentTime = Math.max(0, w.t[0] - .05); stopAt.current = w.t[1]
    el.play().catch(() => setFailed(true))
  }
  const ask = () => { setAsking(true); setTimeout(() => question.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }
  const check = () => {
    audio.current?.pause()
    const missed = find.hits.filter((h) => !sel.has(h)).length
    const extra = words.filter((w) => sel.has(w.id) && !find.hits.includes(w.id))
    const ok = !missed && !extra.length
    const why = [
      missed ? `Te ha${missed === 1 ? '' : 'n'} faltado ${missed} de ${find.hits.length}.` : '',
      extra.length ? `Sobra${extra.length === 1 ? '' : 'n'} ${[...new Set(extra.map((w) => `«${w.jp}» (${w.es})`))].join(', ')}.` : '',
    ].join(' ').trim()
    onAnswer(ok, a.refs, a.explanation, ok ? undefined : why, undefined, { val: [...sel].join(',') })
  }
  const canPlay = !audioOff && !failed
  // Mientras se responde, la palabra va en rōmaji y la letra sin furigana ni rōmaji: hay que saber leerla, no buscar los mismos caracteres.
  const picking = asking && !result
  const romaji = useContext(RomajiOn) && !picking
  const target = romajiPhrase(find.shown, words.find((w) => find.hits.includes(w.id))!.dic)

  return (
    <>
      {/* Al escuchar va la cabecera ilustrada; con la pregunta, solo el título, para que quepa la letra */}
      {!asking ? (
        <HeroHeader over={a.label} title={<Ja text={song.title} />} img={`./heads/${song.id}.webp`}><span className="hero-head-sub">{song.es}</span></HeroHeader>
      ) : <div className="song-head">
        <h3><RomajiOn value={romaji}><Ja text={picking ? toPlain(song.title) : song.title} /></RomajiOn></h3>
        <span className="muted">{song.es}</span>
      </div>}
      {canPlay && (
        <div className="song-player">
          <audio ref={audio} src={src} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onEnded={() => { setPlaying(false); setNow(0) }} />
          <button className="play" onClick={toggle} disabled={!src}><Icon name="audio" size={28} /> {playing ? 'Pausa' : 'Escuchar'}</button>
          <button className={`play slow ${slow ? 'on' : ''}`} aria-pressed={slow} onClick={() => setSlow(!slow)}>🐢 Lento</button>
          <div className="bar"><div style={{ width: `${Math.min(100, (now / song.dur) * 100)}%` }} /></div>
        </div>
      )}
      {failed && <p className="muted">No se ha podido cargar el audio. Puedes leer la letra y responder igualmente.</p>}

      {picking && (
        <div ref={question} className="song-question">
          <p className="prompt prompt-ja">
            {find.by === 'text' ? <>«<b lang="ja-Latn">{target}</b>» <Ja text="は どこですか。" /></> : <>«<b lang="ja-Latn">{target}</b>» <Ja text="の いろいろな 形{かたち}は どこですか。" /></>}
            <br /><Ja text="全部{ぜんぶ} えらんでください。" />
            {canPlay && find.by === 'text' && <button className="mini-play" onClick={playClip} aria-label="Escuchar el fragmento"><Icon name="audio" size={22} /></button>}
          </p>
          <p className="answers-label">{find.by === 'text' ? 'Toca todos los fragmentos donde se dice' : 'Toca todas las formas de ese verbo'}</p>
        </div>
      )}
      <RomajiOn value={romaji}>
      <div className={`lyrics ${picking ? 'picking' : ''}`} lang="ja">
        {song.lines.map((line, i) => {
          const active = playing && now >= line[0].t[0] && now < line[line.length - 1].t[1]
          return (
            <p key={i} className={active ? 'now' : ''}>
              {line.map((w, j) => {
                const id = `${i}-${j}`
                const p = playing ? Math.max(0, Math.min(1, (now - w.t[0]) / (w.t[1] - w.t[0]))) : 0
                const hit = find.hits.includes(id)
                const cls = result ? (hit ? (sel.has(id) ? 'hit' : 'missed') : sel.has(id) ? (result.fixed ? 'hit' : 'extra') : '') : ''
                return picking ? (
                  <button key={id} className={`lyric ${sel.has(id) ? 'selected' : ''}`} aria-pressed={sel.has(id)} style={{ '--p': p } as React.CSSProperties}
                    onClick={() => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })}><Ja text={toPlain(w.jp)} /></button>
                ) : (
                  <span key={id} className={`lyric ${cls}`} style={{ '--p': p } as React.CSSProperties}>
                    <MarkWord text={w.jp} base={w.dic} es={w.es} revealed={!!result} ctx={{ jp: lineText(line), es: song.es }} />
                  </span>
                )
              })}
            </p>
          )
        })}
      </div>
      </RomajiOn>
      {result && <p className="context">{song.meaning}</p>}
      <p className="media-credit">{song.credit} Grabación propia. Voz: {song.voice}.</p>
      {!asking && <div className="quiz-action"><button className="btn primary" onClick={ask}>Ir a la pregunta</button></div>}
      {picking && <div className="quiz-action"><button className="btn primary" disabled={!sel.size} onClick={check}>Comprobar</button></div>}
    </>
  )
}
