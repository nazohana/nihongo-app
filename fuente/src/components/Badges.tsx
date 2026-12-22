import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Ja } from '../lib/furigana'
import { badgeInfo, badgeMonths, daysInMonth, earnedDays, monthName, monthOf, type Tier } from '../lib/badges'
import { useStore } from '../lib/store'
import { Header, Icon } from './ui'

/** Dibujo del mes con su marco (madera, bronce, plata, oro o diamante). */
export function Badge({ month, n, className = '' }: { month: string; n: number; className?: string }) {
  const b = badgeInfo(month, n)
  return (
    <Medal tier={b.tier} img={b.img} label={`Badge ${n}${b.es ? `: ${b.es}` : ''}, marco de ${b.tier}`} className={className} />
  )
}

/** Imagen de perfil: el pájaro con el marco del mejor badge del mes. Cada mes empieza en madera. */
export function Avatar() {
  const month = monthOf()
  const n = useStore((s) => earnedDays(s.days, month).length)
  const { tier } = badgeInfo(month, Math.max(1, n))
  return <Medal tier={tier} img="./avatar/tori.webp" label={`Imagen de perfil, marco de ${tier}`} className="avatar" />
}

function Medal({ tier, img, label, className }: { tier: Tier; img?: string; label: string; className: string }) {
  return (
    <span className={`medal medal-${tier} ${className}`} role="img" aria-label={label}>
      {img ? <img className="medal-art" src={img} alt="" draggable={false} /> : <span className="medal-art medal-none"><Icon name="racha" /></span>}
      <img className="medal-ring" src={`./badges/${tier}.webp`} alt="" draggable={false} />
      {tier === 'diamante' && <>
        <span className="medal-holo holo-tint" />
        <span className="medal-holo holo-shine" />
        {SPARKS.map(([x, y, s], i) => <span key={i} className="medal-spark" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${i * -0.7}s` }} />)}
      </>}
    </span>
  )
}

/** Destellos: x, y y tamaño, en % del badge */
const SPARKS = [[13, 30, 12], [86, 24, 14], [50, 9, 11], [18, 80, 13], [82, 74, 11], [60, 38, 9]]

/** Inclina en 3D lo que lleva dentro siguiendo el dedo o el ratón; al soltar vuelve a su sitio. */
function Tilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const set = (x: number, y: number) => {
    ref.current?.style.setProperty('--tx', x.toFixed(3))
    ref.current?.style.setProperty('--ty', y.toFixed(3))
  }
  const move = (e: PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    const lim = (v: number) => Math.max(-1, Math.min(1, v))
    ref.current!.classList.add('tilting')
    set(lim((e.clientX - r.left) / r.width * 2 - 1), lim((e.clientY - r.top) / r.height * 2 - 1))
  }
  const end = () => { ref.current?.classList.remove('tilting'); set(0, 0) }
  return (
    <div ref={ref} className="tilt" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={move}
      onPointerUp={(e) => e.pointerType !== 'mouse' && end()} onPointerCancel={end} onPointerLeave={end}>
      <div className="tilt-in">{children}<span className="tilt-glare" /></div>
    </div>
  )
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function BadgeCaption({ month, n, onMore }: { month: string; n: number; onMore?: () => void }) {
  const b = badgeInfo(month, n)
  return (
    <>
      {b.jp && <div className="badge-jp"><Ja text={b.jp} /></div>}
      <p className="badge-es">{b.es && <><b>{b.es}</b> · </>}badge {n} de {daysInMonth(month)} · {b.tier}{onMore && <> <button className="link badge-link" onClick={onMore}>Ver más</button></>}</p>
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
            <Tilt><Badge month={month} n={n} /></Tilt>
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
