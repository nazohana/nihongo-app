import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Es, Ja, RomajiOn, toPlain } from '../lib/furigana'
import { sceneMs, sceneOf, type Scene } from '../lib/animos'
import { pillPattern } from '../lib/pattern'
import { answerPill, newPill, PILL_XP, type Pill, type PillPlace } from '../lib/pill'
import { pick } from '../lib/random'
import { playPrize } from '../lib/sounds'
import { speak, stopSpeaking } from '../lib/speech'
import { getSettings, isAudioOff } from '../lib/store'
import { Animo, loadScene } from './Animo'
import { Icon, Xp } from './ui'
import { Panels, Pic } from './VisualActs'
import './mini-pill.css'

const PRAISE = ['¡Muy bien!', '¡Eso es!', '¡Bravo!', '¡Así se hace!', '¡Genial!']
const CHEER = ['¡Ánimo!', '¡Casi!', '¡Tú puedes!', '¡No te rindas!']
/** Lo que se ve la corrección antes de que salga el espíritu, en ms; con un fallo, más, para ver cuál era */
const SHOWN = { ok: 650, bad: 1300 }

/** Lo más pequeño que puede ser el titular en los reels, en px, y hasta dónde baja antes de encoger lo demás */
const ASK_MIN = 20, ASK_GOOD = 28

