import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, Package, Truck, UserMinus, UserPlus, X, XCircle,
} from 'lucide-react'
import Toast from '../../components/ui/Toast.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { timeAgo } from '../../data/mockData.js'

export default function NgoAccepted() {
  const { data, loading, error, reload } = useFetch('/food/mine')
  const volunteers = useFetch('/users/volunteers')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)
  const [filter, setFilter] = useState('all')
  const [assignModal, setAssignModal] = useState(null)
  const [assigning, setAssigning] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const filteredData = useMemo(() => {
    const rows = data || []
    if (filter === 'all') return rows
    return rows.filter((f) => f.status === filter)
  }, [data, filter])

  const counts = useMemo(() => {
    const rows = data || []
    return {
      all: rows.length,
      accepted: rows.filter((f) => f.status === 'accepted').length,
      completed: rows.filter((f) => f.status === 'completed').length,
    }
  }, [data])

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

  const handleMarkDelivered = async (food) => {
    setBusyId(food._id)
    try {
      await api.put(`/food/complete/${food._id}`)
      setToast({ type: 'success', message: `"${food.title}" marked as delivered!` })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const statusConfig = {
    accepted: { color: 'bg-amber-100 text-amber-700', label: 'Pickup Scheduled', icon: Clock },
    completed: { color: 'bg-emerald-100 text-emerald-700', label: 'Delivered', icon: CheckCircle2 },
  }

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div>
        <Link
          to="/ngo/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Available
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Pickups</h1>
        <p className="mt-1 text-sm text-slate-500">Track donations you've accepted and mark them as delivered</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {[
          { key: 'all', label: 'All', count: counts.all },
          { key: 'accepted', label: 'In Progress', count: counts.accepted },
          { key: 'completed', label: 'Completed', count: counts.completed },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
              filter === tab.key
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {tab.label}
            <span className={`rounded-full px-2 py-0.5 text-xs ${
              filter === tab.key ? 'bg-white/20' : 'bg-slate-100'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Pickups Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
          {error}
        </div>
      ) : filteredData.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Package size={28} />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            {filter === 'all' ? 'No pickups yet' : `No ${filter} pickups`}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {filter === 'all' ? 'Accept donations from the available list to get started.' : 'Try a different filter.'}
          </p>
          {filter === 'all' && (
            <Link
              to="/ngo/dashboard"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-orange-700 active:scale-95"
            >
              Browse Donations
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredData.map((food) => {
            const statusInfo = statusConfig[food.status] || statusConfig.accepted
            const StatusIcon = statusInfo.icon
            
            return (
              <div
                key={food._id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Image */}
                {food.image ? (
                  <div className="relative h-40 overflow-hidden">
                    <img
                      src={food.image}
                      alt={food.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusInfo.color}`}>
                      <StatusIcon size={12} /> {statusInfo.label}
                    </div>
                  </div>
                ) : (
                  <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-50">
                    <span className="text-5xl">🍽️</span>
                    <div className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusInfo.color}`}>
                      <StatusIcon size={12} /> {statusInfo.label}
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-semibold text-slate-900 dark:text-white">{food.title}</h3>
                  
                  <div className="mt-3 space-y-2 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-indigo-100 text-center text-xs font-semibold leading-6 text-indigo-600">
                        {(food.donor?.name || 'D')[0]}
                      </div>
                      <span>{food.donor?.name || 'Anonymous'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      {food.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <Package size={14} className="text-slate-400" />
                      {food.quantity}
                    </div>
                  </div>

                  {food.expiryDate && (
                    <p className="mt-3 text-xs text-amber-600">
                      ⏰ Expires: {new Date(food.expiryDate).toLocaleDateString()}
                    </p>
                  )}

                  {/* Assigned Volunteer Info */}
                  {food.status === 'accepted' && food.volunteer && (
                    <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={food.volunteer.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{food.volunteer.name}</p>
                            <p className="truncate text-xs text-slate-400">{food.volunteer.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setAssignModal(food)}
                            className="rounded-lg p-1.5 text-indigo-500 transition-colors hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-500/10"
                            title="Change volunteer"
                          >
                            <UserMinus size={14} />
                          </button>
                          <button
                            onClick={() => handleUnassign(food)}
                            className="rounded-lg p-1.5 text-rose-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                            title="Remove volunteer"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action */}
                  {food.status === 'accepted' && (
                    <div className="mt-4 flex items-center gap-2">
                      {!food.volunteer && (
                        <button
                          onClick={() => setAssignModal(food)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-xs font-semibold text-indigo-700 transition-all hover:bg-indigo-100 active:scale-95 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-400"
                        >
                          <UserPlus size={13} />
                          Assign Volunteer
                        </button>
                      )}
                      <button
                        onClick={() => handleMarkDelivered(food)}
                        disabled={busyId === food._id}
                        className={`${food.volunteer ? 'flex-1' : 'flex-1'} inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95 disabled:opacity-50`
                        }
                      >
                        <CheckCircle2 size={14} />
                        {busyId === food._id ? 'Marking…' : 'Mark Delivered'}
                      </button>
                    </div>
                  )}
                  {food.status === 'completed' && (
                    <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
                      <CheckCircle2 size={16} /> Successfully Delivered
                    </div>
                  )}
                </div>
              </div>
            )
          })}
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
                <div className="flex items-center justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                </div>
              ) : (volunteers.data || []).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="text-sm font-medium text-slate-500">No volunteers available</p>
                  <p className="mt-1 text-xs text-slate-400">There are no active volunteers to assign.</p>
                </div>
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
    </div>
  )
}
