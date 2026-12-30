import { useEffect, useRef, useState } from 'react'
import { Ja } from '../lib/furigana'
import { sceneOf, type Scene } from '../lib/animos'
import { pillPattern } from '../lib/pattern'
import { answerPill, newPill, PILL_XP } from '../lib/pill'
import { pick } from '../lib/random'
import { playPrize } from '../lib/sounds'
import { Animo, loadScene } from './Animo'
import { Xp } from './ui'
import './mini-pill.css'

const PRAISE = ['¡Muy bien!', '¡Eso es!', '¡Bravo!', '¡Así se hace!', '¡Genial!']
const CHEER = ['¡Ánimo!', '¡Casi!', '¡Tú puedes!', '¡No te rindas!']
/** Lo que se ve la corrección antes de que salga el espíritu, en ms; con un fallo, más, para ver cuál era */
const SHOWN = { ok: 650, bad: 1300 }

type Answer = { i: number; ok: boolean; scene: Scene; title: string; send: ReturnType<typeof answerPill> }

/** Mini pill: una pregunta rápida dentro de su tarjeta. Al responder, el espíritu ocupa el sitio de la pregunta, que sigue debajo sin verse para que la tarjeta mida lo mismo. Al volver a la pantalla hay otra. */
export function MiniPill() {
  const [pill, setPill] = useState(newPill)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [done, setDone] = useState(false)
  const box = useRef<HTMLElement>(null)

  const choose = (i: number) => {
    if (answer) return
    const ok = pill.options[i].correct, scene = sceneOf(ok ? pick(['contento', 'animado']) : 'triste')
    loadScene(scene)
    if (ok) playPrize('acierto')
    setAnswer({ i, ok, scene, title: pick(ok ? PRAISE : CHEER), send: answerPill(pill, ok) })
  }
  useEffect(() => {
    if (!answer) return
    const t = setTimeout(() => { setDone(true); answer.send(box.current!) }, answer.ok ? SHOWN.ok : SHOWN.bad)
    // Si se cambia de pantalla antes, la experiencia llega igual
    return () => { clearTimeout(t); answer.send() }
  }, [answer])
  // Las pestañas siguen montadas: al ocultarse la suya, una respondida se cambia por otra
  useEffect(() => {
    if (!answer) return
    const watch = new ResizeObserver(([e]) => { if (!e.contentRect.width) { setAnswer(null); setDone(false); setPill(newPill()) } })
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [answer])

  return (
    <section ref={box} className={`mini-pill ${done ? 'done' : ''}`} style={pillPattern} aria-label="Mini pill">
      <div className="pill-ask" inert={done}>
        <div className="pill-text">
          <p className="pill-over"><span>Mini pill · {pill.script}</span><span className="pill-prize"><Xp n={PILL_XP} sign="+" /></span></p>
          <h2>{pill.title}</h2>
          <div className="pill-sign" lang={pill.ja ? 'ja' : undefined}>{pill.prompt}</div>
        </div>
        <div className="pill-options">
          {pill.options.map((o, i) => {
            const mark = answer && (o.correct ? 'correct' : i === answer.i ? 'wrong' : 'dim')
            return <button key={i} className={`card ${o.ja ? 'ja' : ''} ${mark ?? ''}`} lang={o.ja ? 'ja' : undefined} disabled={!!answer} onClick={() => choose(i)}>{o.text}</button>
          })}
        </div>
      </div>
      <div className="pill-end" role="status">
        {done && answer && <>
          <Animo scene={answer.scene} />
          <div className="pill-says">
            <h2>{answer.title}</h2>
            <p>«<Ja text={pill.jp} />» {pill.note}{!answer.ok && ' Lo tienes en Repaso.'}</p>
          </div>
        </>}
      </div>
    </section>
  )
}
