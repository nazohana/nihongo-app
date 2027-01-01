import { faceOf } from '../data/faces'
import { looseImg, SPIRIT_BG } from '../data/spirits'
import { photoImg } from './photo'
import { careOf } from './spirits'
import { getState, studyDay } from './store'

/** Desde que aparece el avatar hasta que gira: un momento, para que se vea su ánimo */
const AVATAR_MS = 1000
/** Si la imagen no llega (sin red ni caché), no se espera más que esto */
const LOAD_MS = 2500
const SKIP = 'nihongo-skip-splash'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Tras recargar por una versión nueva no se repite la portada: ya se ha visto al abrir. */
export const skipNextSplash = () => { try { sessionStorage.setItem(SKIP, '1') } catch { /* sin almacenamiento, se repite */ } }

const takeSkip = () => {
  try { const skip = !!sessionStorage.getItem(SKIP); sessionStorage.removeItem(SKIP); return skip } catch { return false }
}

/** El avatar que se lleva con su ánimo de ese día: dibujo, color del círculo (vacío, el dibujo lo llena) y encuadre, como en la foto (components/Face.tsx) */
type Portrait = [src: string, bg: string, width: string, left: string, top: string]
function portrait(day = studyDay()): Portrait {
  const care = careOf(getState(), day), art = care?.art, src = art ? looseImg(art, care.mood) : photoImg(getState().photo)
  const [x, y, d] = art ? [.5, .5, .55] : faceOf(src.slice(2, -5))
  return [src, art ? SPIRIT_BG[art] : '', `${100 / d}%`, `${50 - (x * 100) / d}%`, `${50 - (y * 100) / d}%`]
}

const KEY = 'nihongo-portada'
/** Deja dicho qué avatar toca hoy y los días siguientes, para que index.html lo pinte antes de que llegue el resto de la app */
export function savePortraits() {
  const days = Array.from({ length: 8 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return studyDay(d) })
  try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(days.map((d) => [d, portrait(d)])))) } catch { /* sin almacenamiento, sale al arrancar la app */ }
}

/** Pone el avatar y nada más, si no lo ha puesto ya index.html. Dice si su dibujo ha llegado. */
function addAvatar(el: Element) {
  const [src, bg, width, left, top] = portrait(), there = el.querySelector('img')
  savePortraits()
  if (there?.getAttribute('src') === src) return there.decode().then(() => true, () => false)
  el.classList.remove('in')
  el.innerHTML = '<div class="splash-turn"><div class="splash-avatar"><img alt="" draggable="false"></div></div>'
  const img = el.querySelector('img')!, circle = img.parentElement!
  if (bg) Object.assign(circle.style, { background: bg, boxShadow: '0 0 0 6px var(--ink)' })
  else circle.classList.add('is-flat')
  Object.assign(img.style, { width, left, top })
  img.src = src
  return img.decode().then(() => true, () => false)
}

/** Lo que tarda en montarse la app aunque la portada no haya llegado todavía */
const MOUNT_MS = 300

/** Descodifica ya las imágenes de la primera pantalla, para que estén pintadas al quitar la portada. */
const decodeVisible = () => {
  for (const img of document.querySelectorAll<HTMLImageElement>('#root img')) {
    const r = img.getBoundingClientRect()
    if (r.height && r.top < innerHeight && r.bottom > 0) img.decode().catch(() => {})
  }
}

/** Espera a que lo pendiente esté en pantalla */
const painted = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)))

/** Enseña la portada y se resuelve cuando ha desaparecido. `mount` monta la app detrás, en cuanto la portada se ve. */
export async function playSplash(mount: () => void) {
  const el = document.getElementById('splash')
  if (!el) return
  if (!takeSkip()) {
    // El tiempo cuenta desde que la imagen se ve, no desde que se pide
    let since = 0
    const shown = addAvatar(el).then((ok) => {
      if (!ok) return ok
      // Puesto por index.html, lleva ya un rato a la vista
      since = el.classList.contains('in') ? +(el as HTMLElement).dataset.at! : performance.now()
      el.classList.add('in')
      return ok
    })
    void Promise.race([shown.then(painted), wait(MOUNT_MS)]).then(async () => {
      if (!el.isConnected) return
      mount()
      await painted()
      decodeVisible()
    })
    const loaded = await Promise.race([shown, wait(LOAD_MS).then(() => false)])
    if (loaded) {
      await wait(AVATAR_MS - (performance.now() - since))
      el.classList.add('out')
      await Promise.race([Promise.all(el.querySelector('.splash-turn')!.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
