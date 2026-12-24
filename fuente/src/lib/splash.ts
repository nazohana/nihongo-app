/** Tiempo que la portada se queda quieta antes de girar */
const HOLD_MS = 1500
/** Si la imagen no llega (sin red ni caché), no se espera más que esto */
const LOAD_MS = 2500
const SKIP = 'nihongo-skip-splash'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

/** Tras recargar por una versión nueva no se repite la portada: ya se ha visto al abrir. */
export const skipNextSplash = () => { try { sessionStorage.setItem(SKIP, '1') } catch { /* sin almacenamiento, se repite */ } }

const takeSkip = () => {
  try { const skip = !!sessionStorage.getItem(SKIP); sessionStorage.removeItem(SKIP); return skip } catch { return false }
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
      await wait(HOLD_MS)
      el.classList.add('out')
      await Promise.race([Promise.all(img.getAnimations().map((a) => a.finished)).catch(() => {}), wait(1500)])
    }
  }
  el.remove()
}
