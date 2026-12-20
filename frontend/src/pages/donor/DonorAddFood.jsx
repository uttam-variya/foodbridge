import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Calendar, Camera, Check, CheckCircle2, Heart,
  Leaf, MapPin, Package, Save, UtensilsCrossed, XCircle,
} from 'lucide-react'
import Toast from '../../components/ui/Toast.jsx'
import api from '../../api/client.js'
import compressImage from '../../utils/compressImage.js'
import { EXPIRY_WARNING_DAYS } from '../../config/constants.js'

const inputBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
const inputOk = 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'

function Field({ label, required, error, hint, children }) {
  return (
    <label className='block'>
      <span className='mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300'>
        {label} {required && <span className='text-rose-500'>*</span>}
      </span>
      {children}
      {hint && !error && <span className='mt-1.5 block text-xs text-slate-400'>{hint}</span>}
      {error && (
        <span className='mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500'>
          <XCircle size={13} /> {error}
        </span>
      )}
    </label>
  )
}

const selectBase =
  'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:outline-none focus:ring-4 appearance-none'

export default function DonorAddFood() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    title: '',
    quantity: '',
    location: '',
    image: null,
    expiryDate: '',
    packagingDate: '',
    foodType: 'Veg',
    agree: false,
  })

  const today = new Date().toISOString().split('T')[0]
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [readingImage, setReadingImage] = useState(false)

  const expiryMin = values.packagingDate || today
  const daysBetween =
    values.packagingDate && values.expiryDate && values.expiryDate > values.packagingDate
      ? Math.round((new Date(values.expiryDate) - new Date(values.packagingDate)) / (1000 * 60 * 60 * 24))
      : 0
  const dateWarning = daysBetween > EXPIRY_WARNING_DAYS
    ? `Expiry is ${daysBetween} days after packaging (threshold: ${EXPIRY_WARNING_DAYS} days). Please verify the dates are correct.`
    : null

  const set = (key) => (e) => {
    const value = e.target.value
    setValues((v) => {
      const next = { ...v, [key]: value }
      if (key === 'packagingDate' && next.expiryDate && next.expiryDate < value) {
        next.expiryDate = ''
      }
      return next
    })
    setErrors((prev) => ({ ...prev, [key]: undefined }))
    if (key === 'packagingDate' && errors.expiryDate) {
      setErrors((prev) => ({ ...prev, expiryDate: undefined }))
    }
  }

  const handleImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image must be under 5 MB' }))
      return
    }

    setReadingImage(true)
    try {
      const compressed = await compressImage(file)
      setImagePreview(compressed)
      setValues((v) => ({ ...v, image: compressed }))
      setErrors((prev) => ({ ...prev, image: undefined }))
    } catch {
      setErrors((prev) => ({ ...prev, image: 'Failed to process image' }))
    } finally {
      setReadingImage(false)
    }
  }

  const removeImage = () => {
    setImagePreview(null)
    setValues((v) => ({ ...v, image: null }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!values.title.trim()) next.title = 'What food are you donating?'
    if (!values.quantity.trim()) next.quantity = 'How much food is available?'
    if (!values.location.trim()) next.location = 'Where can it be picked up?'
    if (!values.packagingDate) next.packagingDate = 'Packaging date is required'
    if (!values.expiryDate) next.expiryDate = 'Expiry date is required'
    if (values.packagingDate && values.packagingDate > today) next.packagingDate = 'Packaging date cannot be in the future'
    if (values.expiryDate && values.expiryDate < today) next.expiryDate = 'Expiry date must be today or later'
    if (values.packagingDate && values.expiryDate && values.expiryDate <= values.packagingDate) next.expiryDate = 'Expiry date must be after the packaging date'
    if (!values.agree) next.agree = 'You must agree before submitting'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setBusy(true)
    try {
      await api.post('/food/add', {
        title: values.title,
        quantity: values.quantity,
        location: values.location,
        image: values.image || null,
        expiryDate: values.expiryDate || null,
        packagingDate: values.packagingDate || null,
        foodType: values.foodType,
      })
      setToast({ type: 'success', message: 'Donation listed! NGOs can now claim it.' })
      setTimeout(() => navigate('/donor/dashboard'), 900)
    } catch (err) {
      setToast({ type: 'error', message: err.message })
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div>
        <Link
          to="/donor/dashboard"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 p-8 text-white">
          <h1 className="text-2xl font-bold">Share Surplus Food 🍽️</h1>
          <p className="mt-2 text-emerald-100">
            List your surplus food and help feed communities in need. It only takes a minute.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Donation Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <UtensilsCrossed size={20} className="text-emerald-500" /> Donation Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">Describe what you're sharing</p>
          
          <div className="mt-5 space-y-5">
            <Field
              label='Food title'
              required
              error={errors.title}
              hint='e.g. Fresh vegetable curry, bread & bakery surplus'
            >
              <div className='relative'>
                <UtensilsCrossed size={16} className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                <input
                  value={values.title}
                  onChange={set('title')}
                  placeholder='What are you donating?'
                  className={`${inputBase} pl-10 ${errors.title ? inputErr : inputOk}`}
                />
              </div>
            </Field>

            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
              <Field
                label='Quantity'
                required
                error={errors.quantity}
                hint='e.g. 10 kg, 40 loaves, 60 boxes'
              >
                <div className='relative'>
                  <Package size={16} className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                  <input
                    value={values.quantity}
                    onChange={set('quantity')}
                    placeholder='How much?'
                    className={`${inputBase} pl-10 ${errors.quantity ? inputErr : inputOk}`}
                  />
                </div>
              </Field>

              <Field
                label='Pickup location'
                required
                error={errors.location}
                hint='Area / city is enough'
              >
                <div className='relative'>
                  <MapPin size={16} className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                  <input
                    value={values.location}
                    onChange={set('location')}
                    placeholder='e.g. Pune, Kothrud'
                    className={`${inputBase} pl-10 ${errors.location ? inputErr : inputOk}`}
                  />
                </div>
              </Field>
            </div>
          </div>
        </div>

        {/* Food Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Leaf size={20} className="text-green-500" /> Food Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">Additional information about the food</p>
          
          <div className="mt-5 space-y-5">
            {/* Food Photo */}
            <Field
              label='Food Photo'
              error={errors.image}
              hint="Optional — a photo helps NGOs see what you're sharing (max 5 MB)"
            >
              {readingImage ? (
                <div className='flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 dark:border-indigo-500/40 dark:bg-indigo-500/10'>
                  <span className='h-6 w-6 animate-spin rounded-full border-2 border-indigo-300 border-t-indigo-600' />
                  <span className='text-xs font-medium text-indigo-600 dark:text-indigo-400'>Reading image…</span>
                </div>
              ) : imagePreview ? (
                <div className='relative inline-block'>
                  <img
                    src={imagePreview}
                    alt='Food preview'
                    className='h-40 w-40 rounded-xl object-cover ring-2 ring-slate-200 dark:ring-slate-700'
                  />
                  <button
                    type='button'
                    onClick={removeImage}
                    className='absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg transition-colors hover:bg-rose-600'
                  >
                    <XCircle size={14} />
                  </button>
                </div>
              ) : (
                <label className='flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 px-6 py-8 text-center transition-colors hover:border-emerald-400 hover:bg-emerald-50/30 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-emerald-500'>
                  <Camera size={28} className='text-slate-400' />
                  <span className='text-sm font-medium text-slate-600 dark:text-slate-300'>
                    Click to upload a photo
                  </span>
                  <span className='text-xs text-slate-400'>JPG, PNG up to 5 MB</span>
                  <input
                    type='file'
                    accept='image/*'
                    onChange={handleImage}
                    className='hidden'
                  />
                </label>
              )}
            </Field>

            {/* Veg / Non-Veg */}
            <Field
              label='Food Type'
              hint='Is this vegetarian or non-vegetarian?'
            >
              <div className='flex gap-3'>
                {['Veg', 'Non-Veg'].map((type) => (
                  <button
                    key={type}
                    type='button'
                    onClick={() => setValues((v) => ({ ...v, foodType: type }))}
                    className={`flex items-center gap-2 rounded-xl border-2 px-5 py-2.5 text-sm font-semibold transition-all ${
                      values.foodType === type
                        ? type === 'Veg'
                          ? 'border-green-500 bg-green-50 text-green-700 ring-4 ring-green-100 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20'
                          : 'border-orange-500 bg-orange-50 text-orange-700 ring-4 ring-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:ring-orange-500/20'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <Leaf size={16} className={type === 'Veg' ? 'text-green-500' : 'text-orange-500'} />
                    {type}
                  </button>
                ))}
              </div>
            </Field>

            {/* Dates */}
            {dateWarning && (
              <div className='rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300'>
                ⚠️ {dateWarning}
              </div>
            )}
            <div className='grid grid-cols-1 gap-5 sm:grid-cols-2'>
              <Field
                label='Packaging Date'
                required
                error={errors.packagingDate}
                hint='When was this food prepared / packaged?'
              >
                <div className='relative'>
                  <Calendar size={16} className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                  <input
                    type='date'
                    value={values.packagingDate}
                    onChange={set('packagingDate')}
                    max={today}
                    className={`${inputBase} pl-10 ${errors.packagingDate ? inputErr : inputOk}`}
                  />
                </div>
              </Field>

              <Field
                label='Expiry Date'
                required
                error={errors.expiryDate}
                hint='Until when is this food safe to consume?'
              >
                <div className='relative'>
                  <Calendar size={16} className='pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                  <input
                    type='date'
                    value={values.expiryDate}
                    onChange={set('expiryDate')}
                    min={expiryMin}
                    className={`${inputBase} pl-10 ${errors.expiryDate ? inputErr : inputOk}`}
                  />
                </div>
              </Field>
            </div>
          </div>
        </div>

        {/* How it works */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-6 dark:from-emerald-500/10 dark:to-teal-500/10">
          <h3 className="flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 size={18} /> How it works
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { step: '1', text: 'List your surplus food with details' },
              { step: '2', text: 'NGO partner claims and picks it up' },
              { step: '3', text: 'Food reaches those in need' },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                  {item.step}
                </div>
                <p className="text-sm text-emerald-700 dark:text-emerald-300">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Agreement + Submit */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <label className='flex items-start gap-3 cursor-pointer'>
            <div className='relative mt-0.5'>
              <input
                type='checkbox'
                checked={values.agree}
                onChange={(e) => {
                  setValues((v) => ({ ...v, agree: e.target.checked }))
                  if (errors.agree) setErrors((prev) => ({ ...prev, agree: undefined }))
                }}
                className='peer sr-only'
              />
              <div
                className={`h-5 w-5 rounded-md border-2 transition-all ${
                  values.agree
                    ? 'border-emerald-600 bg-emerald-600 dark:border-emerald-500 dark:bg-emerald-500'
                    : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                }`}
              >
                {values.agree && <Check size={14} className='mx-auto mt-0.5 text-white' />}
              </div>
            </div>
            <span className='text-sm text-slate-600 dark:text-slate-300'>
              I confirm that the food information provided is accurate and the food is safe for
              consumption. I agree to the{' '}
              <span className='font-semibold text-emerald-600 dark:text-emerald-400'>
                donation terms
              </span>{' '}
              of FoodBridge.
            </span>
          </label>
          {errors.agree && (
            <span className='mt-2 flex items-center gap-1 text-xs font-medium text-rose-500'>
              <XCircle size={13} /> {errors.agree}
            </span>
          )}

          <button
            type='submit'
            disabled={busy}
            className='mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60'
          >
            {busy ? (
              <span className='h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white' />
            ) : (
              <>
                <Heart size={16} /> List Donation
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
