import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Eye, EyeOff, HeartHandshake, HandHeart, Lock, Mail,
  Sparkles, Utensils, XCircle,
} from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'

export default function DonorLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const goHome = (user) => {
    const from = location.state?.from
    navigate(from || '/donor/dashboard', { replace: true })
  }

  const doLogin = async (mail, pass) => {
    setServerError('')
    try {
      const user = await login(mail, pass)
      if (user.role !== 'donor') {
        setServerError('This account is not registered as a donor. Please use the main login page.')
        return
      }
      goHome(user)
    } catch (e) {
      setServerError(e.message || 'Something went wrong. Please try again.')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (!email.trim()) next.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address'
    if (!password) next.password = 'Password is required'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      setBusy(true)
      doLogin(email, password).finally(() => setBusy(false))
    }
  }

  const inputBase =
    'w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:outline-none focus:ring-4'
  const inputOk = 'border-slate-200 focus:border-emerald-400 focus:ring-emerald-100'
  const inputErr = 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'

  return (
    <div className="flex min-h-screen bg-white dark:bg-slate-950">
      {/* Left — brand panel */}
      <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-cyan-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="pointer-events-none absolute right-24 top-1/3 h-40 w-40 rounded-full bg-emerald-300/20 blur-2xl" />

        <Link to="/donor" className="relative flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <HeartHandshake size={20} />
          </span>
          <span className="text-xl font-bold tracking-tight">FoodBridge</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
            Donors
          </span>
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Share food. Feed hope.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-emerald-100">
            Sign in to your donor dashboard to list surplus food, track donations,
            and see the impact of your generosity.
          </p>

          <div className="mt-10 flex w-fit items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
            <div>
              <p className="text-2xl font-bold">120+</p>
              <p className="text-xs text-emerald-200">Meals rescued daily</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-2xl font-bold">3.4k</p>
              <p className="text-xs text-emerald-200">Donations shared</p>
            </div>
            <div className="h-10 w-px bg-white/20" />
            <div>
              <p className="text-2xl font-bold">200+</p>
              <p className="text-xs text-emerald-200">NGO partners</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-emerald-200">2026 FoodBridge — Donate. Rescue. Nourish.</p>
      </div>

      {/* Right — form panel */}
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-[520px] lg:px-16">
        <div className="mx-auto w-full max-w-sm animate-fade-in">
          <span className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-lg shadow-emerald-500/30 lg:hidden">
            <HeartHandshake size={22} className="text-white" />
          </span>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Welcome back, Donor 👋</h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">Sign in to your donor dashboard.</p>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium text-slate-400">sign in with email</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          {serverError && (
            <div className="mb-4 flex animate-scale-in items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <XCircle size={16} className="mt-0.5 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                Email address
              </label>
              <div className="relative">
                <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={`${inputBase} ${errors.email ? inputErr : inputOk} dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500">
                  <XCircle size={13} /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputBase} pr-11 ${errors.password ? inputErr : inputOk} dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-500">
                  <XCircle size={13} /> {errors.password}
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-emerald-600"
              />
              Keep me signed in
            </label>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <>
                  Sign in <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Don't have an account?{' '}
            <Link to="/donor/register" className="inline-flex items-center gap-1 font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400">
              <Sparkles size={14} /> Create an account
            </Link>
          </p>

          <div className="mt-8 border-t border-slate-100 pt-6 text-center dark:border-slate-800">
            <p className="text-xs text-slate-400">
              Looking for a different role?{' '}
              <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                Main login page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
