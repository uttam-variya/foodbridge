import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Calendar, LogOut, Mail, Pencil, ShieldCheck, Tag, X, XCircle } from 'lucide-react'
import Card from '../components/ui/Card.jsx'
import Avatar from '../components/ui/Avatar.jsx'
import StatusBadge from '../components/ui/StatusBadge.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAuth } from '../auth/AuthContext.jsx'
import api from '../api/client.js'
import { useNotifications } from '../notifications/NotificationContext.jsx'
import { formatDate } from '../data/mockData.js'

const ROLE_DESCRIPTIONS = {
  admin: 'Platform administrator — manage users and donations.',
  donor: 'Food donor — list surplus meals for NGOs to claim.',
  ngo: 'NGO partner — rescue donations and distribute to those in need.',
  volunteer: 'Volunteer — pick up and deliver donations across the city.',
}

const NOTIFICATION_TYPES = [
  { key: 'food_added', label: 'New donation listed', description: 'When a donor adds a new food donation', group: 'Donations' },
  { key: 'food_accepted', label: 'Donation accepted', description: 'When an NGO accepts a donation', group: 'Donations' },
  { key: 'food_completed', label: 'Donation completed', description: 'When a donation is marked as completed', group: 'Donations' },
  { key: 'food_deleted', label: 'Donation deleted', description: 'When a donation is removed', group: 'Donations' },
  { key: 'donor_registered', label: 'Donor registered', description: 'When a new donor registers on the platform', group: 'Account' },
  { key: 'ngo_registered', label: 'NGO registered', description: 'When a new NGO registers on the platform', group: 'Account' },
  { key: 'ngo_approved', label: 'NGO approved', description: 'When your NGO account is approved', group: 'Account' },
  { key: 'ngo_rejected', label: 'NGO rejected', description: 'When your NGO account is rejected', group: 'Account' },
  { key: 'system', label: 'System updates', description: 'Platform announcements and updates', group: 'System' },
]

function Toggle({ enabled, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        enabled
          ? 'bg-indigo-600 dark:bg-indigo-500'
          : 'bg-slate-300 dark:bg-slate-600'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
          enabled ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  )
}

