import { useEffect, useState } from 'react'
import { useBoostNow } from './pearls'
import { studyDay, totalXp, useStore } from './store'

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

/** La hora, que avanza cada medio minuto y al volver a la app: para lo que cambia solo con el tiempo (los duelos) */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const f = () => setNow(Date.now())
    const t = setInterval(f, 30000)
    document.addEventListener('visibilitychange', f)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f) }
  }, [])
  return now
}

/** Lo que queda: en horas y, en la última, en minutos */
export function timeLeft(ms: number) {
  if (ms > 3_600_000) return `Quedan ${Math.ceil(ms / 3_600_000)} horas`
  const m = Math.max(1, Math.ceil(ms / 60_000))
  return m === 1 ? 'Queda 1 minuto' : `Quedan ${m} minutos`
}

/** Toda la XP: la que cuenta para el nivel */
export const useTotalXp = () => useStore((s) => totalXp(s))

/** X2 o X3 activo ahora, si lo hay */
export function useBoost() {
  useNow()
  return useBoostNow().n
}
/** Cuándo acaba */
export const useBoostEnd = () => useBoostNow().until
