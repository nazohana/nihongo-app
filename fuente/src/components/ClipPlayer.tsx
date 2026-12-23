import { useEffect, useState } from 'react'
import type { SongClip } from '../lib/types'
import { getSettings } from '../lib/store'
import { playClip, stopClip } from '../lib/songAudio'
import { usePageActive } from './Pager'
import { Icon } from './ui'

/** Botones para escuchar un fragmento de una canción; suena solo al llegar a la pregunta. */
export function ClipPlayer({ clip, done }: { clip: SongClip; done: boolean }) {
  const active = usePageActive()
  const [failed, setFailed] = useState(false)
  const play = (rate?: number) => playClip(clip, rate).then(() => setFailed(false), () => setFailed(true))
  useEffect(() => {
    if (!active || done || !getSettings().autoSpeak) return
    // Si el navegador no deja sonar sin un toque, queda el botón
    const t = setTimeout(() => { playClip(clip).catch(() => {}) }, 250)
    return () => clearTimeout(t)
  }, [clip, active, done])
  useEffect(() => (active ? stopClip : undefined), [active])
  return (
    <>
      <div className="listen">
        <button className="play" onClick={() => play()}><Icon name="audio" size={28} /> Escuchar</button>
        <button className="play slow" onClick={() => play(.7)}>🐢 Lento</button>
      </div>
      {failed && <p className="muted">No se ha podido cargar el audio. Pulsa «Escuchar» otra vez.</p>}
    </>
  )
}
