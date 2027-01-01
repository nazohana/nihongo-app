import type { CSSProperties } from 'react'
import './boost.css'

/** Lo que se mueve en la barra de nivel con un X2 o un X3 activo: flechas blancas que avanzan en bucle por lo lleno y se van viendo más al acercarse a su final. El color de la barra y la animación están en boost.css. */
export function BoostFx() {
  return <span className="boost-fx" aria-hidden><i /></span>
}

/** El tope del final del progreso (`at`, de 0 a 1), algo más alto que la barra: se ilumina cada poco y suelta chispitas por arriba y por abajo. Va junto a la barra, no dentro, porque ella recorta lo que se sale. */
export function BoostTip({ at }: { at: number }) {
  return <span className="boost-tip" style={{ '--tip': at } as CSSProperties} aria-hidden><i /><i /><i /><i /><i /><i /></span>
}
