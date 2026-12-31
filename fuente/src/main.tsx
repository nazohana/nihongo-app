import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { playSplash } from './lib/splash'
import { keepAppIcon } from './lib/appIcon'
import { addStartupImages } from './lib/startupImage'
import { loadHere } from './lib/routeArt'
import { listenReminders } from './lib/reminders'
import { startAutoSync } from './lib/sync'
import { startUpdates } from './lib/updates'
import { isIpadApp } from './lib/install'
if (isIpadApp()) document.documentElement.classList.add('ipad-app')
keepAppIcon()
startAutoSync()
listenReminders()
// El marco del foco de los botones de las ventanas, que lo reciben solos al abrirse, solo se ve si se usa el tabulador (html.keys, en styles.css)
addEventListener('keydown', (e) => { if (e.key === 'Tab') document.documentElement.classList.add('keys') })
addEventListener('pointerdown', () => document.documentElement.classList.remove('keys'))
// La app se monta oculta mientras se ve la portada; las felicitaciones y sus sonidos esperan a que acabe
const root = createRoot(document.getElementById('root')!)
void playSplash(() => { root.render(<App ready={false} />); loadHere() }).then(() => {
  root.render(<App ready />)
  loadHere()
  addStartupImages()
})

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !import.meta.env.DEV) {
  startUpdates()
}
