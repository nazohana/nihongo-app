import type { ReactNode } from 'react'
import { Icon } from './ui'
import './listen.css'

/** Los botones de escuchar de las preguntas: «Escuchar», grande y redondo, y a su lado la tortuga para oírlo lento. Debajo, en texto, lo que se le pase (`children`) */
export const Listen = ({ onPlay, onSlow, children }: { onPlay: () => void; onSlow: () => void; children?: ReactNode }) => (
  <div className="listen">
    <div className="listen-duo">
      <button className="listen-play" onClick={onPlay}><Icon name="audio-amarillo" size={34} /><span>Escuchar</span></button>
      <button className="listen-slow" onClick={onSlow} aria-label="Escuchar lento"><span aria-hidden>🐢</span></button>
    </div>
    {children && <div className="listen-links">{children}</div>}
  </div>
)
