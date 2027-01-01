import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { answerChallenge, challengeNow, deadline, DUEL_DECLINED, DUEL_DRAW, duelAsks, DUEL_HOURS, DUEL_LOSS, DUEL_WIN, duelTest, liveDuels, outcome, sendDuel, whyNot, type DuelEntry, type Rival } from '../lib/duels'
import { BackPlace } from '../lib/back'
import { playPrize } from '../lib/sounds'
import { DEFAULT_NAME, getState, useStore } from '../lib/store'
import { timeLeft, useNow } from '../lib/today'
import { useAllUnfinished } from '../lib/unfinished'
import { Badge, Chev, Xp } from './ui'
import { Confetti } from './Confetti'
import { Name } from './Name'
import { Sheet } from './Sheet'
import { showSnack } from './Snackbar'
import { useVersusReady, Versus } from './Versus'
import './duels.css'

const useMyName = () => useStore((s) => s.name) || DEFAULT_NAME
const useMyPhoto = () => useStore((s) => s.photo)

/** Lo que está en juego */
const Stakes = () => (
  <>
    <p className="duel-stakes">Gana <b><Xp n={DUEL_WIN} /></b> o pierde <b><Xp n={DUEL_LOSS} /></b></p>
    <p>Quien salga victorioso se llevará la gloria, pero quien pierda bajará un poco su puntuación. ¡Ten cuidado!</p>
  </>
)

/** El reto a un rival, desde el ranking, con la misma pantalla que cuando me retan: el test se hace al momento o más tarde, sin esperar respuesta. Las normas, en otra ventana. */
export function DuelSheet({ rival, onClose, onProfile, start }: { rival: Rival; onClose: () => void; onProfile: () => void; start: StartQuiz }) {
  // Lo que se enseña no cambia al enviar el reto
  const [no] = useState(() => whyNot(getState().duels, rival)), [asked] = useState(() => liveDuels(getState().duels).some((d) => d.rival.id === rival.id && duelAsks(d)))
  const [info, setInfo] = useState(false)
  const later = () => {
    const duel = sendDuel(rival)
    onClose()
    if (duel) showSnack({ text: `¡Reto enviado a ${rival.name}! Tu test te espera en Perfil. Tienes ${DUEL_HOURS} horas para hacerlo.`, action: 'Ir a Perfil', onAction: onProfile })
  }
  return (
    <>
      <DuelParty rival={rival} fight={no ? undefined : `reto-${rival.id}`} title={<>{no ? 'Duelo con' : 'Reta a'} <bdi>{rival.name}</bdi></>} back={onClose}
        top={<><button className="icon-btn" onClick={onClose} aria-label="Atrás">‹</button><button className="icon-btn duel-info" onClick={() => setInfo(true)} aria-label="Cómo funciona un duelo">i</button></>}
        actions={no ? <button className="btn primary wide" onClick={() => { onClose(); if (asked) onProfile() }}>{asked ? 'Responder al reto' : 'Vale'}</button> : <>
          <button className="btn primary wide" autoFocus onClick={() => { const duel = sendDuel(rival); onClose(); if (duel) start(duelTest(duel)) }}>Retar y practicar</button>
          <button className="link promo-later" onClick={later}>Practicar más tarde</button>
        </>}>
        {no ? <p>{no}</p> : <Stakes />}
      </DuelParty>
      {info && (
        <Sheet title="Cómo funciona un duelo" back onClose={() => setInfo(false)}>
          <ul className="duel-rules">
            <li>Cada uno hace un test de su nivel. Quien acierte más gana <Xp n={DUEL_WIN} /> y el otro pierde <Xp n={DUEL_LOSS} />.</li>
            <li>Haz tu test ahora o en las próximas {DUEL_HOURS} horas.</li>
            <li>Si empatáis, os lleváis <Xp n={DUEL_DRAW} /> cada uno.</li>
            <li>Si {rival.name} rechaza el duelo, te llevas <Xp n={DUEL_DECLINED} /> y un omamori.</li>
            <li>Puedes tener varios duelos a la vez, pero solo uno con cada rival.</li>
          </ul>
        </Sheet>
      )}
    </>
  )
}

