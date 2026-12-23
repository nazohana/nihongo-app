import { useEffect, useState } from 'react'
import { studyDay, useStore, monthXp } from './store'

/** Día de estudio actual; se actualiza al volver a la app y si cambia con ella abierta. */
export function useToday() {
  const [today, setToday] = useState(() => studyDay())
  useEffect(() => {
    const f = () => setToday(studyDay())
    const t = setInterval(f, 60000)
    document.addEventListener('visibilitychange', f)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) }
  }, [])
  return today
}

/** XP del mes en curso: la que cuenta para el nivel */
export function useMonthXp() {
  const month = useToday().slice(0, 7)
  return useStore((s) => monthXp(s, month))
}
