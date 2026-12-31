/**
 * Icono de la app: la cara de hoy del espíritu que se lleva, o la leyenda. Se pone al abrir y cada vez que cambia de ánimo o de foto.
 * - Pestaña del navegador: cambia al momento.
 * - Android y ordenador: el de la app instalada sale del manifest de cada cara (public/iconos/avatar, de scripts/iconos_avatar.py). Desde Chrome 144 el cambio se ofrece en su menú, «Revisar actualización».
 * - iPhone y iPad: se queda con la cara que hubiera al añadirla a la pantalla de inicio; el sistema no deja cambiarla después.
 */
import { careOf } from './spirits'
import { getState, subscribe } from './store'

const link = (rel: string) => document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
/** Con más de 4 px por punto, Chrome cogería el fondo vacío como icono (index.html) */
const ANDROID = /Android/.test(navigator.userAgent) && devicePixelRatio <= 4 ? '-android' : ''

/** Ruta, sin extensión, del icono de hoy */
export function appIcon() {
  const care = careOf(getState())
  return `./iconos/avatar/${care ? `${care.art}-${care.mood}` : 'leyenda'}`
}

let now = ''
async function put() {
  const icon = appIcon()
  if (icon === now) return
  now = icon
  link('icon')?.setAttribute('type', 'image/webp')
  link('icon')?.setAttribute('href', `${icon}.webp`)
  link('manifest')?.setAttribute('href', `${icon}${ANDROID}.webmanifest`)
  // Safari no asegura los webp en el icono de la pantalla de inicio: se le da en PNG
  const img = new Image(), canvas = document.createElement('canvas')
  img.src = `${icon}.webp`
  try { await img.decode() } catch { if (now === icon) now = ''; return }
  if (now !== icon) return
  canvas.width = canvas.height = 180
  canvas.getContext('2d')!.drawImage(img, 0, 0, 180, 180)
  link('apple-touch-icon')?.setAttribute('href', canvas.toDataURL('image/png'))
}

export function keepAppIcon() {
  void put()
  let wait = 0
  subscribe(() => { clearTimeout(wait); wait = window.setTimeout(put, 500) })
  // Otro día, otra cara
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void put() })
}
