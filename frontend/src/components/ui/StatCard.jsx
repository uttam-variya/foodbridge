import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import {
  Activity, Building2, HeartHandshake, Info, PackageCheck, ShoppingBag,
  TrendingDown, TrendingUp, Truck, Users, UtensilsCrossed, Wallet,
} from 'lucide-react'
import Tooltip from './Tooltip.jsx'

const ICONS = {
  wallet: Wallet,
  users: Users,
  cart: ShoppingBag,
  trend: Activity,
  bowl: UtensilsCrossed,
  heart: HeartHandshake,
  building: Building2,
  check: PackageCheck,
  truck: Truck,
}

export default function StatCard({ label, value, change, icon, gradient, spark, tooltip }) {
  const Icon = ICONS[icon] || Wallet
  const hasChange = change !== undefined && change !== null
  const up = hasChange ? change >= 0 : true
  const gradientId = `spark-${label.replace(/[^a-zA-Z0-9]/g, '')}`
  const sparkData = (spark || []).map((v, i) => ({ i, v }))

  return (
    <div className="group rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <span
          className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition-transform duration-300 group-hover:scale-110 ${gradient || 'from-indigo-500 to-violet-500'}`}
        >
          <Icon size={20} strokeWidth={2.2} />
        </span>
        {spark && (
          <div className="h-10 w-24 opacity-90">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={up ? '#10b981' : '#f43f5e'} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={up ? '#10b981' : '#f43f5e'} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={up ? '#10b981' : '#f43f5e'}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  isAnimationActive
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-slate-500 dark:text-slate-400">
        {label}
        {tooltip && (
          <Tooltip text={tooltip}>
            <Info size={13} className="text-slate-400" />
          </Tooltip>
        )}
      </p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
        {hasChange && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
              up ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
    </div>
  )
}
