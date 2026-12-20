import { useEffect, useMemo, useState } from 'react'
import { Building2, CheckCircle2, ChevronLeft, ChevronRight, Search, UserCheck, XCircle } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Toast from '../../components/ui/Toast.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { formatDate } from '../../data/mockData.js'

const STATUS_FILTERS = ['Pending', 'Active', 'Rejected']

export default function AdminNgos() {
  const { data, loading, error, reload } = useFetch('/users')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('Pending')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)
  const [page, setPage] = useState(1)
  const PER_PAGE = 10

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const ngos = useMemo(() => {
    let rows = (data || []).filter((u) => u.role === 'ngo')
    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter(
        (u) =>
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          (u.orgName || '').toLowerCase().includes(q),
      )
    }
    if (filter !== 'All') rows = rows.filter((u) => u.status === filter.toLowerCase())
    return rows
  }, [data, query, filter])

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1) }, [query, filter])

  const totalPages = Math.max(1, Math.ceil(ngos.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pagedNgos = ngos.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const pendingCount = useMemo(
    () => (data || []).filter((u) => u.role === 'ngo' && u.status === 'pending').length,
    [data],
  )

  const handleDecision = async (ngo, status) => {
    setBusyId(ngo._id)
    try {
      await api.put(`/users/${ngo._id}/approval`, { status })
      setToast({
        type: 'success',
        message: status === 'active' ? `${ngo.name} approved — they can now use the platform.` : `${ngo.name} rejected.`,
      })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Approve NGOs"
        subtitle={
          pendingCount > 0
            ? `${pendingCount} NGO${pendingCount === 1 ? '' : 's'} waiting for approval.`
            : 'No pending NGO applications.'
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:px-6 dark:border-slate-800">
          <div className="relative min-w-56 flex-1 sm:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search organisation or email…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-10 pr-9 text-sm text-slate-800 placeholder:text-slate-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
            <Building2 size={13} className="ml-2 text-slate-400" />
            {STATUS_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  filter === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loading label="Loading NGOs…" />
        ) : error ? (
          <EmptyState title="Couldn't load NGOs" description={error} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-6 py-3.5">Organisation</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Contact</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Registered</th>
                  <th className="px-4 py-3.5 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {pagedNgos.map((ngo) => (
                  <tr
                    key={ngo._id}
                    className={`group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                      ngo.status === 'pending' ? 'bg-amber-50/40 dark:bg-amber-500/5' : ''
                    }`}
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={ngo.orgName || ngo.name} size="sm" />
                        <div className="min-w-0 leading-tight">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{ngo.orgName || ngo.name}</p>
                          <p className="truncate text-xs text-slate-400">{ngo.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 text-slate-500 md:table-cell dark:text-slate-400">{ngo.email}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={ngo.status} />
                    </td>
                    <td className="hidden px-4 py-3.5 text-slate-500 sm:table-cell dark:text-slate-400">
                      {formatDate(ngo.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {ngo.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleDecision(ngo, 'active')}
                              disabled={busyId === ngo._id}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 size={14} /> Approve
                            </button>
                            <button
                              onClick={() => handleDecision(ngo, 'rejected')}
                              disabled={busyId === ngo._id}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-600 transition-all hover:bg-rose-50 active:scale-95 disabled:opacity-50 dark:border-rose-500/30 dark:bg-transparent dark:hover:bg-rose-500/10"
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                            <UserCheck size={14} />
                            {ngo.status === 'active' ? 'Approved' : 'Rejected'}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {pagedNgos.length === 0 && ngos.length > 0 && (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        title="No results on this page"
                        description="Try a different page or adjust your filters."
                        action={
                          <button
                            onClick={() => setPage(1)}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                          >
                            Go to first page
                          </button>
                        }
                      />
                    </td>
                  </tr>
                )}
                {ngos.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        title={`No ${filter.toLowerCase()} NGOs`}
                        description="New NGO registrations appear here for approval."
                        action={
                          <button
                            onClick={() => setFilter('Pending')}
                            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                          >
                            Show pending
                          </button>
                        }
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && ngos.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-3.5 sm:px-6 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{((safePage - 1) * PER_PAGE) + 1}
              –{Math.min(safePage * PER_PAGE, ngos.length)}</span> of{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{ngos.length}</span>{' '}
              {ngos.length === 1 ? 'NGO' : 'NGOs'}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={14} /> Prev
              </button>

              {/* Page number buttons */}
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 2)
                .reduce((acc, p, i, arr) => {
                  if (i > 0 && p - arr[i - 1] > 1) acc.push('\u2026' + p)
                  acc.push(p)
                  return acc
                }, [])
                .map((item) => {
                  if (typeof item === 'string') {
                    return (
                      <span key={item} className="px-1 text-xs text-slate-400">…</span>
                    )
                  }
                  return (
                    <button
                      key={item}
                      onClick={() => setPage(item)}
                      className={`h-9 min-w-[36px] rounded-lg text-xs font-semibold transition-all ${
                        safePage === item
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
