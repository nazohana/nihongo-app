import { useEffect, useMemo, useRef } from 'react'
import { useDone } from '../lib/pearls'
import { streakDays, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { monthCells, monthLabel } from '../lib/year'
import { Header, Icon } from './ui'
import './calendar.css'

/** racha: días que cuentan para la racha (punto naranja). estudio: días con un test terminado (punto verde). */
export type CalendarKind = 'racha' | 'estudio'

const WEEK = [['L', 'lunes'], ['M', 'martes'], ['X', 'miércoles'], ['J', 'jueves'], ['V', 'viernes'], ['S', 'sábado'], ['D', 'domingo']]
const plural = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

/** Todos los meses (AAAA-MM) entre dos fechas, ambos incluidos */
function monthsBetween(from: string, to: string) {
  const out: string[] = []
  let [y, m] = from.split('-').map(Number)
  for (let k = from.slice(0, 7); k <= to.slice(0, 7); k = `${y}-${String(m).padStart(2, '0')}`) {
    out.push(k)
    if (++m > 12) { m = 1; y++ }
  }
  return out
}

/** Racha en el centro de la barra superior: la llama está triste hasta que se termina el primer test del día. */
export function StreakChip({ onClick }: { onClick: () => void }) {
  const { days, saved } = useDone()
  const done = days.includes(useToday())
  const n = streakDays(days, saved)
  return (
    <button className="streak-chip" onClick={onClick} aria-label={`Racha de ${plural(n)}. ${done ? 'Hoy ya has estudiado' : 'Hoy aún no has estudiado'}. Ver el calendario`}>
      <Icon key={String(done)} name={done ? 'racha' : 'racha-triste'} size={34} /><span>{n}</span>
    </button>
  )
}

/** Un calendario por mes, del primero en que se estudió al actual. Se abre en el actual. */
export function StudyCalendar({ kind, onBack }: { kind: CalendarKind; onBack: () => void }) {
  const studied = useStore((s) => s.days)
  const { days: done, saved } = useDone()
  const today = useToday()
  const streak = kind === 'racha'
  const on = useMemo(() => new Set(streak ? done : studied), [streak, done, studied])
  const first = [...on].reduce((a, b) => (b < a ? b : a), today)
  const months = monthsBetween(first, today)
  const total = streak ? streakDays(done, saved) : studied.length
  const isSaved = (day: string) => streak && saved.has(day) && !on.has(day)
  const now = useRef<HTMLElement>(null)
  useEffect(() => { now.current?.scrollIntoView({ block: 'end' }) }, [kind])

  return (
    <div className={`page study-cal ${kind}`}>
      <div className="cal-head">
        <Header title={streak ? 'Racha' : 'Días de estudio'} jp={streak ? 'れんぞく' : 'べんきょうした ひ'} onBack={onBack}
          right={<span className="cal-total"><Icon name={streak ? (on.has(today) ? 'racha' : 'racha-triste') : 'temas'} size={40} /><b>{total}</b><span className="sr-only">{total === 1 ? ' día' : ' días'}</span></span>} />
      </div>
      <p className="muted cal-note">
        {!on.has(today) && (streak && total > 0 ? 'Termina un test hoy para no perder la racha. ' : 'Termina un test para marcar el día de hoy. ')}
        El día cambia a las 4:00.
      </p>
      {streak && saved.size > 0 && <p className="muted cal-note"><i className="cal-dot saved" aria-hidden /> Día recuperado en la tienda: no corta la racha, pero no suma.</p>}
      {months.map((month) => {
        const cells = monthCells(month.slice(0, 4), +month.slice(5) - 1)
        const label = `${monthLabel(+month.slice(5) - 1)} ${month.slice(0, 4)}`
        return (
          <section key={month} className="cal-month" aria-label={label} ref={month === today.slice(0, 7) ? now : undefined}>
            <h2>{label}<small>{plural(cells.filter((d) => d && on.has(d)).length)}</small></h2>
            <div className="cal-grid cal-week" aria-hidden>{WEEK.map(([l, name]) => <span key={name}>{l}</span>)}</div>
            <ol className="cal-grid">
              {cells.map((d, i) => d
                ? (
                  <li key={d} className={`${d === today ? 'today' : ''} ${d > today || d < first ? 'out' : ''}`} aria-current={d === today ? 'date' : undefined}>
                    {+d.slice(8)}
                    {on.has(d) ? <i className="cal-dot"><span className="sr-only">, estudiado</span></i> : isSaved(d) && <i className="cal-dot saved"><span className="sr-only">, recuperado</span></i>}
                  </li>
                )
                : <li key={i} role="presentation" />)}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
