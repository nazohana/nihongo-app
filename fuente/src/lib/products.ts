/** Fichas de los productos que se venden en más de un sitio: la tienda y las gangas de la portada. */
import { PRICES, type Food } from '../data/shop'
import { moodImg, type SpiritKind } from '../data/spirits'
import { PIECES } from './badges'
import { boostJoy, boostKey, pieceOffers, protectorKey, type Boost, type Product } from './pearls'
import { careAfter, careOf, foodKey } from './spirits'
import type { State } from './store'
import type { LooseId } from '../components/Medal'

/** `note`: lo que dice la tarjeta de la tienda debajo del título */
export type Item = Product & { note?: string; /** Etiqueta encima del título */ kind?: SpiritKind }

export const TIMES: Record<Boost, string> = { 2: 'doble', 3: 'triple' }

export const pieceProduct = ({ week, n, key, price }: ReturnType<typeof pieceOffers>[number]): Item => ({
  key, price, puzzle: { week, n }, loose: 'pieza', title: 'Parte de piedra mística', note: 'Completa parte de tu piedra',
  text: n === PIECES ? 'La última pieza de esta semana: con ella invocas a tu espíritu.' : 'Una pieza más para la piedra de esta semana.',
  thanks: n === PIECES ? '¡La piedra está completa! Algo brilla dentro…' : `Ya tienes ${n} de las ${PIECES} piezas místicas.`,
})

export const boostProduct = (n: Boost): Item => ({
  key: boostKey(n), price: PRICES[`x${n}`], boost: n, loose: `x${n}`, title: `X${n} en experiencia durante 24 h`, note: `El ${TIMES[n]} en todos los tests`,
  text: `Todos los tests te darán el ${TIMES[n]} de experiencia durante 24 horas.`,
  thanks: boostJoy(n),
})

/** El protector de racha con el fuego en movimiento (scripts/protector.py); quieto, para quien pide menos animaciones */
export const SHIELD_ART = `./shop/protector${matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : '-fuego'}.webp`

export const protectorProduct = (): Item => ({
  key: protectorKey(), price: PRICES.streak, img: SHIELD_ART, loose: 'protector', title: 'Protector de racha', note: 'Puedes guardar varios',
  text: 'Mantiene tu racha un día que no estudies.', thanks: 'Se usará solo el día que no estudies. Lo verás en tu calendario de racha.',
})

/** Comida para el espíritu que acompaña. Al comprarla se la come él solo; si no tiene hambre, se guarda. */
export function foodProduct(f: Food, s: State, today?: string): Item {
  const now = careOf(s, today), after = careAfter(s, f.id, today), left = after?.hunger ?? 0
  return {
    key: foodKey(f.id), price: f.price, title: f.name, kind: f.kind, img: `./shop/${f.id}.webp`, loose: f.id as LooseId, after: after?.art && moodImg(after.art, after.mood), done: '¡Ñam, ñam!',
    text: 'Tu espíritu se lo come solo cuando tiene hambre.',
    ...(now?.hunger ? { thanks: left ? `Tu espíritu se lo ha comido, pero aún tiene hambre de ${left === 1 ? '1 día' : `${left} días`}.` : 'Tu espíritu ya no tiene hambre.' }
      : now && ['feliz', 'flipando'].includes(now.mood) ? { thanks: 'Tu espíritu no tiene hambre ahora: se guarda para el día que no practiques.', done: '¡Guardado!' }
        : { thanks: 'Tu espíritu está más feliz. Si hoy no practicas, ya tiene comida.' }),
  }
}