/** Ventana de un duelo, según el aviso (duelNews): me retan, me recuerdan un reto que dejé para luego, han aceptado el mío y me falta el test, o ha terminado (también si lo han rechazado). */
export function DuelModal({ news, onClose, start }: { news: string; onClose: () => void; start: StartQuiz }) {
  const [, kind, id] = news.split('/')
  // Lo que se enseña no cambia aunque llegue una sincronización
  const [duel] = useState<DuelEntry | null>(() => { const s = getState(); return kind === 'reto' ? challengeNow(s) : s.duels[id] ? { ...s.duels[id], id } : null })
  const gone = useRef(onClose)
  useEffect(() => { if (!duel) gone.current() }, [duel])
  if (!duel) return null
  if (kind === 'final') return <DuelEnd duel={duel} onClose={onClose} />
  const Call = kind === 'reto' ? DuelCall : kind === 'recuerda' ? DuelReminder : DuelAccepted
  return <Call duel={duel} onClose={onClose} start={start} />
}

/**
 * Las ventanas de un duelo: los dos espíritus ocupan la pantalla entera y el texto va encima, sobre un degradado, como en las cabeceras.
 * Primero pelean (si hay `fight`), luego el golpe de zoom a las caras y después entra el contenido de arriba abajo, con los botones al final. Un toque se lo salta.
 */
function DuelFrame({ rival, label, back, fight, won, left, right, className = '', top, children, actions }: {
  rival: Rival; label: string; /** Lo que hace el gesto de atrás */ back: () => void; fight?: string; won?: number; left: ReactNode; right: ReactNode; className?: string; /** Los botones de arriba */ top?: ReactNode; children: ReactNode; actions: ReactNode
}) {
  // La foto no cambia aunque llegue una sincronización: el dibujo empezaría de nuevo
  const [mine] = useState(getState().photo)
  const ready = useVersusReady(mine, rival.photo, fight)
  const [skipped, setSkipped] = useState(false), [done, setDone] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const card = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null)
  useBack(true, back)
  // Los espíritus se quedan con el alto que deja el texto
  useLayoutEffect(() => {
    const fit = () => card.current!.style.setProperty('--text', `${panel.current!.offsetHeight}px`)
    const seen = new ResizeObserver(fit)
    fit(); seen.observe(panel.current!)
    return () => seen.disconnect()
  }, [])
  return (
    <div className={`modal party duel-modal ${className}`} role="dialog" aria-modal="true" aria-label={label}>
      <div ref={card} className={`duel-card ${ready ? 'is-ready' : ''} ${fight === undefined || skipped ? 'no-fight' : ''} ${skipped ? 'is-skipped' : ''}`}
        onAnimationEnd={(e) => { if (e.animationName === 'duel-in' && (e.target as Element).matches('.duel-actions-in > :last-child')) setDone(true) }}>
        {ready && <Versus size="ventana" mine={mine} theirs={rival.photo} left={left} right={right} won={won} fight={skipped ? undefined : fight} />}
        <div ref={panel} className="duel-panel">
          <div className="duel-copy">{children}</div>
          <div className="duel-actions-in">{actions}</div>
        </div>
        {!done && <span className="duel-skip" onClick={() => { if (ready) { setSkipped(true); setDone(true) } }} />}
        {top && <div className="duel-top">{top}</div>}
      </div>
    </div>
  )
}

