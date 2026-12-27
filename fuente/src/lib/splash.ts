import { faceOf } from '../data/faces'
import { photoImg } from './photo'
import { careOf, faceImg } from './spirits'
import { getState } from './store'

/** Lo que se ve el gato antes del destello */
const CAT_MS = 350
/** Del principio del destello al del giro: el avatar sale a los 0,3 s (styles.css) y se queda un momento, para que se vea su ánimo */
const AVATAR_MS = 1050
/** Si la imagen no llega (sin red ni caché), no se espera más que esto */
const LOAD_MS = 2500
const SKIP = 'nihongo-skip-splash'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Tras recargar por una versión nueva no se repite la portada: ya se ha visto al abrir. */
export const skipNextSplash = () => { try { sessionStorage.setItem(SKIP, '1') } catch { /* sin almacenamiento, se repite */ } }

const takeSkip = () => {
  try { const skip = !!sessionStorage.getItem(SKIP); sessionStorage.removeItem(SKIP); return skip } catch { return false }
}

/** Los rayos del destello: triángulos largos y cortos */
const RAYS = Array.from({ length: 16 }, (_, i) => {
  const at = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
  const a = (i * Math.PI) / 8, far = i % 2 ? 130 : 185
  return `<path class="c${i % 3}" d="M${at(far, a)}L${at(70, a + .09)}L${at(70, a - .09)}Z"/>`
}).join('')

/** Pone detrás del gato el avatar que se lleva, con la cara de su ánimo y encuadrado como en la foto (components/Face.tsx). Dice si su dibujo ha llegado. */
function addAvatar(turn: Element) {
  const { photo } = getState(), care = careOf(getState())
  const src = (care && faceImg(photo, care.mood)) || photoImg(photo)
  const [x, y, d] = faceOf(src.slice(2, -5))
  turn.insertAdjacentHTML('afterbegin', `<svg class="splash-rays" viewBox="-96 -96 192 192">${RAYS}</svg><div class="splash-avatar"><img alt="" draggable="false"></div>`)
  turn.insertAdjacentHTML('beforeend', '<div class="splash-glow"></div>')
  const img = turn.querySelector<HTMLImageElement>('.splash-avatar img')!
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
  const turn = el.querySelector('.splash-turn')!, img = el.querySelector('img')!
  if (!takeSkip()) {
    const avatar = addAvatar(turn)
    // El tiempo cuenta desde que la imagen se ve, no desde que se pide
    const shown = img.decode().then(() => true, () => false)
    void Promise.race([shown.then(painted), wait(MOUNT_MS)]).then(async () => {
      if (!el.isConnected) return
      mount()
      await painted()
      decodeVisible()
    })
    const loaded = await Promise.race([shown, wait(LOAD_MS).then(() => false)])
    if (loaded) {
      // Si el avatar no llega a tiempo, gira el gato
      const [ready] = await Promise.all([Promise.race([avatar, wait(LOAD_MS).then(() => false)]), wait(CAT_MS)])
      if (ready) { el.classList.add('flash'); await wait(AVATAR_MS) }
      el.classList.add('out')
      await Promise.race([Promise.all(turn.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
