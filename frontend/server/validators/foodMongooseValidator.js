/**
 * Mongoose schema-level validators for the Food model.
 *
 * These run automatically on save/update and act as a safety net
 * behind the route-level validation in foodValidator.js.
 *
 * Hard validators (pass/fail) block invalid data.
 * A pre-save hook sets a `dateWarning` virtual when the expiry threshold is exceeded.
 *
 * Add these to your Mongoose Food schema definition:
 *
 *   const foodSchema = new mongoose.Schema({ ... })
 *   applyFoodValidators(foodSchema)
 *   module.exports = mongoose.model('Food', foodSchema)
 *
 * After save, read the warning:
 *
 *   const food = await Food.create({ ... })
 *   if (food.dateWarning) console.warn(food.dateWarning)
 */

const { EXPIRY_WARNING_DAYS } = require('../config/constants')
const todayStr = () => new Date().toISOString().split('T')[0]

function applyFoodValidators(schema) {
  // ── Virtual: dateWarning ────────────────────────────────────────────────
  // Computed on save via the pre-save hook below.
  schema.virtual('dateWarning').get(function () {
    return this._dateWarning || null
  })

  // ── Pre-save hook: compute dateWarning ──────────────────────────────────
  schema.pre('save', function (next) {
    this._dateWarning = null
    const pd = this.packagingDate
    const ed = this.expiryDate
    if (pd && ed && ed > pd) {
      const days = Math.round((new Date(ed) - new Date(pd)) / (1000 * 60 * 60 * 24))
      if (days > EXPIRY_WARNING_DAYS) {
        this._dateWarning =
          `Expiry is ${days} days after packaging (threshold: ${EXPIRY_WARNING_DAYS} days). Please verify the dates are correct.`
      }
    }
    next()
  })

  // ── Pre-update hook: compute dateWarning for findOneAndUpdate etc. ──────
  schema.pre('findOneAndUpdate', function (next) {
    const update = this.getUpdate()
    const pd = update?.packagingDate || update?.$set?.packagingDate
    const ed = update?.expiryDate || update?.$set?.expiryDate
    if (pd && ed && ed > pd) {
      const days = Math.round((new Date(ed) - new Date(pd)) / (1000 * 60 * 60 * 24))
      if (days > EXPIRY_WARNING_DAYS) {
        const warning =
          `Expiry is ${days} days after packaging (threshold: ${EXPIRY_WARNING_DAYS} days). Please verify the dates are correct.`
        // Attach warning to the update result so the caller can read it
        if (update.$set) {
          update.$set._dateWarning = warning
        } else {
          update._dateWarning = warning
        }
      } else {
        if (update.$set) {
          update.$set._dateWarning = null
        } else {
          update._dateWarning = null
        }
      }
    }
    next()
  })

  // ── Packaging date validators ───────────────────────────────────────────
  schema.path('packagingDate').validate({
    validator: function (val) {
      if (!val) return true
      const today = todayStr()
      if (val > today) return false
      return true
    },
    message: 'Packaging date cannot be in the future',
  })

  schema.path('packagingDate').validate({
    validator: function (val) {
      if (!val || !this.expiryDate) return true
      return val < this.expiryDate
    },
    message: 'Packaging date must be before the expiry date',
  })

  // ── Expiry date validators ──────────────────────────────────────────────
  schema.path('expiryDate').validate({
    validator: function (val) {
      if (!val) return true
      const today = todayStr()
      if (val < today) return false
      return true
    },
    message: 'Expiry date must be today or later',
  })

  schema.path('expiryDate').validate({
    validator: function (val) {
      if (!val || !this.packagingDate) return true
      return val > this.packagingDate
    },
    message: 'Expiry date must be after the packaging date',
  })

  // ── Food type validator ─────────────────────────────────────────────────
  schema.path('foodType').validate({
    validator: function (val) {
      if (!val) return true
      return ['Veg', 'Non-Veg'].includes(val)
    },
    message: 'Food type must be Veg or Non-Veg',
  })
}

module.exports = { applyFoodValidators }
