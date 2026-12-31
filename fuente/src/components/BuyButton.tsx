import type { ReactNode } from 'react'
import { balance } from '../lib/pearls'
import { useStore } from '../lib/store'
import { showSnack } from './Snackbar'

/** Por qué no se puede pagar ese precio, si faltan perlas */
export function useShort(price: number) {
  const left = price - useStore((s) => balance(s.pearls))
  return left > 0 ? `No tienes suficientes perlas: te ${left === 1 ? 'falta' : 'faltan'} ${left.toLocaleString('es-ES')}.` : undefined
}
/** Botón de comprar. `why`: por qué no se puede comprar; sale desactivado, y al tocarlo lo dice en un aviso, arriba (shop.css) */
export const BuyButton = ({ why, paid, onBuy, children }: { why?: string; /** Recién pagado, mientras acaba su animación */ paid?: boolean; onBuy: () => void; children: ReactNode }) => (
  <button className={`btn primary wide buy-btn ${paid ? 'paid' : ''}`} disabled={paid} aria-disabled={!!why} onClick={() => (why ? showSnack({ text: why }) : onBuy())}>{children}</button>
)
