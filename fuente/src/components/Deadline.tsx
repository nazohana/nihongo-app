import { addDays, dayName } from '../lib/badges'
import { timeLeft, useNow } from '../lib/today'
import './deadline.css'

const DAY = 24 * 60 * 60 * 1000

/** Temporizador del ranking, de los kamis de la tienda y de lo semanal: la fecha del último día (AAAA-MM-DD); en rojo si quedan menos de 3 días y, el último, con las horas que faltan */
export function Deadline({ last }: { last: string }) {
  const left = new Date(`${addDays(last, 1)}T00:00`).getTime() - 1000 - useNow()
  return <span className={`deadline ${left < 3 * DAY ? 'soon' : ''}`}>{left < DAY ? timeLeft(left) : `Hasta el ${dayName(last)}`}</span>
}
