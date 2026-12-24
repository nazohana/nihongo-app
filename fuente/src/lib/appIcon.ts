/**
 * Icono de la app = foto de perfil. Cada dibujo tiene su PNG y su manifiesto en public/iconos (scripts/iconos_app.py).
 * Son archivos de verdad, y no imágenes hechas al vuelo, porque los descarga el sistema al instalar la app.
 */
import { badgeInfo } from './badges'
import { getState, subscribe } from './store'

/** El gato de la app: la foto de quien aún no ha elegido otra */
const CAT = './avatar/neko.webp'
/** Los avatares exclusivos son «tienda/<id>» y «nivel/<id>» (data/shop.ts) */
export const photoImg = (photo?: string) => photo && /^(tienda|nivel)\//.test(photo) ? `./avatar/${photo.split('/')[1]}.webp` : (photo && badgeInfo(photo)?.img) || CAT

/** ./badges/2026-12-21/3.webp → ./iconos/2026-12-21-3. Las leyendas comparten dibujo, así que las distingue el marco de su animal. */
function iconBase(photo?: string) {
  const b = photo ? badgeInfo(photo) : undefined
  const art = b?.tier === 'leyenda' ? b.ring! : photoImg(photo)
  return './iconos/' + art.replace(/^\.\/(badges|avatar)\//, '').replace('.webp', '').replaceAll('/', '-')
}
export const iconImg = (photo?: string) => iconBase(photo) + '.png'

/** El iPad se presenta como un Mac, pero con pantalla táctil */
export const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
export const isInstalled = matchMedia('(display-mode: standalone)').matches || !!(navigator as { standalone?: boolean }).standalone

/** Safari no ve lo guardado en la app instalada, así que el enlace le dice qué foto toca. */
const PARAM = 'icono'
export const iconLink = (photo?: string) => {
  const url = new URL('./', location.href)
  url.searchParams.set(PARAM, photo || 'neko')
  return url.href
}

/** Foto que pide el enlace, si se ha abierto con uno */
export const askedPhoto = new URLSearchParams(location.search).get(PARAM)

export function startAppIcon() {
  let last = ''
  const apply = () => {
    const base = iconBase(askedPhoto ?? getState().photo)
    if (base === last) return
    last = base
    const set = (rel: string, href: string) => document.querySelector(`link[rel="${rel}"]`)?.setAttribute('href', href)
    set('apple-touch-icon', base + '.png')
    set('icon', base + '.png')
    set('manifest', base + '.webmanifest')
  }
  apply()
  subscribe(apply)
}
