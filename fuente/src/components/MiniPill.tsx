import { useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Es, Ja, RomajiOn, toPlain } from '../lib/furigana'
import { tokenize } from '../lib/words'
import { reelScene, sceneMs, sceneOf, type Scene } from '../lib/animos'
import { pillPattern } from '../lib/pattern'
import { answerPill, closesRun, newPill, PILL_XP, REEL_XP, RUN, RUN_XP, type Pill, type PillPlace } from '../lib/pill'
import { pick } from '../lib/random'
import { romajiGivesAway } from '../lib/romaji'
import { readingOf, sayRomaji, withRomaji } from '../lib/sayRomaji'
import { playPrize } from '../lib/sounds'
import { speak, stopSpeaking } from '../lib/speech'
import { getSettings, getState, isAudioOff } from '../lib/store'
import { Animo, loadScene } from './Animo'
import { GameAct, GameFoot, GameTitle } from './GameAct'
import type { Result } from './Quiz'
import { SunRays } from './SunRays'
import { SwipeUp } from './SwipeUp'
import { Icon, Xp } from './ui'
import { Listen } from './Listen'
import { ReelChat } from './ReelChat'
import { Panels, Pic } from './VisualActs'
import { contextOf, hasJa, hideWordTip, markable, Words } from './Words'
import './mini-pill.css'

export const PRAISE = ['¡Muy bien!', '¡Eso es!', '¡Bravo!', '¡Así se hace!', '¡Genial!']
export const CHEER = ['¡Ánimo!', '¡Casi!', '¡Tú puedes!', '¡No te rindas!']
/** Lo que se ve la corrección antes de que salga el espíritu, en ms; con un fallo, más, para ver cuál era */
export const SHOWN = { ok: 650, bad: 1300 }
/** En un minijuego, más: hay que ver cómo era */
export const SHOWN_GAME = { ok: 1000, bad: 3000 }

/** Lo más pequeño que puede ser el titular en los reels, en px, y hasta dónde baja antes de encoger lo demás */
/** Lo que miden en la pantalla las piezas de los minijuegos, en px, de más a menos (game.css) */
const TILES = [80, 72, 64, 56]
/** Cuánto puede encoger el recipiente para que las piezas sean más grandes */
const BOX = [1, .9, .8]
const ASK_MIN = 20, ASK_GOOD = 28

