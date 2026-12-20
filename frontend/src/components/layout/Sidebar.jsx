import { NavLink, Link } from 'react-router-dom'
import {
  Bell, ClipboardList, HeartHandshake, LayoutDashboard, LogOut, PackageCheck,
  PlusCircle, Settings, Truck, UserCheck, Users, UtensilsCrossed, HandHeart, X,
} from 'lucide-react'
import Avatar from '../ui/Avatar.jsx'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useNotifications } from '../../notifications/NotificationContext.jsx'

const ROLE_LABELS = { admin: 'Administrator', donor: 'Food Donor', ngo: 'NGO Partner', volunteer: 'Volunteer' }

const NAV_GROUPS = {
  admin: [
    {
      label: 'Overview',
      items: [
        { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/admin/users', label: 'Manage Users', icon: Users },
        { to: '/admin/foods', label: 'Manage Donations', icon: UtensilsCrossed },
        { to: '/admin/ngos', label: 'Approve NGOs', icon: UserCheck },
        { to: '/admin/donors', label: 'Manage Donors', icon: HandHeart },
        { to: '/admin/settings', label: 'Settings', icon: Settings },
      ],
    },
  ],
  donor: [
    {
      label: 'Donor',
      items: [
        { to: '/donor', label: 'My Donations', icon: LayoutDashboard, end: true },
        { to: '/donor/add', label: 'Add Donation', icon: PlusCircle },
      ],
    },
  ],
  ngo: [
    {
      label: 'NGO',
      items: [
        { to: '/ngo/dashboard', label: 'Available Food', icon: ClipboardList, end: true },
        { to: '/ngo/accepted', label: 'Pickup Requests', icon: PackageCheck },
      ],
    },
  ],
  volunteer: [
    {
      label: 'Volunteer',
      items: [
        { to: '/volunteer/dashboard', label: 'Assigned Pickups', icon: Truck, end: true },
        { to: '/volunteer/pickups', label: 'My Pickups', icon: PackageCheck },
        { to: '/volunteer/assignments', label: 'My Assignments', icon: UserCheck },
      ],
    },
  ],
}

const ACCOUNT_ITEMS = [{ to: '/settings', label: 'Settings', icon: Settings }]

function NavItem({ item, onNavigate, badge }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
          isActive
            ? 'bg-indigo-50 text-indigo-600 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.15)] dark:bg-indigo-500/15 dark:text-indigo-400 dark:shadow-none'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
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
                : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
            }`}
          />
          <span className="flex-1">{item.label}</span>
          {badge > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
          {isActive && !badge && <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />}
        </>
      )}
    </NavLink>
  )
}

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const groups = user ? NAV_GROUPS[user.role] || [] : []
  const displayName = user?.name || 'Guest'
  const roleLabel = user ? ROLE_LABELS[user.role] || user.role : ''

  const accountItems = [
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    ...ACCOUNT_ITEMS,
  ]

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/70 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5 dark:border-slate-800">
        <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/30">
            <HeartHandshake size={18} className="text-white" />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
              FoodBridge
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Food Donation Platform
            </span>
          </span>
        </Link>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
              {group.label}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.to + item.label}>
                  <NavItem item={item} onNavigate={onClose} />
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="mb-6">
          <p className="mb-2 px-3.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-400 dark:text-slate-500">
            Account
          </p>
          <ul className="space-y-1">
            {accountItems.map((item) => (
              <li key={item.to}>
                <NavItem item={item} onNavigate={onClose} badge={item.badge} />
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Impact card */}
      <div className="px-4 pb-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-4 text-white">
          <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -left-4 h-16 w-16 rounded-full bg-white/10" />
          <p className="relative text-sm font-semibold">Every meal counts 🍽️</p>
          <p className="relative mt-1 text-xs text-indigo-100">
            Share surplus food and help someone eat today.
          </p>
        </div>

        {/* User */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
          <Avatar name={displayName} size="md" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{displayName}</p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{roleLabel}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  )
}
