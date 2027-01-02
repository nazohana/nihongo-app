import { useEffect, useState } from 'react'
import { reelScene } from '../lib/animos'
import { AREA_NAME, askedAbout, type Area, type Skill } from '../lib/skills'
import { update } from '../lib/store'
import { Animo } from './Animo'

/** Lo que se ve lo contestado antes de pasar solo al siguiente, en ms */
const SAID_MS = 1800

/** Reel que sale tras varias preguntas de un área: si se quieren más, sube hasta su tope; si no, vuelve al reparto normal (lib/skills.ts). No es una pregunta: ni da experiencia ni cuenta para las 10, y se puede pasar de largo. */
export function MoreLike({ area, on, onTaste, onEnd }: { area: Area; /** Es el reel que se ve */ on: boolean; onTaste: () => void; onEnd: () => void }) {
  const [scene] = useState(() => reelScene(true, false)), [taste, setTaste] = useState<Skill['taste']>()
  // Al verla ya cuenta como preguntada, aunque se pase de largo
  useEffect(() => { if (on && !taste) update((s) => { s.skills = askedAbout(s.skills, area) }) }, [on])
  useEffect(() => {
    if (!taste) return
    const t = setTimeout(onEnd, SAID_MS)
    return () => clearTimeout(t)
  }, [taste])
  const say = (x: 'mas' | 'normal') => { if (taste) return; update((s) => { s.skills = askedAbout(s.skills, area, x) }); setTaste(x); onTaste() }
  return (
    <section className="more-like" aria-label="Qué quieres ver">
      <Animo scene={scene} loops={2} quiet={!on} />
      <div>
        <p className="pill-over"><span>{AREA_NAME[area]}</span></p>
        <h2 role="status">{taste === 'mas' ? '¡Marchando más como esta!' : taste ? 'Hecho, habrá de todo un poco' : '¿Quieres seguir viendo preguntas como esta?'}</h2>
      </div>
      <div className="more-like-btns" inert={!!taste} style={taste && { visibility: 'hidden' }}>
        <button className="btn" onClick={() => say('mas')}>Sí, sigue así</button>
        <button className="btn secondary" onClick={() => say('normal')}>No tantas</button>
      </div>
    </section>
  )
}
