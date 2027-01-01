/**
 * Versiones nuevas. Se buscan al abrir la app, al volver a ella y cada pocos minutos mientras está a la vista.
 * Basta con bajar la página nueva: los dibujos los va guardando después el service worker, que en un móvil puede tardar y no acaba si se sale de la app.
 * Al volver, la nueva entra sola; si se está usando, un aviso ofrece actualizar. Nunca se recarga con un test o una ventana a medias.
 */
import { showSnack } from '../components/Snackbar'
import { skipNextSplash } from './splash'

declare const __VERSION__: string
const numberOf = (version: string) => +(/^nihongo-n5-v(\d+)$/.exec(version.trim())?.[1] ?? 0)
/** La versión que está abierta; se enseña al final de Perfil */
export const MINE = numberOf(__VERSION__)

/** Hay publicada una versión posterior a esta y su página ya se ha bajado: al recargar, sale enseguida */
async function newer() {
  const there = await fetch(`./version.txt?${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''))
  if (numberOf(there) <= MINE) return false
  // Recién publicada, la red de GitHub puede dar aún la página anterior
  return (await fetch(location.pathname, { cache: 'no-cache' }).then((r) => r.text())).includes(there.trim())
}

const CHECK_MS = 3 * 60_000
/** Tras abrir la app o volver a ella, este rato se puede recargar sin avisar */
const FRESH_MS = 30_000

export function startUpdates() {
  const sw = navigator.serviceWorker
  let stale = false, since = Date.now()
  const busy = () => !!document.querySelector('.quiz, .modal')
  const reload = () => { stale = false; skipNextSplash(); location.reload() }
  const offer = () => {
    if (!stale) return
    if (busy()) setTimeout(offer, 3000)
    else if (Date.now() - since < FRESH_MS) reload()
    else showSnack({ text: 'Hay una versión nueva de la app.', action: 'Actualizar', onAction: reload, ms: 60_000 })
  }
  const look = () => {
    if (!stale && document.visibilityState === 'visible') newer().then((yes) => { if (yes && !stale) { stale = true; offer() } }).catch(() => {})
  }
  // Ya están guardados los dibujos de otra versión; si la página es la misma, no hay nada que recargar
  sw.addEventListener('controllerchange', look)
  sw.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => {
      if (document.visibilityState !== 'visible') return
      reg.update().catch(() => {})
      look()
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') since = Date.now()
      // Ya descargada: entra al salir de la app o al volver
      if (stale && !busy()) reload()
      else check()
    })
    setInterval(check, CHECK_MS)
    check()
  }).catch(() => {})
}
