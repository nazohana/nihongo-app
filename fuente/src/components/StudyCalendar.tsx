import { useEffect, useMemo, useRef } from 'react'
import { useDone } from '../lib/pearls'
import { streakDays, streakRun, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { monthCells, monthLabel } from '../lib/year'
import { Header, Icon } from './ui'
import './calendar.css'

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

/**
 * Un calendario por mes, del primero en que se estudió al actual. Se abre en el actual.
 * Punto naranja: día de la racha actual, hueco si se recuperó en la tienda. Punto verde: día con un test terminado. Hay tantos de cada color como dice la leyenda.
 */
export function StudyCalendar({ onBack }: { onBack: () => void }) {
  const studied = useStore((s) => s.days)
  const { days: done, saved } = useDone()
  const today = useToday()
  const study = useMemo(() => new Set(studied), [studied])
  const { counted, streak } = useMemo(() => ({ counted: new Set(done), streak: new Set(streakRun(done, saved)) }), [done, saved, today])
  const total = streakDays(done, saved)
  const recovered = [...streak].some((d) => !counted.has(d))
  const first = [...studied, ...done].reduce((a, b) => (b < a ? b : a), today)
  const months = monthsBetween(first, today)
  const now = useRef<HTMLElement>(null)
  useEffect(() => { now.current?.scrollIntoView({ block: 'end' }) }, [])

  return (
    <div className="page study-cal">
      <div className="cal-head">
        <Header title="Racha y estudio" jp="べんきょうの カレンダー" onBack={onBack} />
        <ul className="cal-legend">
          <li><i className="cal-dot streak" aria-hidden />Racha <b>{plural(total)}</b></li>
          <li><i className="cal-dot" aria-hidden />Día de estudio <b>{plural(study.size)}</b></li>
          {recovered && <li><i className="cal-dot saved" aria-hidden />Recuperado en la tienda: mantiene la racha, pero no suma</li>}
        </ul>
      </div>
      <p className="muted cal-note">
        {!study.has(today) && (total > 0 ? 'Termina un test hoy para no perder la racha. ' : 'Termina un test para marcar el día de hoy. ')}
        El día cambia a las 4:00.
      </p>
      {months.map((month) => {
        const cells = monthCells(month.slice(0, 4), +month.slice(5) - 1)
        const label = `${monthLabel(+month.slice(5) - 1)} ${month.slice(0, 4)}`
        return (
          <section key={month} className="cal-month" aria-label={label} ref={month === today.slice(0, 7) ? now : undefined}>
            <h2>{label}<small>{plural(cells.filter((d) => d && study.has(d)).length)}</small></h2>
            <div className="cal-grid cal-week" aria-hidden>{WEEK.map(([l, name]) => <span key={name}>{l}</span>)}</div>
            <ol className="cal-grid">
              {cells.map((d, i) => d
                ? (
                  <li key={d} className={`${d === today ? 'today' : ''} ${d > today || d < first ? 'out' : ''}`} aria-current={d === today ? 'date' : undefined}>
                    {+d.slice(8)}
                    <span className="cal-dots">
                      {streak.has(d) && <i className={`cal-dot ${counted.has(d) ? 'streak' : 'saved'}`}><span className="sr-only">{counted.has(d) ? ', racha' : ', recuperado'}</span></i>}
                      {study.has(d) && <i className="cal-dot"><span className="sr-only">, estudiado</span></i>}
                    </span>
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
