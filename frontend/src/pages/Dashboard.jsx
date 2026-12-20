import { Link } from 'react-router-dom'
import {
  ArrowRight, HeartHandshake, HandHeart, Truck, Users, UtensilsCrossed,
  ShieldCheck, Clock, MapPin, Sparkles, Star, Leaf, Globe,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'

const ROLE_HOME = { admin: '/admin/dashboard', donor: '/donor/dashboard', ngo: '/ngo/dashboard', volunteer: '/volunteer/dashboard' }

const FEATURES = [
  {
    icon: UtensilsCrossed,
    title: 'Easy Food Donation',
    description: 'List surplus food in seconds. Restaurants, caterers, and households can share what they can\'t use.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: HandHeart,
    title: 'NGO Matching',
    description: 'Smart matching connects your donation with nearby NGOs that need it most.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Truck,
    title: 'Volunteer Pickup',
    description: 'Volunteers pick up and deliver food safely — zero waste, maximum impact.',
    gradient: 'from-cyan-500 to-sky-500',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted & Verified',
    description: 'All NGOs are verified. Every donation is tracked from pickup to plate.',
    gradient: 'from-indigo-500 to-violet-500',
  },
]

const STEPS = [
  { step: '01', icon: UtensilsCrossed, title: 'List Surplus Food', description: 'Donors add food details, quantity, and pickup time.' },
  { step: '02', icon: HandHeart, title: 'NGO Accepts', description: 'Nearby NGOs review and accept available donations.' },
  { step: '03', icon: Truck, title: 'Volunteer Picks Up', description: 'Volunteers pick up and deliver the food safely.' },
  { step: '04', icon: Users, title: 'Community Eats', description: 'Meals reach those in need — zero waste, full plates.' },
]

const STATS = [
  { value: '120+', label: 'Meals Rescued Daily' },
  { value: '3.4k', label: 'Donations Shared' },
  { value: '200+', label: 'NGO Partners' },
  { value: '500+', label: 'Active Volunteers' },
]

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Restaurant Owner',
    text: 'FoodBridge made it so easy to donate our surplus. We\'ve helped feed hundreds while reducing waste!',
    avatar: 'PS',
  },
  {
    name: 'Arjun Mehta',
    role: 'NGO Coordinator',
    text: 'We receive timely donations and can plan distributions efficiently. This platform is a game-changer.',
    avatar: 'AM',
  },
  {
    name: 'Sneha Patel',
    role: 'Volunteer',
    text: 'Picking up and delivering food gives me purpose. The app makes scheduling pickups effortless.',
    avatar: 'SP',
  },
]

export default function RoleHome() {
  const { user } = useAuth()

  // If logged in, redirect to role-specific dashboard
  if (user) {
    const target = ROLE_HOME[user.role]
    if (target) {
      window.location.replace(target)
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
          <div className="flex flex-col items-center gap-3">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500 dark:border-slate-700 dark:border-t-indigo-400" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Redirecting to your panel…</p>
          </div>
        </div>
      )
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* ─── Navbar ─── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/30">
              <HeartHandshake size={18} className="text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              FoodBridge
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-20 text-white sm:py-28 lg:py-36">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-fuchsia-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-indigo-300/20 blur-2xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-md">
            <Sparkles size={14} /> Fighting food waste, one meal at a time
          </span>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Donate Food.{' '}
            <span className="bg-gradient-to-r from-amber-300 to-rose-300 bg-clip-text text-transparent">
              Rescue Meals.
            </span>{' '}
            <br className="hidden sm:block" />
            Nourish Lives.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-indigo-100 sm:text-lg">
            Connect restaurants, caterers and households with NGOs — every surplus meal
            finds the table that needs it most. Zero waste. Full hearts.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-indigo-700 shadow-xl transition-all hover:shadow-2xl hover:scale-[1.03] active:scale-95"
            >
              Start Donating <ArrowRight size={18} />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
            >
              See How It Works
            </a>
          </div>

          {/* Stats bar */}
          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-0">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center py-4 ${
                  i < STATS.length - 1 ? 'sm:border-r sm:border-white/20' : ''
                }`}
              >
                <p className="text-3xl font-extrabold tracking-tight">{stat.value}</p>
                <p className="mt-1 text-xs text-indigo-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="bg-slate-50 px-4 py-20 dark:bg-slate-900 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Leaf size={12} /> Why FoodBridge?
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              Everything you need to make a difference
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 dark:text-slate-400">
              A complete platform that connects food donors, NGOs, and volunteers to eliminate waste and feed communities.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="group rounded-2xl border border-slate-200/70 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${f.gradient} text-white shadow-md`}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {f.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="bg-white px-4 py-20 dark:bg-slate-950 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Clock size={12} /> Simple Process
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              How FoodBridge works
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-500 dark:text-slate-400">
              Four simple steps from surplus food to someone's meal.
            </p>
          </div>

          <div className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Connecting line */}
            <div className="pointer-events-none absolute left-0 right-0 top-12 hidden h-px bg-gradient-to-r from-indigo-200 via-violet-200 to-fuchsia-200 dark:from-indigo-800 dark:via-violet-800 dark:to-fuchsia-800 lg:block" />

            {STEPS.map((s) => {
              const Icon = s.icon
              return (
                <div key={s.step} className="relative text-center">
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-lg shadow-indigo-500/25">
                    <Icon size={26} />
                  </div>
                  <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-indigo-400 dark:text-indigo-500">
                    Step {s.step}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{s.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="bg-slate-50 px-4 py-20 dark:bg-slate-900 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Star size={12} /> Trusted by thousands
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              What our community says
            </h2>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  "{t.text}"
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-20 text-white sm:py-28">
        <div className="pointer-events-none absolute -left-24 -bottom-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 animate-float rounded-full bg-fuchsia-400/20 blur-3xl" style={{ animationDelay: '-2s' }} />

        <div className="relative mx-auto max-w-3xl text-center">
          <Globe size={40} className="mx-auto mb-6 text-white/80" />
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to make a difference?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100">
            Join thousands of donors, NGOs, and volunteers who are fighting food waste and hunger together.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-indigo-700 shadow-xl transition-all hover:shadow-2xl hover:scale-[1.03] active:scale-95"
            >
              Join FoodBridge <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-slate-200/70 bg-white px-6 py-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500">
              <HeartHandshake size={14} className="text-white" />
            </span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">FoodBridge</span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            2026 FoodBridge — Donate. Rescue. Nourish.
          </p>
        </div>
      </footer>
    </div>
  )
}
