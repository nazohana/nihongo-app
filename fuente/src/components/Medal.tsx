import type { CSSProperties, ReactNode } from 'react'
import { SPIRIT_BG } from '../data/spirits'

/** Productos con dibujo sin fondo: cuál es y el color de su círculo, de los de los espíritus. Los -suelto salen de scripts/productos.py y protector.py */
const LOOSE = {
  pieza: ['./spirits/pieza.webp', '#628f94'], onigiri: ['./spirits/comida/onigiri.webp', '#709192'], dango: ['./spirits/comida/dango.webp', '#d29588'],
  x2: ['./shop/x2.webp', '#d3b177'], x3: ['./shop/x3.webp', '#cfa54b'], protector: ['./shop/protector-suelto.webp', '#7e9e92'], bolsa: ['./shop/bolsa-suelto.webp', '#7e9e92'],
  'examen-n5': ['./shop/examen-n5-suelto.webp', '#c57963'], 'examen-n4': ['./shop/examen-n4-suelto.webp', '#cfa54b'],
} as const
export type LooseId = keyof typeof LOOSE

/** Lo que llevan todas las tarjetas de la tienda, igual para espíritus y productos: un círculo sobre su color. Nunca se animan (usuario, 2026-12-31). */
export const Medal = ({ color, pic, children }: { color: string; /** Una ilustración con su fondo: recortada en el círculo */ pic?: boolean; children: ReactNode }) => (
  <span className={`shop-medal ${pic ? 'is-pic' : ''}`} style={{ '--c': color } as CSSProperties}><span>{children}</span></span>
)
export const LooseMedal = ({ id }: { id: LooseId }) => <Medal color={LOOSE[id][1]}><img className="medal-loose" src={LOOSE[id][0]} alt="" draggable={false} /></Medal>
/** El mismo dibujo en su ventana de compra, más grande y sin el color de detrás */
export const LooseBig = ({ id }: { id: LooseId }) => <span className="spirit-big" style={{ background: LOOSE[id][1] }}><img className="medal-loose" src={LOOSE[id][0]} alt="" draggable={false} /></span>

const TONES = [...new Set(Object.values(SPIRIT_BG))]
/** Canciones, historietas, talleres y promociones: a cada uno le toca siempre el mismo color */
export const PicMedal = ({ img }: { img: string }) => <Medal pic color={TONES[[...img].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7) % TONES.length]}><img src={img} alt="" loading="lazy" draggable={false} /></Medal>
