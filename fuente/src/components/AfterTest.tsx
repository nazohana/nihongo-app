import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { layerOf, sceneMs, type Scene } from '../lib/animos'
import { levelMusicMs, playLayer, playPrize, stopPrizes, type PrizeSound } from '../lib/sounds'
import { RATES, type Rate } from '../lib/opinion'
import { level } from '../lib/store'
import { Acting } from './Acting'
import { Animo } from './Animo'
import { prizeBack, type Prize } from '../lib/pattern'
import type { MissionNews } from '../lib/missions'
import type { Step } from '../lib/route'
import { MissionScreen } from './MissionNews'
import { PathSheet } from './PathSheet'
import { GoButton } from './GoButton'
import { Flame } from './Flame'
import { SunRays } from './SunRays'
import { LevelNum, Xp } from './ui'
import { XpBar } from './XpBar'
import './after-test.css'
import './welcome.css'

/** Lo que sale después del resultado, a pantalla completa y antes de los premios. `from` y `to`, en «nivel»: la experiencia de antes y la de ahora; `scene`, el espíritu con su estado de ánimo. */
export type AfterStep = { kind: 'nivel'; from: number; to: number; scene: Scene } | { kind: 'racha'; from: number; to: number; scene: Scene }
  | /** Qué ha parecido la práctica */ { kind: 'opinion' }
  | /** Puestos que se han avanzado en la Ruta. `first`: se estaba al principio */ { kind: 'avance'; n: number; first: boolean }
  | /** La carta de la Ruta superada en los Reels y la que ha desbloqueado */ { kind: 'camino'; from: Step; to: Step }
  | /** Una misión semanal que avanza o se completa, o la tanda entera. `last`: después ya va el premio */ { kind: 'mision'; news: MissionNews; last: boolean }

export const AfterTest = ({ step, onClose, onRate, onRoute }: { step: AfterStep; onClose: () => void; /** Sin respuesta, se ha cerrado */ onRate: (answer?: Rate) => void; onRoute: () => void }) =>
  step.kind === 'mision' ? <MissionScreen news={step.news} last={step.last} onClose={onClose} /> : step.kind === 'camino' ? <PathSheet from={step.from} to={step.to} onClose={onClose} /> : step.kind === 'opinion' ? <RateIt onRate={onRate} /> : step.kind === 'avance' ? <Moved n={step.n} first={step.first} onClose={onClose} onRoute={onRoute} /> : step.kind === 'nivel' ? <Progress from={step.from} to={step.to} scene={step.scene} onClose={onClose} /> : <StreakUp from={step.from} to={step.to} scene={step.scene} onClose={onClose} />

/** `sound`: el que suena al abrirse; `ok`, el texto del botón; `prize`, si es un premio, su fondo. Con `auto` pasa sola: el espíritu que sale y cuánto se queda, en ms (GoButton). */
export function Screen({ label, sound, ok = 'Continuar', auto, prize, sun, onClose, children }: { label: string; prize?: Prize; /** Con los rayos del resultado de un test de fondo */ sun?: boolean; ok?: string; sound?: PrizeSound; auto?: { scene: Scene; ms: number }; onClose: () => void; children: ReactNode }) {
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { if (sound) playPrize(sound, .1) }, [sound])
  // Lo que quede por sonar no se mezcla con la pantalla siguiente
  useEffect(() => stopPrizes, [])
  // Un doble toque en la pantalla anterior no debe cerrarla antes de verla, ni tampoco al cambiar lo que enseña
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [label])
  const close = useCallback(() => { if (Date.now() - opened.current > 500) onClose() }, [onClose])
  useBack(true, close)
  return (
    <div className={`modal party ${prize ? 'prize-back' : ''}`} style={prize && prizeBack(prize)}>
      {sun && <SunRays />}
      <div className="modal-card party-card after" role="dialog" aria-modal="true" aria-label={label}>
        <div className="party-body">{children}</div>
        {auto ? <GoButton {...auto} onGo={close} /> : <button ref={btn} className="btn primary wide" onClick={close}>{ok}</button>}
      </div>
    </div>
  )
}

/** Subir de nivel se queda más: primero se llena la barra y después hay que ver el nivel nuevo */
const UP_MS = 7000

