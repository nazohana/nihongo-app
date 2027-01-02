import { useEffect, useRef, useState } from 'react'
import { reelScene } from '../lib/animos'
import { answerSurvey, DIFFICULTY, openSurvey, THANKS, type Difficulty } from '../lib/opinion'
import { Animo } from './Animo'

/** Lo que se ve lo contestado antes de pasar solo al siguiente, en ms */
const SAID_MS = 2600

/** Reel que pregunta si las preguntas son fáciles o difíciles, cuando las últimas respuestas lo dicen (lib/difficulty.ts). Se puede pasar de largo. Tras un test, lo mismo en una ventana: components/Daijobu.tsx */
export function HowHard({ on, onSay, onEnd }: { /** Es el reel que se ve */ on: boolean; onSay: () => void; onEnd: () => void }) {
  const [scene] = useState(() => reelScene(true, false)), [said, setSaid] = useState<Difficulty>()
  const at = useRef(0)
  useEffect(() => { if (on && !at.current) at.current = openSurvey() }, [on])
  useEffect(() => {
    if (!said) return
    const t = setTimeout(onEnd, SAID_MS)
    return () => clearTimeout(t)
  }, [said])
  const say = (x: Difficulty) => { if (said) return; answerSurvey(at.current, x); setSaid(x); onSay() }
  const thanks = said && THANKS[said]
  return (
    <section className="more-like" aria-label="Qué tal la dificultad">
      <Animo scene={scene} loops={2} quiet={!on} />
      <div role="status">
        <h2>{thanks ? thanks.title : '¿Qué tal estas preguntas?'}</h2>
        <p>{thanks ? thanks.text : 'Las ajustamos a ti con lo que nos digas.'}</p>
      </div>
      <div className="more-like-btns row" inert={!!said} style={said && { visibility: 'hidden' }}>
        {DIFFICULTY.map((d) => <button key={d.id} className="btn" onClick={() => say(d.id)}>{d.label}</button>)}
      </div>
    </section>
  )
}
