import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initBotId } from 'botid/client/core'
import App from './App'
import './styles.css'
import './onest.css'
import './landing.css'
import './tailwind.css'

initBotId({
  protect: [
    { path: '/api/consultation', method: 'POST', advancedOptions: { checkLevel: 'basic' } },
  ],
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
