import { useEffect, useState } from 'react'
import { CheckCircle2, MapPin, UserCheck } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Toast from '../../components/ui/Toast.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { timeAgo } from '../../data/mockData.js'

export default function VolunteerAssignments() {
  const { data, loading, error, reload } = useFetch('/food/assignments')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleComplete = async (food) => {
    setBusyId(food._id)
    try {
      await api.put(`/food/complete/${food._id}`)
      setToast({ type: 'success', message: `\"${food.title}\" marked as delivered. 🎉` })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const pending = (data || []).filter((f) => f.status === 'accepted')
  const completed = (data || []).filter((f) => f.status === 'completed')

  return (
    <div>
      <PageHeader
        title="My Assignments"
        subtitle="Pickups assigned to you by an NGO partner."
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* In progress */}
        <Card
          title="In Progress"
          subtitle={`${pending.length} to deliver`}
          className="xl:col-span-2"
          bodyClassName="p-0"
        >
          {loading ? (
            <Loading label="Loading assignments…" />
          ) : pending.length === 0 ? (
            <EmptyState
              title="No assignments in progress"
              description="When an NGO assigns you a pickup, it will appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-6 py-3.5">Donation</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">Donor</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">Assigned by</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Assigned</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                  {pending.map((food) => (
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
                          <Avatar name={food.donor?.name || 'Donor'} size="sm" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{food.donor?.name || '—'}</span>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 lg:table-cell">
                        {food.acceptedBy ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={food.acceptedBy.name} size="sm" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{food.acceptedBy.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="hidden px-4 py-3.5 text-xs text-slate-400 sm:table-cell">{timeAgo(food.updatedAt)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleComplete(food)}
                            disabled={busyId === food._id}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <CheckCircle2 size={14} />
                            {busyId === food._id ? 'Updating…' : 'Mark Delivered'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Completed */}
        <Card title="Delivered" subtitle={`${completed.length} delivered`} bodyClassName="p-0">
          {loading ? (
            <Loading label="Loading…" />
          ) : completed.length === 0 ? (
            <EmptyState title="Nothing delivered yet" description="Completed assignments will be listed here." />
          ) : (
            <ul className="divide-y divide-slate-50 p-2 dark:divide-slate-800/60">
              {completed.map((food) => (
                <li key={food._id} className="flex items-start gap-3 rounded-xl p-3">
                  <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
                    <CheckCircle2 size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{food.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {food.quantity} · {food.donor?.name || 'Donor'} · {timeAgo(food.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={food.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Error banner when the list fails */}
      {error && !loading && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      )}
    </div>
  )
}
