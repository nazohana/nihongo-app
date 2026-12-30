import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { rivalHits } from '../lib/duels'
import { DEFAULT_NAME, useStore } from '../lib/store'
import { Clouds } from './Clouds'
import { Face } from './Face'
import { duelTints } from './Versus'
import './duel-bar.css'

/** Hasta dónde puede llegar uno de los dos, en %: al otro siempre le queda un trozo */
const MOST = 86

/**
 * Quién va ganando, encima de las preguntas de un duelo: una barra a medias entre los dos, como las de vida de los juegos de lucha. Quien lleva más aciertos se come el sitio del otro.
 * Solo sale si el rival ya ha hecho su test (`Duel.theirs`): se comparan los aciertos de los dos tras las mismas preguntas.
 */
export function DuelBar({ id, hits, answered, total }: { id: string; hits: number; answered: number; total: number }) {
  const duel = useStore((s) => s.duels[id]), photo = useStore((s) => s.photo), me = useStore((s) => s.name) || DEFAULT_NAME
  const theirs = duel?.theirs, rival = duel?.rival
  const run = useMemo(() => (theirs ? rivalHits(id, theirs, total) : null), [id, theirs?.correct, theirs?.total, total])
  // Si el rival acaba su test mientras se hace este, la barra sale con la siguiente respuesta y no mueve lo que se está tocando
  const [on, setOn] = useState(!!run)
  useEffect(() => { if (run) setOn(true) }, [answered])
  if (!run || !on || !rival) return null
  const his = run[Math.min(answered, total)], lead = hits - his
  const share = 50 + Math.max(-1, Math.min(1, lead / Math.max(3, total / 2))) * (MOST - 50)
  const [left, right] = duelTints(photo, rival.photo)
  const state = lead > 0 ? 'Vas ganando' : lead < 0 ? `Va ganando ${rival.name}` : 'Vais empatados'
  return (
    <div className={`duel-bar ${lead > 0 ? 'left-leads' : lead < 0 ? 'right-leads' : ''}`} role="img" aria-label={`${state}: ${hits} a ${his}`}
      style={{ '--tint-l': left, '--tint-r': right, '--share': `${share}%` } as CSSProperties}>
      <span className="duel-bar-who who-left"><Face photo={photo} near /><Clouds photo={photo} /></span>
      <div className="duel-bar-mid">
        <div className="duel-bar-life">
          <span className="life-right"><i /></span>
          <span className="life-left"><i /></span>
          <span className="life-edge" key={lead} />
          <b className="hits-left" key={`l${hits}`}>{hits}</b><b className="hits-right" key={`r${his}`}>{his}</b>
        </div>
        <div className="duel-bar-names"><bdi>{me}</bdi><bdi>{rival.name}</bdi></div>
      </div>
      <span className="duel-bar-who who-right"><Face photo={rival.photo} near /><Clouds photo={rival.photo} /></span>
    </div>
  )
}
