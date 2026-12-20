import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Mail,
  Pencil,
  Phone,
  Search,
  Trash2,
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

const TYPE_FILTERS = ['All', 'Individual', 'Restaurant', 'Hotel', 'Cafe', 'Company', 'Organization']
const STATUS_FILTERS = ['All', 'Active', 'Inactive']

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
]

const DONOR_TYPES = ['Individual', 'Restaurant', 'Hotel', 'Cafe', 'Company', 'Organization']
const DONOR_CATEGORIES = [
  'Food Producer', 'Food Distributor', 'Food Retailer', 'Corporate Donor',
  'Individual Donor', 'Event Organizer', 'Catering Service', 'Other',
]

const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
const selectBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none'

function Field({ label, required, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
        {label} {required && <span className="text-rose-500">*</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-slate-400">{hint}</span>}
      {error && (
        <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500">
          {error}
        </span>
      )}
    </label>
  )
}

/* ─── Edit / View Modal ─── */
function DonorModal({ mode, donor, onClose, onSaved }) {
  const [values, setValues] = useState({
    donorType: donor?.donorType || '',
    donorName: donor?.donorName || '',
    contactPersonName: donor?.contactPersonName || '',
    phone: donor?.phone?.replace('+91', '') || '',
    alternatePhone: donor?.alternatePhone?.replace('+91', '') || '',
    email: donor?.email || '',
    website: donor?.website || '',
    donorCategory: donor?.donorCategory || '',
    panGstNumber: donor?.panGstNumber || '',
    aadhaarNumber: donor?.aadhaarNumber || '',

    status: donor?.status || 'Active',
    addressLine1: donor?.addressLine1 || '',
    addressLine2: donor?.addressLine2 || '',
    areaLocality: donor?.areaLocality || '',
    city: donor?.city || '',
    state: donor?.state || '',
    pincode: donor?.pincode || '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const isView = mode === 'view'

  const validate = () => {
    if (isView) return true
    const next = {}
    if (!values.donorType) next.donorType = 'Required'
    if (!values.donorName.trim()) next.donorName = 'Required'
    if (!values.contactPersonName.trim()) next.contactPersonName = 'Required'
    if (!values.phone.trim()) next.phone = 'Required'
    if (!values.email.trim()) next.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Invalid'
    if (!values.donorCategory) next.donorCategory = 'Required'

    if (!values.addressLine1.trim()) next.addressLine1 = 'Required'
    if (!values.areaLocality.trim()) next.areaLocality = 'Required'
    if (!values.city.trim()) next.city = 'Required'
    if (!values.state) next.state = 'Required'
    if (!values.pincode.trim()) next.pincode = 'Required'
    else if (!/^\d{6}$/.test(values.pincode.trim())) next.pincode = '6 digits'
    if (values.aadhaarNumber && !/^\d{12}$/.test(values.aadhaarNumber.trim())) next.aadhaarNumber = '12 digits'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setBusy(true)
    try {
      await api.put(`/donors/${donor._id}`, {
        ...values,
        phone: '+91' + values.phone.trim(),
        alternatePhone: values.alternatePhone ? '+91' + values.alternatePhone.trim() : null,
        donorName: values.donorName.trim(),
        contactPersonName: values.contactPersonName.trim(),
        email: values.email.trim(),
        website: values.website.trim() || null,
        panGstNumber: values.panGstNumber.trim() || null,
        aadhaarNumber: values.aadhaarNumber.trim() || null,
        addressLine1: values.addressLine1.trim(),
        addressLine2: values.addressLine2.trim() || null,
        areaLocality: values.areaLocality.trim(),
        city: values.city.trim(),
        state: values.state,
        pincode: values.pincode.trim(),
      })
      onSaved('Donor updated successfully.')
      onClose()
    } catch (e) {
      setErrors({ _submit: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-10 sm:pt-16">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200/70 bg-white shadow-popover dark:border-slate-700 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isView ? 'Donor Details' : 'Edit Donor'}
            </h3>
            {donor?.donorId && (
              <p className="mt-0.5 text-xs text-slate-400">{donor.donorId}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            {/* Basic Info */}
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Basic Information
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Donor Type" required error={errors.donorType}>
                <select
                  value={values.donorType}
                  onChange={set('donorType')}
                  disabled={isView}
                  className={`${selectBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.donorType ? inputErr : inputOk}`}
                >
                  <option value="">Select type</option>
                  {DONOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Donor Category" required error={errors.donorCategory}>
                <select
                  value={values.donorCategory}
                  onChange={set('donorCategory')}
                  disabled={isView}
                  className={`${selectBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.donorCategory ? inputErr : inputOk}`}
                >
                  <option value="">Select category</option>
                  {DONOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Donor/Organization Name" required error={errors.donorName}>
                <input
                  value={values.donorName}
                  onChange={set('donorName')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.donorName ? inputErr : inputOk}`}
                />
              </Field>
              <Field label="Contact Person Name" required error={errors.contactPersonName}>
                <input
                  value={values.contactPersonName}
                  onChange={set('contactPersonName')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.contactPersonName ? inputErr : inputOk}`}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Phone" required error={errors.phone}>
                <div className="relative flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    +91
                  </span>
                  <input
                    value={values.phone}
                    onChange={set('phone')}
                    disabled={isView}
                    maxLength={10}
                    className={`${inputBase} rounded-l-none pl-3 ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.phone ? inputErr : inputOk}`}
                  />
                </div>
              </Field>
              <Field label="Alternate Phone" error={errors.alternatePhone}>
                <div className="relative flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    +91
                  </span>
                  <input
                    value={values.alternatePhone}
                    onChange={set('alternatePhone')}
                    disabled={isView}
                    maxLength={10}
                    className={`${inputBase} rounded-l-none pl-3 ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${inputOk}`}
                  />
                </div>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Email" required error={errors.email}>
                <input
                  type="email"
                  value={values.email}
                  onChange={set('email')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.email ? inputErr : inputOk}`}
                />
              </Field>
              <Field label="Website">
                <input
                  value={values.website}
                  onChange={set('website')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${inputOk}`}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="PAN/GST Number">
                <input
                  value={values.panGstNumber}
                  onChange={set('panGstNumber')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${inputOk}`}
                />
              </Field>
              <Field label="Aadhaar Number" error={errors.aadhaarNumber}>
                <input
                  value={values.aadhaarNumber}
                  onChange={set('aadhaarNumber')}
                  disabled={isView}
                  maxLength={12}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.aadhaarNumber ? inputErr : inputOk}`}
                />
              </Field>
              <Field label="Status">
                <select
                  value={values.status}
                  onChange={set('status')}
                  disabled={isView}
                  className={`${selectBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${inputOk}`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </Field>
            </div>



            {/* Address */}
            <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Address Information
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Address Line 1" required error={errors.addressLine1}>
                <input
                  value={values.addressLine1}
                  onChange={set('addressLine1')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.addressLine1 ? inputErr : inputOk}`}
                />
              </Field>
              <Field label="Address Line 2">
                <input
                  value={values.addressLine2}
                  onChange={set('addressLine2')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${inputOk}`}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Area/Locality" required error={errors.areaLocality}>
                <input
                  value={values.areaLocality}
                  onChange={set('areaLocality')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.areaLocality ? inputErr : inputOk}`}
                />
              </Field>
              <Field label="City" required error={errors.city}>
                <input
                  value={values.city}
                  onChange={set('city')}
                  disabled={isView}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.city ? inputErr : inputOk}`}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="State" required error={errors.state}>
                <select
                  value={values.state}
                  onChange={set('state')}
                  disabled={isView}
                  className={`${selectBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.state ? inputErr : inputOk}`}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Pincode" required error={errors.pincode}>
                <input
                  value={values.pincode}
                  onChange={set('pincode')}
                  disabled={isView}
                  maxLength={6}
                  className={`${inputBase} ${isView ? 'cursor-not-allowed bg-slate-50 dark:bg-slate-800' : ''} ${errors.pincode ? inputErr : inputOk}`}
                />
              </Field>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
          {errors._submit && (
            <p className="mr-auto text-xs font-medium text-rose-500">{errors._submit}</p>
          )}
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isView ? 'Close' : 'Cancel'}
          </button>
          {!isView && (
            <button
              onClick={handleSave}
              disabled={busy}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const PER_PAGE = 10

/* ─── Main Table Page ─── */
export default function AdminDonors() {
  const { data, loading, error, reload } = useFetch('/donors')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const donors = useMemo(() => {
    let rows = data || []
    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter(
        (d) =>
          (d.donorName || '').toLowerCase().includes(q) ||
          (d.donorId || '').toLowerCase().includes(q) ||
          (d.email || '').toLowerCase().includes(q) ||
          (d.contactPersonName || '').toLowerCase().includes(q) ||
          (d.city || '').toLowerCase().includes(q),
      )
    }
    if (typeFilter !== 'All') rows = rows.filter((d) => d.donorType === typeFilter)
    if (statusFilter !== 'All') rows = rows.filter((d) => d.status === statusFilter)
    return rows
  }, [data, query, typeFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(donors.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pagedDonors = donors.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  // Reset to page 1 when filters or search change
  useEffect(() => { setPage(1) }, [query, typeFilter, statusFilter])

  const handleDelete = async (donor) => {
    if (!window.confirm(`Delete ${donor.donorName} (${donor.donorId})? This cannot be undone.`)) return
    setBusyId(donor._id)
    try {
      await api.del(`/donors/${donor._id}`)
      setToast({ type: 'success', message: 'Donor deleted.' })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const handleExportCSV = () => {
    const headers = [
      'Donor ID', 'Donor Type', 'Name', 'Contact Person', 'Phone', 'Alternate Phone',
      'Email', 'Website', 'Category', 'PAN/GST', 'Aadhaar', 'Created',
      'Status', 'Address Line 1', 'Address Line 2', 'Area/Locality', 'City', 'State', 'Pincode',
    ]
    const rows = donors.map((d) => [
      d.donorId,
      d.donorType,
      d.donorName,
      d.contactPersonName,
      d.phone,
      d.alternatePhone || '',
      d.email,
      d.website || '',
      d.donorCategory,
      d.panGstNumber || '',
      d.aadhaarNumber || '',
      d.createdAt ? new Date(d.createdAt).toLocaleDateString('en-IN') : '',
      d.status,
      d.addressLine1,
      d.addressLine2 || '',
      d.areaLocality,
      d.city,
      d.state,
      d.pincode,
    ])
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `donors-export-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(url)
    setToast({ type: 'success', message: `Exported ${donors.length} donor${donors.length === 1 ? '' : 's'} to CSV.` })
  }

  const navigate = useNavigate()

  return (
    <div>
      <PageHeader
        title="Donor Management"
        subtitle={`View and manage all registered donors (${(data || []).length} total).`}
        actions={
          <>
            {donors.length > 0 && (
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-card transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                <Download size={16} /> Export CSV
              </button>
            )}
          </>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <Card bodyClassName="p-0">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:px-6 dark:border-slate-800">
          <div className="relative min-w-56 flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              placeholder="Search name, ID, email, city…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <Building2 size={13} className="ml-2 text-slate-400" />
            {TYPE_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setTypeFilter(f)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  typeFilter === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  statusFilter === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <Loading label="Loading donors…" />
        ) : error ? (
          <EmptyState title="Couldn't load donors" description={error} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-6 py-3.5">Donor</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Type</th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">Contact</th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">Location</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Created</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {pagedDonors.map((donor) => (
                  <tr key={donor._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={donor.donorName} size="sm" />
                        <div className="min-w-0 leading-tight">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{donor.donorName}</p>
                          <p className="truncate text-xs text-slate-400">{donor.donorId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 md:table-cell">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {donor.donorType}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <div className="space-y-0.5">
                        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Mail size={12} /> {donor.email}
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Phone size={12} /> {donor.phone}
                        </p>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{donor.city}, {donor.state}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={donor.status} />
                    </td>
                    <td className="hidden px-4 py-3.5 text-xs text-slate-500 sm:table-cell dark:text-slate-400">
                      {formatDate(donor.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/admin/donors/${donor._id}`)}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => setModal({ mode: 'edit', donor })}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                          title="Edit donor"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(donor)}
                          disabled={busyId === donor._id}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-500/10"
                          title="Delete donor"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pagedDonors.length === 0 && donors.length > 0 && (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No results on this page"
                        description="Try a different page or adjust your filters."
                        action={
                          <button
                            onClick={() => setPage(1)}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                          >
                            Go to first page
                          </button>
                        }
                      />
                    </td>
                  </tr>
                )}
                {donors.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No donors found"
                        description={query || typeFilter !== 'All' || statusFilter !== 'All'
                          ? 'Try adjusting your search or filters.'
                          : 'Register your first donor to get started.'}
                        action={
                          query || typeFilter !== 'All' || statusFilter !== 'All' ? (
                            <button
                              onClick={() => { setQuery(''); setTypeFilter('All'); setStatusFilter('All') }}
                              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                            >
                              <Search size={14} /> Clear filters
                            </button>
                          ) : null
                        }
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && donors.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-3.5 sm:px-6 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{((safePage - 1) * PER_PAGE) + 1}
              –{Math.min(safePage * PER_PAGE, donors.length)}</span> of{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{donors.length}</span>{' '}
              {donors.length === 1 ? 'donor' : 'donors'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={14} /> Prev
              </button>

              {/* Page number buttons */}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                .reduce((acc, p, i, arr) => {
                  if (i > 0 && p - arr[i - 1] > 1) acc.push('…' + p)
                  acc.push(p)
                  return acc
                }, [])
                .map((item) => {
                  if (typeof item === 'string') {
                    const p = Number(item.slice(1))
                    return (
                      <span key={item} className="px-1 text-xs text-slate-400">…</span>
                    )
                  }
                  return (
                    <button
                      key={item}
                      onClick={() => setPage(item)}
                      className={`h-9 min-w-[36px] rounded-lg text-xs font-semibold transition-all ${
                        safePage === item
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {modal && (
        <DonorModal
          mode={modal.mode}
          donor={modal.donor}
          onClose={() => setModal(null)}
          onSaved={(msg) => { setToast({ type: 'success', message: msg }); reload() }}
        />
      )}
    </div>
  )
}
