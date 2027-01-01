import { useEffect, useState, type ReactNode } from 'react'
import type { SongClip } from '../lib/types'
import { getSettings } from '../lib/store'
import { playClip, stopClip } from '../lib/songAudio'
import { usePageActive } from './Pager'
import { Listen } from './Listen'

/** Botones para escuchar un fragmento de una canción; suena solo al llegar a la pregunta. */
export function ClipPlayer({ clip, done, children }: { clip: SongClip; done: boolean; children?: ReactNode }) {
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
      <Listen of={[clip]} onPlay={() => play()} onSlow={() => play(.7)}>{children}</Listen>
      {failed && <p className="muted">No se ha podido cargar el audio. Pulsa «Escuchar» otra vez.</p>}
    </>
  )
}
