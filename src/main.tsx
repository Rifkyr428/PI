import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Bootstrap CSS + JS bundle (modal, dropdown, dll)
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

import './index.css'
import App from './App.tsx'
import SyaratSetelahLogin from './components/SyaratSetelahLogin.jsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <SyaratSetelahLogin />
  </StrictMode>,
)