/**
 * Los módulos de una pantalla que aún no tienen sus dibujos se ven como su silueta en gris (components/skeleton.css).
 * Salen uno a uno (STEP) y cada vez más tenues; cada cual pasa a ser el de verdad en cuanto llegan sus dibujos.
 * Se mira cada módulo una sola vez, al entrar en la pantalla. La Ruta no lo usa: tiene el suyo (route.css).
 */
import { isSlow } from './net'

const MODULES = '.bubbles, .weekly, .hero-head, .sub-card, .topic-card, .shop-card, .continue-card, .prize-banner, .profile-card, .duel-banner, .shop-banner, .invite-card'
/** Como mucho, esto (ms): sin conexión no se queda en gris */
const MAX = 8000
/** Los que hay en gris ahora mismo, para seguir la cuenta */
const waiting = new Set<HTMLElement>()

/** Sus dibujos a la vista que aún no han llegado */
const missing = (el: HTMLElement) => [...el.querySelectorAll('img')].filter((img) => {
  // Sin llegar, algunos no ocupan nada: basta con dónde irían
  if (img.complete || !img.offsetParent) return false
  const r = img.getBoundingClientRect()
  return r.right > 0 && r.left < innerWidth && r.top < innerHeight && r.bottom > 0
})

function cover(el: HTMLElement, imgs: HTMLImageElement[]) {
  // Los de otra pestaña o de una página ya cerrada no cuentan
  el.style.setProperty('--sk', `${[...waiting].filter((x) => x.offsetParent).length}`)
  el.dataset.sk = ''
  waiting.add(el)
  const show = () => { clearTimeout(limit); waiting.delete(el); delete el.dataset.sk; el.style.removeProperty('--sk') }
  const limit = setTimeout(show, MAX)
  void Promise.all(imgs.map((img) => new Promise((done) => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); if (img.complete) done(0) }))).then(show)
}

export function startSkeletons() {
  const known = new WeakSet<Element>()
  const eye = new IntersectionObserver((list) => {
    for (const { isIntersecting, target } of list) {
      if (!isIntersecting) continue
      eye.unobserve(target)
      const imgs = missing(target as HTMLElement)
      // Con mala conexión no se espera a los dibujos: se ve ya el contenido
      if (imgs.length && !isSlow()) cover(target as HTMLElement, imgs)
    }
  })
  const find = () => document.querySelectorAll<HTMLElement>('.content').forEach((page) => page.querySelectorAll<HTMLElement>(MODULES).forEach((el) => {
    // Una tarjeta dentro de un módulo va con él
    if (known.has(el) || el.parentElement!.closest(MODULES)) return
    known.add(el)
    eye.observe(el)
  }))
  find()
  const watch = new MutationObserver(find)
  watch.observe(document.getElementById('root')!, { childList: true, subtree: true })
  return () => { watch.disconnect(); eye.disconnect() }
}
