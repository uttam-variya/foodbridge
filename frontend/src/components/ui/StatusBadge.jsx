const STYLES = {
  // Donation statuses
  pending: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  accepted: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  // User statuses
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  failed: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  suspended: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  // Roles
  admin: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  donor: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  ngo: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  volunteer: 'bg-cyan-50 text-cyan-700 ring-cyan-600/20',
  editor: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  viewer: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

const DOTS = {
  pending: 'bg-sky-500',
  accepted: 'bg-amber-500',
  completed: 'bg-emerald-500',
  active: 'bg-emerald-500',
  rejected: 'bg-rose-500',
  failed: 'bg-rose-500',
  suspended: 'bg-rose-500',
  admin: 'bg-indigo-500',
  donor: 'bg-emerald-500',
  ngo: 'bg-violet-500',
  volunteer: 'bg-cyan-500',
  editor: 'bg-violet-500',
  viewer: 'bg-slate-400',
}

export default function StatusBadge({ status }) {
  const key = String(status || 'viewer').toLowerCase()
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset ${STYLES[key] || STYLES.viewer}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[key] || DOTS.viewer}`} />
      {status}
    </span>
  )
}
