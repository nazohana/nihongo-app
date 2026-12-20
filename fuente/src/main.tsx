import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

import { startAutoSync } from './lib/sync'
startAutoSync()
createRoot(document.getElementById('root')!).render(<App />)

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !import.meta.env.DEV) {
  navigator.serviceWorker.register('./sw.js').catch(() => {})
}
