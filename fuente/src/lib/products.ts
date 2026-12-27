/** Fichas de los productos que se venden en más de un sitio: la tienda y las gangas de la portada. */
import { PRICES, type Food } from '../data/shop'
import { moodImg } from '../data/spirits'
import { PIECES } from './badges'
import { boostKey, boostStart, nextBoost, pieceOffers, protectorKey, type Boost, type Product } from './pearls'
import { careAfter, careOf, FEAST_DAYS, foodImg, foodKey } from './spirits'
import type { State } from './store'

/** `note`: lo que dice la tarjeta debajo del título */
export type Item = Product & { note: string }

export const TIMES: Record<Boost, string> = { 2: 'doble', 3: 'triple' }

export const pieceProduct = ({ week, n, key, price }: ReturnType<typeof pieceOffers>[number]): Item => ({
  key, price, puzzle: { week, n }, title: `Pieza mística ${n} de ${PIECES}`, note: n === PIECES ? 'Completa la piedra' : `Te quedas con ${n} de ${PIECES}`,
  text: n === PIECES ? 'La última pieza mística de esta semana. Con ella invocas a tu espíritu.' : 'La siguiente pieza mística de esta semana. No cuenta como día de estudio.',
  thanks: n === PIECES ? '¡La piedra está completa! Algo se mueve dentro…' : `Ya tienes ${n} de las ${PIECES} piezas místicas.`,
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

/** Comida para el espíritu que acompaña. Al comprarla se la come él solo; si no tiene hambre, se guarda. */
export function foodProduct(f: Food, s: State, today?: string): Item {
  const now = careOf(s, today), after = careAfter(s, f.id, today), left = after?.hunger ?? 0
  const note = f.kind ? `Lo alimenta ${f.days === 1 ? '1 día' : `${f.days} días`}` : 'Lo cura del todo'
  return {
    key: foodKey(f.id), price: f.price, title: f.name, note, img: foodImg(f.id), after: after?.art && moodImg(after.art, after.mood), done: '¡Ñam, ñam!',
    text: f.kind ? `${note} aunque no practiques. Se la come solo cuando tiene hambre; mientras tanto se guarda y no caduca.` : `Le quita toda el hambre y la tristeza, y lo deja muy contento ${FEAST_DAYS} días aunque no practiques.`,
    ...(!f.kind ? { thanks: 'Tu espíritu está muy contento.' }
      : !now?.hunger ? { thanks: 'Tu espíritu no tiene hambre ahora: se guarda para el día que no practiques.', done: '¡Guardado!' }
        : { thanks: left ? `Tu espíritu se lo ha comido, pero aún tiene hambre de ${left === 1 ? '1 día' : `${left} días`}.` : 'Tu espíritu ya no tiene hambre.' }),
  }
}
