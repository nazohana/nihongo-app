import { useEffect, useState } from 'react'
import { level } from '../lib/store'
import { useBoost, useTotalXp } from '../lib/today'
import { LevelNum, Xp } from './ui'
import { BoostFx } from './BoostFx'
import { PRIZE_NAME, PrizeArt, useLevelPrizes } from './LevelPath'

/** Barra de nivel con el premio del siguiente al final: es lo que se consigue al llenarla. `place`: en qué sección está, para los rayos del X2 y el X3. */
export function LevelBar({ lv, progress, place }: { lv: number; progress: number; place: string }) {
  const boost = useBoost()
  const next = useLevelPrizes(lv + 1)[lv - 1]
  // Al acabar un test el nivel ya está dado mientras la barra aún avanza: se sigue viendo el omamori, sin destapar lo que trae
  const prize = next.got && next.kind !== 'avatar' && next.kind !== 'tema' ? { ...next, kind: 'omamori' as const } : next
  return (
    <div className={`level-bar ${boost ? `boost-${boost}` : ''}`}>
      <div className="spark-bar"><div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>{boost && <BoostFx boost={boost} place={place} />}</div>
      <span className="level-prize" role="img" aria-label={`Premio del nivel ${lv + 1}: ${PRIZE_NAME[prize.kind]}`}><PrizeArt prize={prize} small /></span>
    </div>
  )
}

/** Nivel en pequeño, a la izquierda de la barra superior. `place`: la sección abierta. */
export function LevelChip({ onClick, place }: { onClick: () => void; place: string }) {
  const lv = level(useTotalXp())
  const boost = useBoost()
  return (
    <span className="level-chip-box">
    <button className={`level-chip ${boost ? `boost-${boost}` : ''}`} onClick={onClick} aria-label={`Nivel ${lv.lv}, faltan ${lv.toNext} puntos de experiencia para el siguiente.${boost ? ` Hoy tienes ${boost === 3 ? 'triple' : 'doble'} experiencia.` : ''} Ver los premios de cada nivel`}>
      <span className="lv-num"><LevelNum n={lv.lv} /></span><div className="spark-bar"><div className="bar"><div style={{ width: `${lv.progress * 100}%` }} /></div></div>
    </button>
    {boost && <BoostFx boost={boost} place={place} />}
    </span>
  )
}

/** Barra de nivel que avanza desde la experiencia anterior hasta la nueva. Si cruza un nivel se queda llena: lo celebra la pantalla siguiente (AfterTest.tsx). */
export function XpBar({ from, to }: { from: number; to: number }) {
  const [xp, setXp] = useState(from)
  useEffect(() => {
    if (to <= from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setXp(to); return }
    setXp(from)
    const DELAY = 700, TIME = 1600
    let frame = 0
    let start: number | undefined
    const step = (now: number) => {
      start ??= now
      const t = Math.min(1, Math.max(0, (now - start - DELAY) / TIME))
      const ease = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
      setXp(from + (to - from) * ease)
      if (t < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [from, to])
  const first = level(from), lv = level(xp)
  const up = lv.lv > first.lv
  return (
    <div className={`level xp-bar ${up ? 'leveled' : ''}`}>
      <div className="xp-level">Nivel {first.lv}</div>
      <LevelBar lv={first.lv} progress={up ? 1 : lv.progress} place="resultado" />
      <small role="status">{up ? <b>¡Has llenado la barra!</b> : <><Xp n={Math.ceil(lv.toNext)} /> para el siguiente nivel</>}</small>
    </div>
  )
}
