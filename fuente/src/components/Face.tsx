import { useState, type CSSProperties } from 'react'
import { faceOf, nearFace } from '../data/faces'
import type { Mood } from '../data/spirits'
import { faceImg } from '../lib/spirits'
import type { Tier } from '../lib/badges'
import { photoImg } from '../lib/photo'

/** Hueco de cada marco, en partes de su ancho: la cara se ve igual de grande en todos los materiales */
const HOLE: Partial<Record<Tier, number>> = { bronce: .74, oro: .675, diamante: .645, platino: .56, leyenda: .52 }
/** Lo que mide el dibujo dentro del marco (.medal-art) */
const ART = .84

/** La foto de alguien, ampliada para que la cara quede centrada: con tier, dentro de ese marco (.medal); sin él, en un círculo. mood: la cara de su ánimo, si la tiene dibujada. near: un espíritu se ve más cerca, centrado en su cara, y no entero. */
export function Face({ photo, tier, mood, near }: { photo?: string; tier?: Tier; mood?: Mood; near?: boolean }) {
  const src = (mood && faceImg(photo, mood)) || photoImg(photo)
  // Si un dibujo no se carga, se pide otra vez; si tampoco, sale el gato, para que el círculo nunca quede vacío
  const [failed, setFailed] = useState({ src, n: 0 })
  const n = failed.src === src ? failed.n : 0
  const shown = [src, src, photoImg(), './avatar/neko.webp'][n]
  const [x, y, d] = (near ? nearFace : faceOf)(shown.slice(2, -5))
  const size = (tier ? (HOLE[tier] ?? .64) / ART : 1) / d
  const style: CSSProperties = { width: `${size * 100}%`, left: `${50 - x * size * 100}%`, top: `${50 - y * size * 100}%` }
  return <span className={`face ${tier ? 'medal-art' : ''}`}><img src={n === 1 ? `${shown}?otra` : shown} alt="" loading="lazy" draggable={false} style={style} onError={() => n < 3 && setFailed({ src, n: n + 1 })} /></span>
}
