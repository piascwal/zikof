import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { AppSettingsProvider } from './context/AppSettings'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppSettingsProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </AppSettingsProvider>
  </StrictMode>,
)
