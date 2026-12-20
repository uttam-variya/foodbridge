import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, HeartHandshake, HandHeart, UtensilsCrossed, Truck, Users,
  CheckCircle2, Clock, Sparkles, Leaf, Globe, Star, MapPin, Package, ShieldCheck,
  TrendingUp, Zap,
} from 'lucide-react'
import { useAuth } from '../../auth/AuthContext.jsx'

const ROLE_HOME = { admin: '/admin', donor: '/donor/dashboard', ngo: '/ngo', volunteer: '/volunteer' }

const FEATURES = [
  {
    icon: UtensilsCrossed,
    title: 'List in Seconds',
    description: 'Share surplus food details, quantity, and pickup time — it takes under a minute.',
    gradient: 'from-emerald-500 to-teal-500',
    glow: 'shadow-emerald-500/30',
    stat: '< 60 sec',
  },
  {
    icon: HandHeart,
    title: 'NGO Matching',
    description: 'Smart matching connects your donation with nearby NGOs that need it most.',
    gradient: 'from-amber-500 to-orange-500',
    glow: 'shadow-amber-500/30',
    stat: '98% match',
  },
  {
    icon: Truck,
    title: 'Volunteer Pickup',
    description: 'Volunteers pick up and deliver food safely — zero waste, maximum impact.',
    gradient: 'from-cyan-500 to-sky-500',
    glow: 'shadow-cyan-500/30',
    stat: '24hr pickup',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted & Verified',
    description: 'All NGOs are verified. Every donation is tracked from listing to delivery.',
    gradient: 'from-indigo-500 to-violet-500',
    glow: 'shadow-indigo-500/30',
    stat: '100% verified',
  },
]

const STEPS = [
  { step: '01', icon: UtensilsCrossed, title: 'List Surplus Food', description: 'Add food details, quantity, expiry date, and pickup location.' },
  { step: '02', icon: HandHeart, title: 'NGO Accepts', description: 'Nearby verified NGOs review and accept your donation.' },
  { step: '03', icon: Truck, title: 'Volunteer Picks Up', description: 'A volunteer picks up the food and delivers it safely.' },
  { step: '04', icon: Users, title: 'Community Eats', description: 'Meals reach those in need — zero waste, full hearts.' },
]

const STATS = [
  { value: '120+', label: 'Meals Rescued Daily', icon: UtensilsCrossed },
  { value: '3.4k', label: 'Donations Shared', icon: TrendingUp },
  { value: '200+', label: 'NGO Partners', icon: HandHeart },
  { value: '500+', label: 'Active Volunteers', icon: Truck },
]

const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Restaurant Owner',
    text: "FoodBridge made it so easy to donate our surplus. We've helped feed hundreds while reducing waste!",
    avatar: 'PS',
  },
  {
    name: 'Rajesh Kumar',
    role: 'Hotel Manager',
    text: 'Instead of throwing away good food, we now share it with those who need it. The process is seamless.',
    avatar: 'RK',
  },
  {
    name: 'Anita Desai',
    role: 'Cafe Owner',
    text: 'Every day we list our leftovers and within hours a volunteer picks it up. It feels amazing to help!',
    avatar: 'AD',
  },
]

// Scroll-triggered fade-in animation hook
function useInView(threshold = 0.1) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, isVisible]
}

