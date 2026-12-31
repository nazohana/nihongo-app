import { useEffect, useRef, useState } from 'react'
import { useDone } from '../lib/pearls'
import { playPrize } from '../lib/sounds'
import { DAY_REELS, streakDays, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Icon } from './ui'

/** Barra fija de los reels: las preguntas respondidas hoy, hasta las que salvan la racha. Si hoy ya está a salvo, por aquí o por un test, la Ruta o un duelo, sale llena hasta mañana. */
export function DayGoal() {
  const today = useToday(), { days, saved } = useDone()
  const n = Math.min(DAY_REELS, useStore((s) => s.reels[today] ?? 0)), full = days.includes(today)
  const streak = streakDays(days, saved)
  /** Solo se celebra al salvarla aquí, no al volver con ella a salvo */
  const [party, setParty] = useState(false), last = useRef({ today, full })
  useEffect(() => {
    const now = full && n >= DAY_REELS && !last.current.full && last.current.today === today
    last.current = { today, full }
    setParty(now)
    if (now) playPrize('racha', .5)
  }, [full, today])
  const text = full ? <><b>¡Racha a salvo!</b> Vuelve mañana para más</>
    : <b>¡Completa {DAY_REELS} y {streak ? 'salva la' : 'empieza tu'} racha!</b>
  return (
    <div className={`day-goal ${full ? 'goal-done' : ''} ${party ? 'goal-party' : ''}`}>
      <Icon key={String(full)} name={full ? 'racha' : 'racha-triste'} size={36} />
      <div>
        <p role="status">{text}</p>
        <div className="day-goal-row">
          <div className="bar" role="progressbar" aria-label="Racha de hoy" aria-valuemin={0} aria-valuemax={DAY_REELS} aria-valuenow={full ? DAY_REELS : n}><div style={{ width: full ? '100%' : `${n / DAY_REELS * 100}%` }} /></div>
          {!full && <span>{n}/{DAY_REELS}</span>}
        </div>
      </div>
    </div>
  )
}
