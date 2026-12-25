import { addDays, dayName } from '../lib/badges'
import { timeLeft, useNow } from '../lib/today'
import './deadline.css'

const DAY = 24 * 60 * 60 * 1000

/**
 * Temporizador hasta el final de un día (last, AAAA-MM-DD); el último, dice las horas que faltan.
 * Los mensuales (ranking y kamis de la tienda) enseñan la fecha, en rojo si quedan menos de 3 días. Los semanales (`weekly`), los días que quedan, siempre en rojo.
 */
export function Deadline({ last, weekly }: { last: string; weekly?: boolean }) {
  const left = new Date(`${addDays(last, 1)}T00:00`).getTime() - 1000 - useNow()
  const text = left < DAY ? timeLeft(left) : weekly ? `Quedan ${Math.ceil(left / DAY)} días` : `Hasta el ${dayName(last)}`
  return <span className={`deadline ${weekly || left < 3 * DAY ? 'soon' : ''}`}>{text}</span>
}
