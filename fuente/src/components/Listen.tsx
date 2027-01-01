import { useEffect, useState, type ReactNode } from 'react'
import { useSounding } from '../lib/sounding'
import { Icon } from './ui'
import './listen.css'

/** Los botones de escuchar de las preguntas: «Escuchar», grande y redondo, y a su lado la tortuga para oírlo lento. El que suena se queda hundido hasta que acaba; si suena solo al llegar, el grande.
 *  `of`: lo que suena, tal como se le pasa a speak, speakLines, playClip o playParts. Debajo, en texto, lo que se le pase (`children`) */
export function Listen({ of, onPlay, onSlow, children }: { of: unknown[]; onPlay: () => void; onSlow: () => void; children?: ReactNode }) {
  const on = useSounding(...of)
  const [slow, setSlow] = useState(false)
  useEffect(() => { if (!on) setSlow(false) }, [on])
  return (
    <div className="listen">
      <div className="listen-duo">
        <button className={`listen-btn listen-play ${on && !slow ? 'down' : ''}`} onClick={() => { setSlow(false); onPlay() }}><span className="listen-cap"><Icon name="audio-amarillo" size={34} /><span>Escuchar</span></span></button>
        <button className={`listen-btn listen-slow ${on && slow ? 'down' : ''}`} onClick={() => { setSlow(true); onSlow() }} aria-label="Escuchar lento"><span className="listen-cap"><img src="./icons/tortuga.webp" alt="" draggable={false} /></span></button>
      </div>
      {children && <div className="listen-links">{children}</div>}
    </div>
  )
}
