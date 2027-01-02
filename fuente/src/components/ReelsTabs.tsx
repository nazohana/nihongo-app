import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LevelChip } from './XpBar'
import { reelFilters, type ReelFilter } from '../lib/reelFilters'
import { saveTip, tipSeen, type ReelsMode } from '../lib/routeReels'

const NAMES: [ReelsMode, string][] = [['ruta', 'En ruta'], ['libre', 'Libre']]

/** Lo que se ve el globo y lo que tarda en salir, para que dé tiempo a mirar la página */
const TIP_MS = 3000, WAIT_MS = 600
/** El pico del globo, bajo «Libre»: su sitio depende de lo que ocupe el nivel */
const aim = (el: HTMLElement | null) => {
  const b = document.querySelector('.feed-tabs button:last-child')?.getBoundingClientRect()
  if (el && b) el.style.setProperty('--at', `${Math.min(el.offsetWidth - 24, b.x + b.width / 2 - el.offsetLeft)}px`)
}
/** La primera vez que se ve «En ruta», un globo bajo las pestañas explica la otra y se va solo. Si hay una ventana encima o la barra de hoy se está despidiendo (DayGoal), espera. */
function ReelsTip() {
  const [on, setOn] = useState(false), [over, setOver] = useState(tipSeen)
  useEffect(() => {
    if (over) return
    const t = on ? setTimeout(() => setOver(true), TIP_MS) : setInterval(() => { if (!document.querySelector('[aria-modal="true"], .day-goal.goal-done')) { saveTip(); setOn(true) } }, WAIT_MS)
    return () => { clearTimeout(t); clearInterval(t) }
  }, [on, over])
  return <div role="status">{on && !over && <p className="feed-tip" ref={aim}>Estás en ruta. Cambia a <b>Libre</b> si quieres ver de todo</p>}</div>
}

/** El nivel y las dos pestañas de los Reels. La de la Ruta lleva siempre, también en «Libre», lo que se ha hecho de la carta que toca, con el mismo círculo verde que su marco en el mapa. Al lado, los chips que filtran «Libre»; toda la fila se desliza en horizontal */
export function ReelsTabs({ mode, seen, onChoose, picked, onPick, onLevel, done, total }: { /** Abre el camino de niveles */ onLevel: () => void; /** Chips elegidos */ picked: ReelFilter[]; onPick: (id: ReelFilter) => void; mode: ReelsMode; /** Se están viendo */ seen: boolean; onChoose: (mode: ReelsMode) => void; done: number; total: number }) {
  const row = useRef<HTMLDivElement>(null), touched = useRef<ReelFilter>(undefined)
  // Al pasar a «Libre» las pestañas encogen: el chip que se ha tocado se queda a la vista. Y al volver a «En ruta», la fila vuelve al principio
  useLayoutEffect(() => {
    const el = row.current!, chip = touched.current && el.querySelector<HTMLElement>(`[data-chip=${touched.current}]`)
    touched.current = undefined
    if (!chip) { if (mode === 'ruta') el.scrollTo({ left: 0, behavior: 'smooth' }); return }
    const a = chip.getBoundingClientRect(), b = el.getBoundingClientRect(), room = 56
    const by = a.left < b.left + room ? a.left - b.left - room : a.right > b.right - room ? a.right - b.right + room : 0
    if (by) el.scrollBy({ left: by, behavior: 'smooth' })
  }, [mode, picked])
  return (<>
    <div className="feed-top" ref={row}>
    <LevelChip onClick={onLevel} />
    <div className="feed-tabs" role="group" aria-label="Qué reels ver">
      {NAMES.map(([id, name]) => {
        const on = id === mode, ring = id === 'ruta' && total > 0
        return (
          <button key={id} className={on ? 'on' : ''} aria-pressed={on} onClick={() => onChoose(id)}>
            {ring && <svg viewBox="0 0 20 20" role="img" aria-label={`${done} de ${total} hechas`}><circle cx="10" cy="10" r="7.5" />{done > 0 && <circle className="ring-done" cx="10" cy="10" r="7.5" style={{ strokeDashoffset: 47.2 * (1 - done / total) }} />}</svg>}
            <span>{name}</span>
          </button>
        )
      })}
    </div>
    <div className="feed-chips" role="group" aria-label="Ver solo">
      {reelFilters().map(({ id, name }) => <button key={id} data-chip={id} className={picked.includes(id) ? 'on' : ''} aria-pressed={picked.includes(id)} onClick={() => { touched.current = id; onPick(id) }}>{name}</button>)}
    </div>
    </div>
    {seen && mode === 'ruta' && <ReelsTip />}
  </>)
}
