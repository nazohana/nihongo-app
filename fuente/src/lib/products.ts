/** Fichas de los productos que se venden en más de un sitio: la tienda y las gangas de la portada. */
import { PRICES } from '../data/shop'
import { PIECES } from './badges'
import { boostKey, boostStart, nextBoost, pieceOffers, protectorKey, type Boost, type Product } from './pearls'

/** `note`: lo que dice la tarjeta debajo del título */
export type Item = Product & { note: string }

export const TIMES: Record<Boost, string> = { 2: 'doble', 3: 'triple' }

export const pieceProduct = ({ week, n, key, price }: ReturnType<typeof pieceOffers>[number]): Item => ({
  key, price, puzzle: { week, n }, title: `Pieza ${n} de ${PIECES}`, note: n === PIECES ? 'Completa el puzzle' : `Te quedas con ${n} de ${PIECES}`,
  text: n === PIECES ? 'La última pieza del puzzle de esta semana. Con ella te llevas también el avatar.' : 'La siguiente pieza del puzzle de esta semana. No cuenta como día de estudio.',
  thanks: n === PIECES ? '¡Puzzle completo! El avatar de la semana ya es tuyo.' : `Ya tienes ${n} de las ${PIECES} piezas.`,
})

export const boostProduct = (n: Boost, day = nextBoost()): Item => ({
  key: boostKey(n, day), price: PRICES[`x${n}`], img: `./shop/x${n}.webp`, title: `X${n} en experiencia durante 24 h`, note: `El ${TIMES[n]} en todos los tests`,
  text: `Todos los tests te darán el ${TIMES[n]} de experiencia durante 24 horas. No empieza ahora: se activa ${boostStart(day)}.`,
  thanks: `Se activa ${boostStart(day)} y dura 24 horas.`,
})

export const protectorProduct = (): Item => ({
  key: protectorKey(), price: PRICES.streak, img: './shop/protector.webp', title: 'Protector de racha', note: 'Puedes guardar varios',
  text: 'Mantiene tu racha un día que no estudies. Se gasta solo y no caduca.', thanks: 'Se usará solo el día que no estudies. Lo verás en tu calendario de racha.',
})
