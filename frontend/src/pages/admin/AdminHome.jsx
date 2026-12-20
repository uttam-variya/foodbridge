import { Link } from 'react-router-dom'
import {
  ArrowRight, HeartHandshake, ShieldCheck, Users, BarChart3, Settings,
  CheckCircle2, Clock, Sparkles, Leaf, Globe, Star, Lock, Zap,
} from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'

const ROLE_HOME = { admin: '/admin/dashboard', donor: '/donor/dashboard', ngo: '/ngo/dashboard', volunteer: '/volunteer/dashboard' }

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Track donations, users, and platform health with live dashboards and charts.',
    gradient: 'from-indigo-500 to-violet-500',
  },
  {
    icon: Users,
    title: 'User Management',
    description: 'Manage donors, NGOs, volunteers, and roles from a single panel.',
    gradient: 'from-cyan-500 to-sky-500',
  },
  {
    icon: ShieldCheck,
    title: 'Trust & Verification',
    description: 'Verify NGOs, review donations, and ensure every listing is legitimate.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Settings,
    title: 'Platform Settings',
    description: 'Configure expiry warnings, categories, and platform-wide policies.',
    gradient: 'from-emerald-500 to-teal-500',
  },
]

const STEPS = [
  { step: '01', icon: ShieldCheck, title: 'Verify Partners', description: 'Review and approve NGO registrations to keep the platform trusted.' },
  { step: '02', icon: BarChart3, title: 'Monitor Donations', description: 'Track every donation from listing to delivery in real time.' },
  { step: '03', icon: Users, title: 'Manage Users', description: 'Oversee donors, NGOs, and volunteers — assign roles and resolve issues.' },
  { step: '04', icon: Zap, title: 'Optimize Impact', description: 'Use analytics to improve platform efficiency and maximize meals delivered.' },
]

const STATS = [
  { value: '24/7', label: 'Platform Uptime' },
  { value: '100%', label: 'NGO Verified' },
  { value: '< 1hr', label: 'Avg. Response Time' },
  { value: '0', label: 'Wasted Donations' },
]

const TESTIMONIALS = [
  {
    name: 'Vikram Singh',
    role: 'Platform Admin',
    text: "Managing FoodBridge is effortless. The dashboards give me everything I need to keep the platform running smoothly.",
    avatar: 'VS',
  },
  {
    name: 'Meera Joshi',
    role: 'Operations Lead',
    text: 'We can track every donation end-to-end. The admin tools make verifying NGOs and monitoring impact incredibly simple.',
    avatar: 'MJ',
  },
  {
    name: 'Rahul Verma',
    role: 'Tech Admin',
    text: 'The platform scales beautifully. Real-time stats and user management are all in one place — no more spreadsheets!',
    avatar: 'RV',
  },
]

export default function AdminHome() {
  const { user } = useAuth()

  if (user?.role === 'admin') {
    window.location.replace('/admin/dashboard')
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500 dark:border-slate-700 dark:border-t-indigo-400" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Redirecting to your panel…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      {/* ─── Navbar ─── */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/30">
              <HeartHandshake size={18} className="text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              FoodBridge
            </span>
            <span className="hidden rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400 sm:inline">
              Admin Panel
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              to="/admin/register"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98]"
            >
              Admin Access
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-20 text-white sm:py-28 lg:py-36">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        {/* Hero Image */}
        <div className="relative mx-auto mb-10 max-w-2xl overflow-hidden rounded-3xl border-2 border-white/20 shadow-2xl shadow-black/20 animate-hero-slide-up">
          <picture>
            <source
              srcSet="/hero-food-donation-mobile.webp 640w, /hero-food-donation.webp 1200w"
              type="image/webp"
            />
            <source
              srcSet="/hero-food-donation-mobile.jpg 640w, /hero-food-donation.jpg 1200w"
              type="image/jpeg"
            />
            <img
              src=""
              alt="Food donation volunteers serving meals to community"
              className="h-auto w-full object-cover"
              width="1200"
              height="675"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div>
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-fuchsia-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-indigo-300/20 blur-2xl" />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-indigo-300/20 blur-2xl" />

        <div className="relative mx-auto max-w-7xl flex flex-col items-center text-center">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-md">
            <Lock size={14} /> Admin Control Center
          </span>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Manage FoodBridge
            <span className="bg-gradient-to-r from-amber-300 to-rose-300 bg-clip-text text-transparent">
              {' '}With Confidence.
            </span>
            <br className="hidden sm:block" />
            Full Platform Control.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-indigo-100 sm:text-lg">
            Monitor donations, verify NGOs, manage users, and optimize platform performance
            — all from a powerful, real-time admin dashboard.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-indigo-700 shadow-xl transition-all hover:shadow-2xl hover:scale-[1.03] active:scale-95"
            >
              Access Dashboard <ArrowRight size={18} />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
            >
              See How It Works
            </a>
          </div>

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
              <Leaf size={12} /> Admin Capabilities
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              Everything you need to run the platform
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-500 dark:text-slate-400">
              Comprehensive tools to manage, monitor, and optimize FoodBridge operations.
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
              <Clock size={12} /> Admin Workflow
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              How admin management works
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-slate-500 dark:text-slate-400">
              Four key responsibilities to keep FoodBridge running smoothly.
            </p>
          </div>

          <div className="relative mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
              <Star size={12} /> Trusted by admins
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              What admins say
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
            Ready to manage FoodBridge?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-indigo-100">
            Sign in to access the admin dashboard and keep the platform running at its best.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-bold text-indigo-700 shadow-xl transition-all hover:shadow-2xl hover:scale-[1.03] active:scale-95"
            >
              Access Admin Panel <ArrowRight size={18} />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/20"
            >
              Back to Home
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
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[9px] font-bold uppercase text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link to="/admin/login" className="hover:text-indigo-600">Sign In</Link>
            <Link to="/" className="hover:text-indigo-600">Main Site</Link>
            <Link to="/donor" className="hover:text-indigo-600">For Donors</Link>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            2026 FoodBridge — Donate. Rescue. Nourish.
          </p>
        </div>
      </footer>
    </div>
  )
}