/** Un duelo sin terminar o un reto: la pelea, el título, el texto y los botones. Sin `fight` va directo a las caras, sin sonido */
function DuelParty({ rival, fight, title, back, top, children, actions }: { rival: Rival; fight?: string; top?: ReactNode; title: ReactNode; back: () => void; children: ReactNode; actions: ReactNode }) {
  const me = useMyName()
  // El golpe del sonido cae con el zoom (--at, en duels.css)
  useEffect(() => { if (fight) return playPrize('duelo', matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.75) }, [])
  return (
    <DuelFrame rival={rival} label={`Duelo con ${rival.name}`} back={back} top={top} fight={fight} left={<Name>{me}</Name>} right={<Name>{rival.name}</Name>} actions={actions}>
      <h2>{title}</h2>
      {children}
    </DuelFrame>
  )
}
interface CallProps { duel: DuelEntry; onClose: () => void; start: StartQuiz }

/** Acepta el reto y abre el test. Si ya no se puede (respondido en otro dispositivo, o sin tiempo), no hace nada. */
const acceptDuel = (duel: DuelEntry, start: StartQuiz) => { const mine = answerChallenge(duel, 'accept'); if (mine) start(duelTest(mine)) }

/** Un rival me reta */
function DuelCall({ duel, onClose, start }: CallProps) {
  const later = () => {
    answerChallenge(duel, 'later'); onClose()
    showSnack({ text: `El reto te espera en Perfil. Tienes ${DUEL_HOURS} horas para aceptarlo.` })
  }
  return (
    <DuelParty rival={duel.rival} fight={duel.id} title={<>¡<bdi>{duel.rival.name}</bdi> te ha retado a un duelo!</>} back={later} actions={<>
      <button className="btn primary wide" autoFocus onClick={() => { onClose(); acceptDuel(duel, start) }}>¡Vamos a por ello!</button>
      <button className="link promo-later" onClick={later}>Ahora no</button>
    </>}>
      <p>Si aceptas, realizas el test. Quien saque mejor puntuación gana el duelo.</p>
      <p>Si ganas el duelo, ganarás <Xp n={DUEL_WIN} />. Si pierdes, perderás <Xp n={DUEL_LOSS} />. <b>¿Te atreves?</b></p>
    </DuelParty>
  )
}

/** El reto que dejé para luego, cuando le quedan pocas horas. Con el gesto de atrás se cierra sin responder. */
function DuelReminder({ duel, onClose, start }: CallProps) {
  return (
    <DuelParty rival={duel.rival} fight={duel.id} title={<>¡Tu duelo con <bdi>{duel.rival.name}</bdi> está a punto de terminar!</>} back={onClose} actions={<>
      <button className="btn primary wide" autoFocus onClick={() => { onClose(); acceptDuel(duel, start) }}>Aceptar duelo</button>
      <button className="link promo-later" onClick={() => { answerChallenge(duel, 'decline'); onClose() }}>Rechazar</button>
    </>}>
      <p>Aún estás a tiempo de realizarlo. <b>{timeLeft(deadline(duel) - Date.now())}.</b></p>
      <p>Si ganas el duelo, ganarás <Xp n={DUEL_WIN} />. Si pierdes, perderás <Xp n={DUEL_LOSS} />.</p>
    </DuelParty>
  )
}

/** Han aceptado mi reto y me falta el test */
function DuelAccepted({ duel, onClose, start }: CallProps) {
  return (
    <DuelParty rival={duel.rival} fight={duel.id} title="¡Han aceptado tu duelo!" back={onClose} actions={<>
      <button className="btn primary wide" autoFocus onClick={() => { onClose(); start(duelTest(duel)) }}>Practica ahora</button>
      <button className="link promo-later" onClick={onClose}>Más tarde, desde Perfil</button>
    </>}>
      <Stakes />
      <p><b>{duel.rival.name}</b> va a hacer un test de su nivel. Haz el tuyo antes de que se acabe el tiempo: {timeLeft(deadline(duel) - Date.now()).toLowerCase()}.</p>
    </DuelParty>
  )
}

