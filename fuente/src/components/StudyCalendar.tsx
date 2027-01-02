import { useMemo, useState } from 'react'
import type { StartQuiz } from '../App'
import { adherence, longestStreak } from '../lib/badges'
import { Ja } from '../lib/furigana'
import { nextLesson } from '../lib/lesson'
import { protectors, useDone } from '../lib/pearls'
import { CHANGE_DAY, streakDays, streakRun, useStore } from '../lib/store'
import { useToday } from '../lib/today'
import { monthCells, monthLabel } from '../lib/year'
import { Notice } from './Notice'
import { Sheet } from './Sheet'
import { Chev, Header, Icon } from './ui'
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

/** Racha en el centro de la barra superior: la llama está triste hasta que se termina el primer test del día o las preguntas de los reels (reelGoal). Nunca lleva badge, tampoco por un protector nuevo. */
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
 * El calendario de un mes, con flechas para pasar del primero en que se estudió al actual. Se abre en el actual; `month` lo guarda quien la abre, para volver al mismo desde el histórico de tests.
 * Punto naranja: día de la racha actual. Punto azul: día que mantuvo un protector, en esta racha o en una anterior. Punto verde: día de estudio. Hay tantos de cada color como dice la leyenda.
 */
export function StudyCalendar({ start, month: chosen, setMonth, onTests, onShop, onBack }: { start: StartQuiz; month: string; setMonth: (m: string) => void; onTests: () => void; onShop: () => void; onBack: () => void }) {
  const studied = useStore((s) => s.days)
  const { days: done, saved } = useDone()
  const today = useToday()
  const study = useMemo(() => new Set(studied), [studied])
  const { counted, streak } = useMemo(() => ({ counted: new Set(done), streak: new Set(streakRun(done, saved)) }), [done, saved, today])
  const total = streakDays(done, saved)
  // Los que gastaron un protector siguen en azul aunque la racha se corte después; el día del cambio de hora, solo dentro de la racha
  const shielded = useMemo(() => new Set([...saved, ...streak].filter((d) => !counted.has(d) && (streak.has(d) || d !== CHANGE_DAY))), [saved, streak, counted])
  const first = [...studied, ...done].reduce((a, b) => (b < a ? b : a), today)
  const months = monthsBetween(first, today)
  const at = months.includes(chosen) ? months.indexOf(chosen) : months.length - 1, month = months[at]
  const cells = monthCells(month.slice(0, 4), +month.slice(5) - 1)
  const label = `${monthLabel(+month.slice(5) - 1)} ${month.slice(0, 4)}`
  const adh = useMemo(() => adherence(studied, today), [studied, today])
  const longest = useMemo(() => longestStreak({ days: done, saved }), [done, saved])
  const state = useStore((s) => s)
  const lesson = useMemo(() => nextLesson(state), [state])
  const shields = useStore(protectors)
  const [info, setInfo] = useState(false)

  return (
    <div className="page study-cal">
      <div className="cal-head">
        <Header title="Racha y estudio" jp="べんきょうの カレンダー" onBack={onBack} />
        <ul className="cal-legend">
          <li><i className="cal-dot streak" aria-hidden />Racha <b>{plural(total)}</b></li>
          <li><i className="cal-dot" aria-hidden />Día de estudio <b>{plural(study.size)}</b></li>
          {shielded.size > 0 && <li><i className="cal-dot saved" aria-hidden />Protegido</li>}
        </ul>
      </div>
      <section className="cal-month" aria-label={label}>
        <div className="cal-nav">
          <button className="cal-step" disabled={at <= 0} onClick={() => setMonth(months[at - 1])} aria-label="Mes anterior"><span className="chev" aria-hidden>‹</span></button>
          <h2 aria-live="polite">{label}<small>{plural(cells.filter((d) => d && study.has(d)).length)}</small></h2>
          <button className="cal-step" disabled={at >= months.length - 1} onClick={() => setMonth(months[at + 1])} aria-label="Mes siguiente"><Chev /></button>
        </div>
        <div className="cal-grid cal-week" aria-hidden>{WEEK.map(([l, name]) => <span key={name}>{l}</span>)}</div>
        <ol className="cal-grid">
          {cells.map((d, i) => d
            ? (
              <li key={d} className={`${d === today ? 'today' : ''} ${d > today || d < first ? 'out' : ''}`} aria-current={d === today ? 'date' : undefined}>
                {+d.slice(8)}
                <span className="cal-dots">
                  {shielded.has(d)
                    ? <i className="cal-dot saved"><span className="sr-only">, protegido</span></i>
                    : streak.has(d) && <i className="cal-dot streak"><span className="sr-only">, racha</span></i>}
                  {study.has(d) && <i className="cal-dot"><span className="sr-only">, estudiado</span></i>}
                </span>
              </li>
            )
            : <li key={i} role="presentation" />)}
        </ol>
      </section>
      <div className="cal-end">
        <button className="list-item cal-tests" onClick={onTests}>
          <Icon name="examen" size={36} /><span className="li-main"><span className="li-title">Ver tests realizados</span></span><Chev />
        </button>
        {adh.total > 0 && (
          <div className="cal-kpis">
            <p><b>{adh.pct}%</b>Adherencia<small>{adh.total === 1 ? 'Has estudiado el último día.' : `${adh.done} de los últimos ${adh.total} días.`}</small></p>
            <p><b>{plural(longest)}</b>Racha más larga<small>{total === longest ? 'Es la que llevas ahora.' : 'Tu récord.'}</small></p>
          </div>
        )}
        <button className="cal-shield" onClick={() => setInfo(true)} aria-haspopup="dialog">
          <Icon name="protector" size={64} className={shields ? '' : 'spent'} />
          <span><b>{shields}</b>{shields === 1 ? 'Protector de racha' : 'Protectores de racha'}<small>{shields ? (shields === 1 ? 'Listo para usarse solo.' : 'Listos para usarse solos.') : 'Ahora no tienes ninguno.'}</small></span>
          <span className="cal-more" aria-hidden>›</span>
        </button>
        {!study.has(today) && (
          <Notice icon="racha-triste" title="¿Aún no has hecho tu lección?">
            <p>{total > 0 ? 'Sigue con tu racha' : longest > 1 ? 'Se ha cortado tu racha: empieza otra hoy' : 'Empieza hoy una racha'}. Te toca: <b><Ja text={lesson.title} /></b></p>
            <button className="btn primary wide" onClick={() => start(lesson.make())}>Empezar</button>
          </Notice>
        )}
      </div>
      {info && (
        <Sheet title="Protector de racha" onClose={() => setInfo(false)}>
          <div className="shield-info">
            <Icon name="protector" size={132} />
            <p><b>Protege tu racha un día, automáticamente.</b></p>
            <p>Si un día no estudias, se gasta uno solo y tu racha sigue. Ese día sale en el calendario con un punto azul y no suma.</p>
            <button className="btn primary wide" onClick={() => { setInfo(false); onShop() }}>Ir a la tienda</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
