import { createRoot } from 'react-dom/client'
import App, { FIRST_TAB } from './App'
import './styles.css'
import { playSplash, savePortraits } from './lib/splash'
import { isSlow, loadMySpirit } from './lib/net'
import { keepAppIcon } from './lib/appIcon'
import { addStartupImages } from './lib/startupImage'
import { loadHere } from './lib/routeArt'
import { listenReminders } from './lib/reminders'
import { startAutoSync } from './lib/sync'
import { startUsage } from './lib/usage'
import { startUpdates } from './lib/updates'
import { isIpadApp } from './lib/install'
if (isIpadApp()) document.documentElement.classList.add('ipad-app')
startAutoSync()
startUsage()
listenReminders()
// El marco del foco de los botones de las ventanas, que lo reciben solos al abrirse, solo se ve si se usa el tabulador (html.keys, en styles.css)
addEventListener('keydown', (e) => { if (e.key === 'Tab') document.documentElement.classList.add('keys') })
addEventListener('pointerdown', () => document.documentElement.classList.remove('keys'))
// La app se monta oculta mientras se ve la portada; las felicitaciones y sus sonidos esperan a que acabe
const root = createRoot(document.getElementById('root')!)
// Lo primero que se pide es lo que se ve y las animaciones del avatar. Lo demás (versión nueva, icono y mapa de la Ruta, si no se abre en ella), cuando la app ya se puede usar
void playSplash(() => { root.render(<App ready={false} />); if (FIRST_TAB === 'ruta') loadHere() }).then(() => {
  root.render(<App ready />)
  addStartupImages()
  keepAppIcon()
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !import.meta.env.DEV) startUpdates()
  // Con mala conexión, el mapa espera a que se entre en la Ruta
  void loadMySpirit().then(() => { if (!isSlow()) loadHere() })
})
document.addEventListener('visibilitychange', () => { if (document.hidden) savePortraits() })