/** Cuántas letras ocupa lo que va en grande: las de su furigana miden la mitad */
const signLength = ({ prompt }: Pill) => Math.max(1, toPlain(prompt).length, prompt.replace(/[^{]*\{([^}]*)\}[^{]*/g, '$1').length / 2)

/** Se pueden tocar las palabras de lo que va en grande, como en los tests. Ni los caracteres sueltos ni los carteles de historia */
const tappable = (p: Pill) => p.ja && !p.history && !!(p.words || p.lesson || p.test) && markable(p.refs, p.prompt, 'ja')
/** Si lo que se pregunta es la palabra misma (qué significa, cómo se lee, de cuál viene), su ayuda sería la respuesta */
function isAsked(p: Pill) {
  if (p.words || /^¿(Cómo se lee|De qué palabra)/.test(p.title)) return true
  if (p.gap || p.options.some((o) => o.ja && !o.img)) return false
  return (!p.phrase && p.refs.length === 1 && p.refs[0].src === 'vocab') || tokenize(p.prompt).filter((t) => t.word).length === 1
}
const sentence = (p: Pill) => (p.act?.kind === 'choice' ? contextOf(p.act) : p.phrase || p.lesson ? { jp: p.jp, es: p.note.replace(/^[^«]*«([^»]*)».*$/, '$1') } : undefined)
/** Lo que se dice al responder: las palabras de lo que va entre «» también se tocan */
const Note = ({ text }: { text: string }) => text.split(/(«[^»]*»)/).map((t, i) => (i % 2 && hasJa(t) ? <span key={i}>«<Words text={t.slice(1, -1)} revealed />»</span> : t.includes('{') ? <Ja key={i} text={t} /> : <Es key={i} text={t} />))

type Answer = { /** Por dónde va la carta de la Ruta, si en «Libre» ha contado para ella */ card?: { done: number; total: number }; /** Minijuego: cómo se ha dejado, y el fallo */ game?: Result; i: number; ok: boolean; /** Un acierto especial: suena otra música */ big: boolean; /** Cierra 5 seguidas o deja hecha la racha del día: el fondo del resultado de un test */ sun: boolean; scene: Scene; title: string; } & ReturnType<typeof answerPill>

/** Aciertos seguidos en los Reels: un punto por cada uno y, con el último, el extra */
function Run({ n }: { n: number }) {
  const on = (n - 1) % RUN + 1, full = on === RUN
  return <p className={`pill-run ${full ? 'full' : ''}`}><span className="run-dots" aria-hidden>{Array.from({ length: RUN }, (_, i) => <i key={i} className={i < on ? 'on' : ''} />)}</span>{full ? <><b>¡{n} seguidas!</b> <Xp n={RUN_XP} sign="+" /></> : `${on} de ${RUN} seguidas`}</p>
}

/** Mini pill: una pregunta rápida dentro de su tarjeta. Al responder, el espíritu ocupa el sitio de la pregunta, que sigue debajo sin verse para que la tarjeta mida lo mismo. Al volver a la pantalla hay otra. En los reels (`full`) ocupa toda la pantalla y su pregunta la pone components/Reels.tsx. */
export function MiniPill({ place, first, on, onAnswer, onEnd, onLesson }: { /** Es el reel que se ve: suena lo que hay que escuchar */ on?: boolean; /** Abre el test entero de la lección de la que era la pregunta */ onLesson?: () => void;  place: PillPlace; /** La pregunta con la que empieza */ first?: Pill; /** Puede devolver por dónde va la carta de la Ruta, si ha contado para ella: se dice al corregir */ onAnswer?: (result: Result) => { done: number; total: number } | undefined; /** Al acabar la animación del espíritu */ onEnd?: () => void }) {
  const [pill, setPill] = useState(() => first ?? newPill(place))
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [done, setDone] = useState(false)
  useEffect(() => (pill.chat && on ? stopSpeaking : undefined), [on])
  const box = useRef<HTMLElement>(null), [foot, setFoot] = useState<HTMLElement | null>(null)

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
    if (place !== 'reels' || pill.chat) return
    const ask = el.querySelector<HTMLElement>('.pill-ask')!, text = el.querySelector<HTMLElement>('.pill-text')!, h2 = text.querySelector('h2')!
    const over = () => ask.scrollHeight > ask.clientHeight + 1 || h2.scrollWidth > h2.clientWidth + 1
    // Un minijuego: el titular baja hasta que el dibujo cabe casi entero; si ni así, se encoge el dibujo
    const stage = text.querySelector<HTMLElement>('.pill-game'), game = stage?.firstElementChild as HTMLElement | null
    const fitGame = () => {
      /** `low`: por debajo de esa escala no se sigue buscando */
      const scale = (low = .5) => {
        // En una tablet sobra sitio: el dibujo crece
        for (let k = Math.max(1, Math.min(1.5, stage!.clientWidth / 380)); k > low; k -= .04) {
          const high = stage!.clientHeight
          game!.style.width = `${100 / k}%`
          // Las piezas que se arrastran no bajan de 56 px en la pantalla (game.css)
          game!.style.setProperty('--k', String(k))
          const tall = game!.offsetHeight * k
          game!.style.transform = `translateY(${Math.max(0, (high - tall) / 2)}px) scale(${k})`
          if (tall <= high) return k
        }
        return low
      }
      el.style.removeProperty('--ask'); stage!.style.cssText = ''
      const big = parseFloat(getComputedStyle(h2).fontSize)
      let size = big
      const set = () => el.style.setProperty('--ask', `${size}px`), over = () => h2.scrollWidth > h2.clientWidth + 1 || scale(.94) <= .94
      const put = (tile: number, box: number, ask: number) => { el.style.setProperty('--tile', `${tile}px`); el.style.setProperty('--sq', String(box)); size = ask; set(); return !over() }
      // Primero, las piezas lo más grandes que quepan, aunque encojan algo el recipiente y el titular; después, crecen los dos lo que se pueda
      const small = Math.min(big, ASK_GOOD), least = BOX.at(-1)!, tile = TILES.find((t) => put(t, least, small))
      if (tile) {
        const box = BOX.find((x) => put(tile, x, small))!
        for (let ask = big; !put(tile, box, ask) && ask > small;) ask = Math.max(small, ask - 2)
      } else for (let ask = small; !put(TILES.at(-1)!, least, ask) && ask > ASK_MIN;) ask = Math.max(ASK_MIN, ask - 2)
      const k = scale(), tall = game!.offsetHeight * k
      // El hueco mide lo que el dibujo: así va junto a su pregunta y los dos quedan centrados
      if (tall < stage!.clientHeight) { stage!.style.cssText = `flex: none; height: ${Math.ceil(tall)}px`; scale() }
    }
    const fit = () => {
      if (!el.clientHeight) return
      if (game) return fitGame()
      el.style.removeProperty('--ask'); el.style.removeProperty('--sq'); el.style.removeProperty('--gap')
      let size = parseFloat(getComputedStyle(h2).fontSize)
      const shrink = (min: number) => { while (over() && size > min) el.style.setProperty('--ask', `${size = Math.max(min, size - 2)}px`) }
      for (let g = 56; over() && g >= 24; g -= 8) el.style.setProperty('--gap', `min(var(--gap-max), ${g}px)`)
      shrink(ASK_GOOD)
      // Antes que un titular pequeño, ilustraciones y palabra algo menores
      for (let q = .92; over() && q > .6; q -= .08) el.style.setProperty('--sq', q.toFixed(2))
      shrink(ASK_MIN)
      // En los móviles más bajos, el último recurso son los dibujos
      for (let q = .54; over() && q > .4; q -= .06) el.style.setProperty('--sq', q.toFixed(2))
    }
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    // Al responder cambia lo que ocupa
    if (game) watch.observe(game)
    let on = true
    document.fonts?.ready.then(() => on && fit())
    return () => { on = false; watch.disconnect() }
  }, [pill, romaji])

  /** Otra pregunta en la misma tarjeta */
  const renew = () => { setAnswer(null); setDone(false); setPill(newPill(place)) }
  const choose = (i: number, game?: Result) => {
    if (answer) return
    hideWordTip()
    const ok = game ? game.ok : pill.options[i].correct, scene = place === 'reels' ? reelScene(ok, closesRun(ok)) : sceneOf(ok ? pick(['contento', 'animado']) : 'triste')
    loadScene(scene)
    if (ok) playPrize('acierto')
    const run = closesRun(ok), days = getState().days.length
    const card = onAnswer?.(game ?? { ok, pick: i, explanation: ok ? undefined : (pill.act ?? pill.from)?.explanation })
    // Cada 5 seguidas, al completar el día o al acabar una carta de la Ruta, la música grande
    const streak = getState().days.length > days
    const big = run || streak || (!!card && card.done >= card.total)
    setAnswer({ i, game, card, ok, big, sun: run || streak, scene, title: pick(ok ? PRAISE : CHEER), ...answerPill(pill, ok, place) })
  }
  useEffect(() => {
    if (!answer) return
    const t = setTimeout(() => { hideWordTip(); setDone(true); answer.send(box.current!) }, (answer.game ? SHOWN_GAME : SHOWN)[answer.ok ? 'ok' : 'bad'])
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

  /** Como en los tests: el rōmaji no puede dar la respuesta */
  const away = pill.act ? romajiGivesAway(pill.act, false) : null
  // Cómo se lee la respuesta, siempre: sin rōmaji debajo de las palabras, al lado de lo japonés
  const under = romaji && away !== 'always', ro = (text: string) => (under ? text : withRomaji(text))
  const said = under || !pill.jp ? '' : sayRomaji(pill.jp), reading = !under && !said && readingOf(pill.act, pill.note)
  const { test, images, game } = pill, long = !!pill.lesson || (test && toPlain(pill.prompt).length > (pill.ja ? 7 : 12)), pics = !!pill.options[0]?.img, rich = pill.words || pill.lesson || test
  return (
    <RomajiOn value={romaji && !(away === 'always' || (away && !answer))}>
    <section ref={box} tabIndex={-1} className={`mini-pill ${place === 'reels' ? 'full' : ''} ${test ? 'test' : pill.history || pill.lesson ? 'history' : ''} ${pill.lesson ? 'lesson' : ''} ${pill.phrase ? 'phrase' : ''} ${game ? 'gaming' : pill.prompt || images || pill.speak ? '' : 'solo'} ${done ? 'done' : ''}`} style={place === 'reels' ? undefined : pillPattern(pill)} aria-label="Pregunta rápida">
      {pill.chat && <div className="manga-read" inert={done}>
        <p className="pill-over"><span>{pill.script}</span><span className="pill-prize"><Xp n={REEL_XP} sign="+" /></span></p>
        <ReelChat a={pill.chat} onAnswer={(result) => choose(-1, result)} />
      </div>}
      {!pill.chat && <div className="pill-ask" inert={done}>
        <div className="pill-text">
          <p className="pill-over"><span>{pill.script}</span><span className="pill-prize"><Xp n={place === 'reels' ? REEL_XP : PILL_XP} sign="+" /></span></p>
          <h2 lang={pill.titleJa ? 'ja' : undefined}>{pill.titleJa ? <><Words text={pill.title} revealed={!!answer} ctx={{ jp: pill.title, es: pill.act?.means?.[0].es ?? '' }} />{game && <button className="mini-play" onClick={() => speak(pill.title)} aria-label="Escuchar"><Icon name="audio" size={20} /></button>}</> : game?.list ? <GameTitle a={game} /> : pill.lesson || test ? <Es text={pill.title} /> : pill.title}</h2>
          {game && <div className="pill-game"><div className="pill-paper"><GameFoot value={foot}>
            {foot && <GameAct a={game} bare result={answer?.game ?? null} onAnswer={(ok, _refs, _text, wrong, _remind, extra) => choose(-1, { ok, explanation: wrong, ...extra })} />}
          </GameFoot></div></div>}
          {images && <Panels images={images} focus={pill.focus} />}
          {pill.speak && <Listen of={[pill.speak]} onPlay={() => speak(pill.speak!)} onSlow={() => speak(pill.speak!, .55)} />}
          {pill.prompt && <div className={`pill-sign ${long ? 'long' : ''}`} lang={pill.ja ? 'ja' : undefined} style={{ '--n': signLength(pill) } as CSSProperties}>{tappable(pill) ? <Words text={pill.gap ?? pill.prompt} blank={pill.gap && '＿\u2060＿'} secret={!answer && isAsked(pill)} revealed={!!answer} ctx={sentence(pill)} /> : pill.prompt.includes('{') || (test && pill.ja) ? <Ja text={pill.prompt} /> : pill.prompt}</div>}
          {pill.context && <p className="pill-context">{pill.context.includes('{') ? <Ja text={pill.context} /> : <Es text={pill.context} />}</p>}
        </div>
        {game ? <div className="pill-check" ref={setFoot} /> : <div className={`pill-options ${pics ? 'pics' : pill.stack ? 'stack' : ''}`}>
          {pill.options.map((o, i) => {
            const mark = answer && (o.correct ? 'correct' : i === answer.i ? 'wrong' : 'dim')
            return <button key={i} className={`card ${o.ja ? 'ja' : ''} ${rich ? 'word' : ''} ${mark ?? ''}`} lang={o.ja ? 'ja' : undefined} disabled={!!answer} onClick={() => choose(i)}>{o.img ? <><Pic id={o.img} alt={o.caption} />{o.caption && <span>{o.caption}</span>}</> : rich && o.ja ? <Ja text={o.text} /> : test ? <Es text={o.text} /> : o.text}</button>
          })}
        </div>}
      </div>}
      {done && answer?.sun && <SunRays />}
      <div className="pill-end" role="status">
        {done && answer && <>
          <Animo scene={answer.scene} loops={3} score big={answer.big} quiet={place === 'reels' && !on} />
          <div className="pill-says">
            <h2>{answer.title}</h2>
            {!!answer.run && <Run n={answer.run} />}
            <p>{answer.game?.explanation && <><Ja text={ro(answer.game.explanation)} /> </>}{pill.jp && <>«{!pill.history && markable(pill.refs, pill.jp, 'ja') ? <Words text={pill.jp} revealed ctx={sentence(pill)} /> : <Ja text={pill.jp} />}» {said && `(${said}) `}</>}{pill.history || pill.refs[0]?.src === 'kana' ? <Ja text={ro(pill.note)} /> : <Note text={ro(pill.note)} />}{reading && <> <Ja text={reading} /></>}{!answer.ok && !!pill.refs.length && ' Lo tienes en Repaso.'}</p>
            {answer.card && <p className="pill-card">Cuenta para tu ruta: {answer.card.done} de {answer.card.total}</p>}
            {pill.lesson && onLesson && <button className="btn secondary" onClick={onLesson}>Hacer la lección entera</button>}
            {place !== 'reels' && <button className="btn secondary" onClick={() => { renew(); box.current!.focus({ preventScroll: true }) }}>Probar otra</button>}
          </div>
        </>}
      </div>
      {place === 'reels' && done && <SwipeUp />}
    </section>
    </RomajiOn>
  )
}
