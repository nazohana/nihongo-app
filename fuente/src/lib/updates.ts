/**
 * Versiones nuevas. Se buscan al abrir la app, al volver a ella y cada pocos minutos mientras está a la vista.
 * Al volver, la nueva entra sola; si se está usando, un aviso ofrece actualizar. Nunca se recarga con un test o una ventana a medias.
 */
import { showSnack } from '../components/Snackbar'
import { skipNextSplash } from './splash'

const CHECK_MS = 3 * 60_000
/** Tras abrir la app o volver a ella, este rato se puede recargar sin avisar */
const FRESH_MS = 30_000

export function startUpdates() {
  const sw = navigator.serviceWorker
  // La primera vez que se instala toma el control sin que haya nada que recargar
  let controlled = !!sw.controller
  let stale = false, since = Date.now()
  const busy = () => !!document.querySelector('.quiz, .modal')
  const reload = () => { stale = false; skipNextSplash(); location.reload() }
  const offer = () => {
    if (!stale) return
    if (busy()) setTimeout(offer, 3000)
    else if (Date.now() - since < FRESH_MS) reload()
    else showSnack({ text: 'Hay una versión nueva de la app.', action: 'Actualizar', onAction: reload, ms: 60_000 })
  }
  sw.addEventListener('controllerchange', () => {
    if (!controlled) { controlled = true; return }
    if (stale) return
    stale = true
    offer()
  })
  sw.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') since = Date.now()
      // Ya descargada: entra al salir de la app o al volver
      if (stale && !busy()) reload()
      else check()
    })
    setInterval(check, CHECK_MS)
  }).catch(() => {})
}
