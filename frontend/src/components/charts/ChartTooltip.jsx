export default function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null

  return (
    <div className="animate-scale-in rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-popover backdrop-blur">
      {label && (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <p key={entry.dataKey} className="flex items-center gap-2 text-sm">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.stroke }} />
            <span className="font-medium capitalize text-slate-500">{entry.name}:</span>
            <span className="font-bold text-slate-900">
              {formatter ? formatter(entry.value, entry) : entry.value}
            </span>
          </p>
        ))}
      </div>
    </div>
  )
}
