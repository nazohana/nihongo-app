import { useEffect, useRef, useState } from 'react'
import { useDone } from '../lib/pearls'
import { reelGoal } from '../lib/pace'
import { playPrize } from '../lib/sounds'
import { streakDays, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { Icon } from './ui'

/** Barra fija de los reels: las preguntas respondidas hoy, hasta las que salvan la racha; 5 aciertos seguidos también la salvan. Al salvarse la racha, por aquí o por un test, la Ruta o un duelo, se llena, lo dice, se encoge y se va hasta mañana.
 * seen: la pestaña está a la vista. Los pasos están en reels-feed.css (goal-leave). */
const STAY_MS = 2900, LEAVE_MS = 900
/** El último día en que ya se despidió, en este dispositivo */
const GONE = 'nihongo-n5-goal-gone'
const lastGone = () => { try { return localStorage.getItem(GONE) } catch { return null } }
export function DayGoal({ seen }: { seen: boolean }) {
  const today = useToday(), { days, saved } = useDone()
  const goal = useStore((s) => reelGoal(s, today)), n = Math.min(goal, useStore((s) => s.reels[today] ?? 0)), full = days.includes(today)
  const streak = streakDays(days, saved)
  /** Solo se celebra al salvarla aquí, no al volver con ella a salvo */
  const [party, setParty] = useState(false), last = useRef({ today, full })
  useEffect(() => {
    const now = full && seen && !last.current.full && last.current.today === today
    last.current = { today, full }
    setParty(now)
    if (now) playPrize('racha', .5)
  }, [full, today])
  const [gone, setGone] = useState(lastGone), [leaving, setLeaving] = useState(false)
  /** Llena solo cuando se está mirando: si se ha salvado en otro sitio, se ve cómo avanza hasta el final */
  const [shown, setShown] = useState(full && gone === today)
  useEffect(() => {
    if (!full) { setShown(false); return }
    if (!seen || gone === today) return
    const end = () => { setLeaving(false); setGone(today); try { localStorage.setItem(GONE, today) } catch { /* saldrá otra vez */ } }
    const t = [setTimeout(() => setShown(true), 60), setTimeout(() => { setLeaving(true); playPrize('listo') }, STAY_MS), setTimeout(end, STAY_MS + LEAVE_MS)]
    return () => { t.forEach(clearTimeout); setLeaving(false) }
  }, [full, seen, today, gone])
  if (full && gone === today) return null
  const text = full ? <><b>¡Racha a salvo!</b> Vuelve mañana para más</>
    : <b>¡Completa {goal} y {streak ? 'salva la' : 'empieza tu'} racha!</b>
  return (
    <div className={`day-goal ${full ? 'goal-done' : ''} ${leaving ? 'goal-leave' : party ? 'goal-party' : ''}`}>
      <Icon key={String(full)} name={full ? 'racha' : 'racha-triste'} size={36} />
      <div>
        <p role="status">{text}</p>
        <div className="day-goal-row">
          <div className="bar" role="progressbar" aria-label="Racha de hoy" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={full ? goal : n}><div style={{ width: full && shown ? '100%' : `${n / goal * 100}%` }} /></div>
          {!full && <span>{n}/{goal}</span>}
        </div>
      </div>
    </div>
  )
}
