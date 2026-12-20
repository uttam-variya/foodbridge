import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckSquare, ChevronDown, ChevronLeft, ChevronRight, Eye, Pencil, PlusCircle, Search, Shield, Square, Trash2, UserPlus } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Toast from '../../components/ui/Toast.jsx'
import Tooltip from '../../components/ui/Tooltip.jsx'
import UserModal from '../../components/admin/UserModal.jsx'
import useFetch from '../../api/useFetch.js'
import api from '../../api/client.js'
import { formatDate } from '../../data/mockData.js'

const ROLE_FILTERS = ['All', 'donor', 'ngo', 'volunteer', 'admin']

export default function AdminUsers() {
  const navigate = useNavigate()
  const { data, loading, error, reload } = useFetch('/users')
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [busyId, setBusyId] = useState(null)
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [bulkBusy, setBulkBusy] = useState(false)
  const PER_PAGE = 10

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleSaved = (message) => {
    setToast({ type: 'success', message })
    reload()
  }

  const users = useMemo(() => {
    let rows = data || []
    if (query.trim()) {
      const q = query.toLowerCase()
      rows = rows.filter(
        (u) =>
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q),
      )
    }
    if (roleFilter !== 'All') rows = rows.filter((u) => u.role === roleFilter)
    return rows
  }, [data, query, roleFilter])

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1) }, [query, roleFilter])

  const totalPages = Math.max(1, Math.ceil(users.length / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pagedUsers = users.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const handleRoleChange = async (user, role) => {
    if (role === user.role) return
    setBusyId(user._id)
    try {
      await api.put(`/users/${user._id}`, { role })
      setToast({ type: 'success', message: `${user.name} is now ${role}.` })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name} and all their donations? This cannot be undone.`)) return
    try {
      await api.del(`/users/${user._id}`)
      setToast({ type: 'success', message: 'User deleted.' })
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    }
  }

  // ─── Bulk selection ───
  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allOnPageSelected = pagedUsers.length > 0 && pagedUsers.every((u) => selectedIds.has(u._id))

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        pagedUsers.forEach((u) => next.delete(u._id))
        return next
      })
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev)
        pagedUsers.forEach((u) => next.add(u._id))
        return next
      })
    }
  }

  const handleBulkDelete = async () => {
    if (!window.confirm(`Delete ${selectedIds.size} user${selectedIds.size === 1 ? '' : 's'} and all their donations? This cannot be undone.`)) return
    setBulkBusy(true)
    try {
      await Promise.all(
        [...selectedIds].map((id) => api.del(`/users/${id}`))
      )
      setToast({ type: 'success', message: `${selectedIds.size} user${selectedIds.size === 1 ? '' : 's'} deleted.` })
      setSelectedIds(new Set())
      reload()
    } catch (e) {
      setToast({ type: 'error', message: e.message })
    } finally {
      setBulkBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={`Manage donors, NGOs, volunteers and admins on FoodBridge (${(data || []).length} users).`}
        actions={
          <button
            onClick={() => setModal({ mode: 'add' })}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-95"
          >
            <PlusCircle size={16} /> Add User
          </button>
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
              placeholder="Search name or email…"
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
            <Shield size={13} className="ml-2 text-slate-400" />
            {ROLE_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setRoleFilter(f)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold capitalize transition-all ${
                  roleFilter === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Bulk action bar */}
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-3 border-b border-indigo-100 bg-indigo-50/50 px-4 py-3 sm:px-6 dark:border-indigo-500/20 dark:bg-indigo-500/5">
            <CheckSquare size={16} className="text-indigo-500" />
            <span className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
              {selectedIds.size} user{selectedIds.size === 1 ? '' : 's'} selected
            </span>
            <button
              onClick={handleBulkDelete}
              disabled={bulkBusy}
              className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-rose-500/20 transition-all hover:bg-rose-700 active:scale-95 disabled:opacity-50"
            >
              <Trash2 size={14} /> {bulkBusy ? 'Deleting…' : 'Delete Selected'}
            </button>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              Clear
            </button>
          </div>
        )}

        {loading ? (
          <Loading label="Loading users…" />
        ) : error ? (
          <EmptyState title="Couldn't load users" description={error} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                  <th className="px-4 py-3.5">
                    <button onClick={toggleSelectAll} className="flex items-center" aria-label="Select all on page">
                      {allOnPageSelected ? (
                        <CheckSquare size={16} className="text-indigo-600" />
                      ) : (
                        <Square size={16} className="text-slate-300 transition-colors hover:text-slate-400 dark:text-slate-600" />
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="hidden px-4 py-3.5 md:table-cell">Status</th>
                  <th className="hidden px-4 py-3.5 lg:table-cell">
                    <Tooltip text="Donors: food they've listed · NGOs & volunteers: donations they've claimed">
                      Posted / Accepted
                    </Tooltip>
                  </th>
                  <th className="hidden px-4 py-3.5 sm:table-cell">Joined</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                {pagedUsers.map((user) => (
                  <tr key={user._id} className={`group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40 ${
                    selectedIds.has(user._id) ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : ''
                  }`}>
                    <td className="px-4 py-3.5">
                      <button onClick={() => toggleSelect(user._id)} className="flex items-center" aria-label={`Select ${user.name}`}>
                        {selectedIds.has(user._id) ? (
                          <CheckSquare size={16} className="text-indigo-600" />
                        ) : (
                          <Square size={16} className="text-slate-300 transition-colors hover:text-slate-400 dark:text-slate-600" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.name} size="sm" />
                        <div className="min-w-0 leading-tight">
                          <p className="truncate font-medium text-slate-800 dark:text-slate-100">{user.name}</p>
                          <p className="truncate text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={user.role} />
                        {/* <div className="relative">
                          <select
                            value={user.role}
                            disabled={busyId === user._id}
                            onChange={(e) => handleRoleChange(user, e.target.value)}
                            className="cursor-pointer appearance-none rounded-lg border border-slate-200 bg-transparent py-1 pl-2.5 pr-7 text-xs font-semibold text-slate-500 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-400"
                            aria-label={`Change role for ${user.name}`}
                          >
                            <option value="donor">donor</option>
                            <option value="ngo">ngo</option>
                            <option value="volunteer">volunteer</option>
                            <option value="admin">admin</option>
                          </select>
                          <ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div> */}
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 md:table-cell">
                      <StatusBadge status={user.status || 'active'} />
                    </td>
                    <td className="hidden px-4 py-3.5 lg:table-cell">
                      <Tooltip
                        text={
                          user.role === 'ngo' || user.role === 'volunteer'
                            ? 'Click to view this user\'s claimed donations'
                            : 'Click to view this user\'s listed donations'
                        }
                      >
                        <Link
                          to={`/admin/users/${user._id}`}
                          state={{ scrollTo: 'history' }}
                          className="inline-flex items-baseline gap-1 rounded font-semibold text-slate-700 underline-offset-2 transition-colors hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
                        >
                          <span>{user.role === 'ngo' || user.role === 'volunteer' ? user.accepted || 0 : user.donations || 0}</span>
                          <span className="text-xs font-normal text-slate-400">
                            {user.role === 'ngo' || user.role === 'volunteer' ? 'accepted' : 'posted'}
                          </span>
                        </Link>
                      </Tooltip>
                    </td>
                    <td className="hidden px-4 py-3.5 text-slate-500 sm:table-cell dark:text-slate-400">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/admin/users/${user._id}`)}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-sky-50 hover:text-sky-600 dark:hover:bg-sky-500/10"
                          title="View user details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => setModal({ mode: 'edit', user })}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                          title="Edit user"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(user)}
                          disabled={busyId === user._id}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-500/10"
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pagedUsers.length === 0 && users.length > 0 && (
                  <tr>
                    <td colSpan={7}>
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
                {users.length === 0 && (
                  <tr>
                    <td colSpan={7}>
                      <EmptyState
                        title="No users found"
                        description="Try a different search or role filter."
                        action={
                          <button
                            onClick={() => {
                              setQuery('')
                              setRoleFilter('All')
                            }}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-transform hover:bg-indigo-700 active:scale-95"
                          >
                            <UserPlus size={14} /> Clear filters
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
        {!loading && !error && users.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-3.5 sm:px-6 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{((safePage - 1) * PER_PAGE) + 1}
              –{Math.min(safePage * PER_PAGE, users.length)}</span> of{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{users.length}</span>{' '}
              {users.length === 1 ? 'user' : 'users'}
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

      {modal && (
        <UserModal
          mode={modal.mode}
          user={modal.user}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
