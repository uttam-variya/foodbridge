import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, Calendar, CheckCircle2, Clock, Edit3, Leaf, MapPin, Package,
  Trash2, User, UtensilsCrossed,
} from 'lucide-react'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Toast from '../../components/ui/Toast.jsx'
import api from '../../api/client.js'
import { timeAgo } from '../../data/mockData.js'

export default function DonorFoodDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [food, setFood] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function fetchFood() {
      try {
        const res = await api.get(`/food/${id}`)
        if (!cancelled) setFood(res.data || res)
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchFood()
    return () => { cancelled = true }
  }, [id])

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleDelete = async () => {
    if (!window.confirm(`Remove "${food.title}" from your donations?`)) return
    setDeleting(true)
    try {
      await api.del(`/food/${food._id}`)
      navigate('/donor/dashboard')
    } catch (e) {
      setToast({ type: 'error', message: e.message })
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Link to='/donor/dashboard' className='mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900'>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      </div>
    )
  }

  if (error || !food) {
    return (
      <div className="space-y-6">
        <Link to='/donor/dashboard' className='mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900'>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
          <p className="text-rose-700">{error || 'Donation not found'}</p>
        </div>
      </div>
    )
  }

  const statusConfig = {
    pending: { color: 'bg-amber-100 text-amber-700', label: 'Awaiting Pickup', icon: Clock },
    accepted: { color: 'bg-blue-100 text-blue-700', label: 'In Progress', icon: Package },
    completed: { color: 'bg-emerald-100 text-emerald-700', label: 'Delivered', icon: CheckCircle2 },
  }
  const statusInfo = statusConfig[food.status] || statusConfig.pending
  const StatusIcon = statusInfo.icon

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div>
        <Link to='/donor/dashboard' className='mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900'>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      {/* Hero Card */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm border border-slate-200 dark:border-slate-800 dark:bg-slate-900">
        {/* Image Section */}
        {food.image ? (
          <div className="relative h-56 overflow-hidden sm:h-64">
            <img src={food.image} alt={food.title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusInfo.color}`}>
                <StatusIcon size={14} /> {statusInfo.label}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative flex h-48 items-center justify-center bg-gradient-to-br from-indigo-100 to-violet-100 sm:h-56">
            <span className="text-6xl">🍽️</span>
            <div className="absolute bottom-4 left-4">
              <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${statusInfo.color}`}>
                <StatusIcon size={14} /> {statusInfo.label}
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{food.title}</h1>
              {food.foodType && (
                <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  food.foodType === 'Veg'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-orange-100 text-orange-700'
                }`}>
                  <Leaf size={12} /> {food.foodType}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {food.status !== 'completed' && (
                <button
                  onClick={() => navigate(`/donor/edit/${food._id}`)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95"
                >
                  <Edit3 size={15} /> Edit
                </button>
              )}
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50 active:scale-95 disabled:opacity-50"
              >
                <Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Package size={13} /> Quantity
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                {food.quantity || '—'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <MapPin size={13} /> Location
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                {food.location || '—'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Calendar size={13} /> Expiry
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                {food.expiryDate ? new Date(food.expiryDate).toLocaleDateString() : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Clock size={13} /> Posted
              </div>
              <p className="mt-1.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                {timeAgo(food.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Donation Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <UtensilsCrossed size={20} className="text-indigo-500" /> Donation Details
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="text-sm text-slate-500">Food Title</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{food.title}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="text-sm text-slate-500">Quantity</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{food.quantity || '—'}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="text-sm text-slate-500">Location</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{food.location || '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">Food Type</span>
              <span className="text-sm font-medium text-slate-900 dark:text-white">
                {food.foodType === 'Veg' ? '🟢 Vegetarian' : '🟠 Non-Vegetarian'}
              </span>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Clock size={20} className="text-violet-500" /> Timeline
          </h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <Calendar size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Packaging Date</p>
                <p className="text-xs text-slate-500">
                  {food.packagingDate ? new Date(food.packagingDate).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Calendar size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Expiry Date</p>
                <p className="text-xs text-slate-500">
                  {food.expiryDate ? new Date(food.expiryDate).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Clock size={14} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Posted</p>
                <p className="text-xs text-slate-500">
                  {food.createdAt ? new Date(food.createdAt).toLocaleString() : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Accepted By / Volunteer */}
      {(food.acceptedBy || food.volunteer) && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {food.acceptedBy && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
                <User size={20} className="text-emerald-500" /> Accepted By
              </h2>
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-600">
                  {(food.acceptedBy.name || 'N')[0]}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{food.acceptedBy.name}</p>
                  <p className="text-sm text-slate-500">NGO Partner</p>
                </div>
              </div>
            </div>
          )}
          {food.volunteer && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
                <User size={20} className="text-blue-500" /> Volunteer
              </h2>
              <div className="mt-4 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-600">
                  {(food.volunteer.name || 'V')[0]}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{food.volunteer.name}</p>
                  <p className="text-sm text-slate-500">Delivery Volunteer</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Record Metadata */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Record ID:</span> {food._id}
        {food.createdAt && (
          <span className="ml-4">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Created:</span> {new Date(food.createdAt).toLocaleString()}
          </span>
        )}
        {food.updatedAt && food.updatedAt !== food.createdAt && (
          <span className="ml-4">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Updated:</span> {new Date(food.updatedAt).toLocaleString()}
          </span>
        )}
      </div>
    </div>
  )
}
