import type { ReactNode } from 'react'
import './stone.css'
import './notice.css'

/** Tarjeta de aviso, en el mismo pergamino que la carta del espíritu en Perfil: icono (de public/icons) junto al título y el texto debajo, a todo el ancho. Los botones van en `.btn-row`. */
export const Notice = ({ title, icon, children }: { title: ReactNode; icon: string; children: ReactNode }) => (
  <aside className="notice">
    <img className="notice-icon" src={`./icons/${icon}.webp`} alt="" />
    <h2>{title}</h2>
    {children}
  </aside>
)
