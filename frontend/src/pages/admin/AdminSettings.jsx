import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, RotateCcw, Save } from 'lucide-react'
import Card from '../../components/ui/Card.jsx'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Toast from '../../components/ui/Toast.jsx'
import { getSettings, updateSettings, resetSettings } from '../../store/settingsStore.js'

export default function AdminSettings() {
  const navigate = useNavigate()
  const [settings, setSettings] = useState(getSettings)
  const [toast, setToast] = useState(null)
  const [saved, setSaved] = useState(false)

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleSave = () => {
    updateSettings(settings)
    setToast({ type: 'success', message: 'Settings saved. Changes take effect immediately.' })
    setSaved(true)
    // Force a page reload so the constants pick up the new value
    setTimeout(() => window.location.reload(), 800)
  }

  const handleReset = () => {
    if (!window.confirm('Reset all settings to defaults?')) return
    const defaults = resetSettings()
    setSettings(defaults)
    setToast({ type: 'success', message: 'Settings reset to defaults.' })
    setTimeout(() => window.location.reload(), 800)
  }

  return (
    <div>
      <PageHeader
        title='Admin Settings'
        subtitle='Configure platform-wide settings for FoodBridge.'
        actions={
          <button
            type='button'
            onClick={() => navigate('/admin')}
            className='inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-card transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          >
            <ArrowLeft size={15} /> Back
          </button>
        }
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className='mx-auto max-w-2xl space-y-6'>
        {/* Expiry Warning Threshold */}
        <Card
          title='Expiry Warning Threshold'
          subtitle='Show a warning when the expiry date is more than N days after the packaging date'
        >
          <div className='space-y-4'>
            <div className='flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/10'>
              <AlertTriangle size={18} className='mt-0.5 shrink-0 text-amber-600 dark:text-amber-400' />
              <div className='text-sm text-amber-700 dark:text-amber-300'>
                <p className='font-medium'>How this works</p>
                <p className='mt-1 text-xs leading-relaxed'>
                  When a donor sets an expiry date that is more than this many days after the
                  packaging date, an amber warning banner appears on the Add and Edit donation
                  forms. This helps catch accidentally long expiry dates.
                </p>
              </div>
            </div>

            <label className='block'>
              <span className='mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300'>
                Warning after (days)
              </span>
              <div className='flex items-center gap-3'>
                <input
                  type='number'
                  min='1'
                  max='365'
                  value={settings.expiryWarningDays}
                  onChange={(e) => handleChange('expiryWarningDays', Math.max(1, Number(e.target.value) || 1))}
                  className='w-32 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                />
                <span className='text-sm text-slate-500 dark:text-slate-400'>days</span>
              </div>
              <span className='mt-1.5 block text-xs text-slate-400'>
                Default: 7 days. A warning appears when expiry is more than {settings.expiryWarningDays} day{settings.expiryWarningDays !== 1 ? 's' : ''} after packaging.
              </span>
            </label>
          </div>
        </Card>

        {/* Actions */}
        <div className='flex gap-3'>
          <button
            type='button'
            onClick={handleReset}
            className='flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 active:scale-95 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          >
            <RotateCcw size={15} /> Reset to Defaults
          </button>
          <button
            type='button'
            onClick={handleSave}
            className='flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40 active:scale-[0.98]'
          >
            <Save size={16} /> {saved ? 'Saved ✓' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  )
}
