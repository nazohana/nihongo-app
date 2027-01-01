import { useState, type CSSProperties } from 'react'
import { faceOf } from '../data/faces'
import { bodyImg, looseImg, SPIRIT_BG, type Mood, type SpiritArt } from '../data/spirits'
import type { Tier } from '../lib/badges'
import { photoImg } from '../lib/photo'
import { spiritOf } from '../lib/spirits'

/** Hueco de cada marco, en partes de su ancho: la cara se ve igual de grande en todos los materiales */
const HOLE: Partial<Record<Tier, number>> = { bronce: .74, oro: .675, diamante: .645, platino: .56, leyenda: .52 }
/** Lo que mide el dibujo dentro del marco (.medal-art) */
const ART = .84
/** Lo que mide el círculo dentro del dibujo suelto de un espíritu (scripts/espiritus_sueltos.py) */
const LOOSE = .55

type Props = { photo?: string; tier?: Tier; mood?: Mood; /** El hueco, si no es el de ese material */ hole?: number }

/**
 * La foto de alguien. Con tier, dentro de ese marco (.medal); sin él, en un círculo.
 * Un espíritu no cabe en el círculo: su dibujo va suelto por encima del marco y solo queda detrás lo que ya viene recortado. mood: su ánimo.
 */
export function Face(props: Props) {
  const art = spiritOf(props.photo)?.art
  return art ? <Loose key={art} art={art} tier={props.tier} mood={props.mood} hole={props.hole} /> : <Flat {...props} />
}

function Loose({ art, tier, mood, hole }: Omit<Props, 'photo'> & { art: SpiritArt }) {
  const src = looseImg(art, mood)
  // Si no se carga, se pide otra vez
  const [again, setAgain] = useState('')
  const size = (tier ? hole ?? HOLE[tier] ?? .64 : 1) / LOOSE * 100
  const img = <img className="face-loose" src={again === src ? `${src}?otra` : src} alt="" loading="lazy" draggable={false} onError={() => setAgain(src)} style={{ width: `${size}%`, left: `${50 - size / 2}%`, top: `${50 - size / 2}%` }} />
  const back = { background: SPIRIT_BG[art] }
  return tier ? <><span className="face medal-art" style={back} />{img}</> : <span className="face is-loose" style={back}>{img}</span>
}

/** El espíritu de cuerpo entero y sin círculo, como al salir de la piedra: para el momento en que se consigue. Sin dibujo propio, su foto */
export function SpiritBody({ photo }: { photo: string }) {
  const art = spiritOf(photo)?.art
  return art ? <span className="spirit-body"><img src={bodyImg(art)} alt="" draggable={false} /></span> : <span className="spirit-big"><Face photo={photo} /></span>
}

/** Las leyendas y lo que no tiene una cara por ánimo: el dibujo se amplía para que la cara quede centrada */
function Flat({ photo, tier }: Props) {
  const src = photoImg(photo)
  // Si un dibujo no se carga, se pide otra vez; si tampoco, sale el gato, para que el círculo nunca quede vacío
  const [failed, setFailed] = useState({ src, n: 0 })
  const n = failed.src === src ? failed.n : 0
  const shown = [src, src, photoImg(), './avatar/neko.webp'][n]
  const [x, y, d] = faceOf(shown.slice(2, -5))
  const size = (tier ? (HOLE[tier] ?? .64) / ART : 1) / d
  const style: CSSProperties = { width: `${size * 100}%`, left: `${50 - x * size * 100}%`, top: `${50 - y * size * 100}%` }
  return <span className={`face ${tier ? 'medal-art' : ''}`}><img src={n === 1 ? `${shown}?otra` : shown} alt="" loading="lazy" draggable={false} style={style} onError={() => n < 3 && setFailed({ src, n: n + 1 })} /></span>
}
