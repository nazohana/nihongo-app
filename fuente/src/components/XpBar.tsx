import { useEffect, useState } from 'react'
import { level } from '../lib/store'
import { useYearXp } from '../lib/today'
import { LevelNum, Xp } from './ui'
import { PRIZE_NAME, PrizeArt, useLevelPrizes } from './LevelPath'

/** Barra de nivel con el premio del siguiente al final: es lo que se consigue al llenarla. */
export function LevelBar({ lv, progress }: { lv: number; progress: number }) {
  const next = useLevelPrizes(lv + 1)[lv - 1]
  // Al acabar un test el nivel ya está dado mientras la barra aún avanza: se sigue viendo el omamori, sin destapar lo que trae
  const prize = next.got && next.kind !== 'avatar' ? { ...next, kind: 'omamori' as const } : next
  return (
    <div className="level-bar">
      <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
      <span className="level-prize" role="img" aria-label={`Premio del nivel ${lv + 1}: ${PRIZE_NAME[prize.kind]}`}><PrizeArt prize={prize} small /></span>
    </div>
  )
}

/** Nivel en pequeño, a la izquierda de la barra superior. */
export function LevelChip({ onClick }: { onClick: () => void }) {
  const lv = level(useYearXp())
  return (
    <button className="level-chip" onClick={onClick} aria-label={`Nivel ${lv.lv}, faltan ${lv.toNext} puntos de experiencia para el siguiente. Ver los premios de cada nivel`}>
      <span className="lv-num"><LevelNum n={lv.lv} /></span><div className="bar"><div style={{ width: `${lv.progress * 100}%` }} /></div>
    </button>
  )
}

/** Barra de nivel que avanza desde la experiencia anterior hasta la nueva; si cruza un nivel, lo celebra. */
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
  const lv = level(xp)
  const up = lv.lv > level(from).lv
  return (
    <div className={`level xp-bar ${up ? 'leveled' : ''}`}>
      {/* La clave cambia con el nivel, para repetir la animación en cada subida */}
      <div key={lv.lv} className={`xp-level ${up ? 'level-up' : ''}`} role="status">
        {up && <span aria-hidden>★</span>}{up ? `¡Subes al nivel ${lv.lv}!` : `Nivel ${lv.lv}`}{up && <span aria-hidden>★</span>}
      </div>
      <LevelBar lv={lv.lv} progress={lv.progress} />
      <small><Xp n={Math.ceil(lv.toNext)} /> para el siguiente nivel</small>
    </div>
  )
}
