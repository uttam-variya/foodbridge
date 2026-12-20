import { useState } from 'react'
import { Building2, Calendar, CreditCard, FileText, Globe, Hash, KeyRound, Mail, MapPin, Phone, UserRound, X } from 'lucide-react'
import api from '../../api/client.js'

const ROLE_OPTIONS = [
  { id: 'donor', title: 'Donor' },
  { id: 'ngo', title: 'NGO' },
  { id: 'volunteer', title: 'Volunteer' },
]

const ROLE_OPTIONS_EDIT = [...ROLE_OPTIONS, { id: 'admin', title: 'Admin' }]

const STATUS_OPTIONS = ['active', 'pending', 'rejected']

const DONOR_TYPES = ['Individual', 'Restaurant', 'Hotel', 'Cafe', 'Company', 'Organization']
const DONOR_CATEGORIES = [
  'Food Producer', 'Food Distributor', 'Food Retailer', 'Corporate Donor',
  'Individual Donor', 'Event Organizer', 'Catering Service', 'Other',
]
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
]

const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500'
const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
const selectBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'

function Field({ label, error, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium text-slate-700 dark:text-slate-300">
        <span>{label}</span>
        {hint && <span className="text-[11px] font-normal text-slate-400">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs font-medium text-rose-500">{error}</span>}
    </label>
  )
}

export default function UserModal({ mode, user, onClose, onSaved }) {
  const isAdd = mode === 'add'
  const isEdit = mode === 'edit'

  const [role, setRole] = useState(user?.role || 'donor')
  const [values, setValues] = useState({
    name: user?.name || '',
    email: user?.email || '',
    orgName: user?.orgName || '',
    status: user?.status || 'active',
    password: '',
    // Donor-specific fields
    donorType: user?.donorType || '',
    donorName: user?.donorName || '',
    contactPersonName: user?.contactPersonName || '',
    phone: user?.phone?.replace('+91', '') || '',
    alternatePhone: user?.alternatePhone?.replace('+91', '') || '',
    website: user?.website || '',
    donorCategory: user?.donorCategory || '',
    panGstNumber: user?.panGstNumber || '',
    aadhaarNumber: user?.aadhaarNumber || '',

    donorStatus: user?.status || 'Active',
    addressLine1: user?.addressLine1 || '',
    addressLine2: user?.addressLine2 || '',
    areaLocality: user?.areaLocality || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Name is required'
    if (!values.email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address'
    if (role === 'ngo' && !values.orgName.trim()) next.orgName = 'Organisation name is required'
    if (isAdd) {
      if (!values.password.trim()) next.password = 'Password is required'
      else if (values.password.trim().length < 6) next.password = 'At least 6 characters'
    } else if (isEdit && values.password && values.password.trim().length < 6) {
      next.password = 'At least 6 characters'
    }

    // Donor-specific validation
    if (role === 'donor' && isAdd) {
      if (!values.donorType) next.donorType = 'Required'
      if (!values.contactPersonName.trim()) next.contactPersonName = 'Required'
      if (!values.phone.trim()) next.phone = 'Required'
      else if (!/^\d{10}$/.test(values.phone.trim())) next.phone = 'Must be 10 digits'
      if (!values.donorCategory) next.donorCategory = 'Required'
      if (!values.addressLine1.trim()) next.addressLine1 = 'Required'
      if (!values.areaLocality.trim()) next.areaLocality = 'Required'
      if (!values.city.trim()) next.city = 'Required'
      if (!values.state) next.state = 'Required'
      if (!values.pincode.trim()) next.pincode = 'Required'
      else if (!/^\d{6}$/.test(values.pincode.trim())) next.pincode = '6 digits'
      if (values.aadhaarNumber && !/^\d{12}$/.test(values.aadhaarNumber.trim())) next.aadhaarNumber = '12 digits'
    }

    return next
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    setServerError('')
    try {
      if (isAdd) {
        const payload = { name: values.name, email: values.email, password: values.password, role }
        if (role === 'ngo') payload.orgName = values.orgName.trim()

        const res = await api.post('/users', payload)
        const createdUser = res.data

        // If donor role, also create the donor record
        if (role === 'donor') {
          await api.post('/donors', {
            donorType: values.donorType,
            donorName: values.name.trim(),
            contactPersonName: values.contactPersonName.trim(),
            phone: '+91' + values.phone.trim(),
            alternatePhone: values.alternatePhone ? '+91' + values.alternatePhone.trim() : null,
            email: values.email.trim(),
            website: values.website.trim() || null,
            donorCategory: values.donorCategory,
            panGstNumber: values.panGstNumber.trim() || null,
            aadhaarNumber: values.aadhaarNumber.trim() || null,

            status: values.donorStatus || 'Active',
            addressLine1: values.addressLine1.trim(),
            addressLine2: values.addressLine2.trim() || null,
            areaLocality: values.areaLocality.trim(),
            city: values.city.trim(),
            state: values.state,
            pincode: values.pincode.trim(),
          })
        }

        const label = role === 'ngo' ? 'NGO' : role === 'volunteer' ? 'Volunteer' : 'Donor'
        onSaved(`${label} user created.`)
      } else {
        const payload = {
          name: values.name,
          email: values.email,
          role,
          orgName: role === 'ngo' ? values.orgName.trim() : '',
          status: values.status,
        }
        if (values.password) payload.password = values.password
        await api.put(`/users/${user._id}`, payload)
        onSaved('User updated.')
      }
      onClose()
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const showDonorFields = role === 'donor' && isAdd

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-10 sm:pt-16">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className={`relative max-h-[90vh] w-full animate-scale-in overflow-y-auto rounded-2xl border border-slate-200/70 bg-white p-6 shadow-popover dark:border-slate-700 dark:bg-slate-900 ${showDonorFields ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {isAdd ? 'Add User' : `Edit ${user?.name || 'User'}`}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {isAdd ? 'Create a donor, NGO or volunteer account' : "Update this user's details"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Role picker — only when creating */}
          {isAdd && (
            <Field label="Account type">
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value)
                  setErrors((err) => ({ ...err, orgName: undefined }))
                }}
                className={`${inputBase} ${inputOk}`}
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.title}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {isEdit && (
            <Field label="Account type">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={`${inputBase} ${inputOk}`}
              >
                {ROLE_OPTIONS_EDIT.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.title}
                  </option>
                ))}
              </select>
            </Field>
          )}

          {role === 'ngo' && (
            <Field label={isAdd ? 'Organisation name' : 'Organisation'} error={errors.orgName}>
              <div className="relative">
                <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={values.orgName}
                  onChange={set('orgName')}
                  placeholder="Annapurna Foundation"
                  className={`${inputBase} pl-11 ${errors.orgName ? inputErr : inputOk}`}
                />
              </div>
            </Field>
          )}

          <Field label={role === 'ngo' ? 'Contact person' : 'Full name'} error={errors.name}>
            <div className="relative">
              <UserRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={values.name}
                onChange={set('name')}
                placeholder="Rahul Sharma"
                className={`${inputBase} pl-11 ${errors.name ? inputErr : inputOk}`}
              />
            </div>
          </Field>

          <Field label="Email address" error={errors.email}>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={values.email}
                onChange={set('email')}
                placeholder="you@example.com"
                className={`${inputBase} pl-11 ${errors.email ? inputErr : inputOk}`}
              />
            </div>
          </Field>

          {isEdit && (
            <Field label="Status">
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setValues((v) => ({ ...v, status: s }))}
                    className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-all ${
                      values.status === s
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Field>
          )}

          <Field
            label={isEdit ? 'New password' : 'Password'}
            error={errors.password}
            hint={isEdit ? 'Leave blank to keep current' : undefined}
          >
            <div className="relative">
              <KeyRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={values.password}
                onChange={set('password')}
                placeholder={isEdit ? '••••••••' : 'At least 6 characters'}
                className={`${inputBase} pl-11 ${errors.password ? inputErr : inputOk}`}
              />
            </div>
          </Field>

          {/* ─── Donor Registration Fields ─── */}
          {showDonorFields && (
            <>
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Donor Registration Details
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Donor Type" error={errors.donorType}>
                  <div className="relative">
                    <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={values.donorType}
                      onChange={set('donorType')}
                      className={`${selectBase} pl-11 ${errors.donorType ? inputErr : inputOk}`}
                    >
                      <option value="">Select type</option>
                      {DONOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </Field>

                <Field label="Donor Category" error={errors.donorCategory}>
                  <div className="relative">
                    <FileText size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={values.donorCategory}
                      onChange={set('donorCategory')}
                      className={`${selectBase} pl-11 ${errors.donorCategory ? inputErr : inputOk}`}
                    >
                      <option value="">Select category</option>
                      {DONOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </Field>
              </div>

              <Field label="Contact Person Name" error={errors.contactPersonName}>
                <div className="relative">
                  <UserRound size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.contactPersonName}
                    onChange={set('contactPersonName')}
                    placeholder="Full name"
                    className={`${inputBase} pl-11 ${errors.contactPersonName ? inputErr : inputOk}`}
                  />
                </div>
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Phone" error={errors.phone}>
                  <div className="relative flex">
                    <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      +91
                    </span>
                    <input
                      value={values.phone}
                      onChange={set('phone')}
                      maxLength={10}
                      placeholder="9876543210"
                      className={`${inputBase} rounded-l-none pl-3 ${errors.phone ? inputErr : inputOk}`}
                    />
                  </div>
                </Field>

                <Field label="Alternate Phone">
                  <div className="relative flex">
                    <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      +91
                    </span>
                    <input
                      value={values.alternatePhone}
                      onChange={set('alternatePhone')}
                      maxLength={10}
                      placeholder="Optional"
                      className={`${inputBase} rounded-l-none pl-3 ${inputOk}`}
                    />
                  </div>
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Website">
                  <div className="relative">
                    <Globe size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.website}
                      onChange={set('website')}
                      placeholder="https://example.com"
                      className={`${inputBase} pl-11 ${inputOk}`}
                    />
                  </div>
                </Field>


              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="PAN / GST Number" hint="Optional">
                  <div className="relative">
                    <CreditCard size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.panGstNumber}
                      onChange={set('panGstNumber')}
                      placeholder="e.g. ABCDE1234F"
                      className={`${inputBase} pl-11 ${inputOk}`}
                    />
                  </div>
                </Field>

                <Field label="Aadhaar Number" error={errors.aadhaarNumber} hint="Optional, 12 digits">
                  <div className="relative">
                    <CreditCard size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.aadhaarNumber}
                      onChange={set('aadhaarNumber')}
                      placeholder="123456789012"
                      maxLength={12}
                      className={`${inputBase} pl-11 ${errors.aadhaarNumber ? inputErr : inputOk}`}
                    />
                  </div>
                </Field>
              </div>

              {/* Address */}
              <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Address Information
              </p>

              <Field label="Address Line 1" error={errors.addressLine1}>
                <input
                  value={values.addressLine1}
                  onChange={set('addressLine1')}
                  placeholder="Street address, building, suite"
                  className={`${inputBase} ${errors.addressLine1 ? inputErr : inputOk}`}
                />
              </Field>

              <Field label="Address Line 2">
                <input
                  value={values.addressLine2}
                  onChange={set('addressLine2')}
                  placeholder="Floor, apartment, landmark"
                  className={`${inputBase} ${inputOk}`}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Area / Locality" error={errors.areaLocality}>
                  <div className="relative">
                    <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.areaLocality}
                      onChange={set('areaLocality')}
                      placeholder="e.g. Kothrud"
                      className={`${inputBase} pl-11 ${errors.areaLocality ? inputErr : inputOk}`}
                    />
                  </div>
                </Field>

                <Field label="City" error={errors.city}>
                  <input
                    value={values.city}
                    onChange={set('city')}
                    placeholder="e.g. Pune"
                    className={`${inputBase} ${errors.city ? inputErr : inputOk}`}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="State" error={errors.state}>
                  <select
                    value={values.state}
                    onChange={set('state')}
                    className={`${selectBase} ${errors.state ? inputErr : inputOk}`}
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>

                <Field label="Pincode" error={errors.pincode} hint="6 digits">
                  <div className="relative">
                    <Hash size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.pincode}
                      onChange={set('pincode')}
                      placeholder="411038"
                      maxLength={6}
                      className={`${inputBase} pl-11 ${errors.pincode ? inputErr : inputOk}`}
                    />
                  </div>
                </Field>
              </div>
            </>
          )}

          {serverError && (
            <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              {serverError}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Saving…' : isAdd ? 'Create user' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
