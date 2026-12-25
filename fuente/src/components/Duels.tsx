import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import type { StartQuiz } from '../App'
import { answerChallenge, challengeNow, deadline, DUEL_DECLINED, DUEL_HOURS, DUEL_LOSS, DUEL_WIN, duelSave, duelTest, liveDuel, outcome, sendDuel, whyNot, type DuelEntry, type Rival } from '../lib/duels'
import { loadTest } from '../lib/jlpt'
import { playPrize } from '../lib/sounds'
import { DEFAULT_NAME, getState, useStore } from '../lib/store'
import { timeLeft, useNow } from '../lib/today'
import { Xp } from './ui'
import { Confetti } from './Badges'
import { Name } from './Name'
import { Sheet } from './Sheet'
import { showSnack } from './Snackbar'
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

/** Lo que está en juego */
const Stakes = () => (
  <>
    <p className="duel-stakes">Gana <b><Xp n={DUEL_WIN} /></b> o pierde <b><Xp n={DUEL_LOSS} /></b></p>
    <p>Quien salga victorioso se llevará la gloria, pero quien pierda bajará un poco su puntuación. ¡Ten cuidado!</p>
  </>
)

/** El reto a un rival, desde el ranking: el test se hace al momento o más tarde, sin esperar respuesta */
export function DuelSheet({ rival, onClose, start }: { rival: Rival; onClose: () => void; start: StartQuiz }) {
  const me = useMyName()
  const duels = useStore((s) => s.duels)
  const [sent, setSent] = useState(false)
  const no = sent ? null : whyNot(duels, rival)
  return (
    <Sheet title={sent ? '¡Reto enviado!' : `Reta a ${rival.name}`} onClose={onClose}>
      <Versus small left={<Name>{me}</Name>} right={<Name>{rival.name}</Name>} />
      {sent ? <p>Tu test te espera en Perfil. Tienes {DUEL_HOURS} horas para hacerlo, aunque {rival.name} aún no haya respondido.</p> : (
        <>
          <Stakes />
          <ul className="duel-rules">
            <li>Cada uno hace un test de su nivel. Gana quien acierte más.</li>
            <li>Haz el tuyo ahora o en las próximas {DUEL_HOURS} horas.</li>
            <li>Si {rival.name} rechaza el duelo, te llevas <Xp n={DUEL_DECLINED} /> y un omamori.</li>
          </ul>
        </>
      )}
      {no && <p className="duel-no" role="status">{no}</p>}
      {sent ? <button className="btn primary wide" onClick={onClose}>Vale</button>
        : <>
          <button className="btn primary wide" disabled={!!no} onClick={() => { const duel = sendDuel(rival); onClose(); if (duel) start(duelTest(duel)) }}>Retar y practicar</button>
          {!no && <button className="link promo-later duel-later" onClick={() => { if (sendDuel(rival)) setSent(true) }}>Practicar más tarde</button>}
        </>}
    </Sheet>
  )
}

/** Ventana de un duelo, según el aviso (duelNews): me retan, han aceptado mi reto y me falta el test, o ha terminado (también si lo han rechazado). */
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
  // A un reto hay que responder: atrás no elige por nadie
  useBack(true, () => { if (mine) onClose() })
  const title = mine ? '¡Han aceptado tu duelo!' : '¡Te han retado a un duelo!'
  return (
    <div className="modal party duel-modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-card party-card">
        <div className="party-body">
          <Versus left={<Name>{me}</Name>} right={<Name>{name}</Name>} />
          <h2>{title}</h2>
          <div className="party-text">
            <Stakes />
            {mine ? <p><b>{name}</b> va a hacer un test de su nivel. Haz el tuyo antes de que se acabe el tiempo: {timeLeft(deadline(duel) - Date.now()).toLowerCase()}.</p>
              : <p><b>{name}</b> ya ha hecho su test. El tuyo será de tu nivel, y tienes {DUEL_HOURS} horas. Si rechazas no pierdes nada, pero {name} gana <Xp n={DUEL_DECLINED} />.</p>}
          </div>
        </div>
        {mine ? <button className="btn primary wide" autoFocus onClick={() => { onClose(); start(duelTest(duel)) }}>Practica ahora</button>
          : <button className="btn primary wide" autoFocus onClick={() => { answerChallenge(duel, true); onClose(); start(duelTest(duel)) }}>Aceptar el duelo</button>}
        {mine ? <button className="link promo-later" onClick={onClose}>Más tarde, desde Perfil</button>
          : <div className="duel-answers">
            <button className="link promo-later" onClick={() => { answerChallenge(duel, true); onClose(); showSnack({ text: `Encontrarás el test del duelo en Perfil. Tienes ${DUEL_HOURS} horas para hacerlo.` }) }}>Practicar más tarde</button>
            <button className="link promo-later" onClick={() => { answerChallenge(duel, false); onClose() }}>Rechazar</button>
          </div>}
      </div>
    </div>
  )
}

