/**
 * Acceso con Google sin ventanas emergentes ni la página intermedia de Firebase: en la app instalada en el iPad
 * las ventanas no vuelven a la app, y Safari bloquea el almacenamiento de la página intermedia. Se va a Google en la
 * misma ventana y se vuelve a la app con un id_token en el fragmento de la dirección, que no llega a ningún servidor.
 */
import { CLOUD } from './cloudConfig'
import { skipNextSplash } from './splash'

const KEY = 'nihongo-google-v1'
const MAX_AGE = 15 * 60000
export type GooglePurpose = /** Desde el formulario de crear la cuenta */ 'crear' | 'entrar' | 'borrar'
interface Pending { state: string; nonce: string; purpose: GooglePurpose; at: number }
export interface GoogleReturn { purpose: GooglePurpose; idToken?: string; /** Nombre de pila */ given?: string; error?: string }

const random = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
/** Tiene que coincidir letra por letra con la URI autorizada en Google Cloud. */
const redirectUri = () => location.origin + location.pathname.replace(/index\.html$/, '')

export function goToGoogle(purpose: GooglePurpose, email?: string) {
  const p: Pending = { state: random(), nonce: random(), purpose, at: Date.now() }
  localStorage.setItem(KEY, JSON.stringify(p))
  const q = new URLSearchParams({
    client_id: CLOUD!.googleClientId, redirect_uri: redirectUri(), response_type: 'id_token', scope: 'openid email profile',
    state: p.state, nonce: p.nonce, ...(email ? { login_hint: email } : { prompt: 'select_account' }),
  })
  location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${q}`)
}

function claims(jwt: string): { nonce?: string; given_name?: string } {
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))) } catch { return {} }
}

function read(): GoogleReturn | null {
  const q = new URLSearchParams(location.hash.slice(1))
  if (!q.has('state') || !(q.has('id_token') || q.has('error'))) return null
  history.replaceState(null, '', location.pathname + location.search) // el token no se queda en la dirección
  skipNextSplash() // la portada ya se vio antes de ir a Google
  let p: Pending | null = null
  try { p = JSON.parse(localStorage.getItem(KEY) || 'null') } catch {}
  localStorage.removeItem(KEY)
  const retry = 'No se ha podido completar el acceso con Google. Inténtalo otra vez.'
  if (!p || p.state !== q.get('state') || Date.now() - p.at > MAX_AGE) return { purpose: 'entrar', error: retry }
  const idToken = q.get('id_token')
  if (!idToken) return { purpose: p.purpose, error: q.get('error') === 'access_denied' ? 'Has cancelado el acceso con Google.' : retry }
  const { nonce, given_name } = claims(idToken)
  if (nonce !== p.nonce) return { purpose: p.purpose, error: retry }
  return { purpose: p.purpose, idToken, given: given_name }
}

/** Lo que trae la dirección al volver de Google; se lee una sola vez, al arrancar. */
export const googleReturn: GoogleReturn | null = CLOUD ? read() : null
