import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import type { Ending, Hero } from '../lib/pauses'
import { playPrize, type PrizeSound } from '../lib/sounds'
import { level } from '../lib/store'
import { Flame } from './Flame'
import { EndingCat } from './Gambare'
import { HeroCat, HERO_SOUND } from './LevelCats'
import { LevelNum, Xp } from './ui'
import { XpBar } from './XpBar'
import './after-test.css'

/** Lo que sale después del resultado, a pantalla completa y antes de los premios. `from` y `to`, en «nivel»: la experiencia de antes y la de ahora; `cat`, el gato si no se sube de nivel, y `hero`, si se sube. */
export type AfterStep = { kind: 'nivel'; from: number; to: number; cat: Ending; hero: Hero } | { kind: 'racha'; from: number; to: number }

export const AfterTest = ({ step, onClose }: { step: AfterStep; onClose: () => void }) =>
  step.kind === 'nivel' ? <Progress from={step.from} to={step.to} cat={step.cat} hero={step.hero} onClose={onClose} /> : <StreakUp from={step.from} to={step.to} onClose={onClose} />

/** Suena al abrirse y, si cambia `sound`, otra vez */
function Screen({ label, sound, onClose, children }: { label: string; sound?: PrizeSound; onClose: () => void; children: ReactNode }) {
  const btn = useRef<HTMLButtonElement>(null)
  const opened = useRef(0)
  useEffect(() => { if (sound) playPrize(sound, .1) }, [sound])
  // Un doble toque en la pantalla anterior no debe cerrarla antes de verla, ni tampoco al cambiar lo que enseña
  useEffect(() => { opened.current = Date.now(); btn.current?.focus({ preventScroll: true }) }, [label])
  const close = useCallback(() => { if (Date.now() - opened.current > 500) onClose() }, [onClose])
  useBack(true, close)
  return (
    <div className="modal party">
      <div className="modal-card party-card after" role="dialog" aria-modal="true" aria-label={label}>
        <div className="party-body">{children}</div>
        <button ref={btn} className="btn primary wide" onClick={close}>Continuar</button>
      </div>
    </div>
  )
}

/** Lo que se ve la barra llena antes de dar paso al nivel nuevo */
const FULL_MS = 500

/** Un gato y, debajo, la barra de nivel, que avanza. Si se llena, el gato es uno de los de LevelCats.tsx y la barra se convierte en el nivel nuevo; si no, se queda con lo que falta. */
function Progress({ from, to, cat, hero, onClose }: { from: number; to: number; cat: Ending; hero: Hero; onClose: () => void }) {
  const now = level(to), up = now.lv > level(from).lv
  const [phase, setPhase] = useState<'bar' | 'full' | 'won'>('bar')
  useEffect(() => {
    if (phase !== 'full' || !up) return
    const t = setTimeout(() => setPhase('won'), FULL_MS)
    return () => clearTimeout(t)
  }, [phase, up])
  const won = phase === 'won'
  return (
    <Screen label={won ? `¡Nivel ${now.lv} completado!` : 'Tu progreso'} sound={!up ? undefined : won ? 'nivel' : HERO_SOUND[hero]} onClose={up && !won ? () => setPhase('won') : onClose}>
      {up ? <HeroCat hero={hero} /> : <EndingCat cat={cat} />}
      {/* El texto ocupa su sitio desde el principio, para que el gato no se mueva al llegar */}
      <div className={up ? `level-swap ${won ? 'won' : ''}` : 'level-stay'}>
        <XpBar from={from} to={to} onDone={() => setPhase((p) => (p === 'bar' ? 'full' : p))}>
          {!up && <div className={`xp-left ${phase === 'full' ? 'on' : ''}`}><h2>¡Ya queda menos!</h2><p className="party-text"><Xp n={Math.ceil(now.toNext)} /> para el nivel {now.lv + 1}</p></div>}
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

function StreakUp({ from, to, onClose }: { from: number; to: number; onClose: () => void }) {
  const num = (n: number, name: string) => <span className={name}><b>{n}</b> <small>{n === 1 ? 'día' : 'días'}</small></span>
  return (
    <Screen label={`Tu nueva racha: ${to} ${to === 1 ? 'día' : 'días'}`} sound="llama" onClose={onClose}>
      <Flame days={to} />
      <h2>¡Esta es tu nueva racha!</h2>
      <div className="streak-num" aria-hidden>{num(from, 'old')}{num(to, 'new')}</div>
      <p className="party-text">¡Felicidades, sigue así!</p>
    </Screen>
  )
}
