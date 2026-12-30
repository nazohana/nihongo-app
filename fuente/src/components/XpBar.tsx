import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BAR_MS, playPrize } from '../lib/sounds'
import { level } from '../lib/store'
import { useBoost, useTotalXp } from '../lib/today'
import { useXpInAir } from '../lib/pill'
import { LevelNum } from './ui'
import { BoostFx } from './BoostFx'
import { PRIZE_NAME, PrizeArt, useLevelPrizes } from './LevelPath'

/** Barra de nivel con el premio del siguiente al final: es lo que se consigue al llenarla. `goal`: lo que se ve ahí en vez del premio. `place`: en qué sección está, para los rayos del X2 y el X3. */
export function LevelBar({ lv, progress, place, goal }: { lv: number; progress: number; place: string; goal?: ReactNode }) {
  const boost = useBoost()
  const next = useLevelPrizes(lv + 1)[lv - 1]
  // Al acabar un test el nivel ya está dado mientras la barra aún avanza: se sigue viendo el omamori, sin destapar lo que trae
  const prize = next.gold ? { ...next, kind: 'dorado' as const } : next.got && next.kind !== 'avatar' && next.kind !== 'tema' ? { ...next, kind: 'omamori' as const } : next
  return (
    <div className={`level-bar ${boost ? `boost-${boost}` : ''}`}>
      <div className="spark-bar"><div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>{boost && <BoostFx boost={boost} place={place} />}</div>
      {goal ?? <span className="level-prize" role="img" aria-label={`Premio del nivel ${lv + 1}: ${PRIZE_NAME[prize.kind]}`}><PrizeArt prize={prize} small /></span>}
    </div>
  )
}

/** Nivel en pequeño, a la izquierda de la barra superior. `place`: la sección abierta. */
export function LevelChip({ onClick, place }: { /** Sin esto no se toca: solo se ve */ onClick?: () => void; place: string }) {
  const lv = level(Math.max(0, useTotalXp() - useXpInAir()))
  const boost = useBoost()
  return (
    <span className="level-chip-box">
    <button className={`level-chip ${boost ? `boost-${boost}` : ''}`} disabled={!onClick} onClick={onClick} aria-label={`Nivel ${lv.lv}, faltan ${lv.toNext} puntos de experiencia para el siguiente.${boost ? ` Hoy tienes ${boost === 3 ? 'triple' : 'doble'} experiencia.` : ''} ${onClick ? 'Ver los premios de cada nivel' : ''}`}>
      <span className="lv-num"><LevelNum n={lv.lv} /></span><div className="spark-bar"><div className="bar"><div style={{ width: `${lv.progress * 100}%` }} /></div></div>
    </button>
    {boost && <BoostFx boost={boost} place={place} />}
    </span>
  )
}

/** Ease in-out back: coge impulso hacia atrás, se pasa y rebota hasta su sitio. Va de 0 a 1, saliéndose un poco por los dos lados. */
const BACK = 1.70158 * 1.525
const back = (t: number) => (t < .5 ? (2 * t) ** 2 * ((BACK + 1) * 2 * t - BACK) / 2 : ((2 * t - 2) ** 2 * ((BACK + 1) * (2 * t - 2) + BACK) + 2) / 2)
const clamp = (n: number) => Math.min(1, Math.max(0, n))
/** Con un avance pequeño, el rebote se hace como si fuera al menos este trozo de barra: si no, no se vería */
const MIN_SWING = .3

/** Barra de nivel que avanza con rebote nada más salir desde la experiencia anterior hasta la nueva, como mucho hasta llenarse. Al final lleva la pastilla del nivel siguiente, apagada hasta que se llega. Al parar llama a `onDone`; `children` es lo que va debajo. */
export function XpBar({ from, to, onDone, children }: { from: number; to: number; onDone: () => void; children?: ReactNode }) {
  /** Avance, de 0 a 1; por el camino se sale un poco por los dos lados */
  const [p, setP] = useState(0)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })
  const { lv, toNext } = level(from)
  const end = Math.min(to, from + toNext)
  useEffect(() => {
    if (end <= from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setP(1); done.current(); return }
    setP(0)
    playPrize('barra')
    let frame = 0
    let start: number | undefined
    const step = (now: number) => {
      start ??= now
      const t = clamp((now - start) / BAR_MS)
      // El sonido va al mismo paso (barra, en lib/sounds.ts)
      setP(back(t))
      if (t < 1) frame = requestAnimationFrame(step)
      else done.current()
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [from, end])
  const up = to >= from + toNext, full = up && p === 1
  const a = level(from).progress, b = up ? 1 : level(end).progress, on = clamp(p)
  const at = a + (b - a) * on + (p - on) * Math.max(b - a, MIN_SWING)
  /** Lo que se pasa del final: la barra se estira y empuja la pastilla */
  const over = Math.max(0, at - 1)
  // La pastilla se va encendiendo en la segunda mitad del avance, solo si se llega al nivel
  const lit = up ? Math.max(0, on * 2 - 1) : 0
  return (
    <div className={`level xp-bar ${full ? 'leveled' : ''}`} style={{ '--over': Math.min(over, .06) } as CSSProperties}>
      <div className="xp-level">Nivel {lv}</div>
      <LevelBar lv={lv} progress={clamp(at)} place="resultado" goal={<span className="xp-goal" style={{ '--lit': lit } as CSSProperties}><LevelNum n={Math.max(lv + 1, level(to).lv)} /></span>} />
      {children}
    </div>
  )
}
