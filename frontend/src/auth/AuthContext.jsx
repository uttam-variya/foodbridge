import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api/client.js'

const TOKEN_KEY = 'foodbridge_token'
const USER_KEY = 'foodbridge_user'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)))

  // Restore / validate the session on first load.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      setLoading(false)
      return
    }
    api
      .get('/auth/me')
      .then((d) => {
        setUser(d.data)
        localStorage.setItem(USER_KEY, JSON.stringify(d.data))
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const d = await api.post('/auth/login', { email, password })
    localStorage.setItem(TOKEN_KEY, d.token)
    localStorage.setItem(USER_KEY, JSON.stringify(d.user))
    setUser(d.user)
    return d.user
  }, [])

  const register = useCallback(async (payload) => {
    await api.post('/auth/register', payload)
    // Auto sign-in right after registering.
    return login(payload.email, payload.password)
  }, [login])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  // Listen for 401-driven logouts dispatched by the API client.
  useEffect(() => {
    const handler = () => {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      setUser(null)
    }
    window.addEventListener('auth:logout', handler)
    return () => window.removeEventListener('auth:logout', handler)
  }, [])

  // Re-fetch the profile (e.g. after an admin approves an NGO, so the
  // pending-approval screen clears without a full page reload).
  const refreshUser = useCallback(async () => {
    const d = await api.get('/auth/me')
    setUser(d.data)
    localStorage.setItem(USER_KEY, JSON.stringify(d.data))
    return d.data
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
