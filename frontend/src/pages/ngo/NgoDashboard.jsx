import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Calendar, CheckCircle2, Clock, HeartHandshake, MapPin,
  PackageCheck, Truck, XCircle,
} from 'lucide-react'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Toast from '../../components/ui/Toast.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { timeAgo } from '../../data/mockData.js'

export default function NgoDashboard() {
  const { user } = useAuth()
  const available = useFetch('/food')
  const mine = useFetch('/food/mine')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const pickups = useMemo(() => {
    const rows = mine.data || []
    return {
      total: rows.length,
      inProgress: rows.filter((f) => f.status === 'accepted').length,
      completed: rows.filter((f) => f.status === 'completed').length,
    }
  }, [mine.data])

  const handleAccept = async (food) => {
    setBusyId(food._id)
    try {
      await api.put(`/food/accept/${food._id}`)
      setToast({ type: 'success', message: `"${food.title}" accepted — head to My Pickups.` })
      available.reload()
      mine.reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async (food) => {
    if (!window.confirm(`Skip "${food.title}"? It will be hidden from your list.`)) return
    setBusyId(food._id)
    try {
      await api.put(`/food/reject/${food._id}`)
      setToast({ type: 'success', message: `"${food.title}" skipped.` })
      available.reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-8">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Welcome Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 p-8 text-white sm:p-10">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        
        <div className="relative">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome, {user?.name?.split(' ')[0] || 'Partner'} 🤝
          </h1>
          <p className="mt-2 max-w-lg text-orange-100">
            Browse fresh food donations and help distribute them to communities in need.
          </p>
          <Link
            to="/ngo/accepted"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-orange-700 shadow-lg transition-all hover:scale-105 hover:shadow-xl active:scale-95"
          >
            <PackageCheck size={18} /> View My Pickups
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
            <Truck size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{(available.data || []).length}</p>
          <p className="mt-1 text-sm text-slate-500">Available Now</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Clock size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{pickups.inProgress}</p>
          <p className="mt-1 text-sm text-slate-500">In Progress</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{pickups.completed}</p>
          <p className="mt-1 text-sm text-slate-500">Completed</p>
        </div>
      </div>

      {/* Available Donations */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Available Donations</h2>
            <p className="mt-1 text-sm text-slate-500">Fresh food ready for pickup — claim what your community needs</p>
          </div>
          <Link
            to="/ngo/accepted"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:bg-orange-700 hover:shadow-lg active:scale-95"
          >
            <PackageCheck size={16} /> My Pickups
          </Link>
        </div>

        {available.loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
          </div>
        ) : available.error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
            {available.error}
          </div>
        ) : (available.data || []).length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center dark:border-slate-800">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Truck size={28} />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">No donations available right now</h3>
            <p className="mt-2 text-sm text-slate-500">New listings appear the moment a donor shares food. Check back soon!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(available.data || []).map((food) => (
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
                    {food.foodType && (
                      <div className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        food.foodType === 'Veg'
                          ? 'bg-green-500 text-white'
                          : 'bg-orange-500 text-white'
                      }`}>
                        {food.foodType}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-50">
                    <span className="text-5xl">🍽️</span>
                    {food.foodType && (
                      <div className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        food.foodType === 'Veg'
                          ? 'bg-green-500 text-white'
                          : 'bg-orange-500 text-white'
                      }`}>
                        {food.foodType}
                      </div>
                    )}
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
                      <span>{food.donor?.name || 'Anonymous Donor'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      {food.location}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400" />
                      Posted {timeAgo(food.createdAt)}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3 text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      📦 {food.quantity}
                    </span>
                    {food.expiryDate && (
                      <span className="text-amber-600">
                        ⏰ Expires {new Date(food.expiryDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      onClick={() => handleReject(food)}
                      disabled={busyId === food._id}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <XCircle size={13} />
                      {busyId === food._id ? 'Skipping…' : 'Skip'}
                    </button>
                    <button
                      onClick={() => handleAccept(food)}
                      disabled={busyId === food._id}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                    >
                      <CheckCircle2 size={13} />
                      {busyId === food._id ? 'Accepting…' : 'Accept'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Impact Banner */}
      {pickups.completed > 0 && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white sm:p-8">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <HeartHandshake size={20} /> Great Work! 🌟
              </h3>
              <p className="mt-1 text-sm text-emerald-100">
                You've completed <span className="font-bold text-white">{pickups.completed}</span> pickup{pickups.completed !== 1 ? 's' : ''}. 
                Your organization is making a real impact!
              </p>
            </div>
            <Link
              to="/ngo/accepted"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 shadow-lg transition-transform hover:scale-105 active:scale-95"
            >
              View All Pickups <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
