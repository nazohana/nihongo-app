import { useEffect, useState } from 'react'
import { Ja } from '../lib/furigana'
import { badgeInfo, badgeMonths, daysInMonth, earnedDays, monthName, monthOf } from '../lib/badges'
import { useStore } from '../lib/store'
import { Header, Icon } from './ui'

/** Dibujo del mes con su marco (madera, bronce, plata, oro o diamante). */
export function Badge({ month, n, className = '' }: { month: string; n: number; className?: string }) {
  const b = badgeInfo(month, n)
  return (
    <span className={`medal medal-${b.tier} ${className}`} role="img" aria-label={`Badge ${n}${b.es ? `: ${b.es}` : ''}, marco de ${b.tier}`}>
      {b.img ? <img className="medal-art" src={b.img} alt="" draggable={false} /> : <span className="medal-art medal-none"><Icon name="racha" /></span>}
      <img className="medal-ring" src={`./badges/${b.tier}.webp`} alt="" draggable={false} />
    </span>
  )
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function BadgeCaption({ month, n }: { month: string; n: number }) {
  const b = badgeInfo(month, n)
  return (
    <>
      {b.jp && <div className="badge-jp"><Ja text={b.jp} /></div>}
      <p className="badge-es">{b.es && <><b>{b.es}</b> · </>}badge {n} de {daysInMonth(month)} · {b.tier}</p>
    </>
  )
}

export function BadgeGrid({ month }: { month: string }) {
  const days = useStore((s) => s.days)
  const earned = earnedDays(days, month)
  const total = daysInMonth(month)
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <div className="badge-grid">
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => n <= earned.length
          ? <button key={n} className="badge-box won" onClick={() => setOpen(n)}><Badge month={month} n={n} /></button>
          : <button key={n} className="badge-box" onClick={() => setOpen(n)} aria-label={`Badge ${n}, sin conseguir`}>{n}</button>)}
      </div>
      {open !== null && <BadgeModal month={month} n={open} earned={earned} onClose={() => setOpen(null)} />}
    </>
  )
}

function BadgeModal({ month, n, earned, onClose }: { month: string; n: number; earned: string[]; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const day = earned[n - 1]
  const left = n - earned.length
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card badge-modal" role="dialog" aria-modal="true" aria-label={`Badge ${n}`} onClick={(e) => e.stopPropagation()}>
        {day ? (
          <>
            <Badge month={month} n={n} className="medal-big" />
            <BadgeCaption month={month} n={n} />
            <p className="muted">Conseguido el {new Date(day + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}</p>
          </>
        ) : (
          <>
            <span className="badge-box badge-empty">{n}</span>
            <p className="badge-es"><b>Badge {n}</b> · marco de {badgeInfo(month, n).tier}</p>
            <p className="muted">{month < monthOf() ? 'Este se quedó sin conseguir.' : left === 1 ? 'Es el siguiente: lo ganas en tu próximo día de estudio del mes.' : `Te faltan ${left} días de estudio este mes para ganarlo.`}</p>
          </>
        )}
        <button className="btn primary wide" autoFocus onClick={onClose}>Cerrar</button>
      </div>
    </div>
  )
}

function MonthSection({ month, onMore }: { month: string; onMore?: () => void }) {
  const n = useStore((s) => earnedDays(s.days, month).length)
  const theme = badgeInfo(month, 1).theme
  return (
    <section className="card-section badge-section">
      <h2>{onMore ? 'Badges del mes' : cap(monthName(month))}<span className="badge-count">{n}/{daysInMonth(month)}</span></h2>
      <p className="muted">{onMore ? <>{cap(monthName(month))}{theme && ` · ${theme}`}. Cada día que estudias ganas el siguiente.</> : theme}</p>
      <BadgeGrid month={month} />
      {onMore && <button className="btn badge-more" onClick={onMore}>Ver más</button>}
    </section>
  )
}

export const BadgesModule = ({ onMore }: { onMore: () => void }) => <MonthSection month={monthOf()} onMore={onMore} />

export function BadgesView({ onBack }: { onBack: () => void }) {
  const days = useStore((s) => s.days)
  return (
    <div className="page">
      <Header title="Badges" jp="バッジ" onBack={onBack} />
      {badgeMonths(days).map((m) => <MonthSection key={m} month={m} />)}
    </div>
  )
}
