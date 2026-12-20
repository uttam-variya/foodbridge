/**
 * Simple settings store backed by localStorage.
 *
 * Provides a reactive getter and setter for app-wide settings.
 * Falls back to default values when no saved setting exists.
 */

const STORAGE_KEY = 'foodbridge_settings'

const DEFAULTS = {
  expiryWarningDays: 7,
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS }
  } catch {
    return { ...DEFAULTS }
  }
}

function save(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

/** Get the current value of a setting. */
export function getSetting(key) {
  return load()[key] ?? DEFAULTS[key]
}

/** Get all settings. */
export function getSettings() {
  return load()
}

/** Update one or more settings. */
export function updateSettings(partial) {
  const current = load()
  const next = { ...current, ...partial }
  save(next)
  return next
}

/** Reset all settings to defaults. */
export function resetSettings() {
  save({ ...DEFAULTS })
  return { ...DEFAULTS }
}
