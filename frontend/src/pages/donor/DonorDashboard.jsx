import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Calendar, CheckCircle2, Clock, HeartHandshake, MapPin,
  Package, Pencil, PlusCircle, Trash2, Utensils,
} from 'lucide-react'
import StatCard from '../../components/ui/StatCard.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Toast from '../../components/ui/Toast.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { timeAgo } from '../../data/mockData.js'

export default function DonorDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch('/food')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const counts = useMemo(() => {
    const rows = data || []
    return {
      total: rows.length,
      pending: rows.filter((f) => f.status === 'pending').length,
      accepted: rows.filter((f) => f.status === 'accepted').length,
      completed: rows.filter((f) => f.status === 'completed').length,
    }
  }, [data])

  const handleComplete = async (food) => {
    setBusyId(food._id)
    try {
      await api.put(`/food/complete/${food._id}`)
      setToast({ type: 'success', message: `"${food.title}" marked as delivered.` })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (food) => {
    if (!window.confirm(`Remove "${food.title}" from your donations?`)) return
    setBusyId(food._id)
    try {
      await api.del(`/food/${food._id}`)
      setToast({ type: 'success', message: 'Donation removed.' })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const statusConfig = {
    pending: { color: 'bg-amber-100 text-amber-700', label: 'Awaiting Pickup', icon: Clock },
    accepted: { color: 'bg-blue-100 text-blue-700', label: 'In Progress', icon: Package },
    completed: { color: 'bg-emerald-100 text-emerald-700', label: 'Delivered', icon: CheckCircle2 },
  }

  return (
    <div className="space-y-8">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-3xl p-8 text-white sm:p-10" style={{ backgroundImage: "url('/WhatsApp Image 2026-08-30 at 12.39.05 PM.jpeg')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-emerald-900/80 via-teal-900/70 to-cyan-900/60" />
        
        <div className="relative">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Let’s Make an Impact, {user?.name?.split(' ')[0] || 'Donor'} 🍱
          </h1>
          <p className="mt-2 max-w-lg text-emerald-100">
            Thank you for helping reduce food waste. Your generosity feeds communities in need.
          </p>
          <Link
            to="/donor/add"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-emerald-700 shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
          >
            <PlusCircle size={18} /> Share Surplus Food
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
            <Utensils size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{counts.total}</p>
          <p className="mt-1 text-sm text-slate-500">Total Donations</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Clock size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{counts.pending}</p>
          <p className="mt-1 text-sm text-slate-500">Pending</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Package size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{counts.accepted}</p>
          <p className="mt-1 text-sm text-slate-500">Accepted</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{counts.completed}</p>
          <p className="mt-1 text-sm text-slate-500">Completed</p>
        </div>
      </div>

      {/* Donations Grid */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">My Donations</h2>
            <p className="mt-1 text-sm text-slate-500">Track and manage your food donations</p>
          </div>
          <Link
            to="/donor/add"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-indigo-700 hover:shadow-lg active:scale-95"
          >
            <PlusCircle size={16} /> New Donation
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
            {error}
          </div>
        ) : (data || []).length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Utensils size={28} />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No donations yet</h3>
            <p className="mt-2 text-sm text-slate-500">Start sharing surplus food with those who need it.</p>
            <Link
              to="/donor/add"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-700 active:scale-95"
            >
              <PlusCircle size={16} /> Make your first donation
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data || []).map((food) => {
              const statusInfo = statusConfig[food.status] || statusConfig.pending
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
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 dark:text-white">{food.title}</h3>
                      {food.foodType && (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          food.foodType === 'Veg'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {food.foodType}
                        </span>
                      )}
                    </div>
                    
                    <div className="mt-3 space-y-2 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <Package size={14} className="text-slate-400" />
                        {food.quantity}
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-slate-400" />
                        {food.location}
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-slate-400" />
                        {timeAgo(food.createdAt)}
                      </div>
                    </div>

                    {food.expiryDate && (
                      <p className="mt-2 text-xs text-amber-600">
                        Expires: {new Date(food.expiryDate).toLocaleDateString()}
                      </p>
                    )}

                    {food.acceptedBy && (
                      <div className="mt-3 flex items-center gap-2 rounded-lg bg-slate-50 p-2.5 text-sm dark:bg-slate-800">
                        <div className="h-6 w-6 rounded-full bg-indigo-100 text-center text-xs font-semibold leading-6 text-indigo-600">
                          {(food.acceptedBy.name || 'N')[0]}
                        </div>
                        <span className="text-slate-600 dark:text-slate-300">
                          Claimed by <span className="font-medium">{food.acceptedBy.name}</span>
                        </span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2">
                      {food.status !== 'completed' && (
                        <button
                          onClick={() => navigate(`/donor/edit/${food._id}`)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-800"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(food)}
                        disabled={busyId === food._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-50 active:scale-95 disabled:opacity-50"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Impact Banner */}
      {counts.completed > 0 && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white sm:p-8">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <HeartHandshake size={20} /> Amazing Impact! 🎉
              </h3>
              <p className="mt-1 text-sm text-indigo-100">
                You've completed <span className="font-bold text-white">{counts.completed}</span> donation{counts.completed !== 1 ? 's' : ''}. 
                Together, we're making a difference!
              </p>
            </div>
            <Link
              to="/donor/add"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              Keep Going <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
