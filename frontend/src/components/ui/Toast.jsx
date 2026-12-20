import { CheckCircle2, XCircle } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const ok = toast.type === 'success'
  return (
    <div
      className={`fixed right-4 top-20 z-50 w-[calc(100%-2rem)] max-w-sm animate-scale-in rounded-2xl border p-4 shadow-popover sm:right-6 ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'
      }`}
      role="status"
    >
      <div className="flex items-start gap-3">
        {ok ? (
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
        ) : (
          <XCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />
        )}
        <p className="flex-1 text-sm font-medium">{toast.message}</p>
        <button
          onClick={onClose}
          className="text-current opacity-60 transition-opacity hover:opacity-100"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
