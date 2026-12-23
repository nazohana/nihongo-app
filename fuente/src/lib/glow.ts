/**
 * Cuándo brillan los badges. En listas, cada uno brilla una sola vez al verse, escalonado con los demás;
 * en grande (loop), se repite con una pausa. El brillo en sí es la clase «glow» de styles.css.
 */
const GLOW_MS = 2000 // lo que dura el brillo entero en styles.css
const PAUSE_MS = 2000
const STAGGER_MS = 220

interface Entry { loop: boolean; played: boolean; visible: boolean; timer?: number }
const medals = new Map<Element, Entry>()
let nextAt = 0

function play(el: Element, m: Entry, delay: number) {
  m.played = true
  m.timer = window.setTimeout(() => {
    el.classList.add('glow')
    m.timer = window.setTimeout(() => {
      el.classList.remove('glow')
      if (m.loop && m.visible) play(el, m, PAUSE_MS)
    }, GLOW_MS)
  }, delay)
}

function stop(el: Element, m: Entry) {
  clearTimeout(m.timer)
  el.classList.remove('glow')
  m.played = false
}

const observer = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const m = medals.get(e.target)
    if (!m) continue
    m.visible = e.isIntersecting
    if (!e.isIntersecting) {
      // Los grandes paran al pasar a otro. Los de una lista solo se reinician si se cambia de pantalla (sin tamaño), no al hacer scroll.
      if (m.loop || !e.boundingClientRect.width) stop(e.target, m)
    } else if (!m.played) {
      const now = performance.now()
      const at = m.loop ? now + 300 : Math.max(now + 150, nextAt)
      if (!m.loop) nextAt = at + STAGGER_MS
      play(e.target, m, at - now)
    }
  }
}, { threshold: 0.5 })

/** Vigila un badge que brilla; devuelve cómo dejar de hacerlo. */
export function watchGlow(el: Element, loop: boolean) {
  medals.set(el, { loop, played: false, visible: false })
  observer.observe(el)
  return () => {
    const m = medals.get(el)
    if (m) stop(el, m)
    observer.unobserve(el)
    medals.delete(el)
  }
}

/** Al volver del detalle, los de la lista brillan otra vez. */
export function replayGlow() {
  nextAt = 0
  for (const [el, m] of medals) {
    if (m.loop) continue
    stop(el, m)
    observer.unobserve(el)
    observer.observe(el)
  }
}
