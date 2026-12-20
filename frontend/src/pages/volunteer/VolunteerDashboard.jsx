import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, MapPin, PackageCheck, Truck, UtensilsCrossed } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Toast from '../../components/ui/Toast.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { timeAgo } from '../../data/mockData.js'

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// "10 kg" / "60 boxes" / "120 plates" → 10 / 60 / 120. Falls back to 1 so a
// listed meal still counts towards the impact estimate.
const parseMeals = (quantity) => {
  const n = parseInt(String(quantity || ''), 10)
  return Number.isNaN(n) ? 1 : n
}

// Per-pickup distance in km as recorded by the backend (f.distance). Returns
// 0 when the record carries no distance data.
const pickupDistanceKm = (f) => {
  const n = parseFloat(String(f?.distance ?? ''))
  return Number.isFinite(n) && n > 0 ? n : 0
}

// Per-pickup hours volunteered. Prefers an explicit duration recorded by the
// backend (f.durationHours / f.hours / f.duration); otherwise derives the
// delivery duration from the record's own timestamps (completed − created).
const pickupHours = (f) => {
  const explicit = parseFloat(String(f?.durationHours ?? f?.hours ?? f?.duration ?? ''))
  if (Number.isFinite(explicit) && explicit > 0) return explicit
  const start = new Date(f?.createdAt)
  const end = new Date(f?.updatedAt)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0
  const ms = end.getTime() - start.getTime()
  return ms > 0 ? ms / 3_600_000 : 0
}

// Whole number when possible, otherwise one decimal (e.g. 12, 12.5).
const formatStatValue = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

// Personal impact banner — meals / distance / hours, calculated from the
// volunteer's delivered pickups.
function PersonalImpact({ pickups, volunteerId }) {
  const completed = useMemo(
    () => (pickups || []).filter(
      (f) => f.status === 'completed' && f.volunteer?._id === volunteerId,
    ),
    [pickups, volunteerId],
  )
  const deliveries = completed.length
  const meals = completed.reduce((sum, f) => sum + parseMeals(f.quantity), 0)
  const distance = completed.reduce((sum, f) => sum + pickupDistanceKm(f), 0)
  const hours = completed.reduce((sum, f) => sum + pickupHours(f), 0)

  const metrics = [
    {
      icon: UtensilsCrossed,
      label: 'Meals delivered',
      value: meals.toLocaleString(),
      sub: deliveries ? `${deliveries} delivery${deliveries === 1 ? '' : 's'} · from listed quantities` : 'no deliveries yet',
    },
    {
      icon: MapPin,
      label: 'Distance covered',
      value: deliveries > 0 ? `${formatStatValue(distance)} km` : '0 km',
      sub: deliveries ? `${deliveries} delivery${deliveries === 1 ? '' : 's'} · from recorded distances` : 'no deliveries yet',
    },
    {
      icon: Clock,
      label: 'Hours volunteered',
      value: deliveries > 0 ? `${formatStatValue(hours)} hr${hours === 1 ? '' : 's'}` : '0 hr',
      sub: deliveries ? `${deliveries} delivery${deliveries === 1 ? '' : 's'} · from delivery records` : 'no deliveries yet',
    },
  ]

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-6 text-white shadow-lg shadow-indigo-500/25">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-16 -left-8 h-32 w-32 rounded-full bg-white/10" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">Your Impact 🎉</h3>
            <p className="mt-0.5 text-xs text-indigo-100">Estimates based on your delivered pickups</p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-sm">
            {deliveries} delivery{deliveries === 1 ? '' : 's'} completed
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {metrics.map((m) => {
            const Icon = m.icon
            return (
              <div key={m.label} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                  <Icon size={18} />
                </span>
                <p className="mt-3 text-2xl font-extrabold leading-none">{m.value}</p>
                <p className="mt-1 text-xs font-semibold text-indigo-100">{m.label}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-indigo-200/80">{m.sub}</p>
              </div>
            )
          })}
        </div>

        {deliveries === 0 && (
          <p className="mt-4 text-xs font-medium text-indigo-100">
            Complete your first assigned delivery to start tracking your impact! 🚚
          </p>
        )}
      </div>
    </section>
  )
}

// Monday-based start of the current week.
function startOfWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const diff = d.getDay() === 0 ? -6 : 1 - d.getDay()
  d.setDate(d.getDate() + diff)
  return d
}

