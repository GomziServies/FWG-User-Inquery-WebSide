import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { loadVisitorTracker } from './utils/visitorTracking'

// Visitors show up in the CRM (marketing > omnichannel-leads): see utils/visitorTracking.js
loadVisitorTracker()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
