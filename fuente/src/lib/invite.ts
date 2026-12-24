/**
 * Invitar a un amigo: los dos ganan INVITE_PEARLS perlas. No hay servidor, así que todo viaja en enlaces:
 *   1. Quien invita comparte ?amigo=<código>, de 6 letras: su identificador y una de control.
 *   2. El amigo, si estrena la app, recibe sus perlas al abrirlo y puede devolver otro enlace, ?gracias=<código>, de 8: el suyo y tres que solo cuadran con quien le invitó.
 *   3. Quien invitó recibe las suyas al abrirlo, una vez por amigo y hasta INVITE_MAX amigos.
 * iPhone y iPad: los enlaces se abren en Safari, que no comparte datos con la app instalada.
 *   - A la ida, la invitación pasa a la app en una cookie: iOS copia las de Safari al añadirla a la pantalla de inicio (desde iOS 17.2).
 *   - A la vuelta no hay manera, así que quien invita desde la app instalada lo dice en su enlace (&app=1) y a su amigo no se le ofrece devolver nada.
 * Sin servidor se puede hacer trampa (por ejemplo, con otro navegador): el tope limita cuánto.
 * Con cuentas, el paso 3 será automático: cada invitado apunta en la nube su `invitacion/de/…` y quien invitó llama a creditFriend() con cada uno.
 * Todo va en State.pearls (ver sus claves en pearls.ts), así que se une solo al sincronizar.
 */
import { getState, notifyTestRecorded, update, type State } from './store'

export const INVITE_PEARLS = 50, INVITE_MAX = 10

type Ledger = State['pearls']
const ME = 'invitacion/yo/', BY = 'invitacion/de/', FRIEND = 'invitacion/amigo/', WELCOME = 'invitacion/bienvenida'
const PARAM = 'amigo', THANKS = 'gracias', APP = 'app', COOKIE = 'nekongo-invitacion'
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
    /** Código para devolver a quien me invitó, si puede recibirlo */
    back: by && !by.endsWith(`/${APP}`) ? backCode(by) : '',
  }
}
export const inviteUrl = (home: string, code: string) => `${home}?${PARAM}=${code}${iosApp() ? `&${APP}=1` : ''}`
export const thanksUrl = (home: string, back: string) => `${home}?${THANKS}=${back}`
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
/** Apunta las perlas de un amigo que ha entrado con mi invitación, si no se habían dado ya. Con cuentas se llamará al sincronizar. */
export function creditFriend(id: string): Redeemed {
  const { pearls } = getState()
  if (FRIEND + id in pearls) return 'repetido'
  if (after(pearls, FRIEND).length >= INVITE_MAX) return 'tope'
  save({ [FRIEND + id]: INVITE_PEARLS })
  return 'amigo'
}
/** Canjea un código, sea el de quien me invita o el que me devuelve un amigo. */
export function redeemCode(text: string, { me, app }: Pick<Arrival, 'me' | 'app'> = {}): Redeemed {
  const result = checkCode(text)
  if (result === 'bienvenida') {
    const id = me ?? ensureId()
    save({ [ME + id]: 0, [`${BY}${inviterOf(text)}/${id}${app ? `/${APP}` : ''}`]: 0, [WELCOME]: INVITE_PEARLS })
    if (iosApp()) dropCookie()
  }
  return result === 'amigo' ? creditFriend(clean(text).slice(0, ID)) : result
}

/* ---------- enlaces ---------- */
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const installed = () => !!(navigator as { standalone?: boolean }).standalone || matchMedia('(display-mode: standalone)').matches
/** La app instalada en un iPhone o iPad: no recibe los enlaces */
export const iosApp = () => isIos() && installed()

const cookie = (value: string, seconds: number) => { document.cookie = `${COOKIE}=${value}; path=${location.pathname.replace(/[^/]*$/, '')}; max-age=${seconds}; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}` }
const dropCookie = () => cookie('', 0)
/** Lo que Safari guarda como mucho una cookie puesta por la página */
const WEEK = 7 * 24 * 60 * 60

export interface Arrival { code: string; /** Es el enlace de vuelta */ thanks?: boolean; /** Quien invita usa la app instalada en un iPhone o iPad */ app?: boolean; /** Identificador que ya se me dio en Safari: así cuento como un solo amigo */ me?: string }
/** La invitación con la que se ha abierto la app. Sigue en la dirección hasta que se cierra su ventana, por si la página se recarga. */
export function arrival(): Arrival | null {
  const q = new URLSearchParams(location.search)
  const back = q.get(THANKS), code = q.get(PARAM)
  if (back) return { code: clean(back), thanks: true }
  if (code && inviterOf(code)) {
    const app = q.get(APP) === '1'
    // Por si después instala la app
    if (isIos() && !installed() && checkCode(code) === 'bienvenida') cookie([clean(code), ensureId(), app ? 1 : 0].join('.'), WEEK)
    return { code: clean(code), app }
  }
  const kept = iosApp() && document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`))
  if (!kept) return null
  const [from, me, app] = kept.slice(COOKIE.length + 1).split('.')
  if (me && checkCode(from) === 'bienvenida') return { code: from, me, app: app === '1' }
  dropCookie()
  return null
}
export const clearLink = () => history.replaceState(history.state, '', location.pathname)

/** Hasta la v116 las invitaciones iban con códigos escritos a mano: los ya enviados se admiten hasta este día. */
const OLD_CODES_UNTIL = '2027-01-31'
export const oldCodes = (today: string) => today <= OLD_CODES_UNTIL
