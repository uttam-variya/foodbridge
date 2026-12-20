import { useEffect, useMemo, useState } from 'react'
import {
  ChevronLeft, ChevronRight, Filter, Search, Trash2, UserMinus, UserPlus, X,
} from 'lucide-react'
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

const PAGE_SIZE = 8
const STATUS_FILTERS = ['All', 'pending', 'accepted', 'completed']

export default function AdminFoods() {
  const { data, loading, error, reload } = useFetch('/food')
  const volunteers = useFetch('/users/volunteers')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState(null)
  const [assignModal, setAssignModal] = useState(null)
  const [assigning, setAssigning] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const foods = useMemo(() => {
    let rows = data || []
    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter(
        (f) =>
          (f.title || '').toLowerCase().includes(q) ||
          (f.location || '').toLowerCase().includes(q) ||
          (f.donor?.name || '').toLowerCase().includes(q),
      )
    }
    if (status !== 'All') rows = rows.filter((f) => f.status === status)
    return rows
  }, [data, query, status])

  const totalPages = Math.max(1, Math.ceil(foods.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = foods.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return
    try {
      await api.del(`/food/${id}`)
      setToast({ type: 'success', message: 'Donation deleted.' })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    }
  }

  const handleAssign = async (volunteerId) => {
    if (!assignModal) return
    setAssigning(true)
    try {
      await api.put(`/food/assign-volunteer/${assignModal._id}`, { volunteerId })
      const vol = (volunteers.data || []).find((v) => v._id === volunteerId)
      const label = assignModal.volunteer ? 'Reassigned' : 'Assigned'
      setToast({ type: 'success', message: `"${assignModal.title}" ${label.toLowerCase()} to ${vol?.name || 'volunteer'}.` })
      setAssignModal(null)
      reload()
      volunteers.reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setAssigning(false)
    }
  }

  const handleUnassign = async (food) => {
    if (!window.confirm(`Unassign volunteer from "${food.title}"?`)) return
    try {
      await api.put(`/food/unassign-volunteer/${food._id}`)
      setToast({ type: 'success', message: `Volunteer removed from "${food.title}".` })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    }
  }

  const resetSearch = () => {
    setQuery('')
    setStatus('All')
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="All Donations"
        subtitle={`Every donation listed on FoodBridge (${(data || []).length} total).`}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <Card bodyClassName="p-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:px-6 dark:border-slate-800">
          <div className="relative min-w-56 flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search title, location, donor…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                onClick={resetSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <Filter size={13} className="ml-2 text-slate-400" />
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => {
                  setStatus(f)
                  setPage(1)
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                  status === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loading label="Loading donations…" />
        ) : error ? (
          <EmptyState title="Couldn't load donations" description={error} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">                <thead>
                  <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-6 py-3.5">Donation</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">Donor</th>
                    <th className="hidden px-4 py-3.5 md:table-cell">NGO</th>
                    <th className="hidden px-4 py-3.5 lg:table-cell">Volunteer</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Posted</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {pageRows.map((food) => (
                  <tr key={food._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        {food.image ? (
                          <img src={food.image} alt={food.title} className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-400 dark:bg-slate-800">
                            🍽️
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{food.title}</p>
                            {food.foodType && (
                              <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                food.foodType === 'Veg'
                                  ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                                  : 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400'
                              }`}>
                                {food.foodType === 'Veg' ? '🟢 Veg' : '🟠 Non-Veg'}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-400">{food.quantity} · {food.location}</p>
                          {food.expiryDate && (
                            <p className="mt-0.5 text-[11px] text-slate-400">Exp: {new Date(food.expiryDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={food.donor?.name || 'Donor'} size="sm" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">{food.donor?.name || '—'}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-slate-500 md:table-cell dark:text-slate-400">
                      {food.acceptedBy?.name || '—'}
                    </td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      {food.volunteer ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={food.volunteer.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-300">{food.volunteer.name}</p>
                            <div className="mt-0.5 flex items-center gap-1.5">
                              <button
                                onClick={() => setAssignModal(food)}
                                className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                              >
                                Change
                              </button>
                              <span className="text-slate-300 dark:text-slate-600">·</span>
                              <button
                                onClick={() => handleUnassign(food)}
                                className="text-[11px] font-semibold text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={food.status} />
                    </td>
                    <td className="hidden px-4 py-3.5 text-xs text-slate-400 sm:table-cell">{timeAgo(food.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {food.status === 'accepted' && (
                          <button
                            onClick={() => setAssignModal(food)}
                            className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10"
                            title={food.volunteer ? 'Change volunteer' : 'Assign volunteer'}
                          >
                            {food.volunteer ? <UserMinus size={15} /> : <UserPlus size={15} />}
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(food._id, food.title)}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={7}>
                      <EmptyState
                        title="No donations found"
                        description="Try adjusting your search or filters."
                        action={
                          <button
                            onClick={resetSearch}
                            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                          >
                            Clear filters
                          </button>
                        }
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

      {/* Assign Volunteer Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {assignModal.volunteer ? 'Change Volunteer' : 'Assign Volunteer'}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{assignModal.volunteer ? 'Reassign' : 'Pick a volunteer for'} "{assignModal.title}"</p>
              </div>
              <button
                onClick={() => setAssignModal(null)}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 max-h-64 overflow-y-auto">
              {volunteers.loading ? (
                <Loading label="Loading volunteers…" />
              ) : (volunteers.data || []).length === 0 ? (
                <EmptyState
                  title="No volunteers found"
                  description="There are no active volunteers to assign."
                />
              ) : (
                <ul className="space-y-2">
                  {(volunteers.data || []).map((vol) => (
                    <li key={vol._id}>
                      <button
                        onClick={() => handleAssign(vol._id)}
                        disabled={assigning}
                        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/50 active:scale-[0.98] disabled:opacity-50 dark:border-slate-700 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                      >
                        <Avatar name={vol.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{vol.name}</p>
                          <p className="truncate text-xs text-slate-400">{vol.email}</p>
                        </div>
                        <UserPlus size={16} className="shrink-0 text-indigo-500" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {pageRows.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}
            </span>
            –<span className="font-semibold text-slate-700 dark:text-slate-200">{(safePage - 1) * PAGE_SIZE + pageRows.length}</span> of{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{foods.length}</span> donations
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition-all ${
                  p === safePage
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
