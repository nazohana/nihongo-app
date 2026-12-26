import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useBack } from '../lib/back'
import type { Ending } from '../lib/pauses'
import { playPrize, type PrizeSound } from '../lib/sounds'
import { level } from '../lib/store'
import { Flame } from './Flame'
import { EndingCat } from './Gambare'
import { LevelNum, Xp } from './ui'
import { XpBar } from './XpBar'
import './after-test.css'

/** Lo que sale después del resultado, a pantalla completa y antes de los premios. `from` y `to`, en «nivel»: la experiencia de antes y la de ahora. */
export type AfterStep = { kind: 'nivel'; from: number; to: number; cat: Ending } | { kind: 'racha'; from: number; to: number }

export const AfterTest = ({ step, onClose }: { step: AfterStep; onClose: () => void }) =>
  step.kind === 'nivel' ? <Progress from={step.from} to={step.to} cat={step.cat} onClose={onClose} /> : <StreakUp from={step.from} to={step.to} onClose={onClose} />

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

/** Un gato y, debajo, la barra de nivel, que avanza. Si se llena, el gato es el ninja y la barra se convierte en el nivel nuevo; si no, se queda con lo que falta. */
function Progress({ from, to, cat, onClose }: { from: number; to: number; cat: Ending; onClose: () => void }) {
  const now = level(to), up = now.lv > level(from).lv
  const [phase, setPhase] = useState<'bar' | 'full' | 'won'>('bar')
  useEffect(() => {
    if (phase !== 'full' || !up) return
    const t = setTimeout(() => setPhase('won'), FULL_MS)
    return () => clearTimeout(t)
  }, [phase, up])
  const won = phase === 'won'
  return (
    <Screen label={won ? `¡Nivel ${now.lv} completado!` : 'Tu progreso'} sound={!up ? undefined : won ? 'nivel' : 'ninja'} onClose={up && !won ? () => setPhase('won') : onClose}>
      {up ? <NinjaCat /> : <EndingCat cat={cat} />}
      {/* El texto ocupa su sitio desde el principio, para que el ninja no se mueva al llegar */}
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

const Piece = ({ name, className }: { name: string; className?: string }) => <img className={className} src={`./aseo/${name}.webp`} alt="" draggable={false} />

/** Estela de la voltereta: trazo, color y cuándo sale, en segundos */
const TRAIL: [string, number, number][] = [['M-420 60Q-60 -190 250 80', 0, .48], ['M-420 190Q-90 -40 170 180', 1, .54], ['M-400 330Q-110 100 110 290', 2, .58], ['M-380 460Q-130 250 80 400', 0, .62]]
/** Líneas del golpe al caer: hacia abajo sobre el gato y hacia fuera desde el suelo */
const HIT: [string, number, number][] = [['M250 -110V60', 0, 0], ['M340 -160V20', 2, .03], ['M440 -140V40', 1, 0], ['M540 -100V50', 0, .04], ['M60 770L-110 700', 0, .02], ['M40 830L-160 830', 1, 0], ['M110 700L-20 580', 2, .05], ['M800 770L970 700', 0, .02], ['M820 830L1010 830', 1, 0], ['M770 700L890 580', 2, .05]]
const lines = (list: typeof HIT, name: string) => list.map(([d, k, at], i) => <path key={name + i} className={`k${k} ${name}`} d={d} pathLength={1} style={{ '--at': `${at}s` } as CSSProperties} />)

/** El gato ninja: entra dando volteretas desde fuera de la pantalla, cae con líneas de velocidad, humo y viento, y alza el shuriken */
const NinjaCat = () => (
  <div className="aseo ninja" aria-hidden>
    <span className="ninja-shadow" />
    <svg className="ninja-lines" viewBox="0 0 900 880">{lines(TRAIL, 'trail')}{lines(HIT, 'hit')}</svg>
    <Piece className="ninja-wind l" name="samurai-viento" />
    <Piece className="ninja-wind r" name="samurai-viento2" />
    <div className="ninja-pose"><div className="ninja-cat">
      <Piece className="ninja-tail" name="ninja-cola" />
      <div className="ninja-arm"><Piece name="ninja-brazo" /><i className="ninja-glint" /></div>
      <Piece className="ninja-body" name="ninja-cuerpo" />
      <Piece className="ninja-blink" name="ninja-parpadea" />
    </div></div>
    <div className="ninja-x"><div className="ninja-y"><Piece className="ninja-ball" name="ninja-bola" /></div></div>
    <Piece className="ninja-puff l" name="ninja-humo" />
    <Piece className="ninja-puff r" name="ninja-humo" />
    <Piece className="ninja-puff small l" name="ninja-humo" />
    <Piece className="ninja-puff small r" name="ninja-humo" />
  </div>
)
