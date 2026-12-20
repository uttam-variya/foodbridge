/**
 * Shared application constants.
 *
 * EXPIRY_WARNING_DAYS is read from the settings store so admins can
 * configure it from the Admin Settings page. Falls back to 7 if no
 * saved value exists.
 */

import { getSetting } from '../store/settingsStore.js'

/** Number of days after packaging before showing an expiry-date warning. */
export function getExpiryWarningDays() {
  return getSetting('expiryWarningDays')
}

// Also export a static snapshot for places that import at module load time.
// Components that need the live value should call getExpiryWarningDays() instead.
export const EXPIRY_WARNING_DAYS = getSetting('expiryWarningDays')
