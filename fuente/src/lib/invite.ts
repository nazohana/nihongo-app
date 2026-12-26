/**
 * Invitar a un amigo: los dos ganan INVITE_PEARLS perlas.
 *   1. Quien invita comparte invita.html?amigo=<código>, de 6 letras: su identificador y una de control.
 *   2. El amigo, si estrena la app, recibe sus perlas al contestar a la bienvenida, tras hacer o saltarse el test si se le ofrece
 *      (holdWelcome y takeWelcome). No necesita cuenta: si la crea después, pasan a ella con el resto de su progreso.
 *   3. Cuando el amigo entra en su cuenta, apunta en la nube quién le invitó, y quien invitó recibe las suyas al sincronizar
 *      (syncInvites, en account.ts): una vez por amigo y hasta INVITE_MAX amigos. Los dos necesitan cuenta.
 * iPhone y iPad: los enlaces se abren en Safari, que no comparte datos con la app instalada. La invitación pasa a la app en una
 * cookie: iOS copia las de Safari al añadirla a la pantalla de inicio (desde iOS 17.2).
 * Hasta la v127 el amigo devolvía otro enlace, ?gracias=<código>, de 8 letras: los ya enviados se siguen admitiendo.
 * Tope: los INVITE_MAX primeros amigos que crean su cuenta. Después, el enlace abre la app sin dar perlas a ninguno de los dos.
 * Se puede hacer trampa (por ejemplo, con otra cuenta): el tope limita cuánto.
 * Todo va en State.pearls (ver sus claves en pearls.ts), así que se une solo al sincronizar.
 */
import { isInstalled, isIos, mustInstall } from './install'
import { getState, markSeen, notifyTestRecorded, update, type State } from './store'

/** Eran 50 hasta el 2026-12-25: quien ya las tenía las conserva (merge.ts) */
// La vista previa del enlace también lo dice: public/invita.html
export const INVITE_PEARLS = 25, INVITE_MAX = 10

type Ledger = State['pearls']
const ME = 'invitacion/yo/', BY = 'invitacion/de/', FRIEND = 'invitacion/amigo/', WELCOME = 'invitacion/bienvenida'
const PARAM = 'amigo', THANKS = 'gracias', COOKIE = 'nekongo-invitacion'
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
const codeOf = (id: string) => id + check(id, 1)
/** Identificador de un código de invitación, si está bien escrito */
export function inviterOf(text: string) {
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
  return {
    /** Código para invitar */
    code: id ? codeOf(id) : '',
    friends: after(p, FRIEND).length,
  }
}
/** Pasa por invita.html, que da la vista previa en WhatsApp y abre la app con ?amigo=. Los enlaces directos de antes siguen valiendo. */
export const inviteUrl = (home: string, code: string) => `${home}invita.html?${PARAM}=${code}`

/** Lo que hace falta para las perlas de quien invita: quién me invitó y mis identificadores */
export function inviteLinks(p: Ledger) {
  const [de, yo] = after(p, BY)[0]?.split('/') ?? []
  return { by: de && yo ? { de, yo } : null, mine: after(p, ME).slice(0, 10), full: after(p, FRIEND).length >= INVITE_MAX }
}
const SEEN = 'amigo/'
/** Amigos cuyas perlas han llegado solas y aún no se han celebrado */
export const newFriends = ({ pearls, seen }: Pick<State, 'pearls' | 'seen'>) => after(pearls, FRIEND).filter((id) => !seen.includes(SEEN + id))
/** Las que han traído: con invitaciones de antes pueden ser 50 por amigo */
export const newFriendPearls = (s: Pick<State, 'pearls' | 'seen'>) => newFriends(s).reduce((n, id) => n + s.pearls[FRIEND + id], 0)
export const seeFriends = () => newFriends(getState()).forEach((id) => markSeen(SEEN + id))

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
/** Apunta las perlas de un amigo que ha entrado con mi invitación, si no se habían dado ya. */
export function creditFriend(id: string): Redeemed {
  const { pearls } = getState()
  if (FRIEND + id in pearls) return 'repetido'
  if (after(pearls, FRIEND).length >= INVITE_MAX) return 'tope'
  save({ [FRIEND + id]: INVITE_PEARLS })
  return 'amigo'
}
function giveWelcome(text: string, me = ensureId()) {
  save({ [ME + me]: 0, [`${BY}${inviterOf(text)}/${me}`]: 0, [WELCOME]: INVITE_PEARLS })
  if (iosApp()) dropCookie()
}
/** Canjea un código, sea el de quien me invita o el que me devuelve un amigo. */
export function redeemCode(text: string, me?: string): Redeemed {
  const result = checkCode(text)
  if (result === 'bienvenida') giveWelcome(text, me)
  if (result !== 'amigo') return result
  const friend = clean(text).slice(0, ID)
  markSeen(SEEN + friend) // se celebra donde se ha canjeado
  return creditFriend(friend)
}

