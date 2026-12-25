import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { StartQuiz } from '../App'
import { answerChallenge, challengeNow, deadline, DUEL_HOURS, DUEL_LOSS, DUEL_WIN, duelSave, duelTest, liveDuel, outcome, sendDuel, whyNot, type DuelEntry, type Rival } from '../lib/duels'
import { loadTest } from '../lib/jlpt'
import { playPrize } from '../lib/sounds'
import { DEFAULT_NAME, getState, useStore } from '../lib/store'
import { timeLeft, useNow } from '../lib/today'
import { Confetti } from './Badges'
import { Sheet } from './Sheet'
import './duels.css'

/** Rayas cinéticas: ángulo, largo, grosor y retraso de cada una. Siempre las mismas. */
const LINES = Array.from({ length: 44 }, (_, i) => ({ a: i * (360 / 44) + ((i * 37) % 7) - 3, from: 92 + ((i * 53) % 46), w: 2 + ((i * 29) % 5), wait: ((i * 17) % 11) * -.09 }))

/** Los dos gatos de perfil, que llegan cada uno por su lado, y el VS en medio. left y right: lo que se lee debajo de cada uno. won: 1 si gana el de la izquierda y -1 si gana el otro. */
function Versus({ left, right, won, small }: { left: ReactNode; right: ReactNode; won?: number; small?: boolean }) {
  return (
    <div className={`versus ${small ? 'versus-small' : ''} ${won === undefined ? '' : won > 0 ? 'left-wins' : won < 0 ? 'right-wins' : ''}`}>
      <img className="versus-rays" src="./duelo/rayos.webp" alt="" draggable={false} />
      <svg className="versus-lines" viewBox="-200 -150 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {LINES.map(({ a, from, w, wait }, i) => (
          <g key={i} transform={`rotate(${a})`}><polygon points={`${from},0 420,${-w * 2.4} 420,${w * 2.4}`} style={{ animationDelay: `${wait}s` }} /></g>
        ))}
      </svg>
      <img className="versus-cat cat-left" src="./duelo/blanco.webp" alt="" draggable={false} />
      <img className="versus-cat cat-right" src="./duelo/anil.webp" alt="" draggable={false} />
      <span className="versus-flash" aria-hidden />
      <img className="versus-vs" src="./duelo/vs.webp" alt="contra" draggable={false} />
      <span className="versus-tag tag-left">{left}</span>
      <span className="versus-tag tag-right">{right}</span>
    </div>
  )
}

const useMyName = () => useStore((s) => s.name) || DEFAULT_NAME

/** El reto a un rival, desde el ranking */
export function DuelSheet({ rival, onClose }: { rival: Rival; onClose: () => void }) {
  const me = useMyName()
  const duels = useStore((s) => s.duels)
  const [sent, setSent] = useState(false)
  const no = sent ? null : whyNot(duels, rival)
  return (
    <Sheet title={sent ? '¡Reto enviado!' : `Reta a ${rival.name}`} onClose={onClose}>
      <Versus small left={<bdi>{me}</bdi>} right={<bdi>{rival.name}</bdi>} />
      {sent ? <p>Falta que {rival.name} lo acepte. Desde entonces tendréis {DUEL_HOURS} horas como máximo para hacer el test, y el resultado sale en cuanto terminéis los dos. Puedes seguir el duelo en Perfil.</p> : (
        <ul className="duel-rules">
          <li>Los dos haréis el mismo test, con lo que ya has estudiado.</li>
          <li>Quien acierte más gana {DUEL_WIN} XP: el triple de los {DUEL_LOSS} que pierde el otro.</li>
          <li>El resultado sale en cuanto terminéis los dos. Tendréis {DUEL_HOURS} horas como máximo.</li>
          <li>Si se acaba el tiempo y solo uno ha hecho el test, gana. Si no lo ha hecho nadie, nadie gana ni pierde.</li>
          <li>Quien haga el test gana un omamori por participar.</li>
        </ul>
      )}
      {no && <p className="duel-no" role="status">{no}</p>}
      {sent ? <button className="btn primary wide" onClick={onClose}>Vale</button>
        : <button className="btn primary wide" disabled={!!no} onClick={() => { sendDuel(rival); setSent(true) }}>Enviar reto</button>}
    </Sheet>
  )
}

/** Ventana de un duelo, según el aviso (duelNews): me retan, han aceptado mi reto o ha terminado. */
export function DuelModal({ news, onClose, start }: { news: string; onClose: () => void; start: StartQuiz }) {
  const [, kind, id] = news.split('/')
  // Lo que se enseña no cambia aunque llegue una sincronización
  const [duel] = useState<DuelEntry | null>(() => { const s = getState(); return kind === 'reto' ? challengeNow(s) : s.duels[id] ? { ...s.duels[id], id } : null })
  const gone = useRef(onClose)
  useEffect(() => { if (!duel) gone.current() }, [duel])
  if (!duel) return null
  if (kind === 'final') return <DuelEnd duel={duel} onClose={onClose} />
  return <DuelCall duel={duel} mine={kind === 'aceptado'} onClose={onClose} start={start} />
}

