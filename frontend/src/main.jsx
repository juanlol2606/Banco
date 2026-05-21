import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background:   '#0e1420',
            color:        '#f1f5f9',
            border:       '1px solid #1e2a3a',
            borderRadius: '0.75rem',
            fontSize:     '13px',
            fontFamily:   'Geist, system-ui, sans-serif',
            boxShadow:    '0 8px 32px rgba(0,0,0,0.5)',
            padding:      '10px 14px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#0e1420' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#0e1420' },
          },
        }}
      />
    </AuthProvider>
  </React.StrictMode>
)
