import { useState } from 'react'
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import {
  Bell, HeartHandshake, LayoutDashboard, LogOut, PlusCircle, Settings, X, Menu, ChevronDown,
} from 'lucide-react'
import Avatar from '../ui/Avatar.jsx'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useNotifications } from '../../notifications/NotificationContext.jsx'
import NotificationToast from '../ui/NotificationToast.jsx'

const NAV_ITEMS = [
  { to: '/donor', label: 'My Donations', icon: LayoutDashboard, end: true },
  { to: '/donor/add', label: 'Add Donation', icon: PlusCircle },
]

const ACCOUNT_ITEMS = [
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
]

function NavBarItem({ item }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-indigo-50 text-indigo-600 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.15)] dark:bg-indigo-500/15 dark:text-indigo-400'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={18}
            strokeWidth={2.2}
            className={`transition-colors ${
              isActive
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          />
          <span>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

function ProfileDropdown({ open, setOpen }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const displayName = user?.name || 'Guest'
  const email = user?.email || ''

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <Avatar name={displayName} size="sm" />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{displayName}</span>
          <span className="block text-[11px] capitalize text-slate-400 dark:text-slate-500">{user?.role || 'member'}</span>
        </span>
        <ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-56 animate-scale-in overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-popover dark:border-slate-700 dark:bg-slate-800">
            <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{displayName}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{email}</p>
            </div>
            <nav className="p-1.5 text-sm">
              {ACCOUNT_ITEMS.map((a) => {
                const AIcon = a.icon
                return (
                  <Link
                    key={a.to}
                    to={a.to}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-slate-100"
                  >
                    <AIcon size={16} className="text-slate-400" /> {a.label}
                  </Link>
                )
              })}
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <LogOut size={16} /> Sign out
              </button>
            </nav>
          </div>
        </>
      )}
    </div>
  )
}

export default function DonorLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const { user } = useAuth()
  const { toastNotifications, dismissToast } = useNotifications()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top horizontal nav bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/donor/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/30">
              <HeartHandshake size={18} className="text-white" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
                FoodBridge
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Donor Panel
              </span>
            </span>
          </Link>

          {/* Desktop nav items */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavBarItem key={item.to} item={item} />
            ))}
          </nav>

          {/* Right side: profile + notifications */}
          <div className="flex items-center gap-2">
            <ProfileDropdown open={profileOpen} setOpen={setProfileOpen} />

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown nav */}
        {mobileOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavBarItem key={item.to} item={item} />
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-200/70 px-6 py-4 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
        2026 FoodBridge — Donate. Rescue. Nourish.
      </footer>

      <NotificationToast notifications={toastNotifications} onDismiss={dismissToast} />
    </div>
  )
}