function DuelEnd({ duel, onClose }: { duel: DuelEntry; onClose: () => void }) {
  const me = useMyName(), { mine, theirs, declined, rival: { name } } = duel
  const won = outcome(duel), xp = duel.end!.xp
  useEffect(() => playPrize(won > 0 ? 'badge' : 'suerte', .6), [won])
  const title = declined ? 'Han rechazado tu duelo' : won > 0 ? '¡Has ganado el duelo!' : won < 0 ? 'Has perdido el duelo' : mine ? '¡Empate!' : 'Se ha acabado el tiempo'
  const score = (s: typeof mine) => !declined && <b>{s ? `${s.correct}/${s.total}` : 'Sin hacer'}</b>
  return (
    <DuelFrame rival={duel.rival} label={title} back={onClose} won={won} className={won > 0 ? 'party-diamante' : ''}
      left={<><Name>{me}</Name>{score(mine)}</>} right={<><Name>{name}</Name>{score(theirs)}</>}
      actions={<button className="btn primary wide" autoFocus onClick={onClose}>{mine || declined ? '¡A por mi omamori!' : 'Cerrar'}</button>}>
      <h2>{title}</h2>
      <p className={`duel-xp ${xp < 0 ? 'lost' : ''}`}><Xp n={Math.abs(xp)} sign={xp > 0 ? '+' : xp < 0 ? '−' : ''} /></p>
      <p>{declined ? <>{name} no se ha atrevido. Por retarle te llevas <Xp n={xp} /> y un omamori.</>
        : won > 0 ? <>{!theirs && `${name} no ha hecho el test a tiempo. `}Te llevas <Xp n={xp} />, y {name} pierde <Xp n={-duel.end!.rivalXp} />.</>
        : won < 0 ? <>{mine ? 'Has acertado menos' : `No has hecho el test a tiempo y ${name} sí`}{xp ? <>: pierdes <Xp n={-xp} />.</> : '. No tenías puntos este mes, así que no pierdes nada.'}</>
        : mine ? (xp ? <>Habéis acertado lo mismo: os lleváis <Xp n={xp} /> cada uno.</> : 'Habéis acertado lo mismo: nadie gana ni pierde puntos.') : 'Ninguno ha hecho el test: nadie gana ni pierde puntos.'}</p>
      {mine && !declined && <p>Por participar, te llevas un omamori.</p>}
      {won > 0 && <Confetti />}
    </DuelFrame>
  )
}

/**
 * Un timbrazo de teléfono antiguo: la tarjeta se levanta, vibra girando a los lados en dos ráfagas y cae con un rebote.
 * El giro depende del ancho, para que las esquinas se muevan lo mismo en un móvil que en un iPad.
 */
