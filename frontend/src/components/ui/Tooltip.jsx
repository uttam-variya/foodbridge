// Lightweight CSS tooltip: wraps its children and reveals `text` on hover.
// Pure CSS (group-hover) — no focus trap, keyboard/click handling or delay.
export default function Tooltip({ text, children, className = '' }) {
  return (
    <span className={`group relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-white opacity-0 shadow-lg transition-all duration-150 group-hover:opacity-100 dark:bg-slate-700"
      >
        {text}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-slate-900 dark:bg-slate-700"
        />
      </span>
    </span>
  )
}
