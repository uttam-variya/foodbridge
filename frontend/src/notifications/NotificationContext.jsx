import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import api from '../api/client.js'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [preferences, setPreferences] = useState({})
  const [emailPreferences, setEmailPreferences] = useState({})
  const [toastNotifications, setToastNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const intervalRef = useRef(null)
  const prevUnreadRef = useRef(0)

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data.notifications)
      setUnreadCount(res.data.unreadCount)
    } catch {
      // silently fail — user might not be logged in yet
    } finally {
      setLoading(false)
    }
  }, [])

  const dismissToast = useCallback((id) => {
    setToastNotifications((prev) => prev.filter((n) => n._id !== id))
  }, [])

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await api.get('/notifications/unread-count')
      const newCount = res.data.unreadCount

      // Detect new notifications — count increased
      if (newCount > prevUnreadRef.current && prevUnreadRef.current > 0) {
        // Fetch the full list to get the new notification details
        const notifRes = await api.get('/notifications')
        const allNotifs = notifRes.data.notifications
        // The new ones are the unread ones that appear at the top
        const newOnes = allNotifs.filter((n) => !n.read).slice(0, newCount - prevUnreadRef.current)
        if (newOnes.length > 0) {
          setToastNotifications((prev) => [...newOnes, ...prev])
        }
        // Update the main notifications list too
        setNotifications(allNotifs)
      }

      prevUnreadRef.current = newCount
      setUnreadCount(newCount)
    } catch {
      // silently fail
    }
  }, [])

  const markAsRead = useCallback(async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    } catch {
      // silently fail
    }
  }, [])

  const markAllAsRead = useCallback(async () => {
    try {
      await api.put('/notifications/read-all')
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch {
      // silently fail
    }
  }, [])

  const deleteNotification = useCallback(async (id) => {
    try {
      await api.del(`/notifications/${id}`)
      setNotifications((prev) => {
        const next = prev.filter((n) => n._id !== id)
        setUnreadCount(next.filter((n) => !n.read).length)
        return next
      })
    } catch {
      // silently fail
    }
  }, [])

  const fetchPreferences = useCallback(async () => {
    try {
      const res = await api.get('/notifications/preferences')
      setPreferences(res.data.preferences)
      setEmailPreferences(res.data.emailPreferences)
    } catch {
      // silently fail
    }
  }, [])

  const updatePreferences = useCallback(async (prefs) => {
    try {
      const res = await api.put('/notifications/preferences', { preferences: prefs })
      setPreferences(res.data.preferences)
      return true
    } catch {
      return false
    }
  }, [])

  const updateEmailPreferences = useCallback(async (prefs) => {
    try {
      const res = await api.put('/notifications/preferences', { emailPreferences: prefs })
      setEmailPreferences(res.data.emailPreferences)
      return true
    } catch {
      return false
    }
  }, [])

  // Track the initial unread count after first load
  useEffect(() => {
    if (!loading) {
      prevUnreadRef.current = unreadCount
    }
  }, [loading, unreadCount])

  // Initial fetch
  useEffect(() => {
    fetchNotifications()
    fetchPreferences()
  }, [fetchNotifications, fetchPreferences])

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    intervalRef.current = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(intervalRef.current)
  }, [fetchUnreadCount])

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        preferences,
        emailPreferences,
        toastNotifications,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        fetchPreferences,
        updatePreferences,
        updateEmailPreferences,
        dismissToast,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within a NotificationProvider')
  return ctx
}
