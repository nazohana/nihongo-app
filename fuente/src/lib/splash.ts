import { faceOf } from '../data/faces'
import { looseImg, SPIRIT_BG } from '../data/spirits'
import { photoImg } from './photo'
import { careOf } from './spirits'
import { getState } from './store'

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

/** Pone el avatar que se lleva, y nada más, con la cara de su ánimo y encuadrado como en la foto (components/Face.tsx). Dice si su dibujo ha llegado. */
function addAvatar(el: Element) {
  const { photo } = getState(), care = careOf(getState())
  const art = care?.art, src = art ? looseImg(art, care.mood) : photoImg(photo)
  const [x, y, d] = art ? [.5, .5, .55] : faceOf(src.slice(2, -5))
  el.innerHTML = '<div class="splash-turn"><div class="splash-avatar"><img alt="" draggable="false"></div></div>'
  const img = el.querySelector('img')!, circle = img.parentElement!
  if (art) Object.assign(circle.style, { background: SPIRIT_BG[art], boxShadow: '0 0 0 6px var(--ink)' })
  else circle.classList.add('is-flat')
  Object.assign(img.style, { width: `${100 / d}%`, left: `${50 - (x * 100) / d}%`, top: `${50 - (y * 100) / d}%` })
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
    const shown = addAvatar(el).then((ok) => { if (ok) el.classList.add('in'); return ok })
    void Promise.race([shown.then(painted), wait(MOUNT_MS)]).then(async () => {
      if (!el.isConnected) return
      mount()
      await painted()
      decodeVisible()
    })
    const loaded = await Promise.race([shown, wait(LOAD_MS).then(() => false)])
    if (loaded) {
      await wait(AVATAR_MS)
      el.classList.add('out')
      await Promise.race([Promise.all(el.querySelector('.splash-turn')!.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
