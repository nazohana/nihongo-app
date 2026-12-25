import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import { playSplash } from './lib/splash'
import { addStartupImages } from './lib/startupImage'
import { startAutoSync } from './lib/sync'
import { startUpdates } from './lib/updates'
startAutoSync()
// La app se monta oculta mientras se ve la portada; las felicitaciones y sus sonidos esperan a que acabe
const root = createRoot(document.getElementById('root')!)
void playSplash(() => root.render(<App ready={false} />)).then(() => {
  root.render(<App ready />)
  addStartupImages()
})

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !import.meta.env.DEV) {
  startUpdates()
}
