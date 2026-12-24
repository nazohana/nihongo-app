import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { playSplash, skipNextSplash } from './lib/splash'
import { addStartupImages } from './lib/startupImage'
import { startAutoSync } from './lib/sync'
startAutoSync()
// La app se monta al acabar la portada, para que las felicitaciones y sus sonidos no salgan debajo
void playSplash().then(() => {
  createRoot(document.getElementById('root')!).render(<App />)
  addStartupImages()
})

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !import.meta.env.DEV) {
  // Cuando hay una versión nueva, el service worker nuevo toma el control y recargamos una vez.
  const hadController = !!navigator.serviceWorker.controller
  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; skipNextSplash(); location.reload() } })
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}) })
  }).catch(() => {})
}
