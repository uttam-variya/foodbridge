export default function Card({ title, subtitle, action, children, className = '', bodyClassName = '' }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/70 bg-white shadow-card transition-shadow duration-300 hover:shadow-md ${className}`}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`p-6 ${bodyClassName}`}>{children}</div>
    </section>
  )
}
