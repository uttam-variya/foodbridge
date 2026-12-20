import { useEffect } from 'react'
import { Clock3 } from 'lucide-react'
import { useAuth } from '../auth/AuthContext.jsx'

export default function PendingApproval() {
  const { user, logout, refreshUser } = useAuth()

  // If an admin just approved this NGO, pick up the new status so the
  // panel unlocks without a manual page reload or re-login.
  useEffect(() => {
    refreshUser().catch(() => {})
  }, [refreshUser])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center dark:bg-slate-950">
      <span className="mb-6 flex h-16 w-16 animate-float items-center justify-center rounded-3xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-xl shadow-amber-500/30">
        <Clock3 size={28} />
      </span>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Awaiting Approval</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        Thanks for registering <span className="font-semibold text-slate-700 dark:text-slate-200">{user?.name}</span>! 🎉
        Your NGO account is pending review. An administrator will approve it shortly —
        after that you can browse and accept donations.
      </p>
      <div className="mt-8 w-full max-w-sm rounded-2xl border border-slate-200/70 bg-white p-5 text-left shadow-card dark:border-slate-800 dark:bg-slate-900">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">What happens next</p>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-[10px] font-bold text-sky-600">1</span>
            Admin reviews your application
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 text-[10px] font-bold text-amber-600">2</span>
            You get approved or rejected
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-600">3</span>
            Start claiming donations
          </li>
        </ul>
      </div>
      <button
        onClick={logout}
        className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 shadow-card transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
      >
        Sign out
      </button>
    </div>
  )
}
