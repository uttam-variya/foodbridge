import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Calendar,
  CreditCard,
  Edit3,
  FileText,
  Globe,
  Hash,
  Mail,
  MapPin,
  Phone,
  Trash2,
  User,
  Webhook,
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
import { formatDate } from '../../data/mockData.js'

function InfoRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</p>
        <p className={`mt-0.5 truncate text-sm text-slate-800 dark:text-slate-100 ${mono ? 'font-mono' : 'font-medium'}`}>
          {value || <span className="italic text-slate-400">—</span>}
        </p>
      </div>
    </div>
  )
}

export default function DonorDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: donor, loading, error, reload } = useFetch(`/donors/${id}`)
  const [toast, setToast] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${donor.donorName} (${donor.donorId})? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await api.del(`/donors/${donor._id}`)
      navigate('/admin/donors')
    } catch (e) {
      setToast({ type: 'error', message: e.message })
      setDeleting(false)
    }
  }

  if (loading) return <Loading label="Loading donor…" />
  if (error || !donor) return <EmptyState title="Couldn't load donor" description={error || 'Donor not found'} />

  return (
    <div>
      <PageHeader
        title={donor.donorName}
        subtitle={`${donor.donorId} · ${donor.donorType}`}
        actions={
          <>
            <button
              onClick={() => navigate('/admin/donors')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-card transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              <ArrowLeft size={15} /> Back
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50 active:scale-95 disabled:opacity-50 dark:border-rose-500/30 dark:bg-transparent dark:hover:bg-rose-500/10"
            >
              <Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <Link
        to="/admin/donors"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft size={14} /> Back to donors
      </Link>

      {/* Profile hero */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 pb-14 pt-6 text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -left-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="relative flex flex-wrap items-center gap-4">
            <Avatar name={donor.donorName} size="lg" className="ring-4 ring-white/25" />
            <div className="min-w-0 flex-1 leading-tight">
              <h2 className="truncate text-xl font-bold">{donor.donorName}</h2>
              {donor.contactPersonName && (
                <p className="truncate text-sm text-indigo-100">Contact: {donor.contactPersonName}</p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium backdrop-blur-sm">
                  {donor.donorType}
                </span>
                <StatusBadge status={donor.status} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick-info cards */}
        <div className="relative -mt-6 z-10 grid grid-cols-1 gap-4 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Mail size={13} /> Email
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{donor.email}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Phone size={13} /> Phone
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{donor.phone}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <MapPin size={13} /> Location
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{donor.city}, {donor.state}</p>
          </div>
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Calendar size={13} /> Registered
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">
              {formatDate(donor.createdAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Detail cards */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Basic Information */}
        <Card title="Basic Information" subtitle="Donor profile details">
          <div className="space-y-4">
            <InfoRow icon={Building2} label="Donor Type" value={donor.donorType} />
            <InfoRow icon={Hash} label="Donor ID" value={donor.donorId} mono />
            <InfoRow icon={FileText} label="Donor Category" value={donor.donorCategory} />
            <InfoRow icon={User} label="Contact Person" value={donor.contactPersonName} />
            <InfoRow icon={Phone} label="Phone" value={donor.phone} mono />
            {donor.alternatePhone && (
              <InfoRow icon={Phone} label="Alternate Phone" value={donor.alternatePhone} mono />
            )}
            <InfoRow icon={Mail} label="Email" value={donor.email} />
            {donor.website && <InfoRow icon={Globe} label="Website" value={donor.website} />}
            <InfoRow icon={CreditCard} label="PAN / GST Number" value={donor.panGstNumber} mono />
            <InfoRow icon={CreditCard} label="Aadhaar Number" value={donor.aadhaarNumber} mono />
            <InfoRow icon={Calendar} label="Created" value={formatDate(donor.createdAt)} />
            <InfoRow icon={Webhook} label="Status" value={
              <span className="inline-flex items-center gap-1"><StatusBadge status={donor.status} /></span>
            } />
          </div>
        </Card>

        {/* Address Information */}
        <Card title="Address Information" subtitle="Registered address">
          <div className="space-y-4">
            <InfoRow icon={MapPin} label="Address Line 1" value={donor.addressLine1} />
            {donor.addressLine2 && (
              <InfoRow icon={MapPin} label="Address Line 2" value={donor.addressLine2} />
            )}
            <InfoRow icon={MapPin} label="Area / Locality" value={donor.areaLocality} />
            <InfoRow icon={Building2} label="City" value={donor.city} />
            <InfoRow icon={Building2} label="State" value={donor.state} />
            <InfoRow icon={Hash} label="Pincode" value={donor.pincode} mono />
          </div>
        </Card>
      </div>

      {/* Created / updated metadata */}
      <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white px-6 py-4 text-xs text-slate-500 shadow-card dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Record ID:</span> {donor._id}
        {donor.createdAt && (
          <span className="ml-4"><span className="font-semibold text-slate-700 dark:text-slate-300">Created:</span> {formatDate(donor.createdAt)}</span>
        )}
        {donor.updatedAt && donor.updatedAt !== donor.createdAt && (
          <span className="ml-4"><span className="font-semibold text-slate-700 dark:text-slate-300">Updated:</span> {formatDate(donor.updatedAt)}</span>
        )}
      </div>
    </div>
  )
}
