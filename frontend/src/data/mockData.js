// Shared helpers previously mixed with template mock data. The panels now
// fetch everything from the API — only these utility functions remain.

export const initialsOf = (name) =>
  String(name || '?')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-emerald-500 to-teal-500',
  'from-rose-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-sky-500 to-cyan-500',
  'from-fuchsia-500 to-purple-500',
]

/** Deterministic gradient class for a given name (stable avatars). */
export const avatarGradient = (name) => {
  const n = String(name || '')
  let hash = 0
  for (let i = 0; i < n.length; i++) hash = (hash * 31 + n.charCodeAt(i)) >>> 0
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length]
}

const timeAgoUnits = (diffMs) => {
  const s = Math.floor(diffMs / 1000)
  if (s < 60) return { value: s, unit: 'sec' }
  const m = Math.floor(s / 60)
  if (m < 60) return { value: m, unit: 'min' }
  const h = Math.floor(m / 60)
  if (h < 24) return { value: h, unit: 'hr' }
  const d = Math.floor(h / 24)
  if (d < 30) return { value: d, unit: 'day' }
  const mo = Math.floor(d / 30)
  return { value: mo, unit: 'mo' }
}

/** "Aug 8, 2026" style date. */
export const formatDate = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

/** "5 min ago" style relative time. */
export const timeAgo = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  const { value: v, unit } = timeAgoUnits(Date.now() - d.getTime())
  const label = v === 1 ? unit : `${unit}s`
  return `${v} ${label} ago`
}
