/**
 * Server-side validation for food donation fields.
 * Returns { errors: string[], warnings: string[] }.
 * errors block the request (400), warnings are non-blocking.
 */

const { EXPIRY_WARNING_DAYS } = require('../config/constants')
const todayStr = () => new Date().toISOString().split('T')[0]

function validateFood(body, opts = {}) {
  const errors = []
  const warnings = []
  const { title, quantity, location, image, foodType, packagingDate, expiryDate } = body
  const today = todayStr()

  if (!opts.isEdit) {
    if (!title || !String(title).trim()) errors.push('Title is required')
    if (!quantity || !String(quantity).trim()) errors.push('Quantity is required')
    if (!location || !String(location).trim()) errors.push('Location is required')
  }

  if (foodType !== undefined && foodType !== null) {
    const validTypes = ['Veg', 'Non-Veg']
    if (!validTypes.includes(foodType)) {
      errors.push(`Food type must be one of: ${validTypes.join(', ')}`)
    }
  }

  if (image !== undefined && image !== null && image !== '') {
    if (typeof image !== 'string') {
      errors.push('Image must be a string (base64 data URL or URL)')
    } else {
      const isDataUrl = image.startsWith('data:')
      const isHttpUrl = /^https?:\/\//.test(image)
      if (!isDataUrl && !isHttpUrl) {
        errors.push('Image must be a valid data URL or HTTP(S) URL')
      }
      if (isDataUrl && image.length > 7 * 1024 * 1024) {
        errors.push('Image must be under 5 MB')
      }
    }
  }

  if (!opts.isEdit) {
    if (!packagingDate) errors.push('Packaging date is required')
    if (!expiryDate) errors.push('Expiry date is required')
  }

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

    if (pd && ed && dateRegex.test(pd) && dateRegex.test(ed)) {
      if (pd > today) errors.push('Packaging date cannot be in the future')
      if (ed < today) errors.push('Expiry date must be today or later')
      if (ed <= pd) errors.push('Expiry date must be after the packaging date')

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

function validateFoodDates(body) {
  const { errors } = validateFood(body)
  return errors.length ? errors[0] : null
}

module.exports = { validateFood, validateFoodDates }
