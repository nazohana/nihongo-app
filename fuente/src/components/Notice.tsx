import type { ReactNode } from 'react'
import { useStore } from '../lib/store'
import { Face } from './Face'
import './stone.css'
import './notice.css'

/** Tarjeta de aviso, en el mismo pergamino que la carta del espíritu en Perfil: icono (de public/icons) junto al título, el texto debajo a todo el ancho y la cara de quien acompaña en la esquina de abajo a la derecha. `info`: informa, y está pensativo; si no, avisa, y está agotado. Los botones van en `.btn-row`. */
export function Notice({ title, icon, info, className = '', children }: { title: ReactNode; icon: string; info?: boolean; className?: string; children: ReactNode }) {
  const photo = useStore((s) => s.photo)
  return (
    <aside className={`notice ${className}`}>
      <img className="notice-icon" src={`./icons/${icon}.webp`} alt="" />
      <h2>{title}</h2>
      {children}
      <span className="notice-face" aria-hidden><Face photo={photo} mood={info ? 'receloso' : 'enfermo'} near /></span>
    </aside>
  )
}
