import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme.css'
import './app.css'
import App from './App'

// les titres des fiches « s'écrivent » seulement au premier écran ; ensuite ils sont déjà là
document.documentElement.classList.add('ecrire')
setTimeout(() => document.documentElement.classList.remove('ecrire'), 3000)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