const RING_MS = 2500, SWING_MS = 105, SWING_PX = 10
function ringFrames(width: number): Keyframe[] {
  const max = Math.atan(SWING_PX / (width / 2)) * 180 / Math.PI
  const at = (ms: number, y: number, scale: number, turn = 0, easing = 'ease-in-out'): Keyframe => ({
    offset: ms / RING_MS, zIndex: 3, easing, transform: `translateY(${y}px) scale(${scale}) rotate(${turn * max}deg)`,
    boxShadow: `${3 - y * .5}px ${3 - y * .7}px 0 var(--ink)`,
  })
  const burst = (from: number) => Array.from({ length: 7 }, (_, i) => at(from + i * SWING_MS, i % 2 ? -12 : -9, 1.03, (i % 2 ? 1 : -1) * Math.min(1, (7 - i) / 3)))
  return [
    at(0, 0, 1, 0, 'cubic-bezier(.3, 1.6, .5, 1)'), at(250, -10, 1.03),
    ...burst(355), at(1090, -10, 1.03), at(1290, -10, 1.03),
    ...burst(1395), at(2130, -10, 1.03, 0, 'ease-in'),
    at(2260, 0, 1, 0, 'ease-out'), at(2350, -4, 1, 0, 'ease-in'), at(2430, 0, 1, 0, 'ease-out'), at(2465, -1, 1), at(RING_MS, 0, 1),
  ]
}
/** Hace sonar la tarjeta cada vez que se entra en su pestaña, en cuanto se ve en pantalla. on: si hay algo que avisar */
function useRing(ref: RefObject<HTMLElement | null>, on: boolean) {
  const hidden = useContext(BackPlace) === 'oculta'
  useEffect(() => {
    const el = ref.current
    if (!on || hidden || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let ring: Animation | undefined
    const seen = new IntersectionObserver(([e]) => {
      // Con la letra muy grande la tarjeta puede no caber entera: basta con que ocupe media pantalla
      if (e.intersectionRatio < .6 && e.intersectionRect.height < innerHeight / 2) return
      seen.disconnect()
      ring = el.animate(ringFrames(el.offsetWidth), RING_MS)
    }, { threshold: [.2, .3, .4, .5, .6, .8, 1] })
    seen.observe(el)
    return () => { seen.disconnect(); ring?.cancel() }
  }, [ref, on, hidden])
}

/** Los duelos en marcha, en Perfil. Solo suena el primero por hacer, que es el que acaba antes */
export function DuelBanner({ start }: { start: StartQuiz }) {
  const duels = liveDuels(useStore((s) => s.duels))
  return <>{duels.map((d, i) => <DuelCard key={d.id} duel={d} ring={i === 0 && !d.mine} start={start} />)}</>
}
/** La tarjeta de un duelo: si me han retado y dije «Ahora no», para aceptar o rechazar; si no, abre mi test hasta que se hace, y después espera al rival. */
function DuelCard({ duel, ring, start }: { duel: DuelEntry; ring: boolean; start: StartQuiz }) {
  const now = useNow()
  const photo = useMyPhoto(), lefts = useAllUnfinished()
  const card = useRef<HTMLElement>(null)
  useRing(card, ring)
  const { mine, theirs, accepted, rival: { name } } = duel
  const play = !mine, asks = duelAsks(duel), half = lefts.some((x) => x.duel === duel.id)
  const text = (
    <>
      <span className="duel-cats" aria-hidden><Versus size="tarjeta" mine={photo} theirs={duel.rival.photo} /></span>
      {play && <Badge n={1} card />}
      <span className="duel-text">
        <b>{asks ? <><bdi>{name}</bdi> te ha retado a un duelo</> : !accepted ? 'Reto enviado' : mine ? 'Duelo en marcha' : 'Duelo aceptado'}</b>
        <span>{asks ? 'Acéptalo y haz tu test antes de que se acabe el tiempo.' : !accepted ? (mine ? `A la espera de que ${name} responda a tu duelo.` : `${name} aún no ha respondido, pero ya puedes hacer tu test.`)
          : mine ? `A la espera de que ${name} realice el test. El resultado saldrá en cuanto termine.`
          : theirs ? `${name} ya ha hecho su test. ¡Te toca!` : 'Cada uno hace un test de su nivel. Gana quien acierte más.'}</span>
        {mine && <span className="duel-mine">Tu resultado actual es <b>{mine.correct} de {mine.total}</b></span>}
        <span className="duel-time" role="timer">{timeLeft(deadline(duel) - now)}{mine && ' como máximo'}</span>
        {play && !asks && <span className="duel-go">{half ? 'Continuar test' : 'Practica ahora'}</span>}
      </span>
    </>
  )
  if (asks) return (
    <section ref={card} className="duel-banner asks" aria-label="Reto a un duelo">
      {text}
      <div className="duel-actions">
        <button className="btn primary" onClick={() => acceptDuel(duel, start)}>Aceptar</button>
        <button className="btn outline" onClick={() => answerChallenge(duel, 'decline')}>Rechazar</button>
      </div>
    </section>
  )
  return play ? <button ref={(el) => { card.current = el }} className="duel-banner" onClick={() => start(duelTest(duel))}>{text}<Chev /></button> : <section className="duel-banner" aria-label="Duelo">{text}</section>
}