function DuelEnd({ duel, onClose }: { duel: DuelEntry; onClose: () => void }) {
  const me = useMyName(), { mine, theirs, declined, rival: { name } } = duel
  const won = outcome(duel), xp = duel.end!.xp
  useBack(true, onClose)
  useEffect(() => playPrize(won > 0 ? 'badge' : 'suerte', .6), [won])
  const title = declined ? 'Han rechazado tu duelo' : won > 0 ? '¡Has ganado el duelo!' : won < 0 ? 'Has perdido el duelo' : mine ? '¡Empate!' : 'Se ha acabado el tiempo'
  const score = (s: typeof mine) => !declined && <b>{s ? `${s.correct}/${s.total}` : 'Sin hacer'}</b>
  return (
    <div className={`modal party duel-modal ${won > 0 ? 'party-diamante' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      {won > 0 && <Confetti />}
      <div className="modal-card party-card">
        <div className="party-body">
          <Versus won={won} left={<><Name>{me}</Name>{score(mine)}</>} right={<><Name>{name}</Name>{score(theirs)}</>} />
          <h2>{title}</h2>
          <p className={`duel-xp ${xp < 0 ? 'lost' : ''}`}><Xp n={Math.abs(xp)} sign={xp > 0 ? '+' : xp < 0 ? '−' : ''} /></p>
          <p className="party-text">{declined ? <>{name} no se ha atrevido. Por retarle te llevas <Xp n={xp} /> y un omamori.</>
            : won > 0 ? <>{!theirs && `${name} no ha hecho el test a tiempo. `}Te llevas <Xp n={xp} />, y {name} pierde <Xp n={-duel.end!.rivalXp} />.</>
            : won < 0 ? <>{mine ? 'Has acertado menos' : `No has hecho el test a tiempo y ${name} sí`}{xp ? <>: pierdes <Xp n={-xp} />.</> : '. No tenías puntos este mes, así que no pierdes nada.'}</>
            : mine ? 'Habéis acertado lo mismo: nadie gana ni pierde puntos.' : 'Ninguno ha hecho el test: nadie gana ni pierde puntos.'}</p>
          {mine && !declined && <p className="party-text">Por participar, te llevas un omamori.</p>}
        </div>
        <button className="btn primary wide" autoFocus onClick={onClose}>{mine || declined ? '¡A por mi omamori!' : 'Cerrar'}</button>
      </div>
    </div>
  )
}

/** Módulo de Perfil mientras hay un duelo: abre mi test hasta que se hace, y después espera al rival. */
export function DuelBanner({ start }: { start: StartQuiz }) {
  const now = useNow()
  const duels = useStore((s) => s.duels)
  const duel = liveDuel(duels)
  if (!duel) return null
  const { mine, theirs, accepted, rival: { name } } = duel
  const play = !mine
  const half = play && !!loadTest(duelSave(duel.id))
  const text = (
    <>
      <span className="duel-cats" aria-hidden><img src="./duelo/blanco.webp" alt="" draggable={false} /><img src="./duelo/anil.webp" alt="" draggable={false} /><img className="duel-vs" src="./duelo/vs.webp" alt="" draggable={false} /></span>
      {play && <span className="badge duel-badge" aria-hidden>1</span>}
      <span className="duel-text">
        <b>{!accepted ? 'Reto enviado' : mine ? 'Duelo en marcha' : 'Duelo aceptado'}</b>
        <span>{!accepted ? (mine ? `A la espera de que ${name} responda a tu duelo.` : `${name} aún no ha respondido, pero ya puedes hacer tu test.`)
          : mine ? `A la espera de que ${name} realice el test. El resultado saldrá en cuanto termine.`
          : theirs ? `${name} ya ha hecho su test. ¡Te toca!` : 'Cada uno hace un test de su nivel. Gana quien acierte más.'}</span>
        {mine && <span className="duel-mine">Tu resultado actual es <b>{mine.correct} de {mine.total}</b></span>}
        <span className="duel-time" role="timer">{timeLeft(deadline(duel) - now)}{mine && ' como máximo'}</span>
        {play && <span className="duel-go">{half ? 'Sigue practicando' : 'Practica ahora'} ›</span>}
      </span>
    </>
  )
  return play ? <button className="duel-banner" onClick={() => start(duelTest(duel))}>{text}</button> : <section className="duel-banner" aria-label="Duelo">{text}</section>
}
