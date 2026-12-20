/**
 * Server-side validation for food donation fields.
 *
 * Mirrors the frontend rules in DonorAddFood.jsx and DonorEditFood.jsx.
 *
 * Returns { errors: string[], warnings: string[] }.
 *   - errors:   blocks the request (400)
 *   - warnings: non-blocking, included in the response body for the client
 *
 * Usage in Express routes:
 *
 *   const { validateFood } = require('./validators/foodValidator')
 *
 *   // POST /food/add
 *   router.post('/add', (req, res) => {
 *     const { errors, warnings } = validateFood(req.body)
 *     if (errors.length) return res.status(400).json({ success: false, message: errors[0] })
 *     // ... create food, include warnings in response
 *   })
 *
 *   // PUT /food/:id
 *   router.put('/:id', (req, res) => {
 *     const { errors, warnings } = validateFood(req.body, { isEdit: true })
 *     if (errors.length) return res.status(400).json({ success: false, message: errors[0] })
 *     // ... update food, include warnings in response
 *   })
 */

const { EXPIRY_WARNING_DAYS } = require('../config/constants')
const todayStr = () => new Date().toISOString().split('T')[0]

/**
 * Validate all food donation fields.
 * @param {object} body        - The request body
 * @param {object} [opts]      - Options
 * @param {boolean} [opts.isEdit=false] - If true, title/quantity/location are not required (partial update)
 * @returns {{ errors: string[], warnings: string[] }}
 */
function validateFood(body, opts = {}) {
  const errors = []
  const warnings = []
  const { title, quantity, location, image, foodType, packagingDate, expiryDate } = body
  const today = todayStr()

  // ── Text fields (required on create, optional on edit) ──────────────────
  if (!opts.isEdit) {
    if (!title || !String(title).trim()) errors.push('Title is required')
    if (!quantity || !String(quantity).trim()) errors.push('Quantity is required')
    if (!location || !String(location).trim()) errors.push('Location is required')
  }

  // ── Food type ───────────────────────────────────────────────────────────
  if (foodType !== undefined && foodType !== null) {
    const validTypes = ['Veg', 'Non-Veg']
    if (!validTypes.includes(foodType)) {
      errors.push(`Food type must be one of: ${validTypes.join(', ')}`)
    }
  }

  // ── Image ───────────────────────────────────────────────────────────────
  if (image !== undefined && image !== null && image !== '') {
    if (typeof image !== 'string') {
      errors.push('Image must be a string (base64 data URL or URL)')
    } else {
      const isDataUrl = image.startsWith('data:image/')
      const isHttpUrl = /^https?:\/\//.test(image)
      if (!isDataUrl && !isHttpUrl) {
        errors.push('Image must be a valid data URL or HTTP(S) URL')
      }
      // Limit base64 size to ~5 MB (base64 is ~33% larger than raw)
      if (isDataUrl && image.length > 7 * 1024 * 1024) {
        errors.push('Image must be under 5 MB')
      }
    }
  }

  // ── Date fields (required on create) ────────────────────────────────────
  if (!opts.isEdit) {
    if (!packagingDate) errors.push('Packaging date is required')
    if (!expiryDate) errors.push('Expiry date is required')
  }

  // Only run date logic if both dates are present
  const pd = packagingDate || null
  const ed = expiryDate || null

  if (pd || ed) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/

    if (pd && !dateRegex.test(pd)) {
      errors.push('Packaging date must be in YYYY-MM-DD format')
    }
    if (ed && !dateRegex.test(ed)) {
      errors.push('Expiry date must be in YYYY-MM-DD format')
    }

    // Only compare if both are well-formed
    if (pd && ed && dateRegex.test(pd) && dateRegex.test(ed)) {
      if (pd > today) errors.push('Packaging date cannot be in the future')
      if (ed < today) errors.push('Expiry date must be today or later')
      if (ed <= pd) errors.push('Expiry date must be after the packaging date')

      // ── Expiry threshold warning ──────────────────────────────────────
      const daysBetween = Math.round(
        (new Date(ed) - new Date(pd)) / (1000 * 60 * 60 * 24),
      )
      if (daysBetween > EXPIRY_WARNING_DAYS) {
        warnings.push(
          `Expiry is ${daysBetween} days after packaging (threshold: ${EXPIRY_WARNING_DAYS} days). Please verify the dates are correct.`,
        )
      }
    }
  }

  return { errors, warnings }
}

/**
 * Validate only the date fields (backward-compatible with earlier code).
 * Returns just the first error string, or null if valid.
 */
function validateFoodDates(body) {
  const { errors } = validateFood(body)
  return errors.length ? errors[0] : null
}

module.exports = { validateFood, validateFoodDates }
