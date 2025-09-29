// src/main.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'

// Fail early if #root is missing (avoids blank page surprises)
const rootEl = document.getElementById('root')
if (!rootEl) throw new Error('Missing <div id="root"></div> in index.html')

createRoot(rootEl).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
)
