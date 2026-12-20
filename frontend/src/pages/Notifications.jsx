import { Link } from 'react-router-dom'
import { Check, CheckCheck, Trash2 } from 'lucide-react'
import PageHeader from '../components/ui/PageHeader.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useNotifications } from '../notifications/NotificationContext.jsx'

const typeDotColors = {
  food_added: 'bg-emerald-500',
  food_accepted: 'bg-amber-500',
  food_completed: 'bg-indigo-500',
  food_deleted: 'bg-rose-500',
  donor_registered: 'bg-emerald-500',
  ngo_registered: 'bg-violet-500',
  ngo_approved: 'bg-emerald-500',
  ngo_rejected: 'bg-rose-500',
  user_created: 'bg-blue-500',
  user_deleted: 'bg-rose-500',
  volunteer_assigned: 'bg-cyan-500',
  volunteer_unassigned: 'bg-orange-500',
  system: 'bg-slate-400',
}

const typeLabels = {
  food_added: 'New Donation',
  food_accepted: 'Donation Accepted',
  food_completed: 'Donation Completed',
  food_deleted: 'Donation Deleted',
  donor_registered: 'Donor Registered',
  ngo_registered: 'NGO Registered',
  ngo_approved: 'NGO Approved',
  ngo_rejected: 'NGO Rejected',
  user_created: 'User Created',
  user_deleted: 'User Deleted',
  volunteer_assigned: 'Volunteer Assigned',
  volunteer_unassigned: 'Volunteer Unassigned',
  system: 'System',
}

function getTypeDotColor(type) {
  return typeDotColors[type] || 'bg-slate-400'
}

function formatTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export default function Notifications() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, loading } =
    useNotifications()

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}.`}
        actions={
          unreadCount > 0 ? (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition-all hover:bg-indigo-700 active:scale-[0.98]"
            >
              <CheckCheck size={14} /> Mark all as read
            </button>
          ) : null
        }
      />

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You're all caught up! Notifications about donations, approvals, and updates will appear here."
        />
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`group flex items-start gap-4 rounded-2xl border p-4 transition-all ${
                n.read
                  ? 'border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-900'
                  : 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-500/20 dark:bg-indigo-500/5'
              }`}
            >
              {/* Colored dot */}
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-slate-300 dark:bg-slate-600' : getTypeDotColor(n.type)}`} />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-semibold ${n.read ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                    {n.title}
                  </h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    n.read
                      ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                      : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400'
                  }`}>
                    {typeLabels[n.type] || n.type}
                  </span>
                </div>
                <p className={`mt-1 text-sm ${n.read ? 'text-slate-400 dark:text-slate-500' : 'text-slate-600 dark:text-slate-300'}`}>
                  {n.message}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 dark:text-slate-600">
                    {formatTime(n.createdAt)}
                  </span>
                  {n.link && (
                    <Link
                      to={n.link}
                      onClick={() => !n.read && markAsRead(n._id)}
                      className="text-[11px] font-medium text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      View details →
                    </Link>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                {!n.read && (
                  <button
                    onClick={() => markAsRead(n._id)}
                    title="Mark as read"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800 dark:hover:text-emerald-400"
                  >
                    <Check size={14} />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(n._id)}
                  title="Delete"
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
