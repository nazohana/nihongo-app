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

/** Enseña la portada y se resuelve cuando ha desaparecido. */
export async function playSplash() {
  const el = document.getElementById('splash')
  if (!el) return
  const img = el.querySelector('img')!
  if (!takeSkip()) {
    // El tiempo cuenta desde que la imagen se ve, no desde que se pide
    const loaded = await Promise.race([img.decode().then(() => true, () => false), wait(LOAD_MS).then(() => false)])
    if (loaded) {
      growFromSystem(img)
      await wait(HOLD_MS)
      el.classList.add('out')
      await Promise.race([Promise.all(img.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
