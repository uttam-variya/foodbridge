import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { ArrowRight, Truck, Users, UtensilsCrossed } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import StatCard from '../../components/ui/StatCard.jsx'
import StatusBadge from '../../components/ui/StatusBadge.jsx'
import Avatar from '../../components/ui/Avatar.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Loading from '../../components/ui/Loading.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import ChartTooltip from '../../components/charts/ChartTooltip.jsx'
import useFetch from '../../api/useFetch.js'
import { timeAgo } from '../../data/mockData.js'

const STATUS_COLORS = { pending: '#0ea5e9', accepted: '#f59e0b', completed: '#10b981' }

function StatusDonut({ stats }) {
  const data = useMemo(
    () =>
      Object.entries(stats).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      })),
    [stats],
  )
  const total = data.reduce((sum, d) => sum + d.value, 0)

  return (
    <Card title="Donations by Status" subtitle="Live distribution across the platform">
      <div className="relative mx-auto h-48 w-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data} dataKey="value" nameKey="name" innerRadius={62}
              outerRadius={88} paddingAngle={4} cornerRadius={6} strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name.toLowerCase()] || '#94a3b8'} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip formatter={(v) => `${v} donation${v === 1 ? '' : 's'}`} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{total}</p>
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">Total</p>
        </div>
      </div>
      <ul className="mt-5 space-y-2.5">
        {data.map((item) => (
          <li key={item.name} className="flex items-center gap-2.5 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.name.toLowerCase()] || '#94a3b8' }} />
            <span className="flex-1 font-medium capitalize text-slate-600 dark:text-slate-300">{item.name}</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{item.value}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function WeeklyChart({ foods }) {
  const data = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() - i)
      days.push({
        key: d.toDateString(),
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count: 0,
      })
    }
    foods.forEach((f) => {
      const k = new Date(f.createdAt).toDateString()
      const slot = days.find((x) => x.key === k)
      if (slot) slot.count += 1
    })
    return days.map(({ day, count }) => ({ day, count }))
  }, [foods])

  return (
    <Card title="Donations This Week" subtitle="Listings created in the last 7 days" className="lg:col-span-2">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }} barSize={30}>
            <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={8} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} width={40} allowDecimals={false} />
            <Tooltip content={<ChartTooltip formatter={(v) => `${v} donation${v === 1 ? '' : 's'}`} />} cursor={{ fill: '#eef2ff' }} />
            <Bar dataKey="count" name="Donations" radius={[8, 8, 2, 2]}>
              {data.map((entry, i) => (
                <Cell key={entry.day} fill={i === data.length - 1 ? '#6366f1' : '#c7d2fe'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

export default function AdminDashboard() {
  const stats = useFetch('/food/stats')
  const foods = useFetch('/food')

  if (stats.loading || foods.loading) return <Loading label="Loading platform overview…" />
  if (stats.error) return <EmptyState title="Couldn't load stats" description={stats.error} />
  if (foods.error) return <EmptyState title="Couldn't load donations" description={foods.error} />

  const s = stats.data || { total: 0, status: { pending: 0, accepted: 0, completed: 0 }, users: { donor: 0, ngo: 0, volunteer: 0 } }
  const recent = (foods.data || []).slice(0, 6)

  return (
    <div>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Platform overview — donations, users and impact at a glance."
        actions={
          <Link
            to="/admin/foods"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-95"
          >
            Manage donations <ArrowRight size={15} />
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Posted by Donors"
          value={s.total}
          icon="bowl"
          gradient="from-emerald-500 to-teal-500"
          tooltip="Food listed by donor accounts on FoodBridge"
        />
        <StatCard
          label="Pending"
          value={s.status.pending}
          icon="check"
          gradient="from-sky-500 to-cyan-500"
          tooltip="Listings waiting for an NGO to claim them"
        />
        <StatCard
          label="Accepted by NGOs"
          value={s.status.accepted}
          icon="heart"
          gradient="from-amber-500 to-orange-500"
          tooltip="Donations NGO partners have claimed for pickup"
        />
        <StatCard
          label="Completed"
          value={s.status.completed}
          icon="trend"
          gradient="from-indigo-500 to-violet-500"
          tooltip="Donations delivered to people in need"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <WeeklyChart foods={foods.data || []} />
        <StatusDonut stats={s.status} />
      </div>

      {/* Donor / NGO counts + recent donations */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Community" subtitle="Registered members on FoodBridge" className="lg:col-span-1">
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-4 text-white shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                <Users size={20} />
              </span>
              <div>
                <p className="text-2xl font-bold leading-none">{s.users.donor}</p>
                <p className="mt-1 text-xs font-medium text-emerald-100">Food donors</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 p-4 text-white shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                <UtensilsCrossed size={20} />
              </span>
              <div>
                <p className="text-2xl font-bold leading-none">{s.users.ngo}</p>
                <p className="mt-1 text-xs font-medium text-violet-100">NGO partners</p>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-500 p-4 text-white shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                <Truck size={20} />
              </span>
              <div>
                <p className="text-2xl font-bold leading-none">{s.users.volunteer || 0}</p>
                <p className="mt-1 text-xs font-medium text-cyan-100">Volunteers</p>
              </div>
            </div>
          </div>
        </Card>

        <Card
          title="Recent Donations"
          subtitle="Latest listings across the platform"
          className="lg:col-span-2"
          bodyClassName="p-0"
          action={
            <Link
              to="/admin/foods"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
            >
              View all <ArrowRight size={13} />
            </Link>
          }
        >
          {recent.length === 0 ? (
            <EmptyState title="No donations yet" description="Listings will appear here once donors share food." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800">
                    <th className="px-6 py-3.5">Donation</th>
                    <th className="hidden px-6 py-3.5 md:table-cell">Donor</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="hidden px-6 py-3.5 text-right sm:table-cell">Posted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60">
                  {recent.map((food) => (
                    <tr key={food._id} className="group transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-800 dark:text-slate-100">{food.title}</p>
                        <p className="mt-0.5 text-xs text-slate-400">{food.quantity} · {food.location}</p>
                      </td>
                      <td className="hidden px-6 py-3.5 md:table-cell">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={food.donor?.name || 'Donor'} size="sm" />
                          <span className="font-medium text-slate-700 dark:text-slate-300">{food.donor?.name || '—'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={food.status} />
                      </td>
                      <td className="hidden px-6 py-3.5 text-right text-xs text-slate-400 sm:table-cell">
                        {timeAgo(food.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
