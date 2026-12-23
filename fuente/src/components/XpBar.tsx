import { useEffect, useState } from 'react'
import { level } from '../lib/store'
import { useMonthXp } from '../lib/today'

/** Barra de nivel con un omamori al final: es lo que se consigue al llenarla. */
export function LevelBar({ progress }: { progress: number }) {
  return (
    <div className="level-bar">
      <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
      <svg className="level-omamori" viewBox="0 0 28 40" role="img" aria-label="Al subir de nivel consigues un omamori">
        <title>Al subir de nivel consigues un omamori</title>
        <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#46325a" strokeWidth="4" />
        <path d="M14 11C8 4 11 1.5 14 1.5S20 4 14 11Z" fill="none" stroke="#a877e0" strokeWidth="1.6" />
        <path d="M8 9.5h12l6 6.5v20.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V16Z" fill="#ffd04a" stroke="#4a3226" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M5 17.5 9.3 12.6" stroke="#fff6cf" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="14" cy="25.5" r="6.6" fill="#5b2f94" stroke="#4a3226" strokeWidth="1.8" />
        <path d="m14 20.8 1.4 3.3 3.3 1.4-3.3 1.4-1.4 3.3-1.4-3.3-3.3-1.4 3.3-1.4Z" fill="#ffe27a" />
      </svg>
    </div>
  )
}

/** Nivel en pequeño, a la izquierda de la barra superior. */
export function LevelChip({ onClick }: { onClick: () => void }) {
  const lv = level(useMonthXp())
  return (
    <button className="level-chip" onClick={onClick} aria-label={`Nivel ${lv.lv}, faltan ${lv.toNext} XP para el siguiente. Abrir el perfil`}>
      <span>Nv. {lv.lv}</span><div className="bar"><div style={{ width: `${lv.progress * 100}%` }} /></div>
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
      <LevelBar progress={lv.progress} />
      <small>{Math.ceil(lv.toNext)} XP para el siguiente nivel</small>
    </div>
  )
}
