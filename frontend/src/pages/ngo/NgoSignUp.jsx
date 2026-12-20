import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Building2, CreditCard, FileText, Globe, Hash, HeartHandshake,
  Lock, Mail, MapPin, Phone, ShieldCheck, Sparkles, User, XCircle, Calendar,
  Users, Target,
} from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'
import api from '../../api/client.js'

const NGO_TYPES = [
  'Charitable Trust', 'Society', 'Section 8 Company', 'Religious Organization',
  'Community Group', 'Self-Help Group', 'Other',
]
const FOCUS_AREAS = [
  'Food Security', 'Education', 'Healthcare', 'Child Welfare', 'Women Empowerment',
  'Elderly Care', 'Disaster Relief', 'Environment', 'Poverty Alleviation', 'Other',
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

export default function NgoSignUp() {
  const [values, setValues] = useState({
    name: '', email: '', password: '',
    ngoType: '', registrationNumber: '', contactPersonName: '', phone: '', alternatePhone: '',
    website: '', focusArea: '', yearEstablished: '', totalBeneficiaries: '',
    addressLine1: '', addressLine2: '', areaLocality: '', city: '', state: '', pincode: '',
  })
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validateStep1 = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Organization name is required'
    if (!values.email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address'
    if (!values.password) next.password = 'Password is required'
    else if (values.password.length < 6) next.password = 'Password must be at least 6 characters'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const validateStep2 = () => {
    const next = {}
    if (!values.ngoType) next.ngoType = 'Select NGO type'
    if (!values.contactPersonName.trim()) next.contactPersonName = 'Contact person name is required'
    if (!values.phone.trim()) next.phone = 'Phone number is required'
    else if (!/^\d{10}$/.test(values.phone.trim())) next.phone = 'Must be exactly 10 digits'
    if (!values.focusArea) next.focusArea = 'Select a focus area'
    if (!values.addressLine1.trim()) next.addressLine1 = 'Address line 1 is required'
    if (!values.areaLocality.trim()) next.areaLocality = 'Area/Locality is required'
    if (!values.city.trim()) next.city = 'City is required'
    if (!values.state) next.state = 'Select a state'
    if (!values.pincode.trim()) next.pincode = 'Pincode is required'
    else if (!/^\d{6}$/.test(values.pincode.trim())) next.pincode = 'Pincode must be exactly 6 digits'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleNext = (e) => {
    e.preventDefault()
    if (validateStep1()) setStep(2)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateStep2()) return

    setBusy(true)
    setServerError('')
    try {
      const payload = { name: values.name, email: values.email, password: values.password, role: 'ngo' }
      const user = await register(payload)

      await api.post('/ngos', {
        ngoName: values.name.trim(),
        ngoType: values.ngoType,
        registrationNumber: values.registrationNumber.trim() || null,
        contactPersonName: values.contactPersonName.trim(),
        phone: '+91' + values.phone.trim(),
        alternatePhone: values.alternatePhone ? '+91' + values.alternatePhone.trim() : null,
        email: values.email.trim(),
        website: values.website.trim() || null,
        focusArea: values.focusArea,
        yearEstablished: values.yearEstablished || null,
        totalBeneficiaries: values.totalBeneficiaries || null,
        status: 'Pending',
        addressLine1: values.addressLine1.trim(),
        addressLine2: values.addressLine2.trim() || null,
        areaLocality: values.areaLocality.trim(),
        city: values.city.trim(),
        state: values.state,
        pincode: values.pincode.trim(),
      })

      navigate('/ngo/dashboard', { replace: true })
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const inputBase =
    'w-full rounded-xl border bg-white py-3 px-4 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
  const inputOk = 'border-slate-200 focus:border-amber-400 focus:ring-amber-100'
  const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
  const selectBase =
    'w-full rounded-xl border bg-white py-3 px-4 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none'
  const inputDark = 'dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500'

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      {/* Left — brand panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-amber-600 via-orange-600 to-rose-600 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-rose-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />

        <Link to="/ngo" className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <HeartHandshake size={20} />
          </span>
          <span className="text-xl font-bold tracking-tight">FoodBridge</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
            NGOs
          </span>
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">Join the NGO network.</h1>
          <p className="mt-4 text-base leading-relaxed text-amber-100">
            Register your organization to receive food donations, coordinate pickups,
            and serve communities in need.
          </p>
          <div className="mt-10 space-y-3">
            {['Browse and accept fresh food donations', 'Coordinate with volunteers for delivery', 'Track your community impact in real time'].map((t) => (
              <div key={t} className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-medium backdrop-blur-sm">
                <ShieldCheck size={16} className="shrink-0 text-amber-300" /> {t}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-amber-200">2026 FoodBridge — Donate. Rescue. Nourish.</p>
      </div>

      {/* Right — form panel */}
      <div className="flex w-full flex-col overflow-y-auto px-6 py-12 sm:px-12 lg:w-[560px] lg:px-16">
        <div className="mx-auto w-full max-w-md animate-fade-in">
          <span className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 shadow-lg shadow-amber-500/30 lg:hidden">
            <HeartHandshake size={22} className="text-white" />
          </span>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Register your NGO</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            {step === 1 ? 'Step 1 of 2 — Set up your login credentials.' : 'Step 2 of 2 — Tell us about your organization.'}
          </p>

          {/* Step indicator */}
          <div className="mt-4 flex items-center gap-2">
            <div className={`h-2 flex-1 rounded-full transition-colors ${step >= 1 ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
            <div className={`h-2 flex-1 rounded-full transition-colors ${step >= 2 ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}`} />
          </div>

          {serverError && (
            <div className="mt-4 flex animate-scale-in items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircle size={16} className="mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleNext} className="mt-6 space-y-4" noValidate>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  Organization name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.name}
                    onChange={set('name')}
                    placeholder="e.g. Hope Foundation"
                    className={`${inputBase} pl-11 ${errors.name ? inputErr : inputOk} ${inputDark}`}
                  />
                </div>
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
                    placeholder="contact@ngo.org"
                    className={`${inputBase} pl-11 ${errors.email ? inputErr : inputOk} ${inputDark}`}
                  />
                </div>
                {errors.email && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500"><XCircle size={13} /> {errors.email}</p>
                )}
              </div>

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

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/40 active:scale-[0.98]"
              >
                Continue <ArrowRight size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {/* NGO Details Section */}
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Organization Details
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="NGO Type" required error={errors.ngoType}>
                  <div className="relative">
                    <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={values.ngoType}
                      onChange={set('ngoType')}
                      className={`${selectBase} pl-11 ${errors.ngoType ? inputErr : inputOk} ${inputDark}`}
                    >
                      <option value="">Select type</option>
                      {NGO_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </Field>

                <Field label="Focus Area" required error={errors.focusArea}>
                  <div className="relative">
                    <Target size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={values.focusArea}
                      onChange={set('focusArea')}
                      className={`${selectBase} pl-11 ${errors.focusArea ? inputErr : inputOk} ${inputDark}`}
                    >
                      <option value="">Select focus</option>
                      {FOCUS_AREAS.map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </Field>
              </div>

              <Field label="Registration Number" hint="Optional — government registration ID">
                <div className="relative">
                  <FileText size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.registrationNumber}
                    onChange={set('registrationNumber')}
                    placeholder="e.g. TRUST/2024/1234"
                    className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
                  />
                </div>
              </Field>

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
                      placeholder="https://example.org"
                      className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
                    />
                  </div>
                </Field>

                <Field label="Year Established" hint="Optional">
                  <div className="relative">
                    <Calendar size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.yearEstablished}
                      onChange={set('yearEstablished')}
                      placeholder="e.g. 2015"
                      maxLength={4}
                      className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
                    />
                  </div>
                </Field>
              </div>

              <Field label="Total Beneficiaries" hint="Approximate number of people served annually">
                <div className="relative">
                  <Users size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.totalBeneficiaries}
                    onChange={set('totalBeneficiaries')}
                    placeholder="e.g. 5000"
                    className={`${inputBase} pl-11 ${inputOk} ${inputDark}`}
                  />
                </div>
              </Field>

              {/* Address Section */}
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

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 py-3 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 transition-all hover:shadow-amber-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  ) : (
                    <>
                      Register NGO <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/ngo/login" className="inline-flex items-center gap-1 font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400">
              <Sparkles size={14} /> Sign in
            </Link>
          </p>

          <div className="mt-6 border-t border-slate-100 pt-6 text-center dark:border-slate-800">
            <p className="text-xs text-slate-400">
              Looking for a different role?{' '}
              <Link to="/register" className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                Main registration page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
