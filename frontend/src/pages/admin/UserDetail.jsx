import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Mail, Pencil, ShieldCheck, Trash2 } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Toast from '../../components/ui/Toast.jsx'
import UserModal from '../../components/admin/UserModal.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { formatDate, timeAgo } from '../../data/mockData.js'

function DonationHistory({ items, kind, title }) {
  const isPosted = kind === 'posted'
  return (
    <Card
      title={title || (isPosted ? 'Donations posted' : 'Donations accepted')}
      subtitle={
        isPosted
          ? 'Food this user has listed on FoodBridge'
          : 'Donations this user has claimed for pickup'
      }
      bodyClassName="p-0"
    >
      {items.length === 0 ? (
        <EmptyState
          title={isPosted ? 'No donations posted' : 'No donations accepted'}
          description={isPosted ? 'This user hasn\'t listed any food yet.' : 'This user hasn\'t claimed any donations yet.'}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                <th className="px-6 py-3.5">Donation</th>
                <th className="hidden px-4 py-3.5 md:table-cell">{isPosted ? 'Claimed by' : 'Donor'}</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="hidden px-4 py-3.5 sm:table-cell">Posted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
              {items.map((food) => (
                <tr key={food._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{food.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{food.quantity} · {food.location}</p>
                  </td>
                  <td className="hidden px-4 py-3.5 md:table-cell">
                    {isPosted ? (
                      food.acceptedBy?.name ? (
                        <div className="flex items-center gap-2.5">
                          <Avatar name={food.acceptedBy.name} size="sm" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{food.acceptedBy.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs italic text-slate-400">Not claimed yet</span>
                      )
                    ) : (
                      <div className="flex items-center gap-2.5">
                        <Avatar name={food.donor?.name || 'Donor'} size="sm" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">{food.donor?.name || '—'}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={food.status} />
                  </td>
                  <td className="hidden px-4 py-3.5 text-xs text-slate-400 sm:table-cell">{timeAgo(food.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

export default function UserDetail() {
  const { id } = useParams()
  const location = useLocation()
  const { data, loading, error, reload } = useFetch(`/users/${id}`)
  const [toast, setToast] = useState(null)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()
  const historyRef = useRef(null)

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  // When arriving from a Posted/Accepted count link, jump straight to the
  // donation history once the data is ready.
  useEffect(() => {
    if (location.state?.scrollTo === 'history' && data && historyRef.current) {
      historyRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [data, location.state])

  const user = data?.user
  const posted = useMemo(() => data?.posted || [], [data])
  const claimed = useMemo(() => data?.claimed || [], [data])
  // Volunteers claim pickups like NGOs, so their "accepted" history is primary.
  const isVolunteer = user?.role === 'volunteer'
  const isNgo = user?.role === 'ngo' || isVolunteer

  const completedCount = useMemo(() => {
    const rows = isNgo ? claimed : posted
    return rows.filter((f) => f.status === 'completed').length
  }, [isNgo, claimed, posted])

  const handleDelete = async () => {
    if (!window.confirm(`Delete ${user.name} and all their donations? This cannot be undone.`)) return
    setDeleting(true)
    try {
      await api.del(`/users/${user._id}`)
      navigate('/admin/users')
    } catch (e) {
      setToast({ type: 'error', message: e.message })
      setDeleting(false)
    }
  }

  const handleSaved = (message) => {
    setToast({ type: 'success', message })
    reload()
  }

  if (loading) return <Loading label="Loading user…" />
  if (error || !user) return <EmptyState title="Couldn't load user" description={error || 'Inavaild username and Passowrd'} />

  const primaryHistory = isNgo ? claimed : posted
  const secondaryHistory = isNgo ? posted : claimed

  return (
    <div>
      <PageHeader
        title={user.name}
        subtitle={`${user.email} · ${
          user.role === 'ngo' ? 'NGO user' :
          user.role === 'volunteer' ? 'Volunteer' :
          user.role === 'admin' ? 'Administrator' : 'Donor user'
        }`}
        actions={
          <>
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Pencil size={15} /> Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-all hover:bg-rose-50 active:scale-95 disabled:opacity-50 dark:border-rose-500/30 dark:bg-transparent dark:hover:bg-rose-500/10"
            >
              <Trash2 size={15} /> {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Back link */}
      <Link
        to="/admin/users"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400"
      >
        <ArrowLeft size={14} /> Back to user management
      </Link>

      {/* Profile card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 pb-14 pt-6 text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -left-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="relative flex flex-wrap items-center gap-4">
            <Avatar name={user.name} size="lg" className="ring-4 ring-white/25" />
            <div className="min-w-0 flex-1 leading-tight">
              <h2 className="truncate text-xl font-bold">{user.name}</h2>
              {user.orgName && <p className="truncate text-sm text-indigo-100">{user.orgName}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge status={user.role} />
                <StatusBadge status={user.status || 'active'} />
              </div>
            </div>
          </div>
        </div>

        <div className="relative -mt-6 z-10 grid grid-cols-1 gap-4 px-6 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Mail size={13} /> Email address
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{user.email}</p>
          </div>
          {user.orgName && (
            <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <ShieldCheck size={13} /> Organisation
              </span>
              <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{user.orgName}</p>
            </div>
          )}
          <div className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <CalendarDays size={13} /> Joined
            </span>
            <p className="mt-1.5 truncate text-sm font-medium text-slate-800 dark:text-slate-100">{formatDate(user.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={isVolunteer ? 'Pickups volunteered' : isNgo ? 'Donations accepted' : 'Donations posted'}
          value={primaryHistory.length}
          icon={isVolunteer ? 'truck' : isNgo ? 'heart' : 'bowl'}
          gradient={isVolunteer ? 'from-cyan-500 to-sky-500' : isNgo ? 'from-amber-500 to-orange-500' : 'from-emerald-500 to-teal-500'}
        />
        <StatCard
          label="Completed"
          value={completedCount}
          icon="check"
          gradient="from-sky-500 to-cyan-500"
        />
        <StatCard
          label={isNgo ? 'Donations posted' : 'Donations accepted'}
          value={secondaryHistory.length}
          icon={isNgo ? 'bowl' : 'heart'}
          gradient="from-indigo-500 to-violet-500"
        />
      </div>

      {/* Donation history */}
      <div ref={historyRef} className="mt-6 scroll-mt-20 space-y-6">
        <DonationHistory
          items={primaryHistory}
          kind={isNgo ? 'claimed' : 'posted'}
          title={isVolunteer ? 'Pickups volunteered' : undefined}
        />
        {secondaryHistory.length > 0 && (
          <DonationHistory items={secondaryHistory} kind={isNgo ? 'posted' : 'claimed'} />
        )}
      </div>

      {editing && (
        <UserModal mode="edit" user={user} onClose={() => setEditing(false)} onSaved={handleSaved} />
      )}
    </div>
  )
}