/** Cuántas letras ocupa lo que va en grande: las de su furigana miden la mitad */
const signLength = ({ prompt }: Pill) => Math.max(1, toPlain(prompt).length, prompt.replace(/[^{]*\{([^}]*)\}[^{]*/g, '$1').length / 2)

type Answer = { i: number; ok: boolean; scene: Scene; title: string; send: ReturnType<typeof answerPill> }

/** Mini pill: una pregunta rápida dentro de su tarjeta. Al responder, el espíritu ocupa el sitio de la pregunta, que sigue debajo sin verse para que la tarjeta mida lo mismo. Al volver a la pantalla hay otra. En los reels (`full`) ocupa toda la pantalla y su pregunta la pone components/Reels.tsx. */
export function MiniPill({ place, first, on, onAnswer, onEnd, onLesson }: { /** Es el reel que se ve: suena lo que hay que escuchar */ on?: boolean; /** Abre el test entero de la lección de la que era la pregunta */ onLesson?: () => void;  place: PillPlace; /** La pregunta con la que empieza */ first?: Pill; onAnswer?: () => void; /** Al acabar la animación del espíritu */ onEnd?: () => void }) {
  const [pill, setPill] = useState(() => first ?? newPill(place))
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [done, setDone] = useState(false)
  const box = useRef<HTMLElement>(null)

  const romaji = useContext(RomajiOn)
  const listen = !answer && on && pill.speak
  useEffect(() => {
    if (!listen || isAudioOff() || !getSettings().autoSpeak) return
    const t = setTimeout(() => speak(listen), 500)
    return () => clearTimeout(t)
  }, [listen])
  // Al pasar de reel o al responder se calla
  useEffect(() => (listen ? stopSpeaking : undefined), [listen])

  // En los reels, el titular va lo más grande que quepa, hasta el título grande del sistema
  useLayoutEffect(() => {
    const el = box.current!
    if (place !== 'reels') return
    const ask = el.querySelector<HTMLElement>('.pill-ask')!, text = el.querySelector<HTMLElement>('.pill-text')!, h2 = text.querySelector('h2')!
    const over = () => ask.scrollHeight > ask.clientHeight + 1 || text.scrollHeight > text.clientHeight + 1 || h2.scrollWidth > h2.clientWidth + 1
    const fit = () => {
      if (!el.clientHeight) return
      el.style.removeProperty('--ask'); el.style.removeProperty('--sq')
      let size = parseFloat(getComputedStyle(h2).fontSize)
      const shrink = (min: number) => { while (over() && size > min) el.style.setProperty('--ask', `${size = Math.max(min, size - 2)}px`) }
      shrink(ASK_GOOD)
      // Antes que un titular pequeño, ilustraciones y palabra algo menores
      for (let q = .92; over() && q > .6; q -= .08) el.style.setProperty('--sq', q.toFixed(2))
      shrink(ASK_MIN)
      // En los móviles más bajos, el último recurso son los dibujos
      for (let q = .54; over() && q > .4; q -= .06) el.style.setProperty('--sq', q.toFixed(2))
    }
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    let on = true
    document.fonts?.ready.then(() => on && fit())
    return () => { on = false; watch.disconnect() }
  }, [pill, romaji])

  /** Otra pregunta en la misma tarjeta */
  const renew = () => { setAnswer(null); setDone(false); setPill(newPill(place)) }
  const choose = (i: number) => {
    if (answer) return
    const ok = pill.options[i].correct, scene = sceneOf(ok ? pick(['contento', 'animado']) : 'triste')
    loadScene(scene)
    if (ok) playPrize('acierto')
    onAnswer?.()
    setAnswer({ i, ok, scene, title: pick(ok ? PRAISE : CHEER), send: answerPill(pill, ok) })
  }
  useEffect(() => {
    if (!answer) return
    const t = setTimeout(() => { setDone(true); answer.send(box.current!) }, answer.ok ? SHOWN.ok : SHOWN.bad)
    // Si se cambia de pantalla antes, la experiencia llega igual
    return () => { clearTimeout(t); answer.send() }
  }, [answer])
  useEffect(() => {
    if (!done || !answer || !onEnd) return
    const t = setTimeout(onEnd, sceneMs(answer.scene))
    return () => clearTimeout(t)
  }, [done])
  // Las pestañas siguen montadas: al ocultarse la suya, una respondida se cambia por otra
  useEffect(() => {
    if (!answer || place === 'reels') return
    const watch = new ResizeObserver(([e]) => { if (!e.contentRect.width) renew() })
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [answer])

  const { test, images } = pill, long = !!pill.lesson || (test && toPlain(pill.prompt).length > (pill.ja ? 7 : 12)), pics = !!pill.options[0].img, rich = pill.words || pill.lesson || test
  return (
    <RomajiOn value={romaji || !!pill.romaji}>
    <section ref={box} tabIndex={-1} className={`mini-pill ${place === 'reels' ? 'full' : ''} ${test ? 'test' : pill.history || pill.lesson ? 'history' : ''} ${pill.lesson ? 'lesson' : ''} ${pill.phrase ? 'phrase' : ''} ${pill.prompt || images || pill.speak ? '' : 'solo'} ${done ? 'done' : ''}`} style={place === 'reels' ? undefined : pillPattern(pill)} aria-label="Pregunta rápida">
      <div className="pill-ask" inert={done}>
        <div className="pill-text">
          <p className="pill-over"><span>{pill.script}</span><span className="pill-prize"><Xp n={PILL_XP} sign="+" /></span></p>
          <h2 lang={pill.titleJa ? 'ja' : undefined}>{pill.titleJa ? <Ja text={pill.title} /> : pill.lesson || test ? <Es text={pill.title} /> : pill.title}</h2>
          {images && <Panels images={images} focus={pill.focus} />}
          {pill.speak && <div className="pill-listen"><button className="play" onClick={() => speak(pill.speak!)}><Icon name="audio" size={34} /> Escuchar</button><button className="play slow" onClick={() => speak(pill.speak!, .55)}>🐢 Lento</button></div>}
          {pill.prompt && <div className={`pill-sign ${long ? 'long' : ''}`} lang={pill.ja ? 'ja' : undefined} style={{ '--n': signLength(pill) } as CSSProperties}>{pill.prompt.includes('{') || (test && pill.ja) ? <Ja text={pill.prompt} /> : pill.prompt}</div>}
          {pill.context && <p className="pill-context">{pill.context.includes('{') ? <Ja text={pill.context} /> : <Es text={pill.context} />}</p>}
        </div>
        <div className={`pill-options ${pics ? 'pics' : pill.stack ? 'stack' : ''}`}>
          {pill.options.map((o, i) => {
            const mark = answer && (o.correct ? 'correct' : i === answer.i ? 'wrong' : 'dim')
            return <button key={i} className={`card ${o.ja ? 'ja' : ''} ${rich ? 'word' : ''} ${mark ?? ''}`} lang={o.ja ? 'ja' : undefined} disabled={!!answer} onClick={() => choose(i)}>{o.img ? <><Pic id={o.img} alt={o.caption} />{o.caption && <span>{o.caption}</span>}</> : rich && o.ja ? <Ja text={o.text} /> : test ? <Es text={o.text} /> : o.text}</button>
          })}
        </div>
      </div>
      <div className="pill-end" role="status">
        {done && answer && <>
          <Animo scene={answer.scene} loops={3} />
          <div className="pill-says">
            <h2>{answer.title}</h2>
            <p>{pill.jp ? <>«<Ja text={pill.jp} />» {pill.note.includes('{') ? <Ja text={pill.note} /> : <Es text={pill.note} />}</> : <Ja text={pill.note} />}{!answer.ok && !!pill.refs.length && ' Lo tienes en Repaso.'}</p>
            {pill.lesson && onLesson && <button className="btn secondary" onClick={onLesson}>Hacer la lección entera</button>}
            {place !== 'reels' && <button className="btn secondary" onClick={() => { renew(); box.current!.focus({ preventScroll: true }) }}>Probar otra</button>}
          </div>
        </>}
      </div>
      {place === 'reels' && done && <p className="pill-next"><svg viewBox="0 0 24 14" aria-hidden><path d="M3 11l9-8 9 8" /></svg>Sigue deslizando</p>}
    </section>
    </RomajiOn>
  )
}
