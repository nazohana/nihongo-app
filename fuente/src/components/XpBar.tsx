import { useEffect, useState } from 'react'
import { level } from '../lib/store'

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
      <div className="bar"><div style={{ width: `${lv.progress * 100}%` }} /></div>
      <small>{Math.ceil(lv.toNext)} XP para el siguiente nivel</small>
    </div>
  )
}
