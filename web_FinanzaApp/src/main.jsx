import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/tema.css'
import App from './app/App.jsx'

// El tema guardado se aplica antes del primer render para no parpadear en claro.
document.documentElement.dataset.tema = localStorage.getItem('tema') ?? 'claro'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA en producción; en desarrollo se quita cualquier registro previo para no
// servir una versión cacheada mientras se trabaja.
if ('serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    })
  } else {
    navigator.serviceWorker
      .getRegistrations()
      .then((registros) => registros.forEach((registro) => registro.unregister()))
      .catch(() => {})
  }
}
