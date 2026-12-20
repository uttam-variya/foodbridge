import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, Menu, Search, Settings, LogOut, ChevronDown, User, Moon, Sun, Check } from 'lucide-react'
import Avatar from '../ui/Avatar.jsx'
import { useTheme } from '../../theme/ThemeContext.jsx'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useNotifications } from '../../notifications/NotificationContext.jsx'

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
        className="flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-slate-800"
        aria-label="Profile menu"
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
              <Link
                to="/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-slate-100"
              >
                <User size={16} className="text-slate-400" /> My Profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700/60 dark:hover:text-slate-100"
              >
                <Settings size={16} className="text-slate-400" /> Settings
              </Link>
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

const typeDotColors = {
  food_added: 'bg-emerald-500',
  food_accepted: 'bg-amber-500',
  food_completed: 'bg-indigo-500',
  food_deleted: 'bg-rose-500',
  donor_registered: 'bg-emerald-500',
  ngo_registered: 'bg-violet-500',
  ngo_approved: 'bg-emerald-500',
  ngo_rejected: 'bg-rose-500',
  user_created: 'bg-blue-500',
  user_deleted: 'bg-rose-500',
  volunteer_registered: 'bg-teal-500',
  volunteer_assigned: 'bg-cyan-500',
  volunteer_unassigned: 'bg-orange-500',
  system: 'bg-slate-400',
}

function getTypeDotColor(type) {
  return typeDotColors[type] || 'bg-slate-400'
}

function formatTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export default function Header({ onMenuClick }) {
  const [notifOpen, setNotifOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)
  const { theme, toggleTheme } = useTheme()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-lg sm:px-6 dark:border-slate-800 dark:bg-slate-950/80">
      <button
        onClick={onMenuClick}
        className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search anything…"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-16 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-500 dark:focus:bg-slate-800 dark:focus:ring-indigo-500/20"
        />
        <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
          Ctrl K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-xl p-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun key="sun" size={18} className="animate-scale-in text-amber-400" />
          ) : (
            <Moon key="moon" size={18} className="animate-scale-in text-slate-500" />
          )}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(false)
              setNotifOpen((v) => !v)
            }}
            className="relative rounded-xl p-2.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-72 animate-scale-in rounded-2xl border border-slate-200/70 bg-white p-2 shadow-popover dark:border-slate-700 dark:bg-slate-800 sm:w-80">
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Notifications</p>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 dark:hover:bg-indigo-500/25"
                    >
                      <Check size={10} /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <button
                        key={n._id}
                        onClick={() => !n.read && markAsRead(n._id)}
                        className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/60 ${!n.read ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : ''}`}
                      >
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-slate-300 dark:bg-slate-600' : getTypeDotColor(n.type)}`} />
                        <span className="flex-1 min-w-0">
                          <span className={`block text-sm font-medium truncate ${n.read ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>{n.title}</span>
                          <span className="block text-xs text-slate-400 dark:text-slate-500 truncate">{n.message}</span>
                          <span className="block text-[10px] text-slate-400 dark:text-slate-600 mt-0.5">{formatTime(n.createdAt)}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
                {notifications.length > 0 && (
                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="mt-1 block w-full rounded-xl bg-slate-50 py-2 text-center text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:bg-slate-700/40 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                  >
                    View all notifications
                  </Link>
                )}
              </div>
            </>
          )}
        </div>

        <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-800" />

        <ProfileDropdown
          open={profileOpen}
          setOpen={(v) => {
            setNotifOpen(false)
            setProfileOpen(v)
          }}
        />
      </div>
    </header>
  )
}
