import { useEffect, useState } from 'react'
import { Bell, Check, X } from 'lucide-react'

const typeColors = {
  food_added: 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10',
  food_accepted: 'border-amber-200 bg-amber-50 dark:border-amber-500/20 dark:bg-amber-500/10',
  food_completed: 'border-indigo-200 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/10',
  food_deleted: 'border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/10',
  donor_registered: 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10',
  ngo_registered: 'border-violet-200 bg-violet-50 dark:border-violet-500/20 dark:bg-violet-500/10',
  ngo_approved: 'border-emerald-200 bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10',
  ngo_rejected: 'border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/10',
  user_created: 'border-blue-200 bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/10',
  user_deleted: 'border-rose-200 bg-rose-50 dark:border-rose-500/20 dark:bg-rose-500/10',
  volunteer_registered: 'border-teal-200 bg-teal-50 dark:border-teal-500/20 dark:bg-teal-500/10',
  volunteer_assigned: 'border-cyan-200 bg-cyan-50 dark:border-cyan-500/20 dark:bg-cyan-500/10',
  volunteer_unassigned: 'border-orange-200 bg-orange-50 dark:border-orange-500/20 dark:bg-orange-500/10',
  system: 'border-slate-200 bg-slate-50 dark:border-slate-600 dark:bg-slate-800',
}

const typeIconColors = {
  food_added: 'text-emerald-500',
  food_accepted: 'text-amber-500',
  food_completed: 'text-indigo-500',
  food_deleted: 'text-rose-500',
  donor_registered: 'text-emerald-500',
  ngo_registered: 'text-violet-500',
  ngo_approved: 'text-emerald-500',
  ngo_rejected: 'text-rose-500',
  user_created: 'text-blue-500',
  user_deleted: 'text-rose-500',
  volunteer_registered: 'text-teal-500',
  volunteer_assigned: 'text-cyan-500',
  volunteer_unassigned: 'text-orange-500',
  system: 'text-slate-400',
}

function NotificationToastItem({ notification, onDismiss }) {
  const colors = typeColors[notification.type] || typeColors.system
  const iconColor = typeIconColors[notification.type] || 'text-slate-400'

  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      className={`flex items-start gap-3 rounded-2xl border p-4 shadow-popover animate-scale-in ${colors}`}
      role="status"
    >
      <Bell size={18} className={`mt-0.5 shrink-0 ${iconColor}`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {notification.title}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
          {notification.message}
        </p>
      </div>
      <button
        onClick={onDismiss}
        className="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-200/50 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  )
}

export default function NotificationToast({ notifications, onDismiss }) {
  if (!notifications || notifications.length === 0) return null

  return (
    <div className="fixed right-4 top-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:right-6">
      {notifications.map((n) => (
        <NotificationToastItem
          key={n._id}
          notification={n}
          onDismiss={() => onDismiss(n._id)}
        />
      ))}
    </div>
  )
}
