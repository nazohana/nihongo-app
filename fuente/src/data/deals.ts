/**
 * Gangas de la tienda (el módulo de la portada, components/Deals.tsx). Aquí se fija lo que se quiera a mano; el resto lo decide lib/deals.ts.
 */
/** Un producto que puede ser ganga. Cada uno se describe en PRODUCTS, en lib/deals.ts */
export type DealId = 'comida' | 'x2' | 'x3' | 'pieza' | 'protector'

/**
 * Gangas elegidas a mano: lunes de la semana → sus productos, en orden, con el descuento en %. Sin descuento, el de DEAL_OFF.
 * La semana que esté aquí es igual para todo el mundo; las demás las elige el algoritmo para cada persona. Ejemplo:
 *   '2027-01-04': [{ id: 'x3', off: 60 }, { id: 'pieza' }, { id: 'protector', off: 30 }],
 * Las perlas de cada día van siempre las primeras, aparte de estas.
 */
export const WEEK_DEALS: Record<string, { id: DealId; off?: number }[]> = {}

/** Descuento en % sobre el precio de la tienda (PRICES): el normal y el de quien más lo necesita */
export const DEAL_OFF: Record<DealId, { normal: number; need: number }> = {
  comida: { normal: 50, need: 50 },
  x2: { normal: 50, need: 70 },
  x3: { normal: 30, need: 50 },
  pieza: { normal: 20, need: 50 },
  protector: { normal: 20, need: 50 },
}
/** Cuántas gangas hay, sin contar las perlas de cada día */
export const DEALS = 3
/** Perlas gratis que se recogen una vez al día */
export const DAILY_PEARLS = 5
