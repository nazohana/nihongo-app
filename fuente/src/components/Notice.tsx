import type { ReactNode } from 'react'
import './notice.css'

/** Tarjeta de aviso, con su icono en un saliente redondo. `info`: informa, en azul y con una «i»; si no, avisa, en rosa y con una exclamación (scripts/icono_exclamacion.py). Los botones van en `.btn-row`. */
export const Notice = ({ title, info, icon, className = '', children }: { title: ReactNode; info?: boolean; /** Otro icono en el saliente */ icon?: string; className?: string; children: ReactNode }) => (
  <aside className={`notice ${info ? 'notice-info' : ''} ${className}`}>
    <svg className="notice-mark" viewBox="0 0 76 60" width="76" height="60" aria-hidden>
      <path className="notice-bump" d="M0 38.75C7 38.75 9 36 10.5 30A28 28 0 0 1 65.5 30C67 36 69 38.75 76 38.75V44H0Z" />
      <path className="notice-line" d="M0 38.75C7 38.75 9 36 10.5 30A28 28 0 0 1 65.5 30C67 36 69 38.75 76 38.75" />
      <image href={`./icons/${icon ?? (info ? 'informacion' : 'exclamacion')}.webp`} x="16" y="13" width="44" height="44" />
    </svg>
    <h2>{title}</h2>
    {children}
  </aside>
)
