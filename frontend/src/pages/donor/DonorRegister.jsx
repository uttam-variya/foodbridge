import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext.jsx'
import {
  ArrowLeft,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  Globe,
  Hash,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
  XCircle,
} from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Toast from '../../components/ui/Toast.jsx'
import api from '../../api/client.js'

const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'

const DONOR_TYPES = ['Individual', 'Restaurant', 'Hotel', 'Cafe', 'Company', 'Organization']

const DONOR_CATEGORIES = [
  'Food Producer',
  'Food Distributor',
  'Food Retailer',
  'Corporate Donor',
  'Individual Donor',
  'Event Organizer',
  'Catering Service',
  'Other',
]

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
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

const selectBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none'

export default function DonorRegister() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [values, setValues] = useState({
    // Basic Information
    donorType: '',
    donorName: '',
    contactPersonName: '',
    phone: '',
    alternatePhone: '',
    email: '',
    website: '',
    donorCategory: '',
    panGstNumber: '',
    aadhaarNumber: '',

    status: 'Active',
    // Address Information
    addressLine1: '',
    addressLine2: '',
    areaLocality: '',
    city: '',
    state: '',
    pincode: '',
  })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = () => {
    const next = {}
    if (!values.donorType) next.donorType = 'Select donor type'
    if (!values.donorName.trim()) next.donorName = 'Donor/Organization name is required'
    if (!values.contactPersonName.trim()) next.contactPersonName = 'Contact person name is required'
    if (!values.phone.trim()) next.phone = 'Phone number is required'
    if (!values.email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Invalid email'
    if (!values.donorCategory) next.donorCategory = 'Select a donor category'

    if (!values.addressLine1.trim()) next.addressLine1 = 'Address line 1 is required'
    if (!values.areaLocality.trim()) next.areaLocality = 'Area/Locality is required'
    if (!values.city.trim()) next.city = 'City is required'
    if (!values.state) next.state = 'Select a state'
    if (!values.pincode.trim()) next.pincode = 'Pincode is required'
    else if (!/^\d{6}$/.test(values.pincode.trim())) next.pincode = 'Pincode must be exactly 6 digits'
    if (values.aadhaarNumber && !/^\d{12}$/.test(values.aadhaarNumber.trim())) next.aadhaarNumber = 'Must be exactly 12 digits'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setBusy(true)
    try {
      await api.post('/donors', {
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
      setToast({ type: 'success', message: 'Donor registered successfully!' })
      setTimeout(() => navigate(user?.role === 'admin' ? '/admin/donors' : '/donor'), 1200)
    } catch (err) {
      setToast({ type: 'error', message: err.message })
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Register Donor"
        subtitle="Register a new donor to join the FoodBridge network."
        actions={
          <button
            type="button"
            onClick={() => navigate(user?.role === 'admin' ? '/admin/donors' : '/donor')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-card transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <ArrowLeft size={15} /> Back
          </button>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
        {/* Basic Information */}
        <Card
          title="Basic Information"
          subtitle="Donor profile and contact details"
        >
          <div className="space-y-5">
            {/* Row 1: Donor Type + Donor ID */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Donor Type"
                required
                error={errors.donorType}
                hint="Individual, Restaurant, Hotel, etc."
              >
                <div className="relative">
                  <Building2 size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={values.donorType}
                    onChange={set('donorType')}
                    className={`${selectBase} pl-10 ${errors.donorType ? inputErr : inputOk}`}
                  >
                    <option value="">Select type</option>
                    {DONOR_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </Field>

              <Field
                label="Donor ID"
                hint="Auto-generated (e.g. DNR-2026-0001)"
              >
                <div className="relative">
                  <Hash size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value="Auto-generated on save"
                    readOnly
                    className={`${inputBase} pl-10 cursor-not-allowed bg-slate-50 text-slate-400 dark:bg-slate-800`}
                  />
                </div>
              </Field>
            </div>

            {/* Row 2: Donor Name + Contact Person */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Donor/Organization Name"
                required
                error={errors.donorName}
              >
                <input
                  value={values.donorName}
                  onChange={set('donorName')}
                  placeholder="e.g. Green Leaf Restaurant"
                  className={`${inputBase} ${errors.donorName ? inputErr : inputOk}`}
                />
              </Field>

              <Field
                label="Contact Person Name"
                required
                error={errors.contactPersonName}
              >
                <div className="relative">
                  <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.contactPersonName}
                    onChange={set('contactPersonName')}
                    placeholder="Full name"
                    className={`${inputBase} pl-10 ${errors.contactPersonName ? inputErr : inputOk}`}
                  />
                </div>
              </Field>
            </div>

            {/* Row 3: Phone + Alternate Phone */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Phone / Mobile"
                required
                error={errors.phone}
              >
                <div className="relative flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.phone}
                      onChange={set('phone')}
                      placeholder="9876543210"
                      maxLength={10}
                      className={`${inputBase} rounded-l-none pl-10 ${errors.phone ? inputErr : inputOk}`}
                    />
                  </div>
                </div>
              </Field>

              <Field
                label="Alternate Phone"
                error={errors.alternatePhone}
              >
                <div className="relative flex">
                  <span className="flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                    +91
                  </span>
                  <div className="relative flex-1">
                    <Phone size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      value={values.alternatePhone}
                      onChange={set('alternatePhone')}
                      placeholder="Optional"
                      maxLength={10}
                      className={`${inputBase} rounded-l-none pl-10 ${inputOk}`}
                    />
                  </div>
                </div>
              </Field>
            </div>

            {/* Row 4: Email + Website */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Email Address"
                required
                error={errors.email}
              >
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={values.email}
                    onChange={set('email')}
                    placeholder="donor@example.com"
                    className={`${inputBase} pl-10 ${errors.email ? inputErr : inputOk}`}
                  />
                </div>
              </Field>

              <Field
                label="Website"
                error={errors.website}
              >
                <div className="relative">
                  <Globe size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.website}
                    onChange={set('website')}
                    placeholder="https://example.com"
                    className={`${inputBase} pl-10 ${inputOk}`}
                  />
                </div>
              </Field>
            </div>

            {/* Row 5: Category + Registration Date */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Donor Category"
                required
                error={errors.donorCategory}
              >
                <div className="relative">
                  <FileText size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={values.donorCategory}
                    onChange={set('donorCategory')}
                    className={`${selectBase} pl-10 ${errors.donorCategory ? inputErr : inputOk}`}
                  >
                    <option value="">Select category</option>
                    {DONOR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </Field>


            </div>

            {/* Row 6: PAN/GST + Aadhaar */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="PAN / GST Number"
                error={errors.panGstNumber}
                hint="Optional"
              >
                <div className="relative">
                  <CreditCard size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.panGstNumber}
                    onChange={set('panGstNumber')}
                    placeholder="e.g. ABCDE1234F"
                    className={`${inputBase} pl-10 ${inputOk}`}
                  />
                </div>
              </Field>

              <Field
                label="Aadhaar Number"
                error={errors.aadhaarNumber}
                hint="Optional, exactly 12 digits"
              >
                <div className="relative">
                  <CreditCard size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.aadhaarNumber}
                    onChange={set('aadhaarNumber')}
                    placeholder="123456789012"
                    maxLength={12}
                    className={`${inputBase} pl-10 ${errors.aadhaarNumber ? inputErr : inputOk}`}
                  />
                </div>
              </Field>
            </div>

            {/* Status */}
            <Field
              label="Status"
            >
              <div className="relative">
                <select
                  value={values.status}
                  onChange={set('status')}
                  className={`${selectBase} ${inputOk}`}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </Field>
          </div>
        </Card>

        {/* Address Information */}
        <Card
          title="Address Information"
          subtitle="Donor's registered address"
        >
          <div className="space-y-5">
            <Field
              label="Address Line 1"
              required
              error={errors.addressLine1}
            >
              <input
                value={values.addressLine1}
                onChange={set('addressLine1')}
                placeholder="Street address, building, suite"
                className={`${inputBase} ${errors.addressLine1 ? inputErr : inputOk}`}
              />
            </Field>

            <Field
              label="Address Line 2"
              error={errors.addressLine2}
              hint="Optional"
            >
              <input
                value={values.addressLine2}
                onChange={set('addressLine2')}
                placeholder="Floor, apartment, landmark"
                className={`${inputBase} ${inputOk}`}
              />
            </Field>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="Area / Locality"
                required
                error={errors.areaLocality}
              >
                <div className="relative">
                  <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={values.areaLocality}
                    onChange={set('areaLocality')}
                    placeholder="e.g. Kothrud"
                    className={`${inputBase} pl-10 ${errors.areaLocality ? inputErr : inputOk}`}
                  />
                </div>
              </Field>

              <Field
                label="City"
                required
                error={errors.city}
              >
                <input
                  value={values.city}
                  onChange={set('city')}
                  placeholder="e.g. Pune"
                  className={`${inputBase} ${errors.city ? inputErr : inputOk}`}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field
                label="State"
                required
                error={errors.state}
              >
                <select
                  value={values.state}
                  onChange={set('state')}
                  className={`${selectBase} ${errors.state ? inputErr : inputOk}`}
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>

              <Field
                label="Pincode"
                required
                error={errors.pincode}
                hint="Exactly 6 digits"
              >
                <input
                  value={values.pincode}
                  onChange={set('pincode')}
                  placeholder="411038"
                  maxLength={6}
                  className={`${inputBase} ${errors.pincode ? inputErr : inputOk}`}
                />
              </Field>
            </div>
          </div>
        </Card>

        {/* Submit */}
        <div className="flex gap-4 pb-8">
          <button
            type="button"
            onClick={() => navigate(user?.role === 'admin' ? '/admin/donors' : '/donor')}
            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <>
                <Save size={16} /> Register Donor
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
