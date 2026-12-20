import { useEffect, type ReactNode } from 'react'

export function Header({ title, jp, onBack, right }: { title: string; jp?: string; onBack?: () => void; right?: ReactNode }) {
  useEffect(() => { document.querySelector('.content')?.scrollTo(0, 0) }, [title])
  return (
    <header className="page-head">
      {onBack && <button className="icon-btn" onClick={onBack} aria-label="Atrás">‹</button>}
      <div className="titles">
        <h1>{title}</h1>
        {jp && <span className="jp-sub" lang="ja">{jp}</span>}
      </div>
      {right}
    </header>
  )
}

export function Switch({ on, onChange, label, sub }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode; sub?: ReactNode }) {
  return (
    <label className="switch-row">
      <span className="switch-label">{label}{sub && <small>{sub}</small>}</span>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch" aria-hidden />
    </label>
  )
}

/** Icono ilustrado (public/icons/<name>.webp). */
export function Icon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  return <img className={`ico ${className}`} src={`./icons/${name}.webp`} width={size} height={size} alt="" draggable={false} />
}

export function Progress({ pct }: { pct?: number }) {
  if (pct === undefined) return null
  return <span className={`pct ${pct >= 80 ? 'good' : ''}`}>{pct}%</span>
}

/** Bloque «elige qué incluir y empieza un test». */
export function Selector<T extends { id: string; title: ReactNode; sub?: ReactNode; disabled?: boolean }>({
  items, selected, setSelected, onStart, unit = ['tema', 'temas'],
}: { items: T[]; selected: Set<string>; setSelected: (s: Set<string>) => void; onStart: () => void; unit?: [string, string] }) {
  const n = items.filter((i) => !i.disabled && selected.has(i.id)).length
  const enabled = items.filter((i) => !i.disabled)
  const all = enabled.every((i) => selected.has(i.id))
  return (
    <div className="panel">
      <div className="panel-row">
        <button className="link" onClick={() => setSelected(all ? new Set() : new Set(enabled.map((i) => i.id)))}>{all ? 'Quitar todos' : 'Seleccionar todos'}</button>
      </div>
      {items.map((i) => (
        <Switch key={i.id} on={selected.has(i.id)} label={i.title} sub={i.disabled ? 'En preparación' : i.sub}
          onChange={(v) => {
            if (i.disabled) return
            const s = new Set(selected)
            v ? s.add(i.id) : s.delete(i.id)
            setSelected(s)
          }} />
      ))}
      <button className="btn primary wide" disabled={!n} onClick={onStart}>Test {n} {n === 1 ? unit[0] : unit[1]}</button>
    </div>
  )
}

/** Portada ilustrada; si no está disponible, muestra un bloque de color. */
export function Cover({ id, className = '' }: { id: string; className?: string }) {
  return (
    <span className={`cover ${className}`}>
      <img src={`./covers/${id}.webp`} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
    </span>
  )
}
