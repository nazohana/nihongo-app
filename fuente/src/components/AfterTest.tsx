import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import { soundOf, type Scene } from '../lib/animos'
import { playPrize, stopPrizes, type PrizeSound } from '../lib/sounds'
import { level } from '../lib/store'
import { Animo } from './Animo'
import { Flame } from './Flame'
import { LevelNum, Xp } from './ui'
import { XpBar } from './XpBar'
import './after-test.css'

/** Lo que sale después del resultado, a pantalla completa y antes de los premios. `from` y `to`, en «nivel»: la experiencia de antes y la de ahora; `scene`, el espíritu con su estado de ánimo. */
export type AfterStep = { kind: 'nivel'; from: number; to: number; scene: Scene } | { kind: 'racha'; from: number; to: number; scene: Scene }

export const AfterTest = ({ step, onClose }: { step: AfterStep; onClose: () => void }) =>
  step.kind === 'nivel' ? <Progress from={step.from} to={step.to} scene={step.scene} onClose={onClose} /> : <StreakUp from={step.from} to={step.to} scene={step.scene} onClose={onClose} />

/** `sound`: el que suena al abrirse; `ok`, el texto del botón */
export function Screen({ label, sound, ok = 'Continuar', onClose, children }: { label: string; ok?: string; sound?: PrizeSound; onClose: () => void; children: ReactNode }) {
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
    <div className="modal party">
      <div className="modal-card party-card after" role="dialog" aria-modal="true" aria-label={label}>
        <div className="party-body">{children}</div>
        <button ref={btn} className="btn primary wide" onClick={close}>{ok}</button>
      </div>
    </div>
  )
}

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
  useEffect(() => { const sound = up && soundOf(scene); if (sound) playPrize(...sound, 1) }, [up, scene])
  return (
    <Screen label={won ? `¡Nivel ${now.lv} completado!` : 'Tu progreso'} onClose={up && !won ? finish : onClose}>
      <Animo scene={scene} />
      {/* El texto ocupa su sitio desde el principio, para que el dibujo no se mueva al llegar */}
      <div ref={box} className={up ? `level-swap ${won ? 'won' : ''}` : 'level-stay'}>
        <XpBar from={from} to={to} onDone={finish}>
          {!up && <div className={`xp-left ${done ? 'on' : ''}`}><h2>¡Ya queda menos!</h2><p className="party-text"><Xp n={Math.ceil(now.toNext)} /> para el nivel {now.lv + 1}</p></div>}
        </XpBar>
        {up && <div className="level-new">
          <h2>¡Nivel completado!</h2>
          <div className="level-big"><LevelNum n={now.lv} /></div>
          <p className="level-digit" aria-hidden>Nivel {now.lv}</p>
          <p className="party-text">Entra en tu progreso para ver tu nuevo premio.</p>
        </div>}
      </div>
    </Screen>
  )
}

function StreakUp({ from, to, scene, onClose }: { from: number; to: number; scene: Scene; onClose: () => void }) {
  const num = (n: number, name: string) => <span className={name}><b>{n}</b> <small>{n === 1 ? 'día' : 'días'}</small></span>
  return (
    <Screen label={`Tu nueva racha: ${to} ${to === 1 ? 'día' : 'días'}`} sound="llama" onClose={onClose}>
      <div className="streak-duo"><Animo scene={scene} /><Flame days={to} /></div>
      <h2>¡Esta es tu nueva racha!</h2>
      <div className="streak-num" aria-hidden>{num(from, 'old')}{num(to, 'new')}</div>
      <p className="party-text">¡Felicidades, sigue así!</p>
    </Screen>
  )
}
