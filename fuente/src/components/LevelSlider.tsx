import type { CSSProperties } from 'react'
import { Slider } from './Slider'

/** Slider por niveles, del 1 al `count`, con una marca bajo cada paso que se elige de un toque. Lleva su número o el texto de `marks` */
export function LevelSlider({ count, value, onChange, label, markLabel, marks, ends }: { count: number; value: number; onChange: (n: number) => void; label: string; markLabel: string; marks?: string[]; ends: [string, string] }) {
  return (
    <div className="font-scale"><small aria-hidden>{ends[0]}</small>
      <div className="font-track">
        <Slider min={1} max={count} step={1} value={value} onChange={onChange} label={label} thumb={24} />
        <div className="font-marks" role="group" aria-label={`Elegir ${label.toLowerCase()}`}>
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <button key={n} type="button" className={n === value ? 'on' : ''} aria-pressed={n === value} aria-label={`${markLabel} ${marks?.[n - 1] ?? n}`}
              style={{ '--p': (n - 1) / (count - 1) } as CSSProperties} onClick={() => onChange(n)}>{marks?.[n - 1] ?? n}</button>
          ))}
        </div>
      </div>
      <b aria-hidden>{ends[1]}</b></div>
  )
}