function EditProfileModal({ user, onClose, onSaved }) {
  const [values, setValues] = useState({ name: user.name || '', email: user.email || '', orgName: user.orgName || '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  const inputBase =
    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500'
  const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100 dark:border-slate-700'

  const handleSave = async () => {
    if (!values.name.trim()) {
      setError('Name is required')
      return
    }
    if (!values.email.trim()) {
      setError('Email is required')
      return
    }
    setBusy(true)
    setError('')
    try {
      const payload = { name: values.name.trim(), email: values.email.trim() }
      if (user.role === 'ngo') payload.orgName = values.orgName.trim()
      const res = await api.put('/auth/me', payload)
      onSaved(res.data)
      onClose()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md animate-scale-in rounded-2xl border border-slate-200/70 bg-white p-6 shadow-popover dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Edit Profile</h3>
            <p className="mt-0.5 text-xs text-slate-400">Update your account details</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Full name <span className="text-rose-500">*</span></span>
            <input value={values.name} onChange={set('name')} placeholder="Your name" className={`${inputBase} ${inputOk}`} />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Email <span className="text-rose-500">*</span></span>
            <input type="email" value={values.email} onChange={set('email')} placeholder="you@example.com" className={`${inputBase} ${inputOk}`} />
          </label>

          {user.role === 'ngo' && (
            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Organisation name</span>
              <input value={values.orgName} onChange={set('orgName')} placeholder="Organisation name" className={`${inputBase} ${inputOk}`} />
            </label>
          )}

          {error && (
            <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <XCircle size={14} className="shrink-0" /> {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={busy}
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Settings() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()
  const { preferences, emailPreferences: rawEmailPreferences, updatePreferences, updateEmailPreferences } = useNotifications()
  const emailPreferences = rawEmailPreferences || {}
  const safePreferences = preferences || {}
  const [saving, setSaving] = useState(false)
  const [emailSaving, setEmailSaving] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)

  const handleProfileSaved = (updatedUser) => {
    localStorage.setItem('foodbridge_user', JSON.stringify(updatedUser))
    refreshUser()
  }

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleToggle = async (key) => {
    setSaving(true)
    await updatePreferences({ ...preferences, [key]: !preferences[key] })
    setSaving(false)
  }

  const handleEmailToggle = async (key) => {
    setEmailSaving(true)
    await updateEmailPreferences({ ...emailPreferences, [key]: !emailPreferences[key] })
    setEmailSaving(false)
  }

  // Group notification types
  const groups = {}
  NOTIFICATION_TYPES.forEach((t) => {
    if (!groups[t.group]) groups[t.group] = []
    groups[t.group].push(t)
  })

  const rows = [
    { icon: Mail, label: 'Email', value: user.email || '—' },
    { icon: Tag, label: 'Role', value: <StatusBadge status={user.role} /> },
    {
      icon: Calendar,
      label: 'Member since',
      value: user.createdAt ? formatDate(user.createdAt) : '—',
    },
  ]

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Your account details and role on FoodBridge." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2" bodyClassName="p-0">
          <div className="flex flex-col gap-5 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:gap-6 dark:border-slate-800">
            <Avatar name={user.name} size="lg" className="h-16 w-16 text-xl" />
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">{user.name}</h2>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                {ROLE_DESCRIPTIONS[user.role] || 'FoodBridge member'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={user.role} />
              <button
                onClick={() => setEditingProfile(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Pencil size={13} /> Edit Profile
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-50 p-2 dark:divide-slate-800/60">
            {rows.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 px-4 py-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                  <Icon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
                  <div className="mt-0.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Your panel" subtitle="Where your role takes you">
            <ul className="space-y-2.5 text-sm">
              {[
                user.role === 'admin' && 'Dashboard & platform analytics',
                user.role === 'admin' && 'Manage all donations & users',
                user.role === 'donor' && 'List a new donation',
                user.role === 'donor' && 'Track the status of your donations',
                user.role === 'ngo' && 'Browse & accept available donations',
                user.role === 'ngo' && 'Manage your accepted pickups',
                user.role === 'volunteer' && 'Browse pickups available near you',
                user.role === 'volunteer' && 'Volunteer for & track delivery duties',
              ]
                .filter(Boolean)
                .map((item) => (
                  <li key={item} className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                    {item}
                  </li>
                ))}
            </ul>
          </Card>

          <Card title="In-App Notifications" subtitle="Control notifications shown inside the app">
            <div className="space-y-5">
              {Object.entries(groups).map(([group, types]) => (
                <div key={group}>
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group}
                  </p>
                  <div className="space-y-1">
                    {types.map(({ key, label, description }) => (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{description}</p>
                        </div>
                        <Toggle
                          enabled={safePreferences[key] !== false}
                          onChange={() => handleToggle(key)}
                          disabled={saving}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Email Notifications" subtitle="Receive email alerts for important events">
            <div className="space-y-5">
              {Object.entries(groups).map(([group, types]) => (
                <div key={`email-${group}`}>
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group}
                  </p>
                  <div className="space-y-1">
                    {types.map(({ key, label, description }) => (
                      <div
                        key={`email-${key}`}
                        className="flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500">{description}</p>
                        </div>
                        <Toggle
                          enabled={emailPreferences[key] !== false}
                          onChange={() => handleEmailToggle(key)}
                          disabled={emailSaving}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-6 dark:border-rose-500/20 dark:bg-rose-500/5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-700 dark:text-rose-400">
              <LogOut size={16} /> Session
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-rose-600/80 dark:text-rose-400/70">
              Sign out of FoodBridge on this device. You can sign back in anytime with your email and password.
            </p>
            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-xl bg-rose-600 py-2.5 text-xs font-semibold text-white transition-all hover:bg-rose-700 active:scale-[0.98]"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>

      {editingProfile && (
        <EditProfileModal user={user} onClose={() => setEditingProfile(false)} onSaved={handleProfileSaved} />
      )}
    </div>
  )
}