function DuelCall({ duel, mine, onClose, start }: { duel: DuelEntry; mine: boolean; onClose: () => void; start: StartQuiz }) {
  const me = useMyName(), { name } = duel.rival
  useEffect(() => playPrize('duelo'), [])
  const title = mine ? '¡Han aceptado tu duelo!' : '¡Te han retado a un duelo!'
  return (
    <div className="modal party duel-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-card party-card">
        <div className="party-body">
          <Versus left={<bdi>{me}</bdi>} right={<bdi>{name}</bdi>} />
          <h2>{title}</h2>
          <p className="party-text">{mine ? <><b>{name}</b> ha aceptado. </> : <><b>{name}</b> quiere medirse contigo. </>}Los dos haréis el mismo test. Quien saque mejor puntuación gana <b>{DUEL_WIN} puntos de experiencia</b>, el triple de los {DUEL_LOSS} que pierde el otro.</p>
          <p className="party-text">El resultado sale en cuanto terminéis los dos, con <b>{DUEL_HOURS} horas</b> como máximo. Si solo uno lo hace, gana; si no lo hace nadie, nadie gana ni pierde. Por hacer el test te llevas un omamori.</p>
        </div>
        {mine ? <button className="btn primary wide" autoFocus onClick={() => { onClose(); start(duelTest(duel)) }}>Practica ahora</button>
          : <button className="btn primary wide" autoFocus onClick={() => { answerChallenge(duel, true); onClose(); start(duelTest(duel)) }}>Aceptar el duelo</button>}
        {mine ? <button className="link promo-later" onClick={onClose}>Más tarde, desde Perfil</button>
          : <button className="link promo-later" onClick={() => { answerChallenge(duel, false); onClose() }}>Rechazar</button>}
      </div>
    </div>
  )
}

function DuelEnd({ duel, onClose }: { duel: DuelEntry; onClose: () => void }) {
  const me = useMyName(), { mine, theirs, rival: { name } } = duel
  const won = outcome(duel), xp = duel.end!.xp
  useEffect(() => playPrize(won > 0 ? 'badge' : 'suerte', .6), [won])
  const title = won > 0 ? '¡Has ganado el duelo!' : won < 0 ? 'Has perdido el duelo' : mine ? '¡Empate!' : 'Se ha acabado el tiempo'
  const score = (s: typeof mine) => <b>{s ? `${s.correct}/${s.total}` : 'Sin hacer'}</b>
  return (
    <div className={`modal party duel-modal ${won > 0 ? 'party-diamante' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      {won > 0 && <Confetti />}
      <div className="modal-card party-card">
        <div className="party-body">
          <Versus won={won} left={<><bdi>{me}</bdi>{score(mine)}</>} right={<><bdi>{name}</bdi>{score(theirs)}</>} />
          <h2>{title}</h2>
          <p className={`duel-xp ${xp < 0 ? 'lost' : ''}`}>{xp > 0 ? '+' : xp < 0 ? '−' : ''}{Math.abs(xp)} XP</p>
          <p className="party-text">{won > 0 ? <>{!theirs && `${name} no ha hecho el test a tiempo. `}Te llevas {xp} puntos de experiencia, y {name} pierde {-duel.end!.rivalXp}.</>
            : won < 0 ? <>{mine ? 'Has acertado menos' : `No has hecho el test a tiempo y ${name} sí`}{xp ? `: pierdes ${-xp} puntos de experiencia.` : '. No tenías puntos este mes, así que no pierdes nada.'}</>
            : mine ? 'Habéis acertado lo mismo: nadie gana ni pierde puntos.' : 'Ninguno ha hecho el test: nadie gana ni pierde puntos.'}</p>
          {mine && <p className="party-text">Por participar, te llevas un omamori.</p>}
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>{mine ? '¡A por mi omamori!' : 'Cerrar'}</button>
      </div>
    </div>
  )
}

/** Módulo de Perfil mientras hay un duelo: abre el test hasta que se hace, y después espera al rival. */
export function DuelBanner({ start }: { start: StartQuiz }) {
  const now = useNow()
  const duels = useStore((s) => s.duels)
  const duel = liveDuel(duels)
  if (!duel) return null
  const { mine, theirs, accepted, rival: { name } } = duel
  const play = accepted && !mine
  const half = play && !!loadTest(duelSave(duel.id))
  const text = (
    <>
      <span className="duel-cats" aria-hidden><img src="./duelo/blanco.webp" alt="" draggable={false} /><img src="./duelo/anil.webp" alt="" draggable={false} /><img className="duel-vs" src="./duelo/vs.webp" alt="" draggable={false} /></span>
      {play && <span className="badge duel-badge" aria-hidden>1</span>}
      <span className="duel-text">
        <b>{!accepted ? 'Reto enviado' : mine ? 'Duelo en marcha' : 'Duelo aceptado'}</b>
        <span>{!accepted ? `A la espera de que ${name} acepte tu duelo.`
          : mine ? `A la espera de que ${name} realice el test. El resultado saldrá en cuanto termine.`
          : theirs ? `${name} ya ha hecho su test. ¡Te toca!` : `${name} y tú tenéis el mismo test. Gana quien acierte más.`}</span>
        {mine && <span className="duel-mine">Tu resultado actual es <b>{mine.correct} de {mine.total}</b></span>}
        {accepted && <span className="duel-time" role="timer">{timeLeft(deadline(duel) - now)}{mine && ' como máximo'}</span>}
        {play && <span className="duel-go">{half ? 'Sigue practicando' : 'Practica ahora'} ›</span>}
      </span>
    </>
  )
  return play ? <button className="duel-banner" onClick={() => start(duelTest(duel))}>{text}</button> : <section className="duel-banner" aria-label="Duelo">{text}</section>
}
