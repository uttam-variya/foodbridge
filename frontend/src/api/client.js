// Axios wrapper around the Express API running on port 5000.
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

const TOKEN_KEY = 'foodbridge_token'
const USER_KEY = 'foodbridge_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

const http = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the JWT to every request.
http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Unwrap the response body, and handle auth failures centrally.
http.interceptors.response.use(
  (res) => res.data,
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || 'Request failed'

    // Expired / invalid token — drop the session and notify React Router
    // to navigate to /login without a hard page reload.
    if (status === 401 && !error.config?.url?.startsWith('/auth/login')) {
      clearSession()
      if (window.location.pathname !== '/login') {
        window.dispatchEvent(new Event('auth:logout'))
      }
    }

    const err = new Error(message)
    err.status = status
    throw err
  },
)

// Resolves with the full response body ({ success, data, ... }).
export const api = {
  get: (path, config) => http.get(path, config),
  post: (path, body) => http.post(path, body),
  put: (path, body) => http.put(path, body),
  del: (path) => http.delete(path),
}

export default api
