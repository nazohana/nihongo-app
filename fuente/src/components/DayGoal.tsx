import { useEffect, useRef, useState } from 'react'
import { useDone } from '../lib/pearls'
import { playPrize } from '../lib/sounds'
import { DAY_REELS, streakDays, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Icon } from './ui'

/** Barra fija de los reels: las preguntas respondidas hoy, hasta las que salvan la racha. Si hoy ya se había estudiado, no promete salvarla. */
export function DayGoal() {
  const today = useToday(), { days, saved } = useDone()
  const n = Math.min(DAY_REELS, useStore((s) => s.reels[today] ?? 0)), full = n >= DAY_REELS
  const safe = days.includes(today), streak = streakDays(days, saved)
  /** Solo se celebra al completarlas, no al volver con ellas hechas */
  const [party, setParty] = useState(false), last = useRef({ today, full })
  useEffect(() => {
    const now = full && !last.current.full && last.current.today === today
    last.current = { today, full }
    setParty(now)
    if (now) playPrize('racha', .5)
  }, [full, today])
  const run = streak > 1 ? `Llevas ${streak} días` : 'Empieza hoy'
  const text = full ? <><b>¡Racha a salvo!</b> {run}</>
    : safe ? <><b>¡Completa {DAY_REELS}!</b> Hoy ya estás a salvo</>
      : streak ? <b>¡Completa {DAY_REELS} y salva la racha!</b> : <b>¡Completa {DAY_REELS} y empieza tu racha!</b>
  return (
    <div className={`day-goal ${full ? 'goal-done' : ''} ${party ? 'goal-party' : ''}`}>
      <Icon key={String(safe)} name={safe ? 'racha' : 'racha-triste'} size={36} />
      <div>
        <p role="status">{text}</p>
        <div className="day-goal-row">
          <div className="bar" role="progressbar" aria-label="Preguntas de hoy" aria-valuemin={0} aria-valuemax={DAY_REELS} aria-valuenow={n}><div style={{ width: `${n / DAY_REELS * 100}%` }} /></div>
          <span>{n}/{DAY_REELS}</span>
        </div>
      </div>
    </div>
  )
}
