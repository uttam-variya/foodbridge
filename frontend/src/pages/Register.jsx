import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Building2, Calendar, CreditCard, FileText, Globe, HandHeart,
  HeartHandshake, Hash, Lock, Mail, MapPin, Phone, ShieldCheck, Sparkles,
  Truck, User, Users, XCircle,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'
import api from '../api/client.js'

const ROLE_HOME = { donor: '/donor', ngo: '/ngo', volunteer: '/volunteer' }

const ROLE_OPTIONS = [
  {
    id: 'donor',
    title: 'I want to donate food',
    desc: 'Restaurant, caterer, household — share surplus meals',
    icon: HandHeart,
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'ngo',
    title: 'I represent an NGO',
    desc: 'Rescue and redistribute donations to people in need',
    icon: Users,
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    id: 'volunteer',
    title: 'I want to volunteer',
    desc: 'Help pick up and deliver donations across the city',
    icon: Truck,
    gradient: 'from-cyan-500 to-sky-500',
  },
]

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
          <XCircle size={13} /> {error}
        </span>
      )}
    </label>
  )
}

export default function Register() {
  const [values, setValues] = useState({
    name: '', email: '', password: '', orgName: '',
    // Donor-specific fields
    donorType: '', contactPersonName: '', phone: '', alternatePhone: '',
    website: '', donorCategory: '', panGstNumber: '', aadhaarNumber: '',

    donorStatus: 'Active',
    addressLine1: '', addressLine2: '', areaLocality: '',
    city: '', state: '', pincode: '',
  })
  const [role, setRole] = useState('donor')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!values.name.trim()) next.name = 'Full name is required'
    if (!values.email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address'
    if (!values.password) next.password = 'Password is required'
    else if (values.password.length < 6) next.password = 'Password must be at least 6 characters'
    if (role === 'ngo' && !values.orgName.trim()) next.orgName = 'Organisation name is required'

    // Donor-specific validation
    if (role === 'donor') {
      if (!values.donorType) next.donorType = 'Select donor type'
      if (!values.contactPersonName.trim()) next.contactPersonName = 'Contact person name is required'
      if (!values.phone.trim()) next.phone = 'Phone number is required'
      else if (!/^\d{10}$/.test(values.phone.trim())) next.phone = 'Must be exactly 10 digits'
      if (!values.donorCategory) next.donorCategory = 'Select a donor category'
      if (!values.addressLine1.trim()) next.addressLine1 = 'Address line 1 is required'
      if (!values.areaLocality.trim()) next.areaLocality = 'Area/Locality is required'
      if (!values.city.trim()) next.city = 'City is required'
      if (!values.state) next.state = 'Select a state'
      if (!values.pincode.trim()) next.pincode = 'Pincode is required'
      else if (!/^\d{6}$/.test(values.pincode.trim())) next.pincode = 'Pincode must be exactly 6 digits'
      if (values.aadhaarNumber && !/^\d{12}$/.test(values.aadhaarNumber.trim())) next.aadhaarNumber = 'Must be exactly 12 digits'
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    setServerError('')
    try {
      const payload = { name: values.name, email: values.email, password: values.password, role }
      if (role === 'ngo' && values.orgName.trim()) payload.orgName = values.orgName.trim()
      const user = await register(payload)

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

      // If NGO role, also create the NGO record (triggers admin notification)
      if (role === 'ngo') {
        try {
          await api.post('/ngos', {
            ngoName: values.orgName.trim(),
            ngoType: 'Other',
            contactPersonName: values.name.trim(),
            phone: '+910000000000',
            email: values.email.trim(),
            focusArea: 'Food Security',
            status: 'Pending',
            addressLine1: 'To be updated',
            areaLocality: 'To be updated',
            city: 'To be updated',
            state: 'Delhi',
            pincode: '110001',
          })
        } catch (ngoErr) {
          // NGO profile creation failed — user account is still created.
          // Log but don't block registration.
          console.error('NGO profile creation failed:', ngoErr.message)
        }
      }

      navigate(ROLE_HOME[user.role] || '/', { replace: true })
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const inputBase =
    'w-full rounded-xl border bg-white py-3 px-4 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
  const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'
  const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
  const selectBase =
    'w-full rounded-xl border bg-white py-3 px-4 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none'
  const inputDark = 'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500'

  const showDonorFields = role === 'donor'

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      {/* Left — brand panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-fuchsia-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />

        <Link to="/" className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <HeartHandshake size={20} />
          </span>
          <span className="text-xl font-bold tracking-tight">FoodBridge</span>
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">Join the movement against food waste.</h1>
          <p className="mt-4 text-base leading-relaxed text-indigo-100">
            Donors list surplus food in minutes. NGOs claim it and get it to people who need it.
            One platform, zero food wasted.
          </p>
          <div className="mt-10 space-y-3">
            {['List surplus food in under a minute', 'Claim donations as an NGO partner', 'Track every meal from listing to delivery'].map((t) => (
              <div key={t} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium backdrop-blur-sm">
                <ShieldCheck size={16} className="shrink-0 text-emerald-300" /> {t}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-indigo-200">2026 FoodBridge — Donate. Rescue. Nourish.</p>
      </div>

      {/* Right — form panel */}
      <div className="flex w-full flex-col overflow-y-auto px-6 py-12 sm:px-12 lg:w-[560px] lg:px-16">
        <div className="mx-auto w-full max-w-md animate-fade-in">
          <span className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30 lg:hidden">
            <HeartHandshake size={22} className="text-white" />
          </span>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Create your account</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Pick a role to get started — it takes less than a minute.</p>

          {serverError && (
            <div className="mt-4 flex animate-scale-in items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircle size={16} className="mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          {/* Role cards */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon
              const active = role === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRole(opt.id)}
                  className={`${opt.id === 'volunteer' ? 'sm:col-span-2' : ''} rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-100 dark:border-indigo-500 dark:bg-indigo-500/10 dark:ring-indigo-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className={`mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${opt.gradient}`}>
                    <Icon size={17} />
                  </span>
                  <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">{opt.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{opt.desc}</span>
                </button>
              )
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                Full name <span className="text-rose-500">*</span>
              </label>
              <input
                value={values.name}
                onChange={set('name')}
                placeholder="Rahul Sharma"
                className={`${inputBase} ${errors.name ? inputErr : inputOk} ${inputDark}`}
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500"><XCircle size={13} /> {errors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                Email address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={values.email}
                  onChange={set('email')}
                  placeholder="you@example.com"
                  className={`${inputBase} pl-11 ${errors.email ? inputErr : inputOk} ${inputDark}`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500"><XCircle size={13} /> {errors.email}</p>
              )}
            </div>

            {role === 'ngo' && (
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  Organisation name <span className="text-rose-500">*</span>
                </label>
                <input
                  value={values.orgName}
                  onChange={set('orgName')}
                  placeholder="Annapurna Foundation"
                  className={`${inputBase} ${errors.orgName ? inputErr : inputOk} ${inputDark}`}
                />
                {errors.orgName && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500"><XCircle size={13} /> {errors.orgName}</p>
                )}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={values.password}
                  onChange={set('password')}
                  placeholder="At least 6 characters"
                  className={`${inputBase} pl-11 ${errors.password ? inputErr : inputOk} ${inputDark}`}
                />
              </div>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500"><XCircle size={13} /> {errors.password}</p>
              )}
            </div>

            {/* ─── Donor Registration Fields ─── */}
            {showDonorFields && (
              <>
                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Donor Registration Details
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Donor Type" required error={errors.donorType}>
                    <div className="relative">
                      <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select
                        value={values.donorType}
                        onChange={set('donorType')}
                        className={`${selectBase} pl-11 ${errors.donorType ? inputErr : inputOk} ${inputDark}`}
                      >
                        <option value="">Select type</option>
                        {DONOR_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </Field>

                  <Field label="Donor Category" required error={errors.donorCategory}>
                    <div className="relative">
                      <FileText size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <select
                        value={values.donorCategory}
                        onChange={set('donorCategory')}
                        className={`${selectBase} pl-11 ${errors.donorCategory ? inputErr : inputOk} ${inputDark}`}
                      >
                        <option value="">Select category</option>
                        {DONOR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </Field>
                </div>

                <Field label="Contact Person Name" required error={errors.contactPersonName}>
                  <div className="relative">
                    <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.contactPersonName}
                      onChange={set('contactPersonName')}
                      placeholder="Full name"
                      className={`${inputBase} pl-11 ${errors.contactPersonName ? inputErr : inputOk} ${inputDark}`}
                    />
                  </div>
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Phone" required error={errors.phone}>
                    <div className="relative flex">
                      <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                        +91
                      </span>
                      <input
                        value={values.phone}
                        onChange={set('phone')}
                        maxLength={10}
                        placeholder="9876543210"
                        className={`${inputBase} rounded-l-none pl-3 ${errors.phone ? inputErr : inputOk} ${inputDark}`}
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
                        maxLength={10}
                        placeholder="Optional"
                        className={`${inputBase} rounded-l-none pl-3 ${inputOk} ${inputDark}`}
                      />
                    </div>
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Website" error={errors.website}>
                    <div className="relative">
                      <Globe size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={values.website}
                        onChange={set('website')}
                        placeholder="https://example.com"
                        className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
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
                        className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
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
                        className={`${inputBase} pl-11 ${errors.aadhaarNumber ? inputErr : inputOk} ${inputDark}`}
                      />
                    </div>
                  </Field>
                </div>

                {/* Address */}
                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Address Information
                  </p>
                </div>

                <Field label="Address Line 1" required error={errors.addressLine1}>
                  <input
                    value={values.addressLine1}
                    onChange={set('addressLine1')}
                    placeholder="Street address, building, suite"
                    className={`${inputBase} ${errors.addressLine1 ? inputErr : inputOk} ${inputDark}`}
                  />
                </Field>

                <Field label="Address Line 2" error={errors.addressLine2}>
                  <input
                    value={values.addressLine2}
                    onChange={set('addressLine2')}
                    placeholder="Floor, apartment, landmark"
                    className={`${inputBase} ${inputOk} ${inputDark}`}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Area / Locality" required error={errors.areaLocality}>
                    <div className="relative">
                      <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={values.areaLocality}
                        onChange={set('areaLocality')}
                        placeholder="e.g. Kothrud"
                        className={`${inputBase} pl-11 ${errors.areaLocality ? inputErr : inputOk} ${inputDark}`}
                      />
                    </div>
                  </Field>

                  <Field label="City" required error={errors.city}>
                    <input
                      value={values.city}
                      onChange={set('city')}
                      placeholder="e.g. Pune"
                      className={`${inputBase} ${errors.city ? inputErr : inputOk} ${inputDark}`}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="State" required error={errors.state}>
                    <select
                      value={values.state}
                      onChange={set('state')}
                      className={`${selectBase} ${errors.state ? inputErr : inputOk} ${inputDark}`}
                    >
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>

                  <Field label="Pincode" required error={errors.pincode} hint="6 digits">
                    <div className="relative">
                      <Hash size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={values.pincode}
                        onChange={set('pincode')}
                        placeholder="411038"
                        maxLength={6}
                        className={`${inputBase} pl-11 ${errors.pincode ? inputErr : inputOk} ${inputDark}`}
                      />
                    </div>
                  </Field>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  Create account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
              <Sparkles size={14} /> Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