/* ---------- enlaces ---------- */
/** La app instalada en un iPhone o iPad: no recibe los enlaces */
const iosApp = () => isIos() && isInstalled()

const cookie = (value: string, seconds: number) => { document.cookie = `${COOKIE}=${value}; path=${location.pathname.replace(/[^/]*$/, '')}; max-age=${seconds}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}` }
const dropCookie = () => cookie('', 0)
/** Lo que Safari guarda como mucho una cookie puesta por la página */
const WEEK = 7 * 24 * 60 * 60

export interface Arrival { code: string; /** Es el enlace de vuelta */ thanks?: boolean; /** Identificador que ya se me dio en Safari: así cuento como un solo amigo */ me?: string; /** En la bienvenida ha dicho que empieza de cero */ zero?: boolean }
/** La invitación con la que se ha abierto la app. Sigue en la dirección hasta que se cierra su ventana, por si la página se recarga. */
export function arrival(): Arrival | null {
  const q = new URLSearchParams(location.search)
  const back = q.get(THANKS), code = q.get(PARAM)
  if (back) return { code: clean(back), thanks: true }
  if (code && inviterOf(code)) {
    // Por si después instala la app
    if (mustInstall() && checkCode(code) === 'bienvenida') cookie([clean(code), ensureId()].join('.'), WEEK)
    return { code: clean(code) }
  }
  const kept = iosApp() && document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`))
  if (!kept) return null
  const [from, me] = kept.slice(COOKIE.length + 1).split('.')
  if (me && checkCode(from) === 'bienvenida') return { code: from, me }
  dropCookie()
  return null
}

/** Invitación aceptada en este dispositivo cuyas perlas aún no se han dado */
const HELD = 'nihongo-invitacion-pendiente'
/** Quien estrena la app recibe sus perlas al terminar la bienvenida, aunque entretanto se recargue la página o entre en una cuenta. */
export function holdWelcome({ code, me }: Arrival) {
  try {
    localStorage.setItem(HELD, JSON.stringify({ code, me }))
    if (iosApp()) dropCookie()
  } catch { giveWelcome(code, me) }
}
/** La que espera. Ya se comprobó al llegar que estrenaba la app; si desde entonces ha entrado en una cuenta, no vale repetir ni invitarse a uno mismo. */
export function heldWelcome(): Arrival | null {
  const raw = localStorage.getItem(HELD)
  if (!raw) return null
  const held: Arrival = JSON.parse(raw), { pearls } = getState(), from = inviterOf(held.code)
  return from && !(WELCOME in pearls) && !(ME + from in pearls) ? held : null
}
/** Lo que ha contestado en la bienvenida, para los textos de la ventana de las perlas */
export function levelWelcome(zero: boolean) {
  const held = heldWelcome()
  if (held) try { localStorage.setItem(HELD, JSON.stringify({ ...held, zero })) } catch { /* sale el otro texto */ }
}
export function takeWelcome() {
  const held = heldWelcome()
  if (held) giveWelcome(held.code, held.me)
  localStorage.removeItem(HELD)
}
export function clearLink() {
  const clear = () => { if (location.search) history.replaceState(history.state, '', location.pathname) }
  clear()
  addEventListener('popstate', clear) // también en los pasos de antes de abrir su ventana (lib/back.ts)
}

/** Hasta la v116 las invitaciones iban con códigos escritos a mano: los ya enviados se admiten hasta este día. */
const OLD_CODES_UNTIL = '2027-01-31'
export const oldCodes = (today: string) => today <= OLD_CODES_UNTIL
