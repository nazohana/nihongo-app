/**
 * Invitar a un amigo: los dos ganan INVITE_PEARLS perlas. No hay servidor, así que el aviso de que el amigo ha entrado viaja en un código:
 *   1. Quien invita comparte su enlace (?amigo=<código>) o su código, de 6 letras: su identificador y una de control.
 *   2. El amigo, si estrena la app, recibe sus perlas y un código de vuelta, de 8: el suyo y tres que solo cuadran con quien le invitó.
 *   3. Quien invitó lo escribe en Perfil y recibe las suyas, una vez por amigo y hasta INVITE_MAX amigos.
 * Sin servidor se puede hacer trampa (por ejemplo, con otro navegador): el tope limita cuánto. Con cuentas (cuentas-usuario) el paso 3 podría ser automático.
 * Todo va en State.pearls (ver sus claves en pearls.ts), así que se une solo al sincronizar.
 */
import { getState, notifyTestRecorded, update, type State } from './store'

export const INVITE_PEARLS = 50, INVITE_MAX = 10

type Ledger = State['pearls']
const ME = 'invitacion/yo/', BY = 'invitacion/de/', FRIEND = 'invitacion/amigo/', WELCOME = 'invitacion/bienvenida'
const PARAM = 'amigo'
/** Sin I, O, 0 ni 1, que se confunden */
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const ID = 5, BACK = 3
const after = (p: Ledger, pre: string) => Object.keys(p).filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length)).sort()

/** Letras de control de un texto (FNV-1a): detectan erratas y códigos de otra persona; no son un secreto. */
function check(text: string, n: number) {
  let h = 0x811c9dc5
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193)
  h ^= h >>> 15
  return Array.from({ length: n }, (_, i) => ABC[(h >>> (i * 5)) & 31]).join('')
}
const clean = (text: string) => text.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, '')
/** Como se enseña: en dos grupos, separados por un guion */
export const pretty = (code: string) => `${code.slice(0, code.length / 2)}-${code.slice(code.length / 2)}`
const codeOf = (id: string) => id + check(id, 1)
/** Identificador de un código de invitación, si está bien escrito */
function inviterOf(text: string) {
  const code = clean(text), id = code.slice(0, ID)
  return code.length === ID + 1 && code === codeOf(id) ? id : null
}

function save(entries: Ledger) {
  update((s) => { Object.assign(s.pearls, entries) })
  queueMicrotask(notifyTestRecorded)
}

/** Crea el identificador, al azar, la primera vez que hace falta. Si dos dispositivos crearon uno cada uno, al sincronizar valen los dos y se enseña siempre el mismo. */
export function ensureId() {
  const mine = after(getState().pearls, ME)
  if (mine.length) return mine[0]
  const id = [...crypto.getRandomValues(new Uint8Array(ID))].map((b) => ABC[b & 31]).join('')
  save({ [ME + id]: 0 })
  return id
}

/** Lo que enseña Perfil */
export function inviteInfo(p: Ledger) {
  const id = after(p, ME)[0]
  const by = after(p, BY)[0]
  return {
    /** Código para invitar */
    code: id ? codeOf(id) : '',
    friends: after(p, FRIEND).length,
    /** Código para devolver a quien me invitó */
    back: by ? backCode(by) : '',
  }
}
export const inviteUrl = (app: string, code: string) => `${app}?${PARAM}=${code}`
function backCode(by: string) {
  const [from, me] = by.split('/')
  return me + check(`${from}>${me}`, BACK)
}

export type Redeemed = 'bienvenida' | 'amigo' | 'propio' | 'repetido' | 'tarde' | 'tope' | 'mal'
/** Qué pasaría con ese código. De quien estrena la app solo se admite su primer día de estudio. */
export function checkCode(text: string, { pearls, days }: Pick<State, 'pearls' | 'days'> = getState()): Redeemed {
  const mine = after(pearls, ME), from = inviterOf(text)
  if (from) {
    if (mine.includes(from)) return 'propio'
    if (WELCOME in pearls) return 'repetido'
    return days.length > 1 ? 'tarde' : 'bienvenida'
  }
  const code = clean(text), friend = code.slice(0, ID)
  if (code.length !== ID + BACK || !mine.some((id) => code === friend + check(`${id}>${friend}`, BACK))) return 'mal'
  if (mine.includes(friend)) return 'propio'
  if (FRIEND + friend in pearls) return 'repetido'
  return after(pearls, FRIEND).length >= INVITE_MAX ? 'tope' : 'amigo'
}
/** Canjea un código, sea el de quien me invita o el que me devuelve un amigo. */
export function redeemCode(text: string): Redeemed {
  const result = checkCode(text)
  if (result === 'bienvenida') save({ [`${BY}${inviterOf(text)}/${ensureId()}`]: 0, [WELCOME]: INVITE_PEARLS })
  if (result === 'amigo') save({ [FRIEND + clean(text).slice(0, ID)]: INVITE_PEARLS })
  return result
}

/** El código del enlace con el que se ha abierto la app. Sigue en la dirección hasta que se cierra su ventana, por si la página se recarga. */
export function linkCode() {
  const code = new URLSearchParams(location.search).get(PARAM)
  return code && inviterOf(code) ? clean(code) : null
}
export const clearLink = () => history.replaceState(history.state, '', location.pathname)

/** iPhone o iPad en el navegador: la app instalada empieza vacía, así que las perlas de aquí no llegarían a ella. */
export function mustInstall() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  return ios && !(navigator as { standalone?: boolean }).standalone && !matchMedia('(display-mode: standalone)').matches
}