// "My Deliveries" — the volunteer's pickups laid out on a Mon–Sun grid.
function WeeklySchedule({ pickups, loading, error, volunteerId }) {
  // Only show pickups assigned to this volunteer.
  const myPickups = useMemo(
    () => (pickups || []).filter((f) => f.volunteer?._id === volunteerId),
    [pickups, volunteerId],
  )

  const week = useMemo(() => {
    const start = startOfWeek(new Date())
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    })
  }, [])

  const byDay = useMemo(() => {
    const map = {}
    week.forEach((d) => { map[d.toDateString()] = [] })
    ;(myPickups || []).forEach((f) => {
      const key = new Date(f.updatedAt || f.createdAt)
      if (Number.isNaN(key.getTime())) return
      const slot = map[key.toDateString()]
      if (slot) slot.push(f)
    })
    Object.values(map).forEach((arr) =>
      arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    )
    return map
  }, [myPickups, week])

  const weekTotal = Object.values(byDay).reduce((n, arr) => n + arr.length, 0)
  const todayKey = new Date().toDateString()

  return (
    <Card
      title="My Deliveries — This Week"
      subtitle={`${weekTotal} pickup${weekTotal === 1 ? '' : 's'} on your schedule`}
      bodyClassName="p-0"
    >
      {loading ? (
        <Loading label="Loading your schedule…" />
      ) : error ? (
        <EmptyState title="Couldn't load your schedule" description={error} />
      ) : weekTotal === 0 ? (
        <EmptyState
          title="No deliveries scheduled this week"
          description="Assigned pickups will appear on your weekly schedule once an NGO partner assigns you."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-7 lg:p-5">
          {week.map((day, i) => {
            const dayKey = day.toDateString()
            const items = byDay[dayKey] || []
            const isToday = dayKey === todayKey
            return (
              <div
                key={dayKey}
                className={`rounded-2xl border p-3 transition-colors ${
                  isToday
                    ? 'border-indigo-300 bg-indigo-50/60 dark:border-indigo-500/40 dark:bg-indigo-500/10'
                    : 'border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <p className={`text-[11px] font-bold uppercase tracking-wider ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>
                    {DAY_NAMES[i]}
                  </p>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      items.length
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-400 dark:bg-slate-700/60 dark:text-slate-500'
                    }`}
                  >
                    {items.length}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                  {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
                <div className="mt-2.5 space-y-1.5">
                  {items.length === 0 ? (
                    <p className="py-2 text-center text-[10px] text-slate-300 dark:text-slate-600">—</p>
                  ) : (
                    items.map((f) => (
                      <Link
                        key={f._id}
                        to="/volunteer/assignments"
                        title={`${f.title} · ${f.location}`}
                        className="block rounded-lg border border-slate-200/70 bg-white px-2 py-1.5 transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900"
                      >
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              f.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          <span className="truncate">{f.title}</span>
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-400">{f.quantity}</p>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}

export default function VolunteerDashboard() {
  const { user } = useAuth()
  const assigned = useFetch('/food/assignments')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  // Only count pickups assigned to this volunteer.
  const counts = useMemo(() => {
    const rows = (assigned.data || []).filter(
      (f) => f.volunteer?._id === user?._id,
    )
    return {
      total: rows.length,
      inProgress: rows.filter((f) => f.status === 'accepted').length,
      completed: rows.filter((f) => f.status === 'completed').length,
    }
  }, [assigned.data, user?._id])

  const handleComplete = async (food) => {
    setBusyId(food._id)
    try {
      await api.put(`/food/complete/${food._id}`)
      setToast({ type: 'success', message: `"${food.title}" marked as delivered. 🎉` })
      assigned.reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name?.split(' ')[0] || 'Volunteer'} 🙌`}
        subtitle="Your assigned pickups — deliver meals to those in need."
        actions={
          <Link
            to="/volunteer/assignments"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-95"
          >
            <PackageCheck size={16} /> My Assignments <Truck size={15} />
          </Link>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Assigned Pickups" value={counts.total} icon="bowl" gradient="from-cyan-500 to-sky-500" />
        <StatCard label="In Progress" value={counts.inProgress} icon="truck" gradient="from-amber-500 to-orange-500" />
        <StatCard label="Delivered" value={counts.completed} icon="trend" gradient="from-emerald-500 to-teal-500" />
      </div>

      <div className="mt-6">
        <PersonalImpact pickups={assigned.data} volunteerId={user?._id} />
      </div>

      <div className="mt-6">
        <WeeklySchedule
          pickups={assigned.data}
          loading={assigned.loading}
          error={assigned.error}
          volunteerId={user?._id}
        />
      </div>

      <div className="mt-6">
        <Card
          title="My Assigned Pickups"
          subtitle="Donations assigned to you by an NGO partner"
          bodyClassName="p-0"
        >
          {assigned.loading ? (
            <Loading label="Loading assignments…" />
          ) : assigned.error ? (
            <EmptyState title="Couldn't load assignments" description={assigned.error} />
          )          : (assigned.data || []).filter((f) => f.volunteer?._id === user?._id).length === 0 ? (
            <EmptyState
              title="No assignments yet"
              description="When an NGO partner assigns you a pickup, it will appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-6 py-3.5">Donation</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">Assigned by</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Posted</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                  {(assigned.data || [])
                    .filter((food) => food.volunteer?._id === user?._id)
                    .map((food) => (
                      <tr key={food._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{food.title}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                          <span>{food.quantity}</span>
                          <span className="inline-flex items-center gap-1"><MapPin size={11} /> {food.location}</span>
                        </p>
                      </td>
                      <td className="hidden px-4 py-3.5 md:table-cell">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={food.acceptedBy?.name || 'NGO'} size="sm" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{food.acceptedBy?.name || '—'}</span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 text-xs text-slate-400 sm:table-cell">{timeAgo(food.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end">
                          {food.status === 'accepted' ? (
                            <button
                              onClick={() => handleComplete(food)}
                              disabled={busyId === food._id}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2 size={14} />
                              {busyId === food._id ? 'Updating…' : 'Mark Delivered'}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              <CheckCircle2 size={14} />
                              Delivered
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