/** El espíritu y, debajo, la barra de nivel, que avanza. Si se llena, está eufórico y en ese momento la pastilla del final crece hasta ser el nivel nuevo, con los textos y el sonido de victoria; si no, se queda con lo que falta. */
function Progress({ from, to, scene, onClose }: { from: number; to: number; scene: Scene; onClose: () => void }) {
  const now = level(to), up = now.lv > level(from).lv
  const [done, setDone] = useState(false)
  const won = up && done
  const box = useRef<HTMLDivElement>(null)
  /** La barra ha parado, o no se quiere esperar a que pare */
  const finish = () => {
    if (done) return
    const pill = box.current?.querySelector('.xp-goal')?.getBoundingClientRect(), big = box.current?.querySelector<HTMLElement>('.level-big'), end = big?.getBoundingClientRect()
    if (big && pill && end) {
      big.style.setProperty('--from', `translate(${pill.x + pill.width / 2 - end.x - end.width / 2}px, ${pill.y + pill.height / 2 - end.y - end.height / 2}px) scale(${pill.width / end.width}, ${pill.height / end.height})`)
      playPrize('nivel', 0, 2)
    }
    setDone(true)
  }
  useEffect(() => { const layer = up && layerOf(scene); if (layer) playLayer(layer) }, [up, scene])
  return (
    <Screen label={won ? `¡Nivel ${now.lv} completado!` : 'Tu progreso'} auto={{ scene, ms: Math.max(sceneMs(scene), up ? UP_MS : 0) }} onClose={up && !won ? () => { stopPrizes(); finish() } : onClose}>
      <Animo scene={scene} mute={up} until={up ? levelMusicMs(layerOf(scene)) : undefined} />
      {/* El texto ocupa su sitio desde el principio, para que el dibujo no se mueva al llegar */}
      <div ref={box} className={up ? `level-swap ${won ? 'won' : ''}` : 'level-stay'}>
        <XpBar from={from} to={to} onDone={finish}>
          {!up && <div className={`xp-left ${done ? 'on' : ''}`}><h2>¡Solo <Xp n={Math.ceil(now.toNext)} /> más!</h2></div>}
        </XpBar>
        {up && <div className="level-new">
          <h2>¡Nivel completado!</h2>
          <div className="level-big"><LevelNum n={now.lv} /></div>
          <p className="level-digit" aria-hidden>Nivel {now.lv}</p>
        </div>}
      </div>
    </Screen>
  )
}

/** El número de la racha, que pasa de uno a otro cuando la llama ya ha crecido */
export function StreakNum({ from, to }: { from: number; to: number }) {
  const num = (n: number, name: string) => <span className={name}><b>{n}</b> <small>{n === 1 ? 'día' : 'días'}</small></span>
  return <div className="streak-num" aria-hidden>{num(from, 'old')}{num(to, 'new')}</div>
}

function StreakUp({ from, to, scene, onClose }: { from: number; to: number; scene: Scene; onClose: () => void }) {
  return (
    <Screen label={`Tu nueva racha: ${to} ${to === 1 ? 'día' : 'días'}`} sound="llama" sun auto={{ scene, ms: Math.max(sceneMs(scene), 5500) }} onClose={onClose}>
      <div className="streak-duo"><Animo scene={scene} /><Flame days={to} /></div>
      <div className="result-card">
        <h2>¡Esta es tu nueva racha!</h2>
        <StreakNum from={from} to={to} />
      </div>
    </Screen>
  )
}

/** Un doble toque en la pantalla anterior no debe responder ni cerrar esta antes de verla */
function useSettled() {
  const opened = useRef(Date.now())
  return (run: () => void) => { if (Date.now() - opened.current > 500) run() }
}

function RateIt({ onRate }: { onRate: (answer?: Rate) => void }) {
  const settled = useSettled()
  useBack(true, () => settled(() => onRate()))
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola" role="dialog" aria-modal="true" aria-labelledby="rate-title">
        <div className="party-body">
          <Acting animo="contento" />
          <h2 id="rate-title">¿Qué te ha parecido la práctica?</h2>
        </div>
        <div className="welcome-options">
          {RATES.map((r) => <button key={r.id} className="card" onClick={() => settled(() => onRate(r.id))}>{r.label}</button>)}
          <button className="link promo-later" onClick={() => settled(() => onRate())}>Ahora no</button>
        </div>
      </div>
    </div>
  )
}

function Moved({ n, first, onClose, onRoute }: { n: number; first: boolean; onClose: () => void; onRoute: () => void }) {
  const settled = useSettled()
  useBack(true, () => settled(onClose))
  return (
    <div className="modal party">
      <div className="modal-card party-card welcome welcome-hola" role="dialog" aria-modal="true" aria-labelledby="moved-title">
        <div className="party-body">
          <Acting animo="pensativo" />
          <h2 id="moved-title">Gracias por realizar el test. {n ? `Has avanzado ${n} ${n === 1 ? 'puesto' : 'puestos'} en la ruta` : first ? 'Empiezas la ruta desde el principio' : 'Por ahora sigues en el mismo puesto de la ruta'}</h2>
          <p className="party-text">La ruta te ayudará a aprender paso a paso todo aquello que necesitas. Síguela y avanza con tu japonés.</p>
        </div>
        <div className="welcome-options">
          <button className="btn primary wide" onClick={() => settled(onRoute)}>Revisa tu ruta</button>
          <button className="link promo-later" onClick={() => settled(onClose)}>Ahora no</button>
        </div>
      </div>
    </div>
  )
}
