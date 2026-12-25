/** Tiempo que la portada se queda quieta antes de girar */
const HOLD_MS = 1000
/** Si la imagen no llega (sin red ni caché), no se espera más que esto */
const LOAD_MS = 2500
/** Lado del cuadro en la pantalla de inicio de Android (scripts/icono_splash.py) */
const SYSTEM_PX = 131
const SKIP = 'nihongo-skip-splash'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Tras recargar por una versión nueva no se repite la portada: ya se ha visto al abrir. */
export const skipNextSplash = () => { try { sessionStorage.setItem(SKIP, '1') } catch { /* sin almacenamiento, se repite */ } }

const takeSkip = () => {
  try { const skip = !!sessionStorage.getItem(SKIP); sessionStorage.removeItem(SKIP); return skip } catch { return false }
}

/** En Android, la app instalada enseña antes este mismo cuadro en pequeño: crece desde ahí, para que parezca una sola portada. */
const growFromSystem = (img: HTMLImageElement) => {
  if (!/Android/.test(navigator.userAgent) || !matchMedia('(display-mode: standalone)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  img.animate([{ transform: `scale(${SYSTEM_PX / img.offsetWidth})` }, { transform: 'none' }], { duration: 250, easing: 'ease-out' })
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
  const img = el.querySelector('img')!
  if (!takeSkip()) {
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
      growFromSystem(img)
      await wait(HOLD_MS)
      el.classList.add('out')
      await Promise.race([Promise.all(img.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
