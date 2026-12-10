import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import axios from 'axios'
import './styles/global.css'

const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')
axios.defaults.baseURL = apiBaseUrl
axios.defaults.headers.common.Accept = 'application/json'

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || ''
    const isCredentialRequest =
      requestUrl.endsWith('/api/auth/login') ||
      requestUrl.endsWith('/api/auth/register')

    if (error.response?.status === 401 && !isCredentialRequest) {
      localStorage.removeItem('token')
      window.dispatchEvent(new Event('trilokaa:auth-expired'))
    }

    return Promise.reject(error)
  }
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
