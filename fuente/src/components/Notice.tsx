import type { ReactNode } from 'react'
import { useStore } from '../lib/store'
import { Face } from './Face'
import './stone.css'
import './notice.css'

/** Tarjeta de aviso, en el mismo pergamino que la carta del espíritu en Perfil, con la cara de quien acompaña en un círculo que pisa el borde de abajo. `info`: informa, y está pensativo; si no, avisa, y está agotado. Los botones van en `.btn-row`. */
export function Notice({ title, info, className = '', children }: { title: ReactNode; info?: boolean; className?: string; children: ReactNode }) {
  const photo = useStore((s) => s.photo)
  return (
    <aside className={`notice ${className}`}>
      <h2>{title}</h2>
      {children}
      <span className="notice-face" aria-hidden><Face photo={photo} mood={info ? 'receloso' : 'enfermo'} near /></span>
    </aside>
  )
}
