import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import Header from './Header.jsx'
import NotificationToast from '../ui/NotificationToast.jsx'
import { useNotifications } from '../../notifications/NotificationContext.jsx'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { toastNotifications, dismissToast } = useNotifications()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl animate-fade-in">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-slate-200/70 px-6 py-4 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          2026 FoodBridge — Donate. Rescue. Nourish.
        </footer>
      </div>

      <NotificationToast
        notifications={toastNotifications}
        onDismiss={dismissToast}
      />
    </div>
  )
}