// Animated section wrapper
function AnimatedSection({ children, className = '', delay = 0 }) {
  const [ref, isVisible] = useInView(0.1)
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export default function DonorHome() {
  const { user } = useAuth()

  // If logged in as donor, redirect to dashboard
  if (user?.role === 'donor') {
    window.location.replace('/donor/dashboard')
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-emerald-500 dark:border-slate-700 dark:border-t-emerald-400" />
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
          <Link to="/donor" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/30">
              <HeartHandshake size={18} className="text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              FoodBridge
            </span>
            <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400 sm:inline">
              For Donors
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/donor/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              to="/donor/register"
              className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section
        className="relative overflow-hidden bg-cover bg-center bg-no-repeat px-4 py-24 text-white sm:py-32 lg:py-40"
        style={{ backgroundImage: "url('/WhatsApp Image 2026-08-30 at 12.39.05 PM.jpeg')" }}
      >

        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-cyan-400/20 blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="pointer-events-none absolute right-1/4 top-1/3 h-40 w-40 rounded-full bg-emerald-300/20 blur-2xl" />

        {/* Hero Image */}
        {/* <div className="relative mx-auto mb-12 max-w-3xl overflow-hidden rounded-3xl border-2 border-white/20 shadow-[0_25px_60px_-12px_rgba(0,0,0,0.4)] animate-hero-slide-up">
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
              src="/hero-food-donation.jpg"
              alt="Food donation volunteers serving meals to community"
              className="h-auto w-full object-cover"
              width="1200"
              height="675"
              loading="eager"
              decoding="async"
            />
          </picture>
        </div> */}

        <div className="relative mx-auto max-w-7xl flex flex-col items-center text-center">
          <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-5 py-2 text-sm font-semibold backdrop-blur-md animate-hero-fade-in">
            <Sparkles size={16} /> Share surplus food, change lives
          </span>

          <h1 className="mx-auto max-w-5xl text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl animate-hero-slide-up">
            Turn Surplus Into
            <span className="bg-gradient-to-r from-amber-300 via-rose-300 to-pink-300 bg-clip-text text-transparent">
              {' '}Smiles.
            </span>
            <br className="hidden sm:block" />
            <span className="text-emerald-100">Donate Food. Feed Hope.</span>
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-emerald-100/90 sm:text-xl animate-hero-fade-in">
            Restaurants, caterers, and households — list your surplus food in seconds and connect
            with NGOs who'll get it to people who need it most.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row animate-hero-slide-up">
            <Link
              to="/donor/register"
              className="group inline-flex items-center gap-2.5 rounded-2xl bg-white px-10 py-4.5 text-base font-bold text-emerald-700 shadow-xl transition-all duration-300 hover:shadow-[0_20px_40px_-8px_rgba(16,185,129,0.5)] hover:scale-[1.04] active:scale-95"
            >
              Start Donating
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/30 bg-white/10 px-10 py-4.5 text-base font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 hover:border-white/50"
            >
              See How It Works
            </a>
          </div>

          {/* Stats bar */}
          <div className="mx-auto mt-20 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-0">
            {STATS.map((stat, i) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className={`group flex flex-col items-center py-5 transition-all duration-300 hover:scale-105 ${
                    i < STATS.length - 1 ? 'sm:border-r sm:border-white/20' : ''
                  }`}
                >
                  <Icon size={20} className="mb-2 text-emerald-300/80 transition-colors group-hover:text-white" />
                  <p className="text-4xl font-extrabold tracking-tight sm:text-3xl">{stat.value}</p>
                  <p className="mt-1.5 text-xs font-medium text-emerald-200/80">{stat.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section className="bg-slate-50 px-4 py-24 dark:bg-slate-900 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimatedSection>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Leaf size={12} /> Why FoodBridge Donors?
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
                Giving back has never been easier
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-500 dark:text-slate-400">
                Everything you need to share surplus food and make a real difference in your community.
              </p>
            </div>
          </AnimatedSection>

          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon
              return (
                <AnimatedSection key={f.title} delay={i * 100}>
                  <div
                    className={`group relative h-full rounded-2xl border border-slate-200/70 bg-white p-7 shadow-card transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:${f.glow} dark:border-slate-800 dark:bg-slate-800/50 overflow-hidden`}
                  >
                    {/* Hover glow effect */}
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${f.gradient} opacity-0 transition-opacity duration-500 group-hover:opacity-5`} />
                    
                    <div className="relative">
                      <div
                        className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${f.gradient} text-white shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl`}
                      >
                        <Icon size={26} />
                      </div>
                      
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-700 dark:text-slate-400">
                        <Zap size={10} /> {f.stat}
                      </div>
                      
                      <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-slate-100">{f.title}</h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                        {f.description}
                      </p>
                    </div>
                  </div>
                </AnimatedSection>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── How It Works — Side by Side Layout ─── */}
      <section id="how-it-works" className="bg-white px-4 py-24 dark:bg-slate-950 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimatedSection>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-4 py-1.5 text-xs font-semibold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <Clock size={12} /> Simple Process
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
                How donating works
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg text-slate-500 dark:text-slate-400">
                Four simple steps from surplus food to someone's meal.
              </p>
            </div>
          </AnimatedSection>

          <div className="relative mt-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Connecting line */}
            <div className="pointer-events-none absolute left-0 right-0 top-14 hidden h-px bg-gradient-to-r from-emerald-200 via-teal-200 to-cyan-200 dark:from-emerald-800 dark:via-teal-800 dark:to-cyan-800 lg:block" />

            {STEPS.map((s, i) => {
              const Icon = s.icon
              return (
                <AnimatedSection key={s.step} delay={i * 150}>
                  <div className="relative text-center group">
                    <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/30 transition-all duration-500 group-hover:scale-110 group-hover:shadow-2xl group-hover:shadow-emerald-500/40">
                      <Icon size={30} />
                    </div>
                    <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-emerald-400 dark:text-emerald-500">
                      Step {s.step}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{s.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.description}</p>
                  </div>
                </AnimatedSection>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── Impact Banner ─── */}
      <AnimatedSection>
        <section className="mx-4 max-w-7xl lg:mx-auto">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-10 text-white sm:p-14">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-16 -left-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            
            <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur-sm">
                  <TrendingUp size={16} /> Impact Dashboard
                </div>
                <h3 className="text-3xl font-extrabold sm:text-4xl">
                  Every donation tells a story 🌟
                </h3>
                <p className="mt-3 text-base text-emerald-100">
                  Track your donations from listing to delivery. See exactly how many meals you've provided and the communities you've reached.
                </p>
              </div>
              <Link
                to="/donor/register"
                className="inline-flex shrink-0 items-center gap-2.5 rounded-2xl bg-white px-8 py-4 text-base font-bold text-emerald-700 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-[1.03] active:scale-95"
              >
                Start Tracking <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </AnimatedSection>

      {/* ─── Testimonials ─── */}
      <section className="bg-slate-50 px-4 py-24 dark:bg-slate-900 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <AnimatedSection>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <Star size={12} /> Trusted by donors
              </span>
              <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
                What donors say
              </h2>
            </div>
          </AnimatedSection>

          <div className="mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <AnimatedSection key={t.name} delay={i * 100}>
                <div className="group relative h-full rounded-2xl border border-slate-200/70 bg-white p-8 shadow-card transition-all duration-500 hover:-translate-y-2 hover:shadow-xl dark:border-slate-800 dark:bg-slate-800/50 overflow-hidden">
                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 opacity-0 transition-opacity duration-500 group-hover:opacity-5" />
                  
                  <div className="relative">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} fill="currentColor" />
                      ))}
                    </div>
                    <p className="mt-5 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                      "{t.text}"
                    </p>
                    <div className="mt-7 flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-110">
                        {t.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 px-4 py-24 text-white sm:py-32">
        <div className="pointer-events-none absolute -left-24 -bottom-24 h-96 w-96 animate-float rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 animate-float rounded-full bg-cyan-400/20 blur-3xl" style={{ animationDelay: '-2s' }} />

        <div className="relative mx-auto max-w-4xl text-center">
          <AnimatedSection>
            <Globe size={48} className="mx-auto mb-8 text-white/80" />
            <h2 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Ready to make a difference?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg text-emerald-100">
              Join thousands of donors who are fighting food waste and feeding communities together.
            </p>
            <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/donor/register"
                className="group inline-flex items-center gap-2.5 rounded-2xl bg-white px-10 py-4.5 text-base font-bold text-emerald-700 shadow-xl transition-all duration-300 hover:shadow-[0_20px_40px_-8px_rgba(16,185,129,0.5)] hover:scale-[1.04] active:scale-95"
              >
                Become a Donor
                <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/donor/login"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/30 bg-white/10 px-10 py-4.5 text-base font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white/20 hover:border-white/50"
              >
                Sign In
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-slate-200/70 bg-white px-6 py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500">
              <HeartHandshake size={14} className="text-white" />
            </span>
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">FoodBridge</span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
              Donors
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <Link to="/donor/login" className="transition-colors hover:text-emerald-600">Sign In</Link>
            <Link to="/donor/register" className="transition-colors hover:text-emerald-600">Register</Link>
            <Link to="/" className="transition-colors hover:text-emerald-600">Main Site</Link>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            2026 FoodBridge — Donate. Rescue. Nourish.
          </p>
        </div>
      </footer>
    </div>
  )
}
